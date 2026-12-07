import { NextResponse } from 'next/server';

// Endpoint sistem lama (akun pelanggan, pesanan, CMS Prisma) sudah tidak dipakai.
// Data servis kini dikelola lewat Google Form/Sheets dan /admin.
export function gone() {
  return NextResponse.json({ ok: false, error: 'Endpoint ini sudah tidak digunakan.' }, { status: 410 });
}
