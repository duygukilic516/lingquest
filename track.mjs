import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type, x-admin-key"
    }
  });

const safeSessionPatch = (value) => {
  const patch = value && typeof value === "object" ? value : {};
  const copy = {};
  for (const [key, val] of Object.entries(patch)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    copy[key] = val;
  }
  return copy;
};

export default async (req) => {
  if (req.method === "OPTIONS") return json({ ok: true });
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405);

  let body = {};
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Invalid JSON body" }, 400);
  }

  const eventType = String(body.eventType || "event").slice(0, 80);
  let sessionId = String(body.sessionId || "").slice(0, 140).replace(/[^a-zA-Z0-9_-]/g, "");
  if (!sessionId) {
    sessionId = "s_" + Date.now() + "_" + Math.random().toString(16).slice(2);
  }

  const now = new Date().toISOString();
  const store = getStore("lingquest-shared-stats");
  const sessionKey = `sessions/${sessionId}.json`;
  const eventKey = `events/${now}_${sessionId}_${eventType}.json`;

  let existing = {};
  try {
    existing = (await store.get(sessionKey, { type: "json" })) || {};
  } catch {
    existing = {};
  }

  const patch = safeSessionPatch(body.patch);
  const startedAt = existing.startedAt || patch.startedAt || now;

  const session = {
    ...existing,
    id: sessionId,
    startedAt,
    updatedAt: now,
    lastEventType: eventType,
    ...patch
  };

  // Keep transcript arrays from growing without bound.
  if (Array.isArray(session.transcripts) && session.transcripts.length > 20) {
    session.transcripts = session.transcripts.slice(-20);
  }

  await store.set(sessionKey, JSON.stringify(session), {
    metadata: {
      sessionId,
      eventType,
      updatedAt: now
    }
  });

  await store.set(eventKey, JSON.stringify({
    sessionId,
    eventType,
    patch,
    receivedAt: now
  }), {
    metadata: {
      sessionId,
      eventType,
      receivedAt: now
    }
  });

  return json({ ok: true, sessionId, stored: true });
};
