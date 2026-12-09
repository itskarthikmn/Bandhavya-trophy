// Local development and plain Node hosting (Cloud Run, Render, a VPS...).
// On Vercel the API runs from api/index.ts instead and the site is static.
import "dotenv/config";
import path from "path";
import express from "express";
import { createApp } from "./server/app.js";

const PORT = Number(process.env.PORT || 3000);

async function main() {
  const app = createApp();

  if (process.env.NODE_ENV === "production") {
    const dist = path.join(process.cwd(), "dist");
    app.use(express.static(dist, { index: false, maxAge: "1h" }));
    app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
  } else {
    const { createServer } = await import("vite");
    const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    const backend = process.env.SUPABASE_URL ? "Supabase" : "demo data (no SUPABASE_URL set)";
    console.log(`Bandhavya Trophy site running on http://localhost:${PORT} using ${backend}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
