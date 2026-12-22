import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { loadDeal } from "@/lib/dealAccess";
import { appendToDeal } from "@/lib/ingest/appendToDeal";

export const maxDuration = 300;
export const runtime = "nodejs";

const MAX_FILE_BYTES = 4_000_000;
const MAX_TEXT = 36_000;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await loadDeal(id, "write");
  if (!access.ok) return access.response;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Choose a document up to 4 MB." }, { status: 400 });
  }
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!["pdf", "docx", "txt", "md", "csv"].includes(extension ?? "")) {
    return NextResponse.json({ error: "Choose a PDF, DOCX, TXT, MD or CSV file." }, { status: 415 });
  }
  try {
    let text: string;
    if (extension === "pdf") {
      await import("pdf-parse/worker");
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: new Uint8Array(await file.arrayBuffer()) });
      try {
        const result = await parser.getText();
        text = result.text;
      } finally {
        await parser.destroy();
      }
    } else if (extension === "docx") {
      const mammoth = await import("mammoth");
      text = (await mammoth.extractRawText({ buffer: Buffer.from(await file.arrayBuffer()) })).value;
    } else {
      text = await file.text();
    }
    text = text.trim();
    if (!text) return NextResponse.json({ error: "No readable text in this document. Upload screenshots for scanned pages." }, { status: 422 });
    if (text.length > MAX_TEXT) return NextResponse.json({ error: "This document is too long. Split it into smaller files." }, { status: 413 });

    // Keep each paragraph short enough for evidence extraction. The original
    // binary is not retained, matching the existing screenshot import.
    const chunks = text.match(/[\s\S]{1,3000}(?:\s|$)|[\s\S]{1,3000}/g) ?? [];
    const { added } = await appendToDeal(access.db, {
      dealId: id,
      ownerId: access.deal.owner_id as string,
      names: [],
      messages: chunks.map((body, index) => ({
        sender: "client",
        body: index === 0 ? `Uploaded brand brief: ${file.name}\n${body}` : body,
        sentAt: new Date(Date.now() + index),
      })),
      source: { kind: "file", ref: randomUUID() },
    });
    return NextResponse.json({ added });
  } catch {
    return NextResponse.json({ error: "Could not read or import the document. Try again." }, { status: 502 });
  }
}
