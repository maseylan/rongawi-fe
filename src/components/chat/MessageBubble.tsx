'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';
import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { ChatMessage } from '@/types';
import { cn } from '@/lib/utils';

// ─── Code block dengan label bahasa + copy button ───
function CodeBlock({ language, children }: { language: string; children: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl overflow-hidden bg-[#1a1b1e] my-3 border border-[#3c3f43]/50">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#1e1f20] border-b border-[#3c3f43]/50">
        <span className="text-xs font-medium text-[#9aa0a6] capitalize">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-[#9aa0a6] hover:text-[#e3e3e3] transition-colors cursor-pointer"
        >
          {copied
            ? <><Check size={13} className="text-green-400" /><span className="text-green-400">Disalin</span></>
            : <><Copy size={13} /><span>Salin</span></>
          }
        </button>
      </div>
      {/* Code */}
      <pre className="p-4 overflow-x-auto">
        <code className="text-xs font-mono text-[#e3e3e3] leading-relaxed">{children}</code>
      </pre>
    </div>
  );
}

// ─── Markdown components ───
const makeComponents = (): Components => ({
  h1: ({ children }) => <h1 className="text-xl font-semibold text-[#e3e3e3] mt-6 mb-3 first:mt-0">{children}</h1>,
  h2: ({ children }) => <h2 className="text-lg font-semibold text-[#e3e3e3] mt-5 mb-2 first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="text-base font-semibold text-[#e3e3e3] mt-4 mb-2 first:mt-0">{children}</h3>,
  h4: ({ children }) => <h4 className="text-sm font-semibold text-[#e3e3e3] mt-3 mb-1">{children}</h4>,
  p:  ({ children }) => <p className="text-[#e3e3e3] leading-7 mb-4 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-4 ml-5 space-y-1.5 list-disc marker:text-[#9aa0a6]">{children}</ul>,
  ol: ({ children }) => <ol className="mb-4 ml-5 space-y-1.5 list-decimal marker:text-[#9aa0a6]">{children}</ol>,
  li: ({ children }) => <li className="text-[#e3e3e3] leading-7 pl-1">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-[#e3e3e3]">{children}</strong>,
  em: ({ children }) => <em className="italic text-[#c084fc]">{children}</em>,
  hr: () => <hr className="my-5 border-[#3c3f43]" />,
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-[#8ab4f8] pl-4 my-4 italic text-[#9aa0a6]">
      {children}
    </blockquote>
  ),
  // Inline code
  code: ({ className, children }) => {
    const lang = (className ?? '').replace('language-', '');
    const content = String(children).replace(/\n$/, '');
    const isBlock = Boolean(className);

    if (isBlock) {
      return <CodeBlock language={lang}>{content}</CodeBlock>;
    }
    return (
      <code className="px-1.5 py-0.5 rounded-md text-xs font-mono bg-[#2a2b2d] text-[#8ab4f8] border border-[#3c3f43]/60">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <>{children}</>,
  table: ({ children }) => (
    <div className="overflow-x-auto my-4 rounded-xl border border-[#3c3f43]">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#1e1f20]">{children}</thead>,
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-left text-xs font-semibold text-[#9aa0a6] uppercase tracking-wider border-b border-[#3c3f43]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 text-[#e3e3e3] border-b border-[#3c3f43]/50 last:border-0">
      {children}
    </td>
  ),
  a: ({ href, children }) => {
    const url = String(href ?? '#');
    const isExternal = url.startsWith('http');
    const cls = "text-[#8ab4f8] hover:text-[#aecbfa] underline underline-offset-2 transition-colors";
    return isExternal
      ? <a href={url} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
      : <a href={url} className={cls}>{children}</a>;
  },
});

const markdownComponents = makeComponents();

export default function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[70%] bg-[#2a2b2d] rounded-3xl rounded-br-lg px-5 py-3 text-sm text-[#e3e3e3] leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </div>
      </div>
    );
  }

  // AI message — no bubble, full width
  return (
    <div className="flex items-start gap-4">
      {/* AI avatar */}
      <div className="size-8 rounded-full bg-gradient-to-br from-[#8ab4f8] via-[#c084fc] to-[#f472b6] flex items-center justify-center flex-shrink-0 mt-0.5">
        <span className="text-white text-xs font-bold">AI</span>
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        {/* Typing indicator */}
        {message.streaming && !message.content && (
          <div className="flex gap-1 items-center py-2">
            <span className="size-2 rounded-full bg-[#8ab4f8] animate-bounce [animation-delay:0ms]" />
            <span className="size-2 rounded-full bg-[#c084fc] animate-bounce [animation-delay:150ms]" />
            <span className="size-2 rounded-full bg-[#f472b6] animate-bounce [animation-delay:300ms]" />
          </div>
        )}

        {/* Markdown content */}
        {message.content && (
          <div className="prose-custom text-sm">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {message.content}
            </ReactMarkdown>

            {/* Streaming cursor */}
            {message.streaming && (
              <span className="inline-block w-0.5 h-4 bg-[#8ab4f8] animate-pulse ml-0.5 align-middle" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}