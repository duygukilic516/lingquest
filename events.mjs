import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "content-type, x-admin-key"
    }
  });

export default async (req) => {
  if (req.method === "OPTIONS") return json({ ok: true });
  if (req.method !== "GET") return json({ ok: false, error: "Method not allowed" }, 405);

  const expectedKey = process.env.LINGQUEST_ADMIN_KEY || "";
  if (expectedKey) {
    const url = new URL(req.url);
    const provided = req.headers.get("x-admin-key") || url.searchParams.get("key") || "";
    if (provided !== expectedKey) {
      return json({ ok: false, error: "Unauthorized" }, 401);
    }
  }

  const store = getStore("lingquest-shared-stats");
  const { blobs } = await store.list({ prefix: "sessions/" });

  const sessions = [];
  for (const blob of blobs) {
    try {
      const session = await store.get(blob.key, { type: "json" });
      if (session && session.id) sessions.push(session);
    } catch {
      // Skip malformed entries rather than breaking the dashboard.
    }
  }

  sessions.sort((a, b) => String(b.startedAt || "").localeCompare(String(a.startedAt || "")));

  return json({
    ok: true,
    count: sessions.length,
    sessions,
    generatedAt: new Date().toISOString()
  });
};
