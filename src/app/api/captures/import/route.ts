import { after } from "next/server";
import { HttpError, json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume } from "@/lib/server/usage";
import { processCapture } from "@/lib/memory/ingest";

export const maxDuration = 300;

const MAX_BYTES = 4 * 1024 * 1024;

async function extractText(file: File) {
  const name = file.name.toLowerCase();
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const { extractText: pdfText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(buffer);
    const { text } = await pdfText(pdf, { mergePages: true });
    return Array.isArray(text) ? text.join("\n\n") : text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer: Buffer.from(buffer) });
    return result.value;
  }
  if (/\.(txt|md|markdown|csv|vtt|srt|json|html?)$/.test(name) || file.type.startsWith("text/")) {
    const text = new TextDecoder().decode(buffer);
    // Subtitle files: drop cue numbers and timestamps.
    return /\.(vtt|srt)$/.test(name)
      ? text.replace(/^WEBVTT.*$/m, "").replace(/^\d+\s*$/gm, "").replace(/^[\d:.,]+ --> [\d:.,]+.*$/gm, "").replace(/\n{2,}/g, "\n").trim()
      : name.endsWith(".html") || name.endsWith(".htm")
        ? text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")
        : text;
  }
  throw new HttpError(415, "Supported files: PDF, DOCX, TXT, Markdown, CSV, VTT/SRT transcripts. For audio, use Upload recording.", "unsupported_file");
}

export const POST = route(async (request, ctx) => {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "Choose a file to import.", "missing_file");
  if (file.size > MAX_BYTES) throw new HttpError(413, "Files up to 4 MB can be imported.", "too_large");
  const text = (await extractText(file)).trim();
  if (!text) throw new HttpError(422, "We couldn't find any text in that file. Scanned PDFs need OCR first.", "empty_file");

  const isTranscript = /\.(vtt|srt)$/i.test(file.name);
  const { data: capture, error } = await ctx.db
    .from("captures")
    .insert({
      workspace_id: ctx.workspaceId,
      user_id: ctx.userId,
      kind: isTranscript ? "meeting" : "document",
      title: file.name.replace(/\.[^.]+$/, ""),
      content: text.slice(0, 400_000),
      status: "processing",
      metadata: { file_name: file.name, file_type: file.type, bytes: file.size },
    })
    .select("id,kind,title,status")
    .single();
  if (error) throw error;
  await consume(ctx, "ai_requests", 1, "import");
  after(async () => {
    try {
      await processCapture(ctx, capture.id);
    } catch (err) {
      console.error("[import]", (err as Error).message);
    }
  });
  return json({ capture }, 201);
});
