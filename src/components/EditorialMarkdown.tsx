import React from 'react';
import {
  InlineToken,
  parseEditorialMarkdown,
  tokenizeInlineEditorial,
} from '../utils/markdownBlocks';

const CANON_COLOR_MAP: Record<string, string> = {
  CONFIRMADO: 'text-[#1F6A45]',
  PROVISIONAL: 'text-[#2548B5]',
  PROPUESTA: 'text-[#8C5B14]',
  INCÓGNITA: 'text-[#62488C]',
  INCOGNITA: 'text-[#62488C]',
  DESCARTADO: 'text-[#6B7280]',
  'EN CONFLICTO': 'text-[#B4232C]',
  EN_CONFLICTO: 'text-[#B4232C]',
};

function renderInline(text: string): React.ReactNode {
  const tokens: InlineToken[] = tokenizeInlineEditorial(text);
  return tokens.map((tok, idx) => {
    if (tok.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-[#181A1F]">
          {renderInline(tok.value)}
        </strong>
      );
    }
    if (tok.type === 'italic') {
      return (
        <em key={idx} className="italic text-[#3A3F49]">
          {tok.value}
        </em>
      );
    }
    if (tok.type === 'canon') {
      const color = CANON_COLOR_MAP[tok.status] || 'text-[#181A1F]';
      return (
        <span key={idx} className={`text-[0.88em] font-semibold tracking-[0.025em] ${color}`}>
          {tok.value}
        </span>
      );
    }
    return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
  });
}

export const EditorialMarkdown: React.FC<{
  content: string;
  compact?: boolean;
}> = ({ content, compact = false }) => {
  const blocks = parseEditorialMarkdown(content);
  const textSize = compact ? 'text-[12.5px] leading-[1.6]' : 'text-[13.5px] leading-[1.68]';

  return (
    <div className={`space-y-3 text-[#22252C] ${textSize}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return block.level === 2 ? (
            <h4
              key={idx}
              className="font-editorial text-[15px] font-semibold text-[#181A1F] pt-1"
            >
              {renderInline(block.text)}
            </h4>
          ) : (
            <h5
              key={idx}
              className="text-[13px] font-semibold text-[#181A1F] pt-0.5"
            >
              {renderInline(block.text)}
            </h5>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 pl-4 list-disc marker:text-[#8E939E]">
              {block.items.map((item, i) => (
                <li key={i} className="pl-0.5">
                  {renderInline(item)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={idx} className="space-y-1.5 pl-4 list-decimal marker:text-[#5A606B] marker:font-mono marker:text-xs">
              {block.items.map((item, i) => (
                <li key={i} className="pl-0.5">
                  {renderInline(item)}
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="rounded-lg border border-[#E2E2DC] bg-[#F6F6F3] px-3.5 py-2.5 font-editorial italic text-[#3A3F49]"
            >
              {renderInline(block.text)}
            </blockquote>
          );
        }

        if (block.type === 'question') {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[#D8DCEB] bg-[#F5F7FC] px-3.5 py-2.5 space-y-1"
            >
              {block.label && (
                <p className="text-[11px] font-semibold text-[#2548B5]">
                  {block.label}
                </p>
              )}
              <p className="font-medium text-[#181A1F]">{renderInline(block.text)}</p>
            </div>
          );
        }

        return <p key={idx}>{renderInline(block.text)}</p>;
      })}
    </div>
  );
};
