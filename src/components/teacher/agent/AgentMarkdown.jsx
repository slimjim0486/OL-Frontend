import React, { useMemo } from 'react';

// Lightweight markdown-ish renderer for chat.
// Supports: headings (#..######), horizontal rules (---), fenced code blocks,
// blockquotes, GFM-style tables, unordered/ordered lists (including task lists),
// inline bold/italic/strikethrough/code/links, and preserved line breaks.
const AgentMarkdown = ({ content }) => {
  const blocks = useMemo(() => parseMarkdownLite(content), [content]);
  if (!blocks.length) return null;
  return <div className="text-sm leading-relaxed text-gray-800">{blocks}</div>;
};

function parseMarkdownLite(input) {
  const md = String(input ?? '').replace(/\r\n/g, '\n');
  if (!md.trim()) return [];

  const lines = md.split('\n');
  const nodes = [];

  let paraLines = [];
  let list = null; // { type: 'ul'|'ol', items: Array<{ text: string, task: boolean | null }> }

  const flushPara = () => {
    if (paraLines.length === 0) return;
    const key = `p-${nodes.length}`;
    nodes.push(
      <p key={key} className="mb-3 last:mb-0">
        {renderParagraphLines(paraLines)}
      </p>
    );
    paraLines = [];
  };

  const flushList = () => {
    if (!list || list.items.length === 0) return;

    const key = `${list.type}-${nodes.length}`;
    const Tag = list.type;
    const className =
      list.type === 'ol'
        ? 'list-decimal pl-5 my-2 space-y-1'
        : 'list-disc pl-5 my-2 space-y-1';

    nodes.push(
      <Tag key={key} className={className}>
        {list.items.map((item, idx) => (
          <li key={`${key}-li-${idx}`} className="m-0">
            {item.task == null ? (
              renderInline(item.text)
            ) : (
              <span className="inline-flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded border text-[10px] font-bold ${
                    item.task
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                      : 'border-gray-300 bg-white text-transparent'
                  }`}
                >
                  x
                </span>
                <span>{renderInline(item.text)}</span>
              </span>
            )}
          </li>
        ))}
      </Tag>
    );

    list = null;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const line = raw ?? '';

    // Blank line: paragraph/list break
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }

    // Fenced code block
    const codeFenceMatch = line.match(/^\s*```([a-zA-Z0-9_-]+)?\s*$/);
    if (codeFenceMatch) {
      flushPara();
      flushList();

      const language = (codeFenceMatch[1] || '').toLowerCase();
      const codeLines = [];
      let j = i + 1;
      while (j < lines.length && !/^\s*```\s*$/.test(lines[j] ?? '')) {
        codeLines.push(lines[j] ?? '');
        j += 1;
      }

      nodes.push(
        <CodeBlock
          key={`codeblock-${nodes.length}`}
          language={language}
          code={codeLines.join('\n')}
        />
      );

      i = j; // lands on closing fence if present
      continue;
    }

    // Horizontal rule
    if (/^\s*---+\s*$/.test(line)) {
      flushPara();
      flushList();
      nodes.push(<hr key={`hr-${nodes.length}`} className="my-3 border-gray-200" />);
      continue;
    }

    // GFM table
    if (isTableStart(lines, i)) {
      flushPara();
      flushList();
      const table = parseTable(lines, i);
      if (table) {
        nodes.push(<TableBlock key={`table-${nodes.length}`} table={table} />);
        i = table.endLine;
        continue;
      }
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      flushPara();
      flushList();

      const quoteLines = [];
      let j = i;
      while (j < lines.length) {
        const m = (lines[j] ?? '').match(/^\s*>\s?(.*)$/);
        if (!m) break;
        quoteLines.push(m[1] ?? '');
        j += 1;
      }

      const quoteContent = quoteLines.join('\n');
      const quoteNodes = parseMarkdownLite(quoteContent);
      nodes.push(
        <blockquote
          key={`quote-${nodes.length}`}
          className="my-3 border-l-4 border-teacher-chalk/35 bg-teacher-cream/35 px-3 py-2 rounded-r-lg"
        >
          {quoteNodes}
        </blockquote>
      );

      i = j - 1;
      continue;
    }

    // Headings (accept optional space after # to handle "####**Title**")
    const headingMatch = line.match(/^\s*(#{1,6})\s*(.+)\s*$/);
    if (headingMatch) {
      flushPara();
      flushList();

      const level = Math.min(6, headingMatch[1].length);
      const text = headingMatch[2] || '';
      const className = headingClassName(level);
      nodes.push(
        React.createElement(
          `h${level}`,
          { key: `h${level}-${nodes.length}`, className },
          renderInline(text)
        )
      );
      continue;
    }

    // Unordered list items
    const ulMatch = line.match(/^\s*[-*]\s+(.+)\s*$/);
    if (ulMatch) {
      flushPara();

      if (!list || list.type !== 'ul') {
        flushList();
        list = { type: 'ul', items: [] };
      }

      const item = parseTaskItem(ulMatch[1]);
      list.items.push(item);
      continue;
    }

    // Ordered list items
    const olMatch = line.match(/^\s*\d+\.\s+(.+)\s*$/);
    if (olMatch) {
      flushPara();

      if (!list || list.type !== 'ol') {
        flushList();
        list = { type: 'ol', items: [] };
      }

      list.items.push({ text: olMatch[1], task: null });
      continue;
    }

    // Normal paragraph line
    paraLines.push(line);
  }

  flushPara();
  flushList();

  return nodes;
}

function parseTaskItem(rawItemText) {
  const taskMatch = String(rawItemText ?? '').match(/^\[( |x|X)\]\s+(.+)$/);
  if (!taskMatch) {
    return { text: String(rawItemText ?? ''), task: null };
  }

  return {
    text: taskMatch[2],
    task: taskMatch[1].toLowerCase() === 'x',
  };
}

function isTableStart(lines, index) {
  const header = lines[index] ?? '';
  const divider = lines[index + 1] ?? '';
  if (!header.includes('|')) return false;
  if (!isTableDivider(divider)) return false;

  const headerCells = splitTableRow(header);
  const dividerCells = splitTableDivider(divider);
  return headerCells.length > 0 && dividerCells.length === headerCells.length;
}

function parseTable(lines, index) {
  const header = splitTableRow(lines[index] ?? '');
  const divider = splitTableDivider(lines[index + 1] ?? '');
  if (!header.length || !divider.length || header.length !== divider.length) return null;

  const alignments = divider.map((token) => {
    if (token.startsWith(':') && token.endsWith(':')) return 'center';
    if (token.endsWith(':')) return 'right';
    return 'left';
  });

  const rows = [];
  let i = index + 2;
  while (i < lines.length) {
    const raw = lines[i] ?? '';
    if (!raw.trim()) break;
    if (!raw.includes('|')) break;

    const row = splitTableRow(raw);
    if (!row.length) break;
    rows.push(row);
    i += 1;
  }

  return {
    headers: header,
    alignments,
    rows,
    endLine: i - 1,
  };
}

function isTableDivider(line) {
  const cells = splitTableDivider(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function splitTableDivider(line) {
  return splitTableRow(line).map((c) => c.replace(/\s+/g, ''));
}

function splitTableRow(line) {
  let s = String(line ?? '').trim();
  if (!s) return [];
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  if (!s.includes('|')) return [];

  const cells = [];
  let current = '';

  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];

    if (ch === '\\' && s[i + 1] === '|') {
      current += '|';
      i += 1;
      continue;
    }

    if (ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }

    current += ch;
  }

  cells.push(current.trim());
  return cells;
}

function dayToneForCell(cellText) {
  const token = String(cellText ?? '').trim().toLowerCase();
  if (!token) return '';

  if (token.startsWith('mon')) return 'bg-blue-50 text-blue-700 border-blue-200';
  if (token.startsWith('tue')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (token.startsWith('wed')) return 'bg-amber-50 text-amber-700 border-amber-200';
  if (token.startsWith('thu')) return 'bg-orange-50 text-orange-700 border-orange-200';
  if (token.startsWith('fri')) return 'bg-violet-50 text-violet-700 border-violet-200';
  if (token.startsWith('sat') || token.startsWith('sun')) return 'bg-gray-50 text-gray-700 border-gray-200';

  return '';
}

const TableBlock = ({ table }) => {
  const alignClass = (align) => {
    if (align === 'right') return 'text-right';
    if (align === 'center') return 'text-center';
    return 'text-left';
  };

  return (
    <div className="my-3 overflow-x-auto rounded-xl border border-teacher-chalk/20 bg-white/95 shadow-sm">
      <table className="min-w-full text-sm border-separate border-spacing-0">
        <thead>
          <tr className="bg-gradient-to-r from-teacher-chalk/10 to-teacher-sage/10">
            {table.headers.map((cell, colIdx) => (
              <th
                key={`th-${colIdx}`}
                className={`px-3 py-2 text-xs font-semibold text-teacher-ink border-b border-teacher-chalk/20 ${alignClass(table.alignments[colIdx])} ${
                  colIdx > 0 ? 'border-l border-teacher-chalk/10' : ''
                }`}
              >
                {renderInline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIdx) => (
            <tr key={`tr-${rowIdx}`} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-teacher-cream/45'}>
              {table.headers.map((_, colIdx) => {
                const isFirstCol = colIdx === 0;
                const tone = isFirstCol ? dayToneForCell(row[colIdx] ?? '') : '';

                return (
                  <td
                    key={`td-${rowIdx}-${colIdx}`}
                    className={`px-3 py-2 text-gray-800 align-top border-b border-gray-100 ${alignClass(table.alignments[colIdx])} ${
                      colIdx > 0 ? 'border-l border-gray-100' : ''
                    }`}
                  >
                    {isFirstCol && tone ? (
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tone}`}>
                        {renderInline(row[colIdx] ?? '')}
                      </span>
                    ) : (
                      renderInline(row[colIdx] ?? '')
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const CodeBlock = ({ language, code }) => (
  <div className="my-3 overflow-x-auto rounded-xl border border-gray-800 bg-gray-900 shadow-sm">
    {language ? (
      <div className="border-b border-gray-700 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-gray-300">
        {language}
      </div>
    ) : null}
    <pre className={`m-0 p-3 text-[12px] leading-5 text-gray-100 font-mono ${language ? 'pt-2' : ''}`}>
      <code>{code}</code>
    </pre>
  </div>
);

function headingClassName(level) {
  switch (level) {
    case 1:
      return 'text-base font-bold mt-3 mb-2 first:mt-0 text-gray-900';
    case 2:
      return 'text-sm font-bold mt-3 mb-2 first:mt-0 text-gray-900';
    case 3:
      return 'text-sm font-semibold mt-3 mb-2 first:mt-0 text-gray-900';
    default:
      return 'text-sm font-semibold mt-3 mb-2 first:mt-0 text-gray-900';
  }
}

function renderParagraphLines(lines) {
  return lines.flatMap((line, idx) => {
    const parts = renderInline(line);
    if (idx === lines.length - 1) return parts;
    return [...parts, <br key={`br-${idx}`} />];
  });
}

function normalizeUrl(rawUrl) {
  const url = String(rawUrl ?? '').trim();
  if (!url) return null;

  if (url.startsWith('/') || url.startsWith('#')) return url;

  try {
    const parsed = new URL(url, 'https://orbitlearn.local');
    const protocol = parsed.protocol.toLowerCase();
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(protocol)) {
      return url;
    }
  } catch {
    return null;
  }

  return null;
}

function renderLink(label, rawUrl, key) {
  const safeHref = normalizeUrl(rawUrl);
  if (!safeHref) {
    return `[${label}](${rawUrl})`;
  }

  const isExternal = /^https?:\/\//i.test(safeHref);

  return (
    <a
      key={key}
      href={safeHref}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className="text-teacher-chalk underline decoration-teacher-chalk/40 underline-offset-2 hover:text-teacher-chalkLight"
    >
      {renderInline(label)}
    </a>
  );
}

function renderInline(text) {
  const s = String(text ?? '');
  const out = [];
  let i = 0;

  const pushText = (t) => {
    if (!t) return;
    out.push(t);
  };

  while (i < s.length) {
    // Inline code: `code`
    if (s[i] === '`') {
      const j = s.indexOf('`', i + 1);
      if (j !== -1) {
        const inner = s.slice(i + 1, j);
        out.push(
          <code
            key={`code-${i}-${j}`}
            className="font-mono text-[12px] bg-gray-100 px-1 py-0.5 rounded text-gray-900"
          >
            {inner}
          </code>
        );
        i = j + 1;
        continue;
      }
    }

    // Markdown link: [label](url)
    if (s[i] === '[') {
      const closeBracket = s.indexOf('](', i + 1);
      if (closeBracket !== -1) {
        const closeParen = s.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          const label = s.slice(i + 1, closeBracket);
          const url = s.slice(closeBracket + 2, closeParen);
          out.push(renderLink(label, url, `lnk-${i}-${closeParen}`));
          i = closeParen + 1;
          continue;
        }
      }
    }

    // Bold: **text**
    if (s.startsWith('**', i)) {
      const j = s.indexOf('**', i + 2);
      if (j !== -1) {
        const inner = s.slice(i + 2, j);
        out.push(
          <strong key={`b-${i}-${j}`} className="font-semibold text-gray-900">
            {renderInline(inner)}
          </strong>
        );
        i = j + 2;
        continue;
      }
    }

    // Strikethrough: ~~text~~
    if (s.startsWith('~~', i)) {
      const j = s.indexOf('~~', i + 2);
      if (j !== -1) {
        const inner = s.slice(i + 2, j);
        out.push(
          <del key={`del-${i}-${j}`} className="text-gray-500">
            {renderInline(inner)}
          </del>
        );
        i = j + 2;
        continue;
      }
    }

    // Italic: *text*
    if (s[i] === '*') {
      const j = s.indexOf('*', i + 1);
      if (j !== -1) {
        const inner = s.slice(i + 1, j);
        out.push(
          <em key={`i-${i}-${j}`} className="italic">
            {renderInline(inner)}
          </em>
        );
        i = j + 1;
        continue;
      }
    }

    // Bare URL: http(s)://...
    const urlMatch = s.slice(i).match(/^(https?:\/\/[^\s<>()]+)/i);
    if (urlMatch) {
      const consumed = urlMatch[1];
      const trimmed = consumed.replace(/[.,!?;:]+$/, '');
      const trailing = consumed.slice(trimmed.length);
      out.push(renderLink(trimmed, trimmed, `autolink-${i}`));
      pushText(trailing);
      i += consumed.length;
      continue;
    }

    // Consume until next potential marker
    const nextUrlStart = (() => {
      const matchIndex = s.slice(i).search(/https?:\/\//i);
      return matchIndex === -1 ? -1 : i + matchIndex;
    })();

    const nextMarkers = [
      s.indexOf('`', i),
      s.indexOf('[', i),
      s.indexOf('*', i),
      s.indexOf('~', i),
      nextUrlStart,
    ].filter((n) => n !== -1);

    const next = nextMarkers.length ? Math.min(...nextMarkers) : -1;

    if (next === -1) {
      pushText(s.slice(i));
      break;
    }

    if (next === i) {
      // Defensive: avoid infinite loops on unmatched markers.
      pushText(s[i]);
      i += 1;
      continue;
    }

    pushText(s.slice(i, next));
    i = next;
  }

  return out;
}

export default AgentMarkdown;
