/** @type {import('tailwindcss').Config} */
// Design system MDFKINGPC — sumber: Figma "Website – Final Semua Halaman (Claude)".
// Aturan warna 60–30–10: netral dominan, hitam sekunder, merah hanya untuk aksi utama/sorotan.
// Mode default: gelap (bg #0A0A0A, sama dengan konten Instagram). Mode terang tersedia lewat tombol di header.
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '20px', md: '32px', xl: '40px' }, screens: { '2xl': '1280px' } },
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
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        display: ['96px', { lineHeight: '0.92' }],
        h1: ['72px', { lineHeight: '0.95' }],
        'h1-sm': ['48px', { lineHeight: '0.95' }],
        h2: ['52px', { lineHeight: '1' }],
        'h2-sm': ['38px', { lineHeight: '1' }],
        h3: ['30px', { lineHeight: '1.05' }],
        h4: ['22px', { lineHeight: '1.1' }],
        'body-l': ['18px', { lineHeight: '1.6' }],
        body: ['16px', { lineHeight: '1.6' }],
        'body-s': ['14px', { lineHeight: '1.55' }],
        caption: ['12px', { lineHeight: '1.5' }],
        overline: ['12px', { lineHeight: '1.2', letterSpacing: '0.12em' }],
        logo: ['15px', { lineHeight: '1' }],
        micro: ['8px', { lineHeight: '1' }],
      },
      letterSpacing: { micro: '0.18em' },
      borderRadius: { sm: '8px', md: '12px', lg: '16px' },
      spacing: { 18: '72px', 22: '88px', 30: '120px' },
      maxWidth: { prose: '68ch' },
      minWidth: { table: '520px' },
      gridTemplateRows: { open: '1fr', closed: '0fr' },
      transitionProperty: { rows: 'grid-template-rows', lift: 'transform, box-shadow', fade: 'opacity, transform' },
      transitionTimingFunction: { brand: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      transitionDuration: { 150: '150ms', 250: '250ms', 450: '450ms' },
      boxShadow: {
        card: '0 1px 2px rgba(11,11,11,0.04), 0 8px 24px -12px rgba(11,11,11,0.12)',
        lift: '0 2px 4px rgba(11,11,11,0.05), 0 18px 36px -16px rgba(11,11,11,0.22)',
      },
      aspectRatio: { '4/3': '4 / 3', '5/4': '5 / 4' },
    },
  },
  plugins: [],
};
