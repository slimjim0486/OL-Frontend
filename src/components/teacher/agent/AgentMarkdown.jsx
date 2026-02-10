import React, { useMemo } from 'react';

// Lightweight markdown-ish renderer for chat.
// Supports: headings (#..######), horizontal rules (---), unordered/ordered lists,
// inline bold/italic/code, and preserves newlines within paragraphs.
const AgentMarkdown = ({ content }) => {
  const blocks = useMemo(() => parseMarkdownLite(content), [content]);
  if (!blocks.length) return null;
  return <div>{blocks}</div>;
};

function parseMarkdownLite(input) {
  const md = String(input ?? '').replace(/\r\n/g, '\n');
  if (!md.trim()) return [];

  const lines = md.split('\n');
  const nodes = [];

  let paraLines = [];
  let list = null; // { type: 'ul'|'ol', items: string[] }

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
            {renderInline(item)}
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

    // Horizontal rule
    if (/^\s*---+\s*$/.test(line)) {
      flushPara();
      flushList();
      nodes.push(<hr key={`hr-${nodes.length}`} className="my-3 border-gray-200" />);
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
      list.items.push(ulMatch[1]);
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
      list.items.push(olMatch[1]);
      continue;
    }

    // Normal paragraph line
    paraLines.push(line);
  }

  flushPara();
  flushList();

  return nodes;
}

function headingClassName(level) {
  switch (level) {
    case 1:
      return 'text-base font-bold mt-3 mb-2 first:mt-0';
    case 2:
      return 'text-sm font-bold mt-3 mb-2 first:mt-0';
    case 3:
      return 'text-sm font-semibold mt-3 mb-2 first:mt-0';
    default:
      return 'text-sm font-semibold mt-3 mb-2 first:mt-0';
  }
}

function renderParagraphLines(lines) {
  return lines.flatMap((line, idx) => {
    const parts = renderInline(line);
    if (idx === lines.length - 1) return parts;
    return [...parts, <br key={`br-${idx}`} />];
  });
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
            className="font-mono text-[12px] bg-gray-100 px-1 py-0.5 rounded"
          >
            {inner}
          </code>
        );
        i = j + 1;
        continue;
      }
    }

    // Bold: **text**
    if (s.startsWith('**', i)) {
      const j = s.indexOf('**', i + 2);
      if (j !== -1) {
        const inner = s.slice(i + 2, j);
        out.push(
          <strong key={`b-${i}-${j}`} className="font-semibold">
            {renderInline(inner)}
          </strong>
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

    // Consume until next potential marker
    const nextMarkers = [
      s.indexOf('`', i),
      s.indexOf('*', i),
    ].filter((n) => n !== -1);
    const next = nextMarkers.length ? Math.min(...nextMarkers) : -1;
    if (next === -1) {
      pushText(s.slice(i));
      break;
    }
    if (next === i) {
      // Defensive: avoid infinite loops on unmatched markers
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

