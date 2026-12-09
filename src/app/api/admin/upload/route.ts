import { NextResponse } from "next/server";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAdminSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Upload direct navigateur → Vercel Blob : le fichier ne transite pas par
// cette fonction (contourne la limite de 4,5 Mo des fonctions serverless).
// Ici on ne fait que délivrer un jeton d'upload à un admin authentifié.
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE = 8 * 1024 * 1024; // 8 Mo

/** Indique au navigateur où téléverser : Vercel Blob ou disque du serveur (VPS). */
export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  return NextResponse.json({ mode: process.env.BLOB_READ_WRITE_TOKEN ? "blob" : "local" });
}

/** Signatures binaires : le type déclaré par le navigateur ne suffit pas. */
function sniff(buffer: Buffer): string | null {
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP") return "webp";
  if (buffer.subarray(0, 5).toString() === "%PDF-") return "pdf";
  return null;
}

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads");

/** Téléversement sur le disque du serveur (hébergement VPS sans Vercel Blob). */
async function localUpload(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Fichier trop volumineux (8 Mo maximum)." }, { status: 413 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buffer);
  if (!ext) {
    return NextResponse.json({ error: "Format non autorisé (JPG, PNG, WEBP ou PDF)." }, { status: 415 });
  }

  const month = new Date().toISOString().slice(0, 7); // AAAA-MM
  const dir = path.join(UPLOAD_DIR, month);
  await fs.mkdir(dir, { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await fs.writeFile(path.join(dir, name), buffer, { mode: 0o644 });
  return NextResponse.json({ url: `/uploads/${month}/${name}` });
}

export async function POST(request: Request): Promise<NextResponse> {
  if ((request.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
    return localUpload(request);
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "Stockage Vercel Blob non configuré : rechargez la page pour utiliser le stockage serveur." },
      { status: 400 }
    );
  }
  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      // Appelé lors de la demande de jeton (requête navigateur → porte le cookie admin).
      onBeforeGenerateToken: async () => {
        const session = await getAdminSession();
        if (!session) throw new Error("Non autorisé.");
        return {
          allowedContentTypes: ALLOWED,
          maximumSizeInBytes: MAX_SIZE,
          addRandomSuffix: false,
        };
      },
      // Rappel serveur-à-serveur de Vercel Blob (signé). Rien à faire :
      // l'URL finale est renvoyée au navigateur par le SDK.
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Téléversement impossible." },
      { status: 400 }
    );
  }
}
