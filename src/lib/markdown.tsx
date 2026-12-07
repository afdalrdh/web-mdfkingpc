import type { ReactNode } from 'react';

// Markdown sederhana untuk artikel: "## " / "### " judul, "- " poin, "1. " nomor, **tebal**, [teks](url), paragraf.
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2]) out.push(<strong key={`${key}-b${i++}`}>{m[2]}</strong>);
    else if (m[4]) {
      const href = m[5];
      const ext = /^https?:/.test(href);
      out.push(
        <a key={`${key}-a${i++}`} href={href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {m[4]}
        </a>,
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function renderMarkdown(src: string): ReactNode[] {
  const lines = src.replace(/\r/g, '').split('\n');
  const nodes: ReactNode[] = [];
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  const flush = () => {
    if (para.length) {
      const k = `p${nodes.length}`;
      nodes.push(<p key={k}>{inline(para.join(' '), k)}</p>);
      para = [];
    }
    if (list) {
      const k = `l${nodes.length}`;
      const items = list.items.map((it, i) => <li key={i}>{inline(it, `${k}-${i}`)}</li>);
      nodes.push(list.type === 'ul' ? <ul key={k}>{items}</ul> : <ol key={k}>{items}</ol>);
      list = null;
    }
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    let m;
    if ((m = line.match(/^###\s+(.*)/))) {
      flush();
      nodes.push(<h3 key={`h${nodes.length}`}>{m[1]}</h3>);
    } else if ((m = line.match(/^##\s+(.*)/))) {
      flush();
      nodes.push(<h2 key={`h${nodes.length}`}>{m[1]}</h2>);
    } else if ((m = line.match(/^[-*]\s+(.*)/))) {
      if (para.length || (list && list.type !== 'ul')) flush();
      if (!list) {
        list = { type: 'ul', items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = line.match(/^\d+[.)]\s+(.*)/))) {
      if (para.length || (list && list.type !== 'ol')) flush();
      if (!list) {
        list = { type: 'ol', items: [] };
      }
      list.items.push(m[1]);
    } else {
      if (list) flush();
      para.push(line);
    }
  }
  flush();
  return nodes;
}
