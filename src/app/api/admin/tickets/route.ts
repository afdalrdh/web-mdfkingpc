import { NextResponse } from 'next/server';

/** Digantikan oleh /api/admin/data. */
export async function GET() {
  return NextResponse.json({ ok: false, error: 'Endpoint ini sudah tidak dipakai.' }, { status: 410 });
}
