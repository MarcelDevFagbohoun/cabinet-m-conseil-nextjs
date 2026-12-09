import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads"));

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
};

/** Sert les fichiers téléversés sur le disque du serveur (mode VPS). */
export async function GET(_request: Request, { params }: { params: { path: string[] } }) {
  const relative = params.path.join("/");
  const file = path.resolve(UPLOAD_DIR, relative);
  // Anti-traversée de répertoire : le fichier doit rester dans UPLOAD_DIR.
  if (!file.startsWith(UPLOAD_DIR + path.sep)) {
    return new NextResponse("Introuvable", { status: 404 });
  }
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type) return new NextResponse("Introuvable", { status: 404 });
  try {
    const data = await fs.readFile(file);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Introuvable", { status: 404 });
  }
}
