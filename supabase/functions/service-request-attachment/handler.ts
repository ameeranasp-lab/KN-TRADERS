import {
  cors,
  idPattern,
  referencePattern,
  reply,
  requestOrigin,
  rpc,
  secretPattern,
  type Runtime,
} from "../_shared/requestRuntime.ts";
import { db, serverHeaders } from "../_shared/pushGateway.ts";
export function fileExtension(
  bytes: Uint8Array,
  mime: string,
  kind: string,
): string | null {
  if (kind === "photo") {
    if (
      mime === "image/jpeg" &&
      bytes[0] === 255 &&
      bytes[1] === 216 &&
      bytes[2] === 255
    )
      return "jpg";
    if (
      mime === "image/png" &&
      [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)
    )
      return "png";
    if (
      mime === "image/webp" &&
      new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP"
    )
      return "webp";
  }
  if (kind === "inventory") {
    if (
      mime === "application/pdf" &&
      new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-"
    )
      return "pdf";
    if (
      (mime === "text/csv" || mime === "application/vnd.ms-excel") &&
      !bytes.includes(0)
    ) {
      try {
        const content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        if (
          content.trim() &&
          !/^\s*(?:<|#!)/.test(content) &&
          content.includes(",")
        )
          return "csv";
      } catch {
        /* Non-UTF8 is not supported. */
      }
    }
  }
  return null;
}
export function createAttachmentHandler(deps: Runtime) {
  return async (req: Request) => {
    const origin = requestOrigin(deps, req),
      headers = cors(origin || "null"),
      send = (body: unknown, status = 200) => reply(headers, body, status);
    if (!origin) return send({ error: "origin_not_allowed" }, 403);
    if (req.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (req.method !== "POST")
      return send({ error: "method_not_allowed" }, 405);
    if (deps.env("SERVICE_REQUESTS_ENABLED") !== "true")
      return send({ error: "not_configured" }, 503);
    try {
      // Bound the actual stream, including omitted or dishonest Content-Length.
      const reader = req.body?.getReader();
      if (!reader) return send({ error: "invalid_file" }, 400);
      const parts: Uint8Array[] = [];
      let size = 0;
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.length;
        if (size > 5242880 + 12000) {
          await reader.cancel();
          return send({ error: "file_too_large" }, 413);
        }
        parts.push(part.value);
      }
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (const part of parts) {
        bytes.set(part, offset);
        offset += part.length;
      }
      const form = await new Response(bytes, {
        headers: { "Content-Type": req.headers.get("content-type") || "" },
      }).formData();
      const reference = form.get("reference"),
        secret = form.get("secret"),
        uploadId = form.get("uploadId"),
        kind = form.get("kind"),
        file = form.get("file");
      if (
        typeof reference !== "string" ||
        !referencePattern.test(reference) ||
        typeof secret !== "string" ||
        !secretPattern.test(secret) ||
        typeof uploadId !== "string" ||
        !idPattern.test(uploadId) ||
        typeof kind !== "string" ||
        !["photo", "inventory"].includes(kind) ||
        !(file instanceof File) ||
        file.size < 1 ||
        file.size > 5242880
      )
        return send({ error: "invalid_file" }, 400);
      const content = new Uint8Array(await file.arrayBuffer()),
        extension = fileExtension(content, file.type, kind);
      if (!extension) return send({ error: "unsupported_file" }, 400);
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", content)),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join("");
      const name =
        file.name.replace(/[\u0000-\u001f\u007f/\\]/g, "").slice(0, 150) ||
        `attachment.${extension}`;
      const reserve = await rpc(deps, "reserve_request_attachment", {
        p_origin: origin,
        p_reference: reference,
        p_secret_hash: await deps.digest(secret),
        p_upload_key: uploadId,
        p_kind: kind,
        p_file_name: name,
        p_size: file.size,
        p_content_hash: hash,
        p_extension: extension,
      });
      const attachment = await reserve.json();
      if (!reserve.ok)
        return send(
          {
            error:
              attachment.message === "file_limit"
                ? "file_limit"
                : "upload_not_confirmed",
          },
          409,
        );
      if (!attachment.uploaded) {
        const type = extension === "csv" ? "text/csv" : file.type;
        const uploaded = await deps.fetch(
          `${deps.env("SUPABASE_URL")}/storage/v1/object/request-files/${attachment.objectPath}`,
          {
            method: "POST",
            signal: AbortSignal.timeout(20000),
            headers: {
              ...serverHeaders(deps),
              "Content-Type": type,
              "x-upsert": "false",
            },
            body: content,
          },
        );
        if (!uploaded.ok) {
          const failure = await uploaded.json();
          if (uploaded.status !== 409 && failure.statusCode !== "409")
            return send({ error: "upload_not_confirmed" }, 502);
        }
        const confirmed = await db(
          deps,
          `request_attachments?id=eq.${attachment.attachmentId}&workspace_id=eq.${attachment.workspaceId}`,
          "PATCH",
          { status: "uploaded" },
        );
        if (!confirmed.ok) return send({ error: "upload_not_confirmed" }, 502);
      }
      return send({
        stored: true,
        attachmentId: attachment.attachmentId,
        fileName: name,
      });
    } catch {
      return send({ error: "upload_not_confirmed" }, 502);
    }
  };
}
