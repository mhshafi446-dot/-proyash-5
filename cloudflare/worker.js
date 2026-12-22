const ALLOWED_ORIGIN = "https://mhshafi446-dot.github.io";
const ADMIN_USERNAME = "ahrafi123";
const SESSION_LIFETIME_SECONDS = 4 * 60 * 60;
const MAX_PHOTO_SIZE = 6 * 1024 * 1024;
const encoder = new TextEncoder();

function base64UrlEncodeBytes(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlEncodeText(value) {
  return base64UrlEncodeBytes(encoder.encode(value));
}
function base64UrlDecodeBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
function constantTimeEqual(leftValue, rightValue) {
  const left = encoder.encode(String(leftValue ?? ""));
  const right = encoder.encode(String(rightValue ?? ""));
  const length = Math.max(left.length, right.length);
  let difference = left.length ^ right.length;
  for (let index = 0; index < length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "Pragma": "no-cache",
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}
function corsOptionsResponse() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}
async function signPayload(payloadPart, secret) {
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadPart));
  return base64UrlEncodeBytes(new Uint8Array(signature));
}
async function verifyToken(token, secret) {
  if (typeof token !== "string" || token.length > 4096) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  try {
    const key = await crypto.subtle.importKey(
      "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
    );
    const validSignature = await crypto.subtle.verify(
      "HMAC", key, base64UrlDecodeBytes(parts[1]), encoder.encode(parts[0])
    );
    if (!validSignature) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecodeBytes(parts[0])));
    const now = Math.floor(Date.now() / 1000);
    if (
      payload.sub !== ADMIN_USERNAME ||
      payload.iss !== "proyash5-admin-auth" ||
      !Number.isInteger(payload.exp) ||
      payload.exp <= now
    ) return null;
    return payload;
  } catch {
    return null;
  }
}
function supabaseBase(env) {
  return String(env.SUPABASE_URL || "").replace(/\/+$/, "");
}
async function supabaseRequest(env, path, init = {}) {
  if (!supabaseBase(env) || !env.SUPABASE_SECRET_KEY) {
    throw new Error("Supabase content storage is not configured.");
  }
  const headers = new Headers(init.headers || {});
  headers.set("apikey", env.SUPABASE_SECRET_KEY);
  return fetch(supabaseBase(env) + path, { ...init, headers });
}
async function safeResponseJson(response) {
  try { return await response.json(); } catch { return null; }
}
function youtubeVideoId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] || "";
    else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      id = url.searchParams.get("v") || "";
      if (!id) {
        const parts = url.pathname.split("/").filter(Boolean);
        if (parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live") id = parts[1] || "";
      }
    } else return "";
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}
function encodedObjectPath(path) {
  return path.split("/").map(encodeURIComponent).join("/");
}
async function requireAdmin(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  return verifyToken(token, env.AUTH_SIGNING_SECRET);
}
async function publicContent(env) {
  const response = await supabaseRequest(
    env,
    "/rest/v1/admin_content?select=id,kind,title,description,storage_path,video_url,created_at&order=created_at.desc&limit=100",
    { method: "GET" }
  );
  const data = await safeResponseJson(response);
  if (!response.ok || !Array.isArray(data)) {
    throw new Error("Could not read published content from Supabase.");
  }
  const base = supabaseBase(env);
  return data.map((item) => ({
    ...item,
    media_url: item.storage_path
      ? base + "/storage/v1/object/public/admin-media/" + encodedObjectPath(item.storage_path)
      : null
  }));
}
async function createAdminContent(request, env) {
  const type = request.headers.get("Content-Type") || "";
  let kind = "";
  let title = "";
  let description = "";
  let row = null;
  let storagePath = null;

  if (type.includes("multipart/form-data")) {
    const form = await request.formData();
    kind = String(form.get("kind") || "");
    title = String(form.get("title") || "").trim();
    description = String(form.get("description") || "").trim();
    const file = form.get("file");
    if (kind !== "photo") return jsonResponse({ ok: false, error: "Unsupported upload type." }, 400);
    if (!title || title.length > 120) return jsonResponse({ ok: false, error: "Photo title must be 1–120 characters." }, 400);
    if (!file || typeof file.arrayBuffer !== "function") return jsonResponse({ ok: false, error: "Choose a photo first." }, 400);
    if (file.size < 1 || file.size > MAX_PHOTO_SIZE) return jsonResponse({ ok: false, error: "Photo must be no larger than 6 MB." }, 413);

    const extensionByType = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
      "image/avif": "avif"
    };
    const extension = extensionByType[String(file.type || "").toLowerCase()];
    if (!extension) return jsonResponse({ ok: false, error: "Use JPG, PNG, WEBP, GIF or AVIF." }, 415);

    storagePath = "official/" + crypto.randomUUID() + "." + extension;
    const uploadResponse = await supabaseRequest(
      env,
      "/storage/v1/object/admin-media/" + encodedObjectPath(storagePath),
      {
        method: "POST",
        headers: {
          "Content-Type": file.type,
          "Cache-Control": "public, max-age=300",
          "x-upsert": "false"
        },
        body: await file.arrayBuffer()
      }
    );
    if (!uploadResponse.ok) {
      const details = await uploadResponse.text();
      console.error("Supabase photo upload failed:", details.slice(0, 500));
      return jsonResponse({ ok: false, error: "The photo could not be saved to storage." }, 502);
    }
    row = { kind: "photo", title, description: description.slice(0, 500), storage_path: storagePath, video_url: null };
  } else {
    let body;
    try { body = await request.json(); } catch {
      return jsonResponse({ ok: false, error: "Invalid request body." }, 400);
    }
    kind = String(body?.kind || "");
    title = String(body?.title || "").trim();
    description = String(body?.description || "").trim();
    if (!title || title.length > 120) return jsonResponse({ ok: false, error: "Title must be 1–120 characters." }, 400);
    if (description.length > 5000) return jsonResponse({ ok: false, error: "Description is too long (maximum 5,000 characters)." }, 400);

    if (kind === "video") {
      const videoUrl = String(body?.video_url || "").trim();
      if (!youtubeVideoId(videoUrl)) return jsonResponse({ ok: false, error: "Enter a valid YouTube video URL." }, 400);
      row = { kind: "video", title, description, storage_path: null, video_url: videoUrl };
    } else if (kind === "notice") {
      if (!description) return jsonResponse({ ok: false, error: "Write the notice text before publishing." }, 400);
      row = { kind: "notice", title, description, storage_path: null, video_url: null };
    } else {
      return jsonResponse({ ok: false, error: "Unsupported content type." }, 400);
    }
  }

  const insertResponse = await supabaseRequest(env, "/rest/v1/admin_content", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Prefer": "return=representation" },
    body: JSON.stringify(row)
  });
  const inserted = await safeResponseJson(insertResponse);
  if (!insertResponse.ok || !Array.isArray(inserted) || !inserted[0]) {
    if (storagePath) {
      try {
        await supabaseRequest(env, "/storage/v1/object/admin-media", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prefixes: [storagePath] })
        });
      } catch (cleanupError) {
        console.warn("Could not remove an incomplete photo upload:", cleanupError);
      }
    }
    console.error("Supabase content insert failed:", JSON.stringify(inserted).slice(0, 500));
    return jsonResponse({ ok: false, error: "The content could not be published. Check the Supabase setup." }, 502);
  }
  return jsonResponse({ ok: true, item: inserted[0] }, 201);
}
async function deleteAdminContent(url, env) {
  const id = url.searchParams.get("id") || "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return jsonResponse({ ok: false, error: "Invalid content ID." }, 400);
  }
  const response = await supabaseRequest(
    env,
    "/rest/v1/admin_content?id=eq." + encodeURIComponent(id) + "&select=id,storage_path",
    { method: "DELETE", headers: { "Prefer": "return=representation" } }
  );
  const deleted = await safeResponseJson(response);
  if (!response.ok) {
    console.error("Supabase content delete failed:", JSON.stringify(deleted).slice(0, 500));
    return jsonResponse({ ok: false, error: "Could not delete this item." }, 502);
  }
  if (!Array.isArray(deleted) || !deleted.length) {
    return jsonResponse({ ok: false, error: "This item was already deleted or does not exist." }, 404);
  }
  const storagePath = deleted[0].storage_path;
  if (storagePath) {
    const storageDelete = await supabaseRequest(env, "/storage/v1/object/admin-media", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: [storagePath] })
    });
    if (!storageDelete.ok) console.warn("The content row was deleted, but its photo object could not be removed.");
  }
  return jsonResponse({ ok: true });
}


