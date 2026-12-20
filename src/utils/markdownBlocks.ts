export type MarkdownBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'question'; label?: string; text: string };

/**
 * Parses lightweight editorial Markdown into safe structured blocks
 * (no raw HTML injection). Also elevates a trailing single question
 * into a dedicated `question` block for clear visual hierarchy.
 */
export function parseEditorialMarkdown(raw: string): MarkdownBlock[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    // Heading (## or ###)
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length <= 2 ? 2 : 3,
        text: headingMatch[2].trim(),
      });
      i++;
      continue;
    }

    // Blockquote (> ...)
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ').trim() });
      continue;
    }

    // Unordered list (- or * or •)
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list (1. ...)
    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (collect consecutive non-empty plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  // Elevate a trailing question paragraph so the writer sees the single decision clearly
  if (blocks.length > 0) {
    const last = blocks[blocks.length - 1];
    if (last.type === 'paragraph') {
      const explicitLabel = last.text.match(
        /^\*\*(Siguiente decisión|Pregunta|Siguiente pregunta):?\*\*\s*(.+)$/i
      );
      if (explicitLabel) {
        blocks[blocks.length - 1] = {
          type: 'question',
          label: explicitLabel[1],
          text: explicitLabel[2].trim(),
        };
      } else if (
        blocks.length > 1 &&
        (last.text.startsWith('¿') || last.text.endsWith('?'))
      ) {
        blocks[blocks.length - 1] = {
          type: 'question',
          label: 'Siguiente pregunta',
          text: last.text,
        };
      }
    }
  }

  return blocks;
}

export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'canon'; status: string; value: string };

const CANON_PATTERN =
  /\b(CONFIRMADO|PROVISIONAL|PROPUESTA|INCÓGNITA|INCOGNITA|DESCARTADO|EN CONFLICTO|EN_CONFLICTO)\b/g;

/**
 * Splits a plain string into inline bold/italic/canon-status tokens cleanly.
 */
export function tokenizeInlineEditorial(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  // Match **bold**, *italic*, or canon keywords
  const regex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|\b(?:CONFIRMADO|PROVISIONAL|PROPUESTA|INCÓGNITA|INCOGNITA|DESCARTADO|EN CONFLICTO|EN_CONFLICTO)\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    } else if (CANON_PATTERN.test(raw)) {
      CANON_PATTERN.lastIndex = 0;
      tokens.push({ type: 'canon', status: raw, value: raw.replace('_', ' ') });
    } else {
      tokens.push({ type: 'text', value: raw });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}
