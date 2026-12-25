/* eslint-disable @next/next/no-img-element */
// Dijalankan sebelum halaman tergambar: pembuka hanya tampil sekali per kunjungan, tidak di setiap muat ulang.
const once = `try{if(sessionStorage.getItem('mdf-intro'))document.documentElement.dataset.intro='off';else sessionStorage.setItem('mdf-intro','1')}catch(e){}`;

/** Pembuka singkat: logo dan garis yang terisi, lalu memudar. */
export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: once }} />
      <div className="intro" aria-hidden>
        <img src="/logo-intro.webp" alt="" width={88} height={83} fetchPriority="high" />
        <i />
      </div>
    </>
  );
}