const CONTENT_RETENTION_MS = 15 * 24 * 60 * 60 * 1000;
const CLEANUP_BATCH_SIZE = 500;

async function findExpiredRows(env, table, cutoff, filters = {}, select = "id,storage_path") {
  const query = new URLSearchParams({
    select,
    created_at: "lt." + cutoff,
    order: "created_at.asc",
    limit: String(CLEANUP_BATCH_SIZE),
    ...filters
  });
  const response = await supabaseRequest(env, "/rest/v1/" + table + "?" + query.toString(), {
    method: "GET"
  });
  const rows = await safeResponseJson(response);
  if (!response.ok || !Array.isArray(rows)) {
    throw new Error("Could not find expired rows in " + table + ".");
  }
  return rows;
}

async function removeExpiredFiles(env, bucket, rows) {
  const paths = rows.map((row) => row.storage_path).filter(Boolean);
  if (!paths.length) return true;
  const response = await supabaseRequest(env, "/storage/v1/object/" + bucket, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: paths })
  });
  if (!response.ok) {
    const details = await response.text();
    console.error("Expired-file cleanup failed for bucket " + bucket + ":", details.slice(0, 500));
    return false;
  }
  return true;
}

async function deleteRowsById(env, table, rows) {
  if (!rows.length) return 0;
  const filter = "in.(" + rows.map((row) => row.id).join(",") + ")";
  const response = await supabaseRequest(
    env,
    "/rest/v1/" + table + "?id=" + encodeURIComponent(filter),
    { method: "DELETE", headers: { "Prefer": "return=minimal" } }
  );
  if (!response.ok) {
    const details = await response.text();
    console.error("Expired-row cleanup failed for table " + table + ":", details.slice(0, 500));
    return 0;
  }
  return rows.length;
}

