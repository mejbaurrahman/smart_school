import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { recordScan } from "@/lib/gate";

/**
 * Endpoint for gate hardware (fingerprint / RFID / QR readers).
 *
 *   POST /api/device/scan
 *   X-Device-Key: <DEVICE_KEY from .env>
 *   {"code": "SS-2026-0001", "device": "মেইন গেট"}
 *
 * The device must map its own fingerprint/card IDs to the student ID or staff code.
 */
export async function POST(req: Request) {
  const key = process.env.DEVICE_KEY;
  if (!key || key.length < 16) return Response.json({ ok: false, error: "DEVICE_KEY is not set on the server" }, { status: 503 });
  const given = Buffer.from(req.headers.get("x-device-key") ?? "");
  const want = Buffer.from(key);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

  let body: { code?: unknown; device?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "send JSON: {\"code\": \"...\"}" }, { status: 400 });
  }
  const device = typeof body.device === "string" && body.device.trim() ? body.device.trim().slice(0, 40) : "গেট ডিভাইস";
  const result = await recordScan(String(body.code ?? ""), device);
  if (!result.ok) return Response.json(result, { status: result.reason === "unknown" ? 404 : 400 });
  revalidatePath("/admin/attendance");
  return Response.json(result);
}
