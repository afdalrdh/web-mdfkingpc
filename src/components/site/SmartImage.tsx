'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';

/** next/image dengan skeleton di belakangnya sampai foto selesai dimuat. Induk harus relative.
    Foto utama halaman (priority) tidak memakai skeleton supaya langsung tampil. */
export function SmartImage({ alt, priority, ...rest }: ImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(Boolean(priority));
  useEffect(() => {
    if (ref.current?.complete) setReady(true);
  }, []);
  return (
    <>
      {!priority && <span className={`skel${ready ? ' is-done' : ''}`} aria-hidden />}
      <Image {...rest} ref={ref} alt={alt} priority={priority} onLoad={() => setReady(true)} onError={() => setReady(true)} />
    </>
  );
}

/** Peta Google dengan skeleton selama peta dimuat. */
export function MapFrame({ src, title }: { src: string; title: string }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-ink-100">
      <span className={`skel${ready ? ' is-done' : ''}`} aria-hidden />
      <iframe title={title} src={src} onLoad={() => setReady(true)} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}
