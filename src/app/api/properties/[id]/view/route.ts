import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/api";
import { incrementPropertyViews } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Compte une consultation de fiche (1 par visiteur et par bien toutes les 30 min). */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return new NextResponse(null, { status: 204 });
  if (rateLimit(`view:${clientIp(request)}:${id}`, 1, 30 * 60 * 1000).allowed) {
    await incrementPropertyViews(id);
  }
  return new NextResponse(null, { status: 204 });
}
