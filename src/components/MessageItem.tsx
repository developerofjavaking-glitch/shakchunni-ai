import { useState } from "react";
import { AlertCircle, Check, Copy, RotateCcw } from "lucide-react";
import { type ChatMessage } from "../types";
import { ShakchunniLogo } from "./ShakchunniLogo";
import { MarkdownContent } from "./MarkdownContent";

interface MessageItemProps {
  message: ChatMessage;
  isStreamingHere: boolean;
  isLastAssistant: boolean;
  onRegenerate: () => void;
  onRetry: () => void;
  disableActions: boolean;
}

export function MessageItem({
  message,
  isStreamingHere,
  isLastAssistant,
  onRegenerate,
  onRetry,
  disableActions,
}: MessageItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex w-full justify-end">
        <div className="max-w-[82%] sm:max-w-[75%] rounded-3xl bg-[#f4f4f4] dark:bg-[#2f2f2f] px-5 py-3 text-[15.5px] leading-[1.6] text-[#0d0d0d] dark:text-[#ececec] whitespace-pre-wrap break-words">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="group flex w-full items-start gap-3.5 sm:gap-4">
      <div className="pt-0.5">
        <ShakchunniLogo size={30} />
      </div>

      <div className="min-w-0 flex-1">
        {message.error ? (
          <div className="rounded-xl border border-[#dc2626]/30 bg-[#dc2626]/5 dark:bg-[#dc2626]/10 px-4 py-3 text-sm text-[#991b1b] dark:text-[#fca5a5]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#dc2626] dark:text-[#f87171]" />
              <div className="flex-1 min-w-0">
                <p className="leading-relaxed">{message.error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  disabled={disableActions}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#dc2626]/35 px-3 py-1.5 text-xs font-medium text-[#991b1b] dark:text-[#fecaca] hover:bg-[#dc2626]/10 transition-colors disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Try again</span>
                </button>
              </div>
            </div>
          </div>
        ) : message.content.length === 0 && isStreamingHere ? (
          <div className="flex h-7 items-center" aria-label="Shakchunni Ai is replying">
            <span className="streaming-dot inline-block h-3.5 w-3.5 rounded-full bg-[#0d0d0d] dark:bg-[#ececec]" />
          </div>
        ) : (
          <div>
            <MarkdownContent content={message.content} />
            {isStreamingHere && (
              <span
                className="streaming-dot ml-1 inline-block h-3 w-3 align-middle rounded-full bg-[#0d0d0d] dark:bg-[#ececec]"
                aria-hidden="true"
              />
            )}
          </div>
        )}

        {!isStreamingHere && !message.error && message.content.length > 0 && (
          <div
            className={`mt-2 flex items-center gap-1 transition-opacity duration-150 ${
              isLastAssistant ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
            }`}
          >
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy response"
              title="Copy response"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-[#6e6e6e] dark:text-[#9a9a9a] hover:bg-[#f0f0f0] dark:hover:bg-[#2f2f2f] hover:text-[#0d0d0d] dark:hover:text-[#ececec] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {isLastAssistant && (
              <button
                type="button"
                onClick={onRegenerate}
                disabled={disableActions}
                aria-label="Regenerate response"
                title="Regenerate response"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-[#6e6e6e] dark:text-[#9a9a9a] hover:bg-[#f0f0f0] dark:hover:bg-[#2f2f2f] hover:text-[#0d0d0d] dark:hover:text-[#ececec] transition-colors disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
