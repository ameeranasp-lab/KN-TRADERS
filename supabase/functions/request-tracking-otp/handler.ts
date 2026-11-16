import {
  boundedJson,
  cors,
  idPattern,
  object,
  referencePattern,
  reply,
  requestOrigin,
  rpc,
  type Runtime,
} from "../_shared/requestRuntime.ts";

type Method = "email" | "sms";
type Language = "en" | "hi" | "ml";
type OtpRuntime = Runtime & { waitUntil: (task: Promise<void>) => void };
type Context = { workspaceId: string; method?: Method };

function code() {
  const random = new Uint32Array(1);
  // Rejection sampling keeps all six-digit values equally likely.
  do {
    crypto.getRandomValues(random);
  } while (random[0] >= 4294800000);
  return String(100000 + random[0] % 900000);
}

async function hashCode(
  secret: string,
  origin: string,
  workspace: string,
  reference: string,
  challenge: string,
  method: Method,
  value: string,
) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const input = JSON.stringify([
    "reference-tracking-otp:v1",
    origin,
    workspace,
    reference,
    challenge,
    method,
    value,
  ]);
  const hash = await crypto.subtle.sign("HMAC", key, encoder.encode(input));
  return Array.from(
    new Uint8Array(hash),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function context(
  deps: Runtime,
  origin: string,
  reference: string,
  challenge: string | null,
): Promise<Context | null> {
  const response = await rpc(deps, "reference_tracking_otp_context", {
    p_origin: origin,
    p_reference: reference,
    p_challenge: challenge,
  });
  const result: unknown = await response.json();
  if (
    !response.ok || !object(result) || typeof result.workspaceId !== "string" ||
    !idPattern.test(result.workspaceId)
  ) return null;
  return {
    workspaceId: result.workspaceId,
    ...(result.method === "email" || result.method === "sms"
      ? { method: result.method }
      : {}),
  };
}

function providerConfigured(deps: Runtime, method: Method) {
  if (method === "email") {
    const from = deps.env("TRACKING_FROM_EMAIL") || "";
    return Boolean(
      deps.env("RESEND_API_KEY") && from && from.length <= 320 &&
        !/[\r\n]/.test(from) && !/@resend\.dev\b/i.test(from),
    );
  }
  return /^AC[0-9a-f]{32}$/i.test(deps.env("TWILIO_ACCOUNT_SID") || "") &&
    Boolean(deps.env("TWILIO_AUTH_TOKEN")) &&
    /^MG[0-9a-f]{32}$/i.test(deps.env("TWILIO_MESSAGING_SERVICE_SID") || "");
}

function messages(language: Language, value: string) {
  return {
    en: {
      subject: "Your KN TRADERS tracking code",
      email:
        `Your KN TRADERS tracking code is ${value}. It expires in 10 minutes and works once. Do not share it. If you did not request it, ignore this message.`,
      sms:
        `Your KN TRADERS tracking code is ${value}. Valid for 10 minutes and one use. Do not share it.`,
    },
    hi: {
      subject: "आपका KN TRADERS ट्रैकिंग कोड",
      email:
        `आपका KN TRADERS ट्रैकिंग कोड ${value} है। यह 10 मिनट तक मान्य है और केवल एक बार उपयोग किया जा सकता है। इसे किसी से साझा न करें। यदि आपने अनुरोध नहीं किया है, तो इस संदेश को अनदेखा करें।`,
      sms:
        `आपका KN TRADERS ट्रैकिंग कोड ${value} है। 10 मिनट तक मान्य, केवल एक बार उपयोग करें। किसी से साझा न करें।`,
    },
    ml: {
      subject: "നിങ്ങളുടെ KN TRADERS ട്രാക്കിംഗ് കോഡ്",
      email:
        `നിങ്ങളുടെ KN TRADERS ട്രാക്കിംഗ് കോഡ് ${value} ആണ്. ഇത് 10 മിനിറ്റുവരെ സാധുവാണ്; ഒരിക്കൽ മാത്രം ഉപയോഗിക്കാം. മറ്റാരുമായും പങ്കിടരുത്. നിങ്ങൾ ആവശ്യപ്പെട്ടിട്ടില്ലെങ്കിൽ ഈ സന്ദേശം അവഗണിക്കുക.`,
      sms:
        `നിങ്ങളുടെ KN TRADERS ട്രാക്കിംഗ് കോഡ് ${value} ആണ്. 10 മിനിറ്റ് വരെ സാധുവാണ്. ഒരിക്കൽ മാത്രം ഉപയോഗിക്കാം. മറ്റാരുമായും പങ്കിടരുത്.`,
    },
  }[language];
}

async function deliver(
  deps: Runtime,
  method: Method,
  destination: string,
  challenge: string,
  value: string,
  language: Language,
) {
  const message = messages(language, value);
  if (method === "email") {
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination) ||
      destination.length > 254
    ) return false;
    const response = await deps.fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${deps.env("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `reference-tracking-${challenge}`,
      },
      body: JSON.stringify({
        from: deps.env("TRACKING_FROM_EMAIL"),
        to: [destination],
        subject: message.subject,
        text: message.email,
      }),
      signal: AbortSignal.timeout(8000),
    });
    const receipt = await response.json();
    return response.ok && typeof receipt.id === "string" &&
      receipt.id.length > 0;
  }
  if (!/^\+[1-9][0-9]{7,14}$/.test(destination)) return false;
  const account = deps.env("TWILIO_ACCOUNT_SID")!;
  const response = await deps.fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${account}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${
          btoa(`${account}:${deps.env("TWILIO_AUTH_TOKEN")}`)
        }`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: destination,
        MessagingServiceSid: deps.env("TWILIO_MESSAGING_SERVICE_SID")!,
        Body: message.sms,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  const receipt = await response.json();
  return response.ok && /^SM[0-9a-f]{32}$/i.test(receipt.sid || "") &&
    ["accepted", "queued", "sending", "sent", "delivered"].includes(
      receipt.status,
    );
}

async function sendCode(
  deps: Runtime,
  secret: string,
  origin: string,
  reference: string,
  method: Method,
  challenge: string,
  language: Language,
) {
  let reserved = false;
  const finish = (accepted: boolean) =>
    rpc(deps, "finish_reference_tracking_otp", {
      p_origin: origin,
      p_reference: reference,
      p_challenge: challenge,
      p_accepted: accepted,
    });
  try {
    const target = await context(deps, origin, reference, null);
    if (!target) return;
    const value = code();
    const reservation = await rpc(deps, "begin_reference_tracking_otp", {
      p_origin: origin,
      p_reference: reference,
      p_workspace: target.workspaceId,
      p_challenge: challenge,
      p_method: method,
      p_code_hash: await hashCode(
        secret,
        origin,
        target.workspaceId,
        reference,
        challenge,
        method,
        value,
      ),
    });
    const result: unknown = await reservation.json();
    if (
      !reservation.ok || !object(result) || result.method !== method ||
      typeof result.destination !== "string"
    ) return;
    reserved = true;
    const accepted = await deliver(
      deps,
      method,
      result.destination,
      challenge,
      value,
      language,
    );
    const saved = await finish(accepted);
    if (accepted && (!saved.ok || await saved.json() !== true)) {
      await finish(false);
    }
  } catch {
    // The row remains unusable until provider acceptance is durably recorded.
    // Invalidate known reservations on any uncertain provider/storage outcome.
    if (reserved) {
      try {
        await finish(false);
      } catch { /* Unaccepted rows cannot verify. */ }
    }
  }
}

export function createReferenceTrackingOtpHandler(deps: OtpRuntime) {
  return async (req: Request): Promise<Response> => {
    const origin = requestOrigin(deps, req), headers = cors(origin || "null");
    const send = (body: unknown, status = 200) => reply(headers, body, status);
    if (!origin) return send({ error: "origin_not_allowed" }, 403);
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (req.method !== "POST") {
      return send({ error: "method_not_allowed" }, 405);
    }
    const secret = deps.env("TRACKING_OTP_SECRET") || "";
    if (
      deps.env("REQUEST_TRACKING_OTP_ENABLED") !== "true" ||
      secret.length < 32 || !deps.env("SUPABASE_URL") ||
      !deps.env("SUPABASE_SERVICE_ROLE_KEY")
    ) return send({ error: "tracking_verification_unavailable" }, 503);
    try {
      let raw: unknown;
      try {
        raw = await boundedJson(req, 4000);
      } catch {
        return send({ error: "invalid_input" }, 400);
      }
      if (
        !object(raw) || typeof raw.reference !== "string" ||
        !referencePattern.test(raw.reference) ||
        !["send", "verify"].includes(String(raw.action))
      ) return send({ error: "invalid_input" }, 400);
      if (raw.action === "send") {
        if (raw.method !== "email" && raw.method !== "sms") {
          return send({ error: "invalid_input" }, 400);
        }
        const language = raw.language ?? "en";
        if (language !== "en" && language !== "hi" && language !== "ml") {
          return send({ error: "invalid_input" }, 400);
        }
        const captchaSecret = deps.env("TURNSTILE_SECRET_KEY");
        if (!captchaSecret || !providerConfigured(deps, raw.method)) {
          return send({ error: "tracking_verification_unavailable" }, 503);
        }
        if (
          typeof raw.turnstileToken !== "string" || !raw.turnstileToken ||
          raw.turnstileToken.length > 2048
        ) return send({ error: "verification_required" }, 400);
        const verification = await deps.fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              secret: captchaSecret,
              response: raw.turnstileToken,
            }),
            signal: AbortSignal.timeout(8000),
          },
        );
        const result = await verification.json();
        if (
          !verification.ok || result.success !== true ||
          result.hostname !== new URL(origin).hostname ||
          result.action !== "request_tracking"
        ) return send({ error: "verification_failed" }, 400);
        const challengeId = crypto.randomUUID();
        // Respond before lookup/provider latency can reveal whether a reference exists.
        // accepted means the request was accepted, never that a message was delivered.
        deps.waitUntil(
          sendCode(
            deps,
            secret,
            origin,
            raw.reference,
            raw.method,
            challengeId,
            language,
          ),
        );
        return send({ accepted: true, challengeId });
      }
      if (
        typeof raw.challengeId !== "string" ||
        !idPattern.test(raw.challengeId) || typeof raw.code !== "string" ||
        !/^[0-9]{6}$/.test(raw.code)
      ) return send({ error: "invalid_or_expired_code" }, 400);
      const target = await context(
        deps,
        origin,
        raw.reference,
        raw.challengeId,
      );
      if (!target?.method) {
        return send({ error: "invalid_or_expired_code" }, 400);
      }
      const response = await rpc(deps, "verify_reference_tracking_otp", {
        p_origin: origin,
        p_reference: raw.reference,
        p_workspace: target.workspaceId,
        p_challenge: raw.challengeId,
        p_code_hash: await hashCode(
          secret,
          origin,
          target.workspaceId,
          raw.reference,
          raw.challengeId,
          target.method,
          raw.code,
        ),
      });
      const request: unknown = await response.json();
      if (!response.ok) {
        return send({ error: "tracking_verification_unavailable" }, 503);
      }
      if (!object(request)) {
        return send({ error: "invalid_or_expired_code" }, 400);
      }
      return send({ request });
    } catch {
      return send({ error: "tracking_verification_unavailable" }, 503);
    }
  };
}
