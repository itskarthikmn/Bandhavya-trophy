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

// Admin authentication. The password lives only in the ADMIN_PASS environment
// variable on the server; it is never shipped to the browser.
function isValidAdminPassword(provided: unknown): boolean {
  const configured = process.env.ADMIN_PASS;
  if (!configured || typeof provided !== "string" || provided.length === 0) return false;
  const a = crypto.createHash("sha256").update(provided).digest();
  const b = crypto.createHash("sha256").update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

function isAdminRequest(req: express.Request): boolean {
  return isValidAdminPassword(req.headers["x-admin-password"]);
}

function checkAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!process.env.ADMIN_PASS) {
    return res.status(503).json({ error: "Admin access is disabled: ADMIN_PASS is not configured on the server." });
  }
  if (!isAdminRequest(req)) {
    return res.status(401).json({ error: "Incorrect admin password." });
  }
  next();
}

const DIGITS_ONLY = /^\d+$/;

// Public player view: never expose Aadhaar, phone or payment references.
function toPublicPlayer(p: any) {
  const { aadhaar, phone, razorpay_order_id, razorpay_payment_id, ...rest } = p;
  return rest;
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

// POST /api/admin/login - verify the admin password on the server
app.post("/api/admin/login", (req, res) => {
  if (!process.env.ADMIN_PASS) {
    return res.status(503).json({ error: "Admin access is disabled: ADMIN_PASS is not configured on the server." });
  }
  if (!isValidAdminPassword(req.body?.password)) {
    return res.status(401).json({ error: "Incorrect admin password." });
  }
  return res.json({ success: true });
});

// Database Diagnostics & Telemetry Core
app.get("/api/db-diagnostics", checkAdminAuth, async (req, res) => {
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
    });
  }
});

// GET /api/players - Retrieve all registered athletes
app.get("/api/players", async (req, res) => {
  try {
    const { data, error } = await db.from("players").select("*").order("created_at", { ascending: true });
    if (error) throw error;

    // Only the admin gets phone / Aadhaar / payment references.
    const rows = data || [];
    return res.json(isAdminRequest(req) ? rows : rows.map(toPublicPlayer));
  } catch (err: any) {
    console.error("❌ ERROR FETCHING PLAYERS:", err);
    return res.status(500).json({ error: "Failed to fetch players from database." });
  }
});

// GET /api/owners - Retrieve franchise team directory
app.get("/api/owners", async (req, res) => {
  try {
    const { data, error } = await db.from("owners").select("*").order("created_at", { ascending: true });
    if (error) throw error;
    return res.json(data || []);
  } catch (err: any) {
    console.error("❌ ERROR FETCHING OWNERS:", err);
    return res.status(500).json({ error: "Failed to fetch owners from database." });
  }
});

