import express from "express";
import path from "path";
import dns from "dns";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import Razorpay from "razorpay";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Ensure IPv4 preferred
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Capture raw body for signature validation (Razorpay Webhooks) with size limit raised to support base64 photos
app.use(
  express.json({
    limit: "15mb",
    verify: (req: any, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ limit: "15mb", extended: true }));

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

let db: any;

async function ensureBucketExists(bucketName: string) {
  try {
    const { data, error } = await db.storage.getBucket(bucketName);
    if (error || !data) {
      console.log(`Bucket '${bucketName}' not found. Attempting to create...`);
      const { error: createError } = await db.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: 8 * 1024 * 1024, // 8MB
      });
      if (createError) {
        console.warn(`Warning creating storage bucket '${bucketName}':`, createError.message);
      } else {
        console.log(`Bucket '${bucketName}' created successfully.`);
      }
    }
  } catch (err: any) {
    console.warn(`Error ensuring bucket '${bucketName}' exists:`, err.message);
  }
}

async function uploadBase64ToStorage(base64Data: string, prefix: string = "photo"): Promise<string> {
  if (!base64Data) {
    return "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200";
  }

  // If already an HTTP/S URL, bypass completely
  if (base64Data.startsWith("http://") || base64Data.startsWith("https://")) {
    return base64Data;
  }

  if (!base64Data.startsWith("data:image/")) {
    return base64Data;
  }

  try {
    // Extract mime type and base64 payload
    const matches = base64Data.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-+.]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return base64Data;
    }

    const contentType = matches[1];
    const base64Payload = matches[2];
    const buffer = Buffer.from(base64Payload, 'base64');

    const bucketName = "player-photos";
    await ensureBucketExists(bucketName);

    // Generate unique file path
    const extension = contentType.split("/")[1] || "png";
    const filename = `${prefix}_${crypto.randomUUID()}.${extension}`;

    // Upload to Supabase Storage
    const { error: uploadErr } = await db.storage
      .from(bucketName)
      .upload(filename, buffer, {
        contentType,
        cacheControl: "31536000",
        upsert: true,
      });

    if (uploadErr) {
      throw uploadErr;
    }

    // Get public URL
    const { data: publicUrlData } = db.storage
      .from(bucketName)
      .getPublicUrl(filename);

    if (publicUrlData && publicUrlData.publicUrl) {
      console.log(`♻️ Uploaded raw base64 to Supabase storage successfully: ${publicUrlData.publicUrl}`);
      return publicUrlData.publicUrl;
    }
    
    throw new Error("Unable to fetch resolved public URL.");
  } catch (err: any) {
    console.error(`❌ UPLOAD_BASE64_TO_STORAGE FAILURE:`, err.message);
    throw err;
  }
}

