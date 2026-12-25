/** @type {import('tailwindcss').Config} */
// Design system MDFKINGPC — sumber: Figma "OPSI D v4 – Landing Sora".
// Aturan warna: netral dominan. Merah untuk aksi utama, biru sebagai aksen pendamping. Kuning hanya untuk angka promo & bintang.
// Website selalu gelap (bg #0A0A0A, sama dengan konten Instagram). Palet terang hanya dipakai halaman admin dan cetak invoice.
// Ukuran memakai rem: seluruh skala ikut membesar di layar 2K/4K (lihat globals.css).
module.exports = {
  corePlugins: { container: false },
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        red: {
          50: '#FEF2F3', 100: '#FDE3E5', 400: '#FF4757', 500: '#DE0A20', 600: '#B80819', 700: '#8F0613', 950: '#2A0A0E',
        },
        blue: { 50: '#EBF6FF', 100: '#D3EBFE', 400: '#3BA9FF', 500: '#058FF7', 700: '#0568B8', 950: '#0A1B2E' },
        // Netral memakai CSS variable agar bisa berganti terang/gelap (lihat globals.css).
        // Di dalam elemen .fixed-palette nilainya selalu versi terang (untuk area gelap di atas foto, footer, CTA).
        ink: Object.fromEntries(
          ['0', '50', '100', '200', '300', '400', '500', '700', '800', '850', '900', '925', '950'].map((k) => [
            k,
            `rgb(var(--ink-${k}) / <alpha-value>)`,
          ]),
        ),
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        green: { 500: '#22C55E', 600: '#16A34A' },
      },
      fontFamily: {
        display: ['var(--font-sora)', 'Montserrat', 'system-ui', 'sans-serif'],
        sans: ['var(--font-ui, Montserrat)', 'system-ui', 'sans-serif'], // admin memakai Inter, lihat admin.css
      },
      fontSize: {
        display: ['4.75rem', { lineHeight: '1.06' }],
        h1: ['3.5rem', { lineHeight: '1.08' }],
        'h1-sm': ['2.25rem', { lineHeight: '1.12' }],
        h2: ['2.75rem', { lineHeight: '1.1' }],
        'h2-sm': ['1.875rem', { lineHeight: '1.15' }],
        h3: ['var(--fs-h3, 1.375rem)', { lineHeight: '1.3' }],
        h4: ['var(--fs-h4, 1.0625rem)', { lineHeight: '1.35' }],
        'body-l': ['1.125rem', { lineHeight: '1.6' }],
        body: ['1rem', { lineHeight: '1.6' }],
        'body-s': ['0.875rem', { lineHeight: '1.55' }],
        caption: ['0.75rem', { lineHeight: '1.5' }],
        overline: ['0.75rem', { lineHeight: '1.2', letterSpacing: '0.12em' }],
        logo: ['0.9375rem', { lineHeight: '1' }],
        micro: ['0.5rem', { lineHeight: '1' }],
      },
      letterSpacing: { micro: '0.18em' },
      borderRadius: { sm: 'var(--r-sm, 0.75rem)', md: 'var(--r-md, 1.125rem)', lg: 'var(--r-lg, 1.75rem)' }, // admin lebih kecil, lihat admin.css
      backgroundColor: { card: 'rgb(var(--card))' },
      spacing: { 18: '4.5rem', 22: '5.5rem', 30: '7.5rem' },
      maxWidth: { prose: '68ch' },
      minWidth: { table: '32.5rem' },
      gridTemplateRows: { open: '1fr', closed: '0fr' },
      transitionProperty: { rows: 'grid-template-rows', lift: 'transform, box-shadow', fade: 'opacity, transform' },
      transitionTimingFunction: { brand: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      transitionDuration: { 150: '150ms', 250: '250ms', 450: '450ms' },
      boxShadow: {
        xs: '0 1px 2px rgba(0,0,0,0.05)',
        pop: '0 12px 16px -4px rgba(0,0,0,0.08), 0 4px 6px -2px rgba(0,0,0,0.03)',
        card: '0 1px 2px rgba(11,11,11,0.04), 0 8px 24px -12px rgba(11,11,11,0.12)',
        lift: '0 2px 4px rgba(11,11,11,0.05), 0 18px 36px -16px rgba(11,11,11,0.22)',
      },
      aspectRatio: { '4/3': '4 / 3', '5/4': '5 / 4' },
    },
  },
  plugins: [],
};