async function cleanupExpiredContent(env) {
  if (!supabaseBase(env) || !env.SUPABASE_SECRET_KEY) {
    throw new Error("Supabase server credentials are not configured for scheduled cleanup.");
  }
  const cutoff = new Date(Date.now() - CONTENT_RETENTION_MS).toISOString();
  const summary = {
    cutoff,
    adminVideos: 0,
    adminNotices: 0,
    studyNotes: 0
  };

  // Only administrator video entries and notices expire. Admin-curated photos
  // are deliberately excluded from this query and are never touched by cleanup.
  const adminRows = await findExpiredRows(
    env,
    "admin_content",
    cutoff,
    { kind: "in.(video,notice)" },
    "id,storage_path,kind"
  );
  const adminFilesOk = await removeExpiredFiles(
    env,
    "admin-media",
    adminRows.filter((row) => row.storage_path)
  );
  const adminRowsToDelete = adminFilesOk
    ? adminRows
    : adminRows.filter((row) => !row.storage_path);
  const deletedAdminRows = await deleteRowsById(env, "admin_content", adminRowsToDelete);
  summary.adminVideos = adminRowsToDelete.filter((row) => row.kind === "video").length;
  summary.adminNotices = adminRowsToDelete.filter((row) => row.kind === "notice").length;
  if (deletedAdminRows !== adminRowsToDelete.length) {
    summary.adminVideos = 0;
    summary.adminNotices = 0;
  }

  // Public Study Notes expire after 15 days. Remove their Storage objects first;
  // if Storage deletion fails, retain the database rows so the files remain linked.
  const studyRows = await findExpiredRows(env, "study_notes", cutoff);
  const studyFilesOk = await removeExpiredFiles(env, "study-notes", studyRows);
  if (studyFilesOk) {
    summary.studyNotes = await deleteRowsById(env, "study_notes", studyRows);
  }

  // Community photos and admin-curated photos are intentionally retained.
  // Course PDFs and other permanent course materials are outside this cleanup.
  return summary;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return new Response("PROYAHH-5 admin service is online.", {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }

    if (request.headers.get("Origin") !== ALLOWED_ORIGIN) {
      return new Response("Forbidden origin.", { status: 403 });
    }
    if (request.method === "OPTIONS") return corsOptionsResponse();

    if (
      !env.ADMIN_PASSWORD ||
      env.ADMIN_PASSWORD.length < 20 ||
      !env.AUTH_SIGNING_SECRET ||
      env.AUTH_SIGNING_SECRET.length < 32 ||
      !env.LOGIN_LIMITER
    ) {
      return jsonResponse({ ok: false, error: "Authentication service is not fully configured." }, 503);
    }

    if (url.pathname === "/login" && request.method === "POST") {
      const ipAddress = request.headers.get("CF-Connecting-IP") || "unknown";
      const rateLimit = await env.LOGIN_LIMITER.limit({ key: "admin-login:" + ipAddress });
      if (!rateLimit.success) {
        return jsonResponse({ ok: false, error: "Too many login attempts. Please try again in a minute." }, 429);
      }

      const contentLength = Number(request.headers.get("Content-Length") || 0);
      if (contentLength > 4096) return jsonResponse({ ok: false, error: "Request is too large." }, 413);

      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ ok: false, error: "Invalid request." }, 400);
      }
      const loginData = body && typeof body === "object" ? body : {};
      const username = typeof loginData.username === "string" ? loginData.username : "";
      const password = typeof loginData.password === "string" ? loginData.password : "";
      if (!constantTimeEqual(username, ADMIN_USERNAME) || !constantTimeEqual(password, env.ADMIN_PASSWORD)) {
        return jsonResponse({ ok: false, error: "Incorrect username or password." }, 401);
      }

      const now = Math.floor(Date.now() / 1000);
      const payload = {
        sub: ADMIN_USERNAME,
        iat: now,
        exp: now + SESSION_LIFETIME_SECONDS,
        iss: "proyash5-admin-auth"
      };
      const payloadPart = base64UrlEncodeText(JSON.stringify(payload));
      const signaturePart = await signPayload(payloadPart, env.AUTH_SIGNING_SECRET);
      return jsonResponse({
        ok: true,
        token: payloadPart + "." + signaturePart,
        username: ADMIN_USERNAME,
        expiresAt: (now + SESSION_LIFETIME_SECONDS) * 1000
      });
    }

    if (url.pathname === "/verify" && request.method === "POST") {
      const session = await requireAdmin(request, env);
      if (!session) return jsonResponse({ ok: false, error: "Session is invalid or has expired." }, 401);
      return jsonResponse({ ok: true, username: ADMIN_USERNAME, expiresAt: session.exp * 1000 });
    }

    if (url.pathname === "/content" && request.method === "GET") {
      try {
        const items = await publicContent(env);
        return jsonResponse({ ok: true, items });
      } catch (error) {
        console.error("Public content read failed:", error);
        return jsonResponse({ ok: false, error: "Published content is temporarily unavailable." }, 503);
      }
    }

    if (url.pathname === "/admin/content" && request.method === "POST") {
      const session = await requireAdmin(request, env);
      if (!session) return jsonResponse({ ok: false, error: "Administrator session is invalid or has expired." }, 401);
      try {
        return await createAdminContent(request, env);
      } catch (error) {
        console.error("Admin content publish failed:", error);
        return jsonResponse({ ok: false, error: "Publishing failed. Check the storage and database setup." }, 500);
      }
    }

    if (url.pathname === "/admin/content" && request.method === "DELETE") {
      const session = await requireAdmin(request, env);
      if (!session) return jsonResponse({ ok: false, error: "Administrator session is invalid or has expired." }, 401);
      try {
        return await deleteAdminContent(url, env);
      } catch (error) {
        console.error("Admin content delete failed:", error);
        return jsonResponse({ ok: false, error: "Delete failed. Check the storage and database setup." }, 500);
      }
    }

    return jsonResponse({ ok: false, error: "Not found." }, 404);
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil((async () => {
      try {
        const summary = await cleanupExpiredContent(env);
        console.log("PROYASH-5 15-day cleanup completed:", JSON.stringify(summary));
      } catch (error) {
        console.error("PROYASH-5 scheduled cleanup failed:", error);
      }
    })());
  }
};