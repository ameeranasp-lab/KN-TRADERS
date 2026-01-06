import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-session-id",
};

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES_PER_REQUEST = 5;

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const sessionId = req.headers.get("x-session-id") || crypto.randomUUID();

    console.log(`Upload request received: ${files.length} file(s), session: ${sessionId}`);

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

    // Initialize Supabase with service role for storage access
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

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

      // Generate unique filename with session prefix for organization
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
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

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("scrap-photos")
        .getPublicUrl(data.path);

      uploadedUrls.push(urlData.publicUrl);
      console.log(`Successfully uploaded: ${fileName}`);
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
