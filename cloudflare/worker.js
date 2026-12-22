const ALLOWED_ORIGIN = "https://mhshafi446-dot.github.io";
const ADMIN_USERNAME = "ahrafi123";
const SESSION_LIFETIME_SECONDS = 4 * 60 * 60;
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
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}

async function signPayload(payloadPart, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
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
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const validSignature = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlDecodeBytes(parts[1]),
      encoder.encode(parts[0])
    );

    if (!validSignature) return null;

    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecodeBytes(parts[0])));
    const now = Math.floor(Date.now() / 1000);

    if (payload.sub !== ADMIN_USERNAME || payload.iss !== "proyash5-admin-auth" || !Number.isInteger(payload.exp) || payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return new Response("PROYAHH-5 admin authentication service is online.", {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }

    const origin = request.headers.get("Origin");
    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Forbidden origin.", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 20 || !env.AUTH_SIGNING_SECRET || env.AUTH_SIGNING_SECRET.length < 32 || !env.LOGIN_LIMITER) {
      return jsonResponse({ ok: false, error: "Authentication service is not fully configured." }, 503);
    }

    if (url.pathname === "/login" && request.method === "POST") {
      const ipAddress = request.headers.get("CF-Connecting-IP") || "unknown";
      const rateLimit = await env.LOGIN_LIMITER.limit({ key: "admin-login:" + ipAddress });

      if (!rateLimit.success) {
        return jsonResponse({ ok: false, error: "Too many login attempts. Please try again in a minute." }, 429);
      }

      const contentLength = Number(request.headers.get("Content-Length") || 0);
      if (contentLength > 4096) {
        return jsonResponse({ ok: false, error: "Request is too large." }, 413);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: "Invalid request." }, 400);
      }

      const loginData = body && typeof body === "object" ? body : {};
      const username = typeof loginData.username === "string" ? loginData.username : "";
      const password = typeof loginData.password === "string" ? loginData.password : "";

      if (
        !constantTimeEqual(username, ADMIN_USERNAME) ||
        !constantTimeEqual(password, env.ADMIN_PASSWORD)
      ) {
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
      const authorization = request.headers.get("Authorization") || "";
      const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      const session = await verifyToken(token, env.AUTH_SIGNING_SECRET);

      if (!session) {
        return jsonResponse({ ok: false, error: "Session is invalid or has expired." }, 401);
      }

      return jsonResponse({
        ok: true,
        username: ADMIN_USERNAME,
        expiresAt: session.exp * 1000
      });
    }

    return jsonResponse({ ok: false, error: "Not found." }, 404);
  }
};