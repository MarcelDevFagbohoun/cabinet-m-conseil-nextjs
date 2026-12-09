"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX_SIZE = 8 * 1024 * 1024; // 8 Mo

// Mode de stockage (Vercel Blob ou disque du serveur), demandé une seule fois.
let modePromise: Promise<"blob" | "local"> | null = null;
function uploadMode() {
  if (!modePromise) {
    modePromise = fetch("/api/admin/upload")
      .then((r) => (r.ok ? r.json() : { mode: "local" }))
      .then((d) => (d.mode === "blob" ? "blob" : "local"))
      .catch(() => "local" as const);
  }
  return modePromise;
}

async function uploadLocal(file: File) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) throw new Error(data.error || "Téléversement impossible.");
  return data.url as string;
}

export default function Uploader({
  label,
  accept = "image/jpeg,image/png,image/webp",
  onUploaded,
  multiple = true,
}: {
  label: string;
  accept?: string;
  multiple?: boolean;
  onUploaded: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError(null);

    try {
      const mode = await uploadMode();
      for (const [index, file] of files.entries()) {
        setProgress(files.length > 1 ? `${index + 1}/${files.length}` : null);
        const ext = EXT[file.type];
        if (!ext) {
          setError(`${file.name} : format non autorisé (JPG, PNG, WEBP ou PDF).`);
          break;
        }
        if (file.size > MAX_SIZE) {
          setError(`${file.name} : trop volumineux (8 Mo maximum).`);
          break;
        }

        if (mode === "local") {
          onUploaded(await uploadLocal(file));
        } else {
          // Upload direct vers Vercel Blob ; /api/admin/upload ne fait que
          // délivrer le jeton (admin authentifié).
          const blob = await upload(`uploads/${crypto.randomUUID()}.${ext}`, file, {
            access: "public",
            handleUploadUrl: "/api/admin/upload",
            contentType: file.type,
          });
          onUploaded(blob.url);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Téléversement impossible.");
    } finally {
      setBusy(false);
      setProgress(null);
      event.target.value = "";
    }
  }

  return (
    <div>
      <label className={`btn-ghost cursor-pointer !py-2 text-xs ${busy ? "pointer-events-none opacity-70" : ""}`}>
        {busy ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
            Téléversement{progress ? ` ${progress}` : "…"}
          </>
        ) : (
          label
        )}
        <input type="file" accept={accept} multiple={multiple} onChange={handleChange} className="hidden" disabled={busy} />
      </label>
      {error && <p className="mt-2 text-xs font-semibold text-wine">{error}</p>}
    </div>
  );
}
