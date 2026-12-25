import { NextResponse } from 'next/server';

/** Digantikan oleh /api/admin/bisnis. */
export async function POST() {
  return NextResponse.json({ ok: false, error: 'Endpoint ini sudah tidak dipakai.' }, { status: 410 });
}
