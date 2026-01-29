
import express from "express";
import cors from "cors";
import { Redis } from "@upstash/redis";
import crypto from "crypto";

const app = express();
app.use(cors());
app.use(express.json());

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

function now(req) {
  if (process.env.TEST_MODE === "1" && req.headers["x-test-now-ms"]) {
    return Number(req.headers["x-test-now-ms"]);
  }
  return Date.now();
}

app.get("/api/healthz", async (_, res) => {
  try {
    await redis.ping();
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false });
  }
});

app.post("/api/pastes", async (req, res) => {
  const { content, ttl_seconds, max_views } = req.body;

  if (!content || typeof content !== "string") {
    return res.status(400).json({ error: "Invalid content" });
  }
  if (ttl_seconds !== undefined && ttl_seconds < 1) {
    return res.status(400).json({ error: "Invalid ttl_seconds" });
  }
  if (max_views !== undefined && max_views < 1) {
    return res.status(400).json({ error: "Invalid max_views" });
  }

  const id = crypto.randomUUID();
  const expires_at = ttl_seconds ? now(req) + ttl_seconds * 1000 : null;

  await redis.set(`paste:${id}`, {
    content,
    expires_at,
    max_views: max_views ?? null,
    views: 0,
  });

  res.json({
    id,
    url: `${req.protocol}://${req.get("host")}/p/${id}`,
  });
});

app.get("/api/pastes/:id", async (req, res) => {
  const key = `paste:${req.params.id}`;
  const paste = await redis.get(key);

  if (!paste) return res.status(404).json({ error: "Not found" });
  if (paste.expires_at && now(req) > paste.expires_at) {
    return res.status(404).json({ error: "Expired" });
  }
  if (paste.max_views !== null && paste.views >= paste.max_views) {
    return res.status(404).json({ error: "View limit exceeded" });
  }

  paste.views += 1;
  await redis.set(key, paste);

  res.json({
    content: paste.content,
    remaining_views:
      paste.max_views === null ? null : paste.max_views - paste.views,
    expires_at: paste.expires_at
      ? new Date(paste.expires_at).toISOString()
      : null,
  });
});

app.get("/p/:id", async (req, res) => {
  const paste = await redis.get(`paste:${req.params.id}`);
  if (!paste) return res.sendStatus(404);
  if (paste.expires_at && now(req) > paste.expires_at) return res.sendStatus(404);
  if (paste.max_views !== null && paste.views >= paste.max_views) return res.sendStatus(404);

  const safe = paste.content.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  res.send(`<html><body><pre>${safe}</pre></body></html>`);
});

export default app;
