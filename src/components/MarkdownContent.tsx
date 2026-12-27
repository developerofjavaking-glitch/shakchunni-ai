import { useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  language?: string;
  children: ReactNode;
}

function CodeBlock({ language, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const rawText = String(children).replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-[#e5e5e5] dark:border-[#343434] bg-[#f7f7f8] dark:bg-[#0d0d0d]">
      <div className="flex items-center justify-between px-4 py-2 text-xs text-[#5d5d5d] dark:text-[#b4b4b4] bg-[#ececef] dark:bg-[#2a2a2a] border-b border-[#e5e5e5] dark:border-[#343434]">
        <span className="font-mono lowercase">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#3d3d3d] dark:text-[#d1d1d1] hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <pre className="chat-scroll overflow-x-auto p-4 text-[13.5px] leading-6 font-mono text-[#171717] dark:text-[#ececec]">
        <code>{rawText}</code>
      </pre>
    </div>
  );
}

interface MarkdownContentProps {
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div className="chat-prose text-[15.5px] leading-[1.7] text-[#0d0d0d] dark:text-[#ececec] break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          h1: ({ children }) => (
            <h1 className="mt-6 mb-3 text-xl font-semibold tracking-tight text-[#0d0d0d] dark:text-white first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-5 mb-2.5 text-lg font-semibold tracking-tight text-[#0d0d0d] dark:text-white first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 mb-2 text-base font-semibold text-[#0d0d0d] dark:text-white first:mt-0">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="mb-3 ml-5 list-disc space-y-1.5 marker:text-[#8e8e8e]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-3 ml-5 list-decimal space-y-1.5 marker:text-[#8e8e8e]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[#0d0d0d] dark:text-white">
              {children}
            </strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="my-3 pl-4 py-1 text-[#4a4a4a] dark:text-[#c7c7c7] italic bg-[#f7f7f8] dark:bg-[#2a2a2a]/60 rounded-r-lg">
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className="my-5 border-t border-[#e5e5e5] dark:border-[#343434]" />
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[#8e8e8e] underline-offset-2 hover:text-[#0d0d0d] dark:hover:text-white transition-colors"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="chat-scroll my-4 overflow-x-auto rounded-lg border border-[#e5e5e5] dark:border-[#343434]">
              <table className="w-full border-collapse text-left text-sm tabular-nums">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#f4f4f4] dark:bg-[#2a2a2a] text-[#0d0d0d] dark:text-white">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 font-semibold border-b border-[#e5e5e5] dark:border-[#343434]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2 border-b border-[#e5e5e5]/70 dark:border-[#343434]/70 last:border-b-0">
              {children}
            </td>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children, ...props }) => {
            const match = /language-([\w-]+)/.exec(className || "");
            const isBlock = Boolean(match) || String(children).includes("\n");
            if (isBlock) {
              return <CodeBlock language={match?.[1]}>{children}</CodeBlock>;
            }
            return (
              <code
                {...props}
                className="rounded-md bg-[#efefef] dark:bg-[#333333] px-1.5 py-0.5 text-[0.9em] font-mono text-[#171717] dark:text-[#ececec]"
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