function isRazorpayConfigured(): boolean {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

function getRazorpay() {
  if (!isRazorpayConfigured()) {
    throw new Error("RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing from environment layout.");
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
}

// Simple Admin Authentication Middleware
function checkAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const providedPassword = req.headers["x-admin-password"] || req.headers["authorization"];
  const configuredPassword = process.env.ADMIN_PASS || "mcc@2468";
  
  if (!providedPassword || providedPassword !== configuredPassword) {
    return res.status(401).json({ error: "UNAUTHORIZED: Web portal administrative signature invalid." });
  }
  next();
}

// Generate the next sequential player code
async function getNextPlayerCode(): Promise<string> {
  const { data, error } = await db
    .from("players")
    .select("player_code")
    .eq("payment_status", "paid");
  
  let maxNum = 0;
  if (data && data.length > 0) {
    for (const player of data) {
      const code = parseInt(player.player_code, 10);
      if (!isNaN(code) && code > maxNum) {
        maxNum = code;
      }
    }
  }
  return String(maxNum + 1).padStart(3, "0");
}

// ==============================================================================
// BACKEND API ROUTES
// ==============================================================================

// Health Check
app.get("/api/health", async (req, res) => {
  let dbStatus = "CHECKING";
  try {
    const { data, error } = await db.from("players").select("id").limit(1);
    if (error) {
      dbStatus = `ERROR: ${error.message}`;
    } else {
      dbStatus = "CONNECTED_PROD";
    }
  } catch (err: any) {
    dbStatus = `FATAL_ERROR: ${err.message}`;
  }

  res.json({
    status: "online",
    system_time: new Date().toISOString(),
    supabase: dbStatus,
    razorpay: isRazorpayConfigured() ? "CONNECTED_PROD" : "MISSING_KEYS",
  });
});

// Database Diagnostics & Telemetry Core
app.get("/api/db-diagnostics", async (req, res) => {
  try {
    if (!db) {
      return res.json({
        connected: false,
        error: "Supabase client not initialized. Check your environment variables.",
      });
    }

    const playersQuery = await db.from("players").select("id");
    const ownersQuery = await db.from("owners").select("id");

    const { data: playersSample, error: playersSampleErr } = await db.from("players").select("*").limit(2);
    const { data: ownersSample, error: ownersSampleErr } = await db.from("owners").select("*").limit(2);

    return res.json({
      connected: true,
      supabaseUrl: process.env.SUPABASE_URL ? "CONFIGURED" : "MISSING",
      supabaseKey: process.env.SUPABASE_SERVICE_KEY ? "CONFIGURED" : "MISSING",
      playersTable: {
        success: !playersQuery.error,
        error: playersQuery.error ? playersQuery.error.message : null,
        code: playersQuery.error ? playersQuery.error.code : null,
        hint: playersQuery.error ? playersQuery.error.hint : null,
        rowCount: playersQuery.data ? playersQuery.data.length : 0,
        sample: playersSample || []
      },
      ownersTable: {
        success: !ownersQuery.error,
        error: ownersQuery.error ? ownersQuery.error.message : null,
        code: ownersQuery.error ? ownersQuery.error.code : null,
        hint: ownersQuery.error ? ownersQuery.error.hint : null,
        rowCount: ownersQuery.data ? ownersQuery.data.length : 0,
        sample: ownersSample || []
      }
    });
  } catch (err: any) {
    return res.status(500).json({
      connected: false,
      error: err.message,
      stack: err.stack
    });
  }
});

// GET /api/players - Retrieve all registered athletes
app.get("/api/players", async (req, res) => {
  try {
    let { data, error } = await db.from("players").select("*").order("created_at", { ascending: true });
    if (error) throw error;

    // Handle lazy cold-start synchronization where database table is empty after creation
    if (!data || data.length === 0) {
      console.log("Empty players table encountered during GET. Triggering dynamic auto-seeding...");
      await seedDatabaseIfEmpty();
      const refetch = await db.from("players").select("*").order("created_at", { ascending: true });
      if (!refetch.error && refetch.data) {
        data = refetch.data;
      }
    }

    return res.json(data || []);
  } catch (err: any) {
    console.error("❌ ERROR FETCHING PLAYERS:", err);
    return res.status(500).json({ error: "Failed to fetch players from database." });
  }
});

// GET /api/owners - Retrieve franchise team directory
app.get("/api/owners", async (req, res) => {
  try {
    let { data, error } = await db.from("owners").select("*").order("created_at", { ascending: true });
    if (error) throw error;

    // Handle lazy cold-start synchronization where database table is empty after creation
    if (!data || data.length === 0) {
      console.log("Empty owners table encountered during GET. Triggering dynamic auto-seeding...");
      await seedDatabaseIfEmpty();
      const refetch = await db.from("owners").select("*").order("created_at", { ascending: true });
      if (!refetch.error && refetch.data) {
        data = refetch.data;
      }
    }

    return res.json(data || []);
  } catch (err: any) {
    console.error("❌ ERROR FETCHING OWNERS:", err);
    return res.status(500).json({ error: "Failed to fetch owners from database." });
  }
});

// POST /api/force-seed - Manual trigger from developer diagnostics panel to bypass idle handshakes
app.post("/api/force-seed", async (req, res) => {
  try {
    console.log("⚡ FORCE AUTO-SEED TRIGGERED FROM DEVELOPMENT TELEMETRY...");
    if (!db) {
       return res.status(500).json({ success: false, error: "Database client is not initialized." });
    }

    const { data: playersCheck, error: pCheckErr } = await db.from("players").select("id").limit(1);
    const { data: ownersCheck, error: oCheckErr } = await db.from("owners").select("id").limit(1);

    if (pCheckErr) {
      return res.status(500).json({ success: false, error: `Players query failure: ${pCheckErr.message}` });
    }
    if (oCheckErr) {
      return res.status(500).json({ success: false, error: `Owners query failure: ${oCheckErr.message}` });
    }

    let playersSeeded = false;
    let ownersSeeded = false;

    if (!playersCheck || playersCheck.length === 0) {
      const { error: seedPErr } = await db.from("players").insert(DEFAULT_PLAYERS_TO_SEED);
      if (seedPErr) throw seedPErr;
      playersSeeded = true;
    }

    if (!ownersCheck || ownersCheck.length === 0) {
      const { error: seedOErr } = await db.from("owners").insert(DEFAULT_OWNERS_TO_SEED);
      if (seedOErr) throw seedOErr;
      ownersSeeded = true;
    }

    return res.json({
      success: true,
      playersSeeded,
      ownersSeeded,
      message: "SYSTEM AUTO-SEED FORCE MATRIX SECURED PERIPHERAL COMPILATION SUCCESSFULLY."
    });
  } catch (err: any) {
    console.error("❌ FORCE SEED ERROR EXCEPTION:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/create-order - Handles submission, validations, and manual UPI UTR registration
app.post("/api/create-order", async (req, res) => {
  const { name, age, village, phone, aadhaar, jersey_size, photo_url, role, utr } = req.body;

  // Form Validations
  if (!name || !age || !village || !phone || !aadhaar || !jersey_size) {
    return res.status(400).json({ error: "VALIDATION_FAILED: ALL MANDATORY ATHLETE METRICS MUST BE SUPPLIED." });
  }

  if (!utr || utr.trim().length < 6) {
    return res.status(400).json({ error: "VALIDATION_FAILED: A VALID UPI UTR (12-DIGIT TRANSACTION ID) IS MANDATORY FOR MANUAL ENTRY VERIFICATION." });
  }

  try {
    const { data: duplicate, error } = await db
      .from("players")
      .select("id, name, payment_status, razorpay_payment_id")
      .or(`phone.eq.${phone},aadhaar.eq.${aadhaar},razorpay_payment_id.eq.${utr.trim()}`);

    if (error) throw error;

    if (duplicate && duplicate.some((p: any) => p.payment_status === "paid")) {
      return res.status(400).json({ error: "METRIC_REJECTED: ATHLETE ALREADY REGISTERED AND CERTIFIED." });
    }

    if (duplicate && duplicate.some((p: any) => p.payment_status === "awaiting_approval")) {
      return res.status(400).json({ error: "DUPLICATE_REGISTRATION: A candidate is currently awaiting approval on this UTR or biometric credentials." });
    }

    const orderId = `mcc_reg_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Ensure raw base64 data is offloaded to Supabase Storage and converted to public HTTP URL
    const uploadedPhotoUrl = await uploadBase64ToStorage(photo_url, "player");

    const newPlayer = {
      player_code: "PENDING",
      name: name.trim(),
      age: Number(age),
      village: village.trim(),
      phone: phone.trim(),
      aadhaar: aadhaar.trim(),
      jersey_size,
      photo_url: uploadedPhotoUrl,
      payment_status: "awaiting_approval",
      razorpay_order_id: orderId,
      razorpay_payment_id: utr.trim(),
      role: role || "Allrounder",
    };

    const { error: insertErr } = await db.from("players").insert([newPlayer]);
    if (insertErr) throw insertErr;

    return res.json({
      order_id: orderId,
      razorpay_key_id: "manual_upi_system",
    });
  } catch (err: any) {
    console.error("❌ ERROR CREATING REGISTERING ORDER:", err);
    return res.status(500).json({ error: `SYSTEM_CRITICAL: ${err.message || "Ledger failure"}` });
  }
});

// POST /api/approve-player/:id - Administrative approval of UPI transaction
app.post("/api/approve-player/:id", checkAdminAuth, async (req, res) => {
  const playerId = Number(req.params.id);
  try {
    const { data: pBatch, error: pError } = await db.from("players").select("*").eq("id", playerId);
    if (pError) throw pError;
    if (!pBatch || pBatch.length === 0) return res.status(404).json({ error: "Player not found." });

    const nextCode = await getNextPlayerCode();
    const { data: updated, error: updErr } = await db
      .from("players")
      .update({ payment_status: "paid", player_code: nextCode })
      .eq("id", playerId)
      .select();

    if (updErr) throw updErr;
    return res.json({ success: true, player_code: nextCode, player: updated[0] });
  } catch (err: any) {
    console.error("❌ ADMIN APPROVE PLAYER FAIL:", err);
    return res.status(500).json({ error: `Database rewrite error: ${err.message}` });
  }
});

// POST /api/reject-player/:id - Administrative rejection of athlete payment
app.post("/api/reject-player/:id", checkAdminAuth, async (req, res) => {
  const playerId = Number(req.params.id);
  try {
    const { data: updated, error: updErr } = await db
      .from("players")
      .update({ payment_status: "rejected", player_code: "REJECTED" })
      .eq("id", playerId)
      .select();

    if (updErr) throw updErr;
    return res.json({ success: true, player: updated[0] });
  } catch (err: any) {
    console.error("❌ ADMIN REJECT PLAYER FAIL:", err);
    return res.status(500).json({ error: `Database rewrite error: ${err.message}` });
  }
});

// GET /api/registration-status/:order_id - Polled by frontend matching payment.captured
app.get("/api/registration-status/:order_id", async (req, res) => {
  const { order_id } = req.params;
  try {
    const { data, error } = await db.from("players").select("payment_status, player_code, razorpay_payment_id").eq("razorpay_order_id", order_id);
    if (error) throw error;
    if (!data || data.length === 0) return res.json({ status: "not_found" });

    return res.json({
      status: data[0].payment_status,
      player_code: data[0].player_code,
      payment_id: data[0].razorpay_payment_id,
    });
  } catch (err: any) {
    console.error("❌ STATUS SEARCH FAIL:", err);
    return res.status(500).json({ error: "System failure during record validation." });
  }
});

// POST /api/razorpay-webhook - Direct endpoint for Razorpay callback event verifications
app.post("/api/razorpay-webhook", async (req: any, res) => {
  const rzpSignature = req.headers["x-razorpay-signature"];
  const rawBody = req.rawBody;

  console.log("📥 RECEIVED WEBHOOK SIGNAL. BODY:", JSON.stringify(req.body));
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (isRazorpayConfigured() && webhookSecret && rzpSignature && rawBody) {
    const expectedSig = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    if (expectedSig !== rzpSignature) {
      console.error("❌ WEBHOOK ERROR: INVALID SIGNATURE RECEIVED.");
      return res.status(400).json({ status: "bad_signature" });
    }
  }

  const event = req.body.event;
  if (event === "payment.captured") {
    const paymentEntity = req.body.payload?.payment?.entity;
    const order_id = paymentEntity?.order_id;
    const payment_id = paymentEntity?.id;

    if (order_id) {
      try {
        const { data: playerBatch, error: fetchErr } = await db.from("players").select("*").eq("razorpay_order_id", order_id);
        if (fetchErr) throw fetchErr;

        if (playerBatch && playerBatch.length > 0) {
          const player = playerBatch[0];
          if (player.payment_status !== "paid") {
            const nextCode = await getNextPlayerCode();
            const { error: updErr } = await db
              .from("players")
              .update({
                payment_status: "paid",
                player_code: nextCode,
                razorpay_payment_id: payment_id || `rec_${Date.now()}`
              })
              .eq("razorpay_order_id", order_id);

            if (updErr) throw updErr;
            console.log(`✅ WEBHOOK PROCESS COMPLETE: Player ${player.name} code updated to ${nextCode}`);
          }
        }
      } catch (dbEx: any) {
        console.error("❌ WEBHOOK INTERNAL DB FAIL:", dbEx);
        return res.status(500).json({ error: "DB updating failed during trigger lock." });
      }
    }
  }

  return res.status(200).json({ status: "processed" });
});

// POST /api/owners - Add a new franchise owner
app.post("/api/owners", checkAdminAuth, async (req, res) => {
  const { name, team_name, photo_url, contact_info, bio } = req.body;
  if (!name || !team_name || !photo_url || !contact_info || !bio) {
    return res.status(400).json({ error: "Missing required franchise attributes." });
  }

  try {
    const uploadedPhotoUrl = await uploadBase64ToStorage(photo_url, "owner");
    const { data, error } = await db.from("owners").insert([{ name, team_name, photo_url: uploadedPhotoUrl, contact_info, bio }]).select();
    if (error) throw error;
    return res.json(data[0]);
  } catch (err: any) {
    console.error("❌ ADD OWNER FAIL:", err);
    return res.status(500).json({ error: "Database rejected insert operation." });
  }
});

// PUT /api/owners/:id - Edit franchise ownership data
app.put("/api/owners/:id", checkAdminAuth, async (req, res) => {
  const ownerId = Number(req.params.id);
  const { name, team_name, photo_url, contact_info, bio } = req.body;

  try {
    const uploadedPhotoUrl = photo_url ? await uploadBase64ToStorage(photo_url, "owner") : undefined;
    const { data, error } = await db
      .from("owners")
      .update({ name, team_name, photo_url: uploadedPhotoUrl, contact_info, bio })
      .eq("id", ownerId)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) return res.status(404).json({ error: "Owner reference lost." });
    return res.json(data[0]);
  } catch (err: any) {
    console.error("❌ EDIT OWNER FAIL:", err);
    return res.status(500).json({ error: "Database rejected update operation." });
  }
});

// DELETE /api/owners/:id - Evacuate franchise owner
app.delete("/api/owners/:id", checkAdminAuth, async (req, res) => {
  const ownerId = Number(req.params.id);
  try {
    const { error } = await db.from("owners").delete().eq("id", ownerId);
    if (error) throw error;
    return res.json({ success: true });
  } catch (err: any) {
    console.error("❌ DELETE OWNER FAIL:", err);
    return res.status(500).json({ error: "Database rejected deletion stream." });
  }
});

// PUT /api/players/:id - Edit player profile ledger registry items (Administrative access only)
app.put("/api/players/:id", checkAdminAuth, async (req, res) => {
  const playerId = Number(req.params.id);
  const { name, age, village, phone, aadhaar, jersey_size, photo_url, payment_status, player_code, role } = req.body;

  try {
    const uploadedPhotoUrl = photo_url ? await uploadBase64ToStorage(photo_url, "player") : undefined;
    const { data, error } = await db
      .from("players")
      .update({
        name,
        age: age !== undefined ? Number(age) : undefined,
        village,
        phone,
        aadhaar,
        jersey_size,
        photo_url: uploadedPhotoUrl,
        payment_status,
        player_code,
        role,
      })
      .eq("id", playerId)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) return res.status(404).json({ error: "Player not found." });
    return res.json(data[0]);
  } catch (err: any) {
    console.error("❌ MANUAL PLAYER EDIT FAILURE:", err);
    return res.status(500).json({ error: "Database rejected manual athlete update query." });
  }
});

// DELETE /api/players/:id - Deletes registered athlete
app.delete("/api/players/:id", checkAdminAuth, async (req, res) => {
  const playerId = Number(req.params.id);
  try {
    const { error } = await db.from("players").delete().eq("id", playerId);
    if (error) throw error;
    return res.json({ success: true });
  } catch (err: any) {
    console.error("❌ ATHLETE REJECTION DELETION FAIL:", err);
    return res.status(500).json({ error: "Database rejected athlete record deletion." });
  }
});

// Global central exception-handling middleware mapping to elegant JSON responses
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("🔥 GLOBAL UNHANDLED ERROR INTERCEPTED:", err);
  if (err.type === "entity.too.large" || err.status === 413) {
    return res.status(413).json({
      error: "PAYLOAD_TOO_LARGE: The uploaded files or credentials exceed transmission limits. Please upload a smaller image file under 15MB.",
    });
  }
  return res.status(err.status || 500).json({
    error: err.message || "An unexpected system error occurred on the transmission server.",
  });
});

// ==============================================================================
// SEEDING SERVICE FOR COLD-START PRODUCTION DATABASE CONGRUENCY
// ==============================================================================
const DEFAULT_PLAYERS_TO_SEED = [
  {
    id: 1,
    player_code: "001",
    name: "ಅಭಿಷೇಕ್ ಗೌಡ (Abhishek Gowda)",
    age: 22,
    village: "Managondanahalli",
    phone: "9876543210",
    aadhaar: "445588992211",
    jersey_size: "M",
    photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_LJK218H7293",
    razorpay_payment_id: "pay_XYZ872348",
    role: "Allrounder"
  },
  {
    id: 2,
    player_code: "002",
    name: "ಕಾರ್ತಿಕ್ ನಾರಾಯಣ್ (Karthik Narayan)",
    age: 25,
    village: "Managondanahalli",
    phone: "8123456789",
    aadhaar: "334455667788",
    jersey_size: "XL",
    photo_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_MNR91823H1",
    razorpay_payment_id: "pay_PQR189231",
    role: "Batsman"
  },
  {
    id: 3,
    player_code: "003",
    name: "ಶಿವ ಪ್ರಸಾದ್ (Shiva Prasad)",
    age: 19,
    village: "Managondanahalli",
    phone: "9001122334",
    aadhaar: "123456789012",
    jersey_size: "L",
    photo_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_POI38219H3",
    razorpay_payment_id: "pay_KLY283129",
    role: "Bowler"
  },
  {
    id: 4,
    player_code: "004",
    name: "ಮಂಜುನಾಥ್ ಕೆ. (Manjunath K.)",
    age: 27,
    village: "Managondanahalli",
    phone: "9123456780",
    aadhaar: "987654321098",
    jersey_size: "2XL",
    photo_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    payment_status: "failed",
    razorpay_order_id: "order_FLOP3142981",
    role: "Wicket Keeper"
  }
];

const DEFAULT_OWNERS_TO_SEED = [
  {
    id: 1,
    name: "ದಿನೇಶ್ ಗೌಡ (Dinesh Gowda)",
    team_name: "Managondanahalli Tigers",
    photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    contact_info: "+91 98860 12345",
    bio: "We don't play cricket. We conquer stadiums. Tigers ready to hunt the Trophy!"
  },
  {
    id: 2,
    name: "ರವಿ ಕುಮಾರ್ (Ravi Kumar)",
    team_name: "MCC Warriors",
    photo_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
    contact_info: "+91 81234 56789",
    bio: "Driven by honour, sustained by raw cricket passion. Defend the village pride."
  },
  {
    id: 3,
    name: "ವಿಕ್ರಮ್ ಸಿನ್ಹಾ (Vikram Sinha)",
    team_name: "Bandhavya Blasters",
    photo_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200",
    contact_info: "+91 90088 11223",
    bio: "Unleashing critical tactical strikes. May the supreme team grab the 2026 title."
  }
];

async function seedDatabaseIfEmpty() {
  try {
    const { data: playersData, error: playersErr } = await db.from("players").select("id").limit(1);
    if (!playersErr && (!playersData || playersData.length === 0)) {
      console.log("Empty players table detected. Auto-seeding initial candidates list...");
      const { error: seedPlayersErr } = await db.from("players").insert(DEFAULT_PLAYERS_TO_SEED);
      if (seedPlayersErr) {
        console.error("❌ Failed to seed default players:", seedPlayersErr.message);
      } else {
        console.log("✅ Successfully seeded default players table!");
      }
    }

    const { data: ownersData, error: ownersErr } = await db.from("owners").select("id").limit(1);
    if (!ownersErr && (!ownersData || ownersData.length === 0)) {
      console.log("Empty owners table detected. Auto-seeding initial franchise directory...");
      const { error: seedOwnersErr } = await db.from("owners").insert(DEFAULT_OWNERS_TO_SEED);
      if (seedOwnersErr) {
        console.error("❌ Failed to seed default owners:", seedOwnersErr.message);
      } else {
        console.log("✅ Successfully seeded default owners table!");
      }
    }
  } catch (seedErr: any) {
    console.warn("⚠️ Database auto-seeding warning (tables might trigger lazy creation):", seedErr.message);
  }
}

// ==============================================================================
// VITE PLATFORM DEVELOPMENT MIDDLEWARE SETUP & STATIC SERVER
// ==============================================================================
async function bootstrapServer() {
  console.log("⏳ RETRO-CONTAINER STARTUP: Initializing database connection...");
  
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.warn("⚠️ SYSTEM WARNING: SUPABASE_URL or SUPABASE_SERVICE_KEY is missing from environment layout.");
    console.warn("⚠️ Ensure these keys are configured via the Settings panel in the AI Studio UI.");
  } else {
    try {
      db = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    } catch (clientErr: any) {
      console.error("❌ CLIENT INSTANTIATION EXCEPTION:", clientErr.message);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("⚡ VITE SEAMLESS INTEGRATION CORE SECURED IN DEV MODE.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("⚙️ HIGHLY OPTIMIZED STATIC DIST PLATFORM BINDINGS ACTIVE.");
  }

  // RETRO-CONTAINER INGRESS PORT ASSUAGEMENT: Bind to port immediately to satisfy startup probes
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`🚀 CRICKET PLATFORM SYSTEM ACTIVE ON PORT ${PORT}`);
    console.log(`🔗 ENVIRONMENT: http://localhost:${PORT}`);
    console.log(`===============================================`);
  });

  // Test Database Connection asynchronously to bypass cold-start handshake blockages
  if (db) {
    console.log("⏳ DEFERRED ASYNC HANDSHAKE: Testing database connection...");
    db.from("players").select("id").limit(1)
      .then(async ({ error: dbError }: any) => {
        if (dbError) {
          console.error(`❌ HANDSHAKE FAIL: Database connectivity test failed. Invalid URL, key, or 'players' table missing.`);
          console.error(`❌ Query Error: ${dbError.message}`);
        } else {
          console.log("✅ HANDSHAKE COMPLETE: Database connection validated successfully!");
          await seedDatabaseIfEmpty();
        }
      })
      .catch((err: any) => {
        console.error("❌ HANDSHAKE EXCEPTION: Unexpected error during database connectivity test:", err);
      });
  }
}

bootstrapServer().catch((bootstrapErr) => {
  console.error("❌ SEVERE CONTAINER INgress/PORT ENGINE failure:", bootstrapErr);
  process.exit(1);
});
