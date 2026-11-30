// A small Markdown to HTML renderer for the component READMEs (our own text): headings, paragraphs, lists,
// tables, code blocks, inline code, bold and links. Everything is escaped first.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s: string) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')

export function markdown(md: string) {
  const lines = md.replace(/\r/g, '').split('\n'), out: string[] = []
  for (let i = 0; i < lines.length; ) {
    const l = lines[i]
    if (l.startsWith('```')) {
      const code: string[] = []
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i])
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); i++
    } else if (/^#{1,4} /.test(l)) {
      const n = Math.min(4, l.indexOf(' ') + 1) // # → h2: the page has its own h1
      out.push(`<h${n}>${inline(l.replace(/^#+ /, ''))}</h${n}>`); i++
    } else if (l.startsWith('|')) {
      const rows: string[][] = []
      for (; i < lines.length && lines[i].startsWith('|'); i++) {
        const cells = lines[i].replace(/\\\|/g, '\u0000').split('|').slice(1, -1).map((c) => c.trim().replace(/\u0000/g, '|'))
        if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells)
      }
      const [head, ...body] = rows
      out.push(`<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`)
    } else if (/^(\d+\.|-) /.test(l)) {
      const ordered = /^\d+\./.test(l), items: string[] = []
      for (; i < lines.length && /^(\d+\.|-) /.test(lines[i]); i++) items.push(`<li>${inline(lines[i].replace(/^(\d+\.|-) /, ''))}</li>`)
      out.push(ordered ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`)
    } else if (l.trim()) {
      const para: string[] = []
      for (; i < lines.length && lines[i].trim() && !/^(#|```|\||\d+\. |- )/.test(lines[i]); i++) para.push(lines[i])
      out.push(`<p>${inline(para.join(' '))}</p>`)
    } else i++
  }
  return out.join('\n')
}

// The README split into its intro (before the first ## heading, without the title) and its sections by heading
export function readmeParts(md: string) {
  const body = md.replace(/^# .*\n/, '')
  const [intro, ...rest] = body.split(/\n(?=## )/)
  return { intro: intro.trim(), sections: rest.map((s) => ({ title: s.split('\n')[0].replace(/^## /, ''), body: s.replace(/^## .*\n/, '').trim() })) }
}