// POST /api/force-seed - Manual trigger from developer diagnostics panel to bypass idle handshakes
app.post("/api/force-seed", checkAdminAuth, async (req, res) => {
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

  const cleanPhone = String(phone).trim();
  const cleanAadhaar = String(aadhaar).trim();
  const cleanUtr = String(utr || "").trim();

  // Strict digit checks. These values are also interpolated into a PostgREST
  // filter below, so anything other than digits must be rejected here.
  if (cleanPhone.length !== 10 || !DIGITS_ONLY.test(cleanPhone)) {
    return res.status(400).json({ error: "Phone number must be exactly 10 digits." });
  }
  if (cleanAadhaar.length !== 12 || !DIGITS_ONLY.test(cleanAadhaar)) {
    return res.status(400).json({ error: "Aadhaar number must be exactly 12 digits." });
  }
  if (cleanUtr.length < 6 || cleanUtr.length > 22 || !DIGITS_ONLY.test(cleanUtr)) {
    return res.status(400).json({ error: "Enter the 12-digit UPI transaction reference (UTR) from your payment app." });
  }

  try {
    const { data: duplicate, error } = await db
      .from("players")
      .select("id, name, payment_status, razorpay_payment_id")
      .or(`phone.eq.${cleanPhone},aadhaar.eq.${cleanAadhaar},razorpay_payment_id.eq.${cleanUtr}`);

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
      // NULL until approved: a shared "PENDING" value collides with the
      // UNIQUE constraint on player_code as soon as two people are waiting.
      player_code: null,
      name: name.trim(),
      age: Number(age),
      village: village.trim(),
      phone: cleanPhone,
      aadhaar: cleanAadhaar,
      jersey_size,
      photo_url: uploadedPhotoUrl,
      payment_status: "awaiting_approval",
      razorpay_order_id: orderId,
      razorpay_payment_id: cleanUtr,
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

    // Retry if two approvals race for the same code (unique index on paid codes).
    let nextCode = "";
    let updated: any[] | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      nextCode = await getNextPlayerCode();
      const result = await db
        .from("players")
        .update({ payment_status: "paid", player_code: nextCode })
        .eq("id", playerId)
        .select();
      if (!result.error) { updated = result.data; break; }
      if (result.error.code !== "23505") throw result.error;
    }
    if (!updated) throw new Error("Could not assign a unique player code, please try again.");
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
      .update({ payment_status: "rejected", player_code: null })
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

  // Never trust an unsigned webhook: without this check anyone could POST a
  // fake "payment.captured" event and mark themselves as paid.
  if (!webhookSecret) {
    return res.status(503).json({ status: "webhook_not_configured" });
  }
  if (typeof rzpSignature !== "string" || !rawBody) {
    return res.status(400).json({ status: "missing_signature" });
  }
  const expectedSig = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const sigOk =
    expectedSig.length === rzpSignature.length &&
    crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(rzpSignature));
  if (!sigOk) {
    console.error("❌ WEBHOOK ERROR: INVALID SIGNATURE RECEIVED.");
    return res.status(400).json({ status: "bad_signature" });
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

// ==============================================================================
// CENTRAL MATCH SCHEDULE & TEAMS SYNC ENDPOINTS (CROSS-DEVICE PERSISTENCE)
// ==============================================================================

const DEFAULT_MATCH_SCHEDULE_SERVER = [
  // DAY 1 - LEAGUE STAGE 1 (Matches 1-6)
  {
    matchNumber: 1,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league1',
    stageNameEn: 'League Stage 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '08:30 AM',
    team1: 'Sri Bheemeshwara Cricketers',
    team2: 'MNS Kings',
    team1Score: '53/4',
    team1Overs: '(4.0)',
    team2Score: '57/2',
    team2Overs: '(4.0)',
    winner: 'MNS Kings',
    resultSummary: 'MNS Kings won by 8 wickets',
    status: 'Past'
  },
  {
    matchNumber: 2,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league1',
    stageNameEn: 'League Stage 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '09:15 AM',
    team1: 'MCC Legends',
    team2: 'Koira Challengers',
    team1Score: '37/3',
    team1Overs: '(4.0)',
    team2Score: '38/2',
    team2Overs: '(3.0)',
    winner: 'Koira Challengers',
    resultSummary: 'Koira Challengers won by 7 wickets',
    status: 'Past'
  },
  {
    matchNumber: 3,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league1',
    stageNameEn: 'League Stage 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '10:00 AM',
    team1: 'NDC',
    team2: 'Jyothipura Warriors',
    team1Score: '32/4',
    team1Overs: '(4.0)',
    team2Score: '29/5',
    team2Overs: '(4.0)',
    winner: 'NDC',
    resultSummary: 'NDC won by 5 wickets',
    status: 'Past'
  },
  {
    matchNumber: 4,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league1',
    stageNameEn: 'League Stage 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '10:45 AM',
    team1: 'Sri Vinayaka Geleyara Balaga',
    team2: 'Royal Mirage',
    team1Score: '52/4',
    team1Overs: '(4.0)',
    team2Score: '57/0',
    team2Overs: '(3.2)',
    winner: 'Royal Mirage',
    resultSummary: 'Royal Mirage won by 9 wickets',
    status: 'Past'
  },
  {
    matchNumber: 5,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league1',
    stageNameEn: 'League Stage 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '11:30 AM',
    team1: 'Classic Royals MCC',
    team2: 'Konda Boys',
    team1Score: '23/0',
    team1Overs: '(1.1)',
    team2Score: '21/4',
    team2Overs: '(4.0)',
    winner: 'Classic Royals MCC',
    resultSummary: 'Classic Royals MCC won by 9 wickets',
    status: 'Past'
  },
  {
    matchNumber: 6,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league1',
    stageNameEn: 'League Stage 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '12:15 PM',
    team1: 'Vishnudada',
    team2: 'P Square Titans',
    team1Score: '81/0',
    team1Overs: '(4.0)',
    team2Score: '46/1',
    team2Overs: '(4.0)',
    winner: 'Vishnudada',
    resultSummary: 'Vishnudada won by 35 runs',
    status: 'Past'
  },

  // DAY 1 - LEAGUE STAGE 2 (Matches 7-12)
  {
    matchNumber: 7,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league2',
    stageNameEn: 'League Stage 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '01:30 PM',
    team1: 'Sri Bheemeshwara Cricketers',
    team2: 'MCC Legends',
    team1Score: '48/4',
    team1Overs: '(4.0)',
    team2Score: '33/5',
    team2Overs: '(4.0)',
    winner: 'Sri Bheemeshwara Cricketers',
    resultSummary: 'Sri Bheemeshwara Cricketers won by 15 runs',
    status: 'Past'
  },
  {
    matchNumber: 8,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league2',
    stageNameEn: 'League Stage 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '02:15 PM',
    team1: 'MNS Kings',
    team2: 'Koira Challengers',
    team1Score: '55/2',
    team1Overs: '(4.0)',
    team2Score: '30/6',
    team2Overs: '(4.0)',
    winner: 'MNS Kings',
    resultSummary: 'MNS Kings won by 25 runs',
    status: 'Past'
  },
  {
    matchNumber: 9,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league2',
    stageNameEn: 'League Stage 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '03:00 PM',
    team1: 'Sri Vinayaka Geleyara Balaga',
    team2: 'Jyothipura Warriors',
    team1Score: '29/7',
    team1Overs: '(4.0)',
    team2Score: '30/0',
    team2Overs: '(2.1)',
    winner: 'Jyothipura Warriors',
    resultSummary: 'Jyothipura Warriors won by 9 wickets',
    status: 'Past'
  },
  {
    matchNumber: 10,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league2',
    stageNameEn: 'League Stage 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '03:45 PM',
    team1: 'Namma Dosti Cricketers',
    team2: 'Royal Mirage',
    team1Score: '23/5',
    team1Overs: '(4.0)',
    team2Score: '25/0',
    team2Overs: '(0.3)',
    winner: 'Royal Mirage',
    resultSummary: 'Royal Mirage won by 9 wickets',
    status: 'Past'
  },
  {
    matchNumber: 11,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league2',
    stageNameEn: 'League Stage 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '04:30 PM',
    team1: 'Konda Boys',
    team2: 'P Square Titans',
    team1Score: '35/5',
    team1Overs: '(4.0)',
    team2Score: '36/3',
    team2Overs: '(3.2)',
    winner: 'P Square Titans',
    resultSummary: 'P Square Titans won by 6 wickets',
    status: 'Past'
  },
  {
    matchNumber: 12,
    day: 'day1',
    date: '08-Aug-26',
    stage: 'league2',
    stageNameEn: 'League Stage 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '05:15 PM',
    team1: 'Vishnudada',
    team2: 'Classic Royals MCC',
    team1Score: '60/4',
    team1Overs: '(4.0)',
    team2Score: '53/1',
    team2Overs: '(4.0)',
    winner: 'Vishnudada',
    resultSummary: 'Vishnudada won by 7 runs',
    status: 'Past'
  },

  // DAY 2 - LEAGUE STAGE 3 (Matches 13-16)
  {
    matchNumber: 13,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'league3',
    stageNameEn: 'League Stage 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩',
    timeSlot: '08:30 AM',
    team1: 'Sri Bheemeshwara Cricketers',
    team2: 'Koira Challengers',
    team1Score: '61/1',
    team1Overs: '(4.0)',
    team2Score: '62/0',
    team2Overs: '(2.4)',
    winner: 'Koira Challengers',
    resultSummary: 'Koira Challengers won by 9 wickets',
    status: 'Past'
  },
  {
    matchNumber: 14,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'league3',
    stageNameEn: 'League Stage 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩',
    timeSlot: '09:15 AM',
    team1: 'Royal Mirage',
    team2: 'Jyothipura Warriors',
    team1Score: '73/0',
    team1Overs: '(4.0)',
    team2Score: '43/3',
    team2Overs: '(4.0)',
    winner: 'Royal Mirage',
    resultSummary: 'Royal Mirage won by 30 runs',
    status: 'Past'
  },
  {
    matchNumber: 15,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'league3',
    stageNameEn: 'League Stage 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩',
    timeSlot: '10:00 AM',
    team1: 'Sri Vinayaka Geleyara Balaga',
    team2: 'Namma Dosti Cricketers',
    team1Score: '17/5',
    team1Overs: '(4.0)',
    team2Score: '18/3',
    team2Overs: '(3.2)',
    winner: 'Namma Dosti Cricketers',
    resultSummary: 'Namma Dosti Cricketers won by 6 wickets',
    status: 'Past'
  },
  {
    matchNumber: 16,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'league3',
    stageNameEn: 'League Stage 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩',
    timeSlot: '10:45 AM',
    team1: 'Classic Royals MCC',
    team2: 'P Square Titans',
    team1Score: '58/3',
    team1Overs: '(4.0)',
    team2Score: '49/2',
    team2Overs: '(4.0)',
    winner: 'Classic Royals MCC',
    resultSummary: 'Classic Royals MCC won by 9 runs',
    status: 'Past'
  },

  // DAY 2 - SUPER KNOCKOUT (Matches 17-19)
  {
    matchNumber: 17,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'playoffs',
    stageNameEn: 'Super Knockout',
    stageNameKn: 'ಸೂಪರ್ ನಾಕೌಟ್',
    timeSlot: '11:30 AM',
    team1: 'Vishnudada',
    team2: 'MNS Kings',
    team1Score: '32/5',
    team1Overs: '(4.0)',
    team2Score: '34/1',
    team2Overs: '(3.0)',
    winner: 'MNS Kings',
    resultSummary: 'MNS Kings won by 9 wickets',
    status: 'Past'
  },
  {
    matchNumber: 18,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'playoffs',
    stageNameEn: 'Super Knockout',
    stageNameKn: 'ಸೂಪರ್ ನಾಕೌಟ್',
    timeSlot: '12:15 PM',
    team1: 'Koira Challengers',
    team2: 'Classic Royals MCC',
    team1Score: '54/1',
    team1Overs: '(4.0)',
    team2Score: '34/4',
    team2Overs: '(4.0)',
    winner: 'Koira Challengers',
    resultSummary: 'Koira Challengers won by 20 runs',
    status: 'Past'
  },
  {
    matchNumber: 19,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'playoffs',
    stageNameEn: 'Super Knockout',
    stageNameKn: 'ಸೂಪರ್ ನಾಕೌಟ್',
    timeSlot: '01:00 PM',
    team1: 'Namma Dosti Cricketers',
    team2: 'Royal Mirage',
    team1Score: '18/9',
    team1Overs: '(3.5)',
    team2Score: '20/0',
    team2Overs: '(0.4)',
    winner: 'Royal Mirage',
    resultSummary: 'Royal Mirage won by 9 wickets',
    status: 'Past'
  },

  // DAY 2 - QUALIFIERS & FINALS (Matches 20-22)
  {
    matchNumber: 20,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'playoffs',
    stageNameEn: 'Qualifier 1',
    stageNameKn: 'ಕ್ವಾಲಿಫೈಯರ್ ೧',
    timeSlot: '02:00 PM',
    team1: 'Koira Challengers',
    team2: 'MNS Kings',
    team1Score: '33/5',
    team1Overs: '(4.0)',
    team2Score: '34/0',
    team2Overs: '(2.5)',
    winner: 'MNS Kings',
    resultSummary: 'MNS Kings won by 10 wickets',
    matchType: 'qualifier1',
    status: 'Past'
  },
  {
    matchNumber: 21,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'playoffs',
    stageNameEn: 'Qualifier 2',
    stageNameKn: 'ಕ್ವಾಲಿಫೈಯರ್ ೨',
    timeSlot: '03:15 PM',
    team1: 'Koira Challengers',
    team2: 'Royal Mirage',
    team1Score: '50/3',
    team1Overs: '(4.0)',
    team2Score: '52/3',
    team2Overs: '(3.0)',
    winner: 'Royal Mirage',
    resultSummary: 'Royal Mirage won by 6 wickets',
    matchType: 'qualifier2',
    status: 'Past'
  },
  {
    matchNumber: 22,
    day: 'day2',
    date: '09-Aug-26',
    stage: 'playoffs',
    stageNameEn: 'Finals',
    stageNameKn: 'ಮಹಾ ಫೈನಲ್ಸ್ - 🏆 ಬಿರುದಿನ ಸಮರ',
    timeSlot: '04:30 PM',
    team1: 'MNS Kings',
    team2: 'Royal Mirage',
    team1Score: '28/4',
    team1Overs: '(4.0)',
    team2Score: '31/0',
    team2Overs: '(0.4)',
    winner: 'Royal Mirage',
    resultSummary: 'Royal Mirage won by 9 wickets',
    matchType: 'finals',
    highlight: true,
    status: 'Past'
  }
];

const DEFAULT_TEAMS_SERVER = [
  { name: "P Square Titans", roster: [14, 2, 98, 78, 9, 31, 90, 44, 25, 0] },
  { name: "ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್", roster: [7, 72, 102, 4, 10, 71, 45, 97, 42, 0] },
  { name: "ಕೊಂಡ boys", roster: [106, 3, 95, 38, 111, 109, 56, 40, 84, 0] },
  { name: "Jyothipura Warriors", roster: [32, 65, 81, 69, 112, 92, 55, 36, 108, 0] },
  { name: "NDC", roster: [23, 21, 49, 19, 107, 26, 93, 22, 33, 0] },
  { name: "Royal Mirage", roster: [8, 46, 39, 6, 53, 103, 54, 101, 91, 0] },
  { name: "ವಿಷ್ಣುದಾದ", roster: [29, 68, 70, 15, 48, 28, 24, 64, 17, 0] },
  { name: "ಶ್ರೀ ವಿನಾಯಕ ಗೆಳೆಯರ ಬಳಗ", roster: [89, 76, 51, 104, 62, 13, 105, 52, 11, 0] },
  { name: "Koira Challengers", roster: [100, 12, 63, 77, 75, 30, 57, 5, 66, 0] },
  { name: "MCC legends", roster: [1, 86, 88, 74, 94, 16, 73, 113, 50, 0] },
  { name: "Classic Royals MCC", roster: [20, 18, 79, 85, 80, 58, 67, 110, 0, 0] },
  { name: "MNS Kings", roster: [47, 96, 61, 34, 59, 27, 35, 37, 60, 82], ownerNotPlaying: true }
];

let serverScheduleCache: any[] = [...DEFAULT_MATCH_SCHEDULE_SERVER];
let serverTeamsCache: any[] = [...DEFAULT_TEAMS_SERVER];

// GET /api/schedule - Retrieve live match schedule across all devices
app.get("/api/schedule", async (req, res) => {
  try {
    if (db) {
      const { data, error } = await db.from("match_schedules").select("*").order("match_number", { ascending: true });
      if (!error && data && data.length > 0) {
        serverScheduleCache = data.map((row: any) => ({
          matchNumber: row.match_number,
          day: row.day,
          date: row.date,
          stage: row.stage,
          stageNameEn: row.stage_name_en,
          stageNameKn: row.stage_name_kn,
          timeSlot: row.time_slot,
          team1: row.team1,
          team2: row.team2,
          team1Score: row.team1_score || row.team1Score,
          team1Overs: row.team1_overs || row.team1Overs,
          team2Score: row.team2_score || row.team2Score,
          team2Overs: row.team2_overs || row.team2Overs,
          resultSummary: row.result_summary || row.resultSummary,
          status: row.status || 'Past',
          highlight: row.highlight,
          matchType: row.match_type,
          winner: row.winner,
          notes: row.notes,
        }));
      }
    }
  } catch (err: any) {
    console.warn("⚠️ Match schedule fetch warning, serving cache:", err.message);
  }
  return res.json(serverScheduleCache);
});

// PUT /api/schedule - Persist match schedule updates centrally
app.put("/api/schedule", checkAdminAuth, async (req, res) => {
  try {
    const updatedSchedule = req.body;
    if (!Array.isArray(updatedSchedule)) {
      return res.status(400).json({ error: "Invalid schedule payload: Expected array of match items." });
    }

    serverScheduleCache = updatedSchedule;

    if (db) {
      const rows = updatedSchedule.map((item: any) => ({
        match_number: item.matchNumber,
        day: item.day,
        date: item.date,
        stage: item.stage,
        stage_name_en: item.stageNameEn,
        stage_name_kn: item.stageNameKn,
        time_slot: item.timeSlot,
        team1: item.team1,
        team2: item.team2,
        team1_score: item.team1Score || null,
        team1_overs: item.team1Overs || null,
        team2_score: item.team2Score || null,
        team2_overs: item.team2Overs || null,
        result_summary: item.resultSummary || null,
        status: item.status || 'Past',
        highlight: item.highlight || false,
        match_type: item.matchType || null,
        winner: item.winner || null,
        notes: item.notes || null,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await db.from("match_schedules").upsert(rows, { onConflict: "match_number" });
      if (error) {
        console.error("❌ Unable to upsert to match_schedules table in Supabase:", error.message);
        return res.status(500).json({ error: `Schedule was not saved to the database: ${error.message}` });
      } else {
        console.log("✅ Successfully synced match_schedules to Supabase!");
      }
    }

    return res.json({ success: true, schedule: serverScheduleCache });
  } catch (err: any) {
    console.error("❌ ERROR SAVING SCHEDULE:", err);
    return res.status(500).json({ error: "Failed to save match schedule on server." });
  }
});

// POST /api/schedule/reset - Reset schedule to tournament defaults
app.post("/api/schedule/reset", checkAdminAuth, async (req, res) => {
  try {
    serverScheduleCache = [...DEFAULT_MATCH_SCHEDULE_SERVER];
    if (db) {
      const rows = serverScheduleCache.map((item: any) => ({
        match_number: item.matchNumber,
        day: item.day,
        date: item.date,
        stage: item.stage,
        stage_name_en: item.stageNameEn,
        stage_name_kn: item.stageNameKn,
        time_slot: item.timeSlot,
        team1: item.team1,
        team2: item.team2,
        team1_score: item.team1Score || null,
        team1_overs: item.team1Overs || null,
        team2_score: item.team2Score || null,
        team2_overs: item.team2Overs || null,
        result_summary: item.resultSummary || null,
        status: item.status || 'Past',
        highlight: item.highlight || false,
        match_type: item.matchType || null,
        winner: item.winner || null,
        notes: item.notes || null,
        updated_at: new Date().toISOString(),
      }));
      await db.from("match_schedules").upsert(rows, { onConflict: "match_number" });
    }
    return res.json({ success: true, schedule: serverScheduleCache });
  } catch (err: any) {
    console.error("❌ ERROR RESETTING SCHEDULE:", err);
    return res.status(500).json({ error: "Failed to reset match schedule." });
  }
});

// GET /api/teams - Retrieve live team rosters & configurations
app.get("/api/teams", async (req, res) => {
  try {
    if (db) {
      const { data, error } = await db.from("teams_rosters").select("*");
      if (!error && data && data.length > 0) {
        serverTeamsCache = data.map((row: any) => ({
          name: row.name,
          roster: Array.isArray(row.roster) ? row.roster : [],
          ownerNotPlaying: row.owner_not_playing,
          logoUrl: row.logo_url,
          customInitials: row.custom_initials,
          customColorPrimary: row.custom_color_primary,
          customColorSecondary: row.custom_color_secondary,
        }));
      }
    }
  } catch (err: any) {
    console.warn("⚠️ Teams roster fetch warning, serving cache:", err.message);
  }
  return res.json(serverTeamsCache);
});

// PUT /api/teams - Persist team rosters & configurations centrally
app.put("/api/teams", checkAdminAuth, async (req, res) => {
  try {
    const updatedTeams = req.body;
    if (!Array.isArray(updatedTeams)) {
      return res.status(400).json({ error: "Invalid teams payload: Expected array of team configs." });
    }

    serverTeamsCache = updatedTeams;

    if (db) {
      const rows = updatedTeams.map((team: any) => ({
        name: team.name,
        roster: team.roster,
        owner_not_playing: team.ownerNotPlaying || false,
        logo_url: team.logoUrl || null,
        custom_initials: team.customInitials || null,
        custom_color_primary: team.customColorPrimary || null,
        custom_color_secondary: team.customColorSecondary || null,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await db.from("teams_rosters").upsert(rows, { onConflict: "name" });
      if (error) {
        console.error("❌ Unable to upsert to teams_rosters table in Supabase:", error.message);
        return res.status(500).json({ error: `Teams were not saved to the database: ${error.message}` });
      }
    }

    return res.json({ success: true, teams: serverTeamsCache });
  } catch (err: any) {
    console.error("❌ ERROR SAVING TEAMS:", err);
    return res.status(500).json({ error: "Failed to save team rosters." });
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
          // No auto-seeding: demo players must never be written into the live database.
          console.log("✅ HANDSHAKE COMPLETE: Database connection validated successfully!");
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
