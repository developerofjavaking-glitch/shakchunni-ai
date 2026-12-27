import { useEffect, useRef, type KeyboardEvent } from "react";
import { ArrowUp, Square } from "lucide-react";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  isStreaming: boolean;
  autoFocus?: boolean;
}

export function Composer({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
  autoFocus = true,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 200);
    el.style.height = `${Math.max(nextHeight, 26)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus && !isStreaming) {
      textareaRef.current?.focus();
    }
  }, [autoFocus, isStreaming]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!isStreaming && value.trim().length > 0) {
        onSubmit();
      }
    }
  };

  const canSend = value.trim().length > 0;

  return (
    <div className="w-full px-4 pb-3 pt-2 bg-white dark:bg-[#212121]">
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-end gap-2 rounded-[26px] border border-[#dedede] dark:border-[#3c3c3c] bg-[#f4f4f4] dark:bg-[#2f2f2f] pl-5 pr-2.5 py-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_6px_rgba(0,0,0,0.25)] transition-colors focus-within:border-[#b5b5b5] dark:focus-within:border-[#525252]">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Shakchunni Ai"
            aria-label="Message Shakchunni Ai"
            className="chat-scroll max-h-[200px] min-h-[26px] flex-1 resize-none bg-transparent py-1 text-[15.5px] leading-6 text-[#0d0d0d] dark:text-[#ececec] placeholder:text-[#737373] dark:placeholder:text-[#9a9a9a] focus:outline-none"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              title="Stop generating"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0d0d0d] dark:bg-[#ececec] text-white dark:text-[#171717] hover:opacity-85 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f4f4] dark:focus-visible:ring-offset-[#2f2f2f]"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSend}
              aria-label="Send message"
              title="Send message"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d0d0d] dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f4f4] dark:focus-visible:ring-offset-[#2f2f2f] ${
                canSend
                  ? "bg-[#0d0d0d] dark:bg-[#ececec] text-white dark:text-[#171717] hover:opacity-85"
                  : "bg-[#d4d4d4] dark:bg-[#4a4a4a] text-[#8e8e8e] dark:text-[#212121] cursor-not-allowed"
              }`}
            >
              <ArrowUp className="h-5 w-5" strokeWidth={2.25} />
            </button>
          )}
        </div>

        <p className="mt-2.5 text-center text-xs text-[#737373] dark:text-[#9a9a9a]">
          Shakchunni Ai can make mistakes · Text-only chat for fun with friends.
        </p>
      </div>
    </div>
  );
}
