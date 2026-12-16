import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";
import {
  extensionForMimeType,
  isAllowedPhotoUploadOrigin,
  normalizeSessionId,
  photoUploadCorsHeaders,
  verifyPhotoUploadChallenge,
} from "./security.ts";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES_PER_REQUEST = 5;
const MAX_UPLOADS_PER_HOUR = 20; // Rate limit: 20 uploads per IP per hour
const MAX_UPLOADS_PER_SESSION_PER_HOUR = 15; // Per-session cap to limit proxy rotation abuse

// Verify file content matches an allowed image type by inspecting magic bytes
async function verifyImageMagicBytes(file: File): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (head.length < 4) return false;
  // JPEG: FF D8 FF
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return true;
  // GIF: 47 49 46 38
  if (head[0] === 0x47 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x38) return true;
  // WEBP: RIFF....WEBP
  if (head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 &&
      head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50) return true;
  return false;
}

const handler = async (req: Request): Promise<Response> => {
  const origin = req.headers.get("origin");
  const corsHeaders = photoUploadCorsHeaders(origin);
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

  if (!isAllowedPhotoUploadOrigin(origin)) return reply({ error: "Origin not allowed." }, 403);

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!turnstileSecret) return reply({ error: "Photo uploads are temporarily unavailable." }, 503);

  const verified = await verifyPhotoUploadChallenge(
    req.headers.get("x-turnstile-token"),
    turnstileSecret,
    origin,
  );
  if (!verified) return reply({ error: "Verification failed or expired. Please verify and try again." }, 400);

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get client IP for rate limiting
    const clientIp = req.headers.get("cf-connecting-ip")?.trim() || "unknown";
    const sessionId = normalizeSessionId(req.headers.get("x-session-id"));

    // Rate limiting check
    const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
    const { count: uploadCount, error: countError } = await supabase
      .from("upload_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("ip_address", clientIp)
      .gte("created_at", oneHourAgo);

    if (countError) {
      console.error("Rate limit check error:", countError);
      // Continue with upload if rate limit check fails (fail open for usability)
    } else if (uploadCount !== null && uploadCount >= MAX_UPLOADS_PER_HOUR) {
      console.log("Photo upload rate limit exceeded.");
      return new Response(
        JSON.stringify({ 
          error: "Rate limit exceeded. Please try again later.",
          retryAfter: 3600 
        }),
        { 
          status: 429, 
          headers: { 
            ...corsHeaders, 
            "Content-Type": "application/json",
            "Retry-After": "3600"
          } 
        }
      );
    }

    // Per-session rate limiting (mitigates IP rotation/proxy abuse)
    const { count: sessionCount } = await supabase
      .from("upload_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("session_id", sessionId)
      .gte("created_at", oneHourAgo);

    if (sessionCount !== null && sessionCount >= MAX_UPLOADS_PER_SESSION_PER_HOUR) {
      console.log("Photo upload session rate limit exceeded.");
      return new Response(
        JSON.stringify({ error: "Rate limit exceeded. Please try again later.", retryAfter: 3600 }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "3600" } }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    console.log(`Processing ${files.length} file(s)`);

    if (!files || files.length === 0) {
      return new Response(
        JSON.stringify({ error: "No files provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (files.length > MAX_FILES_PER_REQUEST) {
      return new Response(
        JSON.stringify({ error: `Maximum ${MAX_FILES_PER_REQUEST} files allowed per request` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const uploadedUrls: string[] = [];
    const errors: string[] = [];

    for (const file of files) {
      // Validate file type server-side
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.`);
        console.log(`Rejected file ${file.name}: invalid type ${file.type}`);
        continue;
      }

      // Validate file size server-side
      if (file.size > MAX_SIZE) {
        errors.push(`${file.name}: File too large. Maximum size is 5MB.`);
        console.log(`Rejected file ${file.name}: size ${file.size} exceeds limit`);
        continue;
      }

      // Verify the file is actually an image by checking magic bytes
      // (Content-Type header alone is spoofable)
      const isRealImage = await verifyImageMagicBytes(file);
      if (!isRealImage) {
        errors.push(`${file.name}: File contents do not match a supported image format.`);
        console.log(`Rejected file ${file.name}: magic byte mismatch`);
        continue;
      }

      // Generate unique filename with session prefix for organization
      const fileExt = extensionForMimeType(file.type);
      if (!fileExt) {
        errors.push(`${file.name}: Invalid file type.`);
        continue;
      }
      const fileName = `${sessionId}/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;

      // Upload to storage using service role (bypasses client RLS)
      const { data, error } = await supabase.storage
        .from("scrap-photos")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        console.error(`Upload error for ${file.name}:`, error);
        errors.push(`${file.name}: Upload failed`);
        continue;
      }

      // Get signed URL (bucket is now private for security)
      const { data: urlData, error: signError } = await supabase.storage
        .from("scrap-photos")
        .createSignedUrl(data.path, 7200); // 2 hours validity

      if (signError || !urlData) {
        console.error(`Failed to create signed URL for ${file.name}:`, signError);
        errors.push(`${file.name}: Failed to create access URL`);
        continue;
      }

      uploadedUrls.push(urlData.signedUrl);
      console.log("Photo uploaded successfully.");

      // Record upload for rate limiting
      await supabase
        .from("upload_rate_limits")
        .insert({
          ip_address: clientIp,
          session_id: sessionId
        });
    }

    // Cleanup old rate limit records periodically (1% chance per request)
    if (Math.random() < 0.01) {
      console.log("Running periodic rate limit cleanup");
      await supabase.rpc("cleanup_old_rate_limits");
    }

    return new Response(
      JSON.stringify({
        urls: uploadedUrls,
        errors: errors.length > 0 ? errors : undefined,
        uploaded: uploadedUrls.length,
        failed: errors.length,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Upload handler error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
