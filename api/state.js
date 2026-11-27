import { Redis } from "@upstash/redis";

// Liest KV_REST_API_URL / KV_REST_API_TOKEN (oder UPSTASH_REDIS_REST_*),
// die die Upstash-Integration automatisch ins Vercel-Projekt setzt.
const redis = Redis.fromEnv();
const KEY = "black-december:opened";
const YEAR = 2026;

// Ist Türchen `day` in Wien schon freigeschaltet?
function unlocked(day) {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Vienna", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const g = (t) => +p.find((x) => x.type === t).value;
  const y = g("year"), m = g("month"), d = g("day");
  return y > YEAR || (y === YEAR && m === 12 && d >= day);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    // { "3": 1764720000000, ... }  -> Türchen: Zeitpunkt des ersten Öffnens
    const opened = (await redis.hgetall(KEY)) || {};
    return res.status(200).json({ opened });
  }

  if (req.method === "POST") {
    const day = Number(req.body?.day);
    if (!Number.isInteger(day) || day < 1 || day > 24) {
      return res.status(400).json({ error: "invalid day" });
    }
    if (!unlocked(day)) return res.status(403).json({ error: "locked" });
    await redis.hsetnx(KEY, String(day), Date.now()); // erstes Öffnen bleibt erhalten
    return res.status(204).end();
  }

  if (req.method === "DELETE") {
    // Zurücksetzen nach dem Testen: DELETE /api/state?key=DEIN_ADMIN_KEY
    if (!process.env.ADMIN_KEY || req.query.key !== process.env.ADMIN_KEY) {
      return res.status(401).json({ error: "unauthorized" });
    }
    await redis.del(KEY);
    return res.status(204).end();
  }

  res.setHeader("Allow", "GET, POST, DELETE");
  return res.status(405).end();
}
