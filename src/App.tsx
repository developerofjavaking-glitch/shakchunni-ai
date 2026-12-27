import { useState, useEffect, useRef, useCallback } from "react";
import { ChevronDown, Moon, PanelLeftOpen, SquarePen, Sun } from "lucide-react";
import {
  createId,
  deriveChatTitle,
  STARTER_PROMPTS,
  type ChatMessage,
  type ChatSession,
  type ThemeMode,
} from "./types";
import { Sidebar } from "./components/Sidebar";
import { MessageItem } from "./components/MessageItem";
import { Composer } from "./components/Composer";
import { CatLogo } from "./components/CatLogo";

const STORAGE_KEY_CHATS = "cat_chats_v1";
const STORAGE_KEY_ACTIVE_CHAT = "cat_active_chat_v1";
const STORAGE_KEY_THEME = "cat_theme";

function loadInitialChats(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CHATS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is ChatSession =>
        Boolean(c) &&
        typeof c.id === "string" &&
        typeof c.title === "string" &&
        Array.isArray(c.messages)
    );
  } catch {
    return [];
  }
}

function loadInitialActiveChatId(initialChats: ChatSession[]): string | null {
  try {
    const savedId = localStorage.getItem(STORAGE_KEY_ACTIVE_CHAT);
    if (savedId && initialChats.some((c) => c.id === savedId)) {
      return savedId;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Default dark
  }
  return "dark";
}

function getInitialSidebarOpen(): boolean {
  if (typeof window === "undefined") return true;
  return window.innerWidth >= 768;
}

export default function App() {
  const [chats, setChats] = useState<ChatSession[]>(loadInitialChats);
  const [activeChatId, setActiveChatId] = useState<string | null>(() =>
    loadInitialActiveChatId(chats)
  );
  const [draft, setDraft] = useState("");
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(getInitialSidebarOpen);
  const [streamingInfo, setStreamingInfo] = useState<{
    chatId: string;
    messageId: string;
  } | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const isStreaming = streamingInfo !== null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(chats));
    } catch {
      // Storage quota ignored
    }
  }, [chats]);

  useEffect(() => {
    try {
      if (activeChatId) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_CHAT, activeChatId);
      } else {
        localStorage.removeItem(STORAGE_KEY_ACTIVE_CHAT);
      }
    } catch {
      // Storage blocked
    }
  }, [activeChatId]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // Storage blocked
    }
  }, [theme]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    if (stickToBottomRef.current) {
      scrollToBottom("auto");
    }
  }, [activeChat?.messages, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 80;
    stickToBottomRef.current = nearBottom;
    setShowScrollBottom(!nearBottom && el.scrollHeight > el.clientHeight + 120);
  };

  const clearTypingTimer = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTypingTimer();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [clearTypingTimer]);

  const stopStreaming = useCallback(() => {
    clearTypingTimer();
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setStreamingInfo(null);
  }, [clearTypingTimer]);

  const streamAssistantReply = useCallback(
    async (
      chatId: string,
      assistantMessageId: string,
      historyForApi: Array<{ role: "user" | "assistant"; content: string }>
    ) => {
      clearTypingTimer();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setStreamingInfo({ chatId, messageId: assistantMessageId });
      stickToBottomRef.current = true;

      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      const updateAssistant = (
        updater: (prev: ChatMessage) => ChatMessage
      ) => {
        setChats((prev) =>
          prev.map((chat) => {
            if (chat.id !== chatId) return chat;
            return {
              ...chat,
              updatedAt: Date.now(),
              messages: chat.messages.map((m) =>
                m.id === assistantMessageId ? updater(m) : m
              ),
            };
          })
        );
      };

      // Word-by-word typing animation buffer so bursts never dump all at once.
      let pending = "";
      let displayed = "";
      let networkDone = false;
      let stopped = false;

      const finishStreaming = () => {
        clearTypingTimer();
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setStreamingInfo(null);
        }
      };

      const popNextWord = (): string => {
        if (!pending) return "";
        if (reduceMotion) {
          const all = pending;
          pending = "";
          return all;
        }
        // Preserve leading whitespace/newlines cleanly.
        const leadingWs = pending.match(/^(\s+)/);
        if (leadingWs) {
          const chunk = leadingWs[1];
          pending = pending.slice(chunk.length);
          return chunk;
        }
        // Emit one complete word + trailing whitespace if ready.
        const completeWord = pending.match(/^(\S+\s+)/);
        if (completeWord) {
          const chunk = completeWord[1];
          pending = pending.slice(chunk.length);
          return chunk;
        }
        // Flush final trailing word once the network stream ends or token gets long (e.g. URL).
        if (networkDone || pending.length >= 28) {
          const word = pending;
          pending = "";
          return word;
        }
        return "";
      };

      const scheduleTick = () => {
        if (stopped || typingTimerRef.current !== null) return;
        const delay = pending.length > 200 ? 22 : 48;
        typingTimerRef.current = window.setTimeout(() => {
          typingTimerRef.current = null;
          if (stopped || abortControllerRef.current !== controller) return;

          const chunk = popNextWord();
          if (chunk) {
            displayed += chunk;
            const snapshot = displayed;
            updateAssistant((m) => ({ ...m, content: snapshot }));
          }

          if (pending.length > 0 && (networkDone || /^(\s|\S+\s)/.test(pending) || pending.length >= 28)) {
            scheduleTick();
          } else if (networkDone && pending.length === 0) {
            finishStreaming();
          }
        }, delay);
      };

      const enqueueDelta = (text: string) => {
        if (!text || stopped) return;
        pending += text;
        if (reduceMotion) {
          displayed += pending;
          pending = "";
          const snapshot = displayed;
          updateAssistant((m) => ({ ...m, content: snapshot }));
          return;
        }
        scheduleTick();
      };

      controller.signal.addEventListener("abort", () => {
        stopped = true;
        clearTypingTimer();
      });

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chatId,
            messages: historyForApi,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errText = "Could not reach Cat. Please try again.";
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errText = errJson.error;
          } catch {
            // Keep default message
          }
          updateAssistant((m) => ({ ...m, error: errText }));
          finishStreaming();
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          updateAssistant((m) => ({
            ...m,
            error: "Streaming response was empty. Please try again.",
          }));
          finishStreaming();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done || stopped) break;

          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";

          for (const part of parts) {
            const line = part
              .split("\n")
              .find((l) => l.startsWith("data:"));
            if (!line) continue;

            const raw = line.slice(5).trim();
            if (!raw) continue;

            let event: { type?: string; text?: string; message?: string };
            try {
              event = JSON.parse(raw);
            } catch {
              continue;
            }

            if (event.type === "delta" && typeof event.text === "string") {
              enqueueDelta(event.text);
            } else if (event.type === "error") {
              stopped = true;
              clearTypingTimer();
              pending = "";
              updateAssistant((m) => ({
                ...m,
                error:
                  event.message ||
                  "Something went wrong. Please try again.",
              }));
              finishStreaming();
              return;
            }
          }
        }

        if (!stopped) {
          networkDone = true;
          if (pending.length === 0) {
            finishStreaming();
          } else {
            scheduleTick();
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        stopped = true;
        clearTypingTimer();
        pending = "";
        updateAssistant((m) => ({
          ...m,
          error:
            "Connection interrupted. Please check your connection and try again.",
        }));
        finishStreaming();
      }
    },
    [clearTypingTimer]
  );

  const sendMessage = useCallback(
    (textOverride?: string) => {
      const content = (textOverride ?? draft).trim();
      if (!content || isStreaming) return;

      const now = Date.now();
      const userMsg: ChatMessage = {
        id: createId(),
        role: "user",
        content,
        createdAt: now,
      };
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: "",
        createdAt: now + 1,
      };

      setDraft("");

      let targetChatId = activeChatId;
      let historyForApi: Array<{ role: "user" | "assistant"; content: string }> =
        [];

      const existingChat = targetChatId
        ? chats.find((c) => c.id === targetChatId)
        : undefined;

      if (existingChat) {
        targetChatId = existingChat.id;
        historyForApi = [
          ...existingChat.messages
            .filter((m) => !m.error && m.content.trim().length > 0)
            .map((m) => ({ role: m.role, content: m.content })),
          { role: "user", content },
        ];

        setChats((prev) =>
          prev.map((c) =>
            c.id === existingChat.id
              ? {
                  ...c,
                  updatedAt: now,
                  messages: [...c.messages, userMsg, assistantMsg],
                }
              : c
          )
        );
      } else {
        targetChatId = createId();
        historyForApi = [{ role: "user", content }];

        const newChat: ChatSession = {
          id: targetChatId,
          title: deriveChatTitle(content),
          createdAt: now,
          updatedAt: now,
          messages: [userMsg, assistantMsg],
        };

        setChats((prev) => [newChat, ...prev]);
        setActiveChatId(targetChatId);
      }

      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      }

      void streamAssistantReply(targetChatId, assistantMsg.id, historyForApi);
    },
    [activeChatId, chats, draft, isStreaming, streamAssistantReply]
  );

  const handleRegenerate = useCallback(
    (assistantMessageId: string) => {
      if (!activeChat || isStreaming) return;
      const idx = activeChat.messages.findIndex(
        (m) => m.id === assistantMessageId
      );
      if (idx <= 0) return;

      const priorMessages = activeChat.messages.slice(0, idx);
      const historyForApi = priorMessages
        .filter((m) => !m.error && m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content }));

      if (
        historyForApi.length === 0 ||
        historyForApi[historyForApi.length - 1].role !== "user"
      ) {
        return;
      }

      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChat.id
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: c.messages.map((m) =>
                  m.id === assistantMessageId
                    ? { ...m, content: "", error: undefined }
                    : m
                ),
              }
            : c
        )
      );

      void streamAssistantReply(
        activeChat.id,
        assistantMessageId,
        historyForApi
      );
    },
    [activeChat, isStreaming, streamAssistantReply]
  );

  const handleNewChat = () => {
    stopStreaming();
    setActiveChatId(null);
    setDraft("");
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleSelectChat = (chatId: string) => {
    if (chatId !== activeChatId) {
      stopStreaming();
      setActiveChatId(chatId);
      stickToBottomRef.current = true;
    }
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleRenameChat = (chatId: string, title: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, title } : c))
    );
  };

  const handleDeleteChat = (chatId: string) => {
    if (streamingInfo?.chatId === chatId) {
      stopStreaming();
    }
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  };

  const handleClearAllChats = () => {
    stopStreaming();
    setChats([]);
    setActiveChatId(null);
    setDraft("");
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const lastAssistantId = activeChat
    ? [...activeChat.messages]
        .reverse()
        .find((m) => m.role === "assistant")?.id
    : undefined;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white dark:bg-[#212121] text-[#0d0d0d] dark:text-[#ececec]">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        isOpen={sidebarOpen}
        theme={theme}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onRenameChat={handleRenameChat}
        onDeleteChat={handleDeleteChat}
        onClearAllChats={handleClearAllChats}
        onToggleTheme={toggleTheme}
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Minimal ChatGPT-style top bar */}
        <header className="flex h-14 shrink-0 items-center justify-between px-3 sm:px-4">
          <div className="flex items-center gap-2 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                title="Open sidebar"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-[#f0f0f0] dark:hover:bg-[#2f2f2f] hover:text-[#0d0d0d] dark:hover:text-white transition-colors"
              >
                <PanelLeftOpen className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleNewChat}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[#f0f0f0] dark:hover:bg-[#2f2f2f] transition-colors whitespace-nowrap shrink-0"
              title="Cat"
            >
              <CatLogo size={28} isThinking={isStreaming} />
              <span className="text-[16px] font-semibold tracking-[-0.015em] text-[#0d0d0d] dark:text-[#ececec]">
                Cat
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              aria-label="New chat"
              title="New chat"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-[#f0f0f0] dark:hover:bg-[#2f2f2f] hover:text-[#0d0d0d] dark:hover:text-white transition-colors md:hidden"
            >
              <SquarePen className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-[#f0f0f0] dark:hover:bg-[#2f2f2f] hover:text-[#0d0d0d] dark:hover:text-white transition-colors"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable main chat viewport */}
        <main
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="chat-scroll flex-1 overflow-y-auto px-4"
        >
          {!activeChat || activeChat.messages.length === 0 ? (
            <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col items-center justify-center py-10">
              <CatLogo size={68} className="mb-5" />
              <h1 className="mb-8 text-center text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#0d0d0d] dark:text-[#ececec] [text-wrap:balance]">
                What&apos;s on your mind today?
              </h1>

              <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => sendMessage(item.prompt)}
                    className="flex flex-col items-start rounded-2xl border border-[#e5e5e5] dark:border-[#343434] bg-white dark:bg-[#212121] px-4 py-3.5 text-left hover:bg-[#f6f6f6] dark:hover:bg-[#2a2a2a] transition-colors"
                  >
                    <span className="text-[14px] font-medium text-[#0d0d0d] dark:text-[#ececec]">
                      {item.title}
                    </span>
                    <span className="mt-0.5 text-[12.5px] text-[#737373] dark:text-[#9a9a9a]">
                      {item.subtitle}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-6 pt-4 pb-8">
              {activeChat.messages.map((msg) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  isStreamingHere={
                    streamingInfo?.chatId === activeChat.id &&
                    streamingInfo?.messageId === msg.id
                  }
                  isLastAssistant={msg.id === lastAssistantId}
                  onRegenerate={() => handleRegenerate(msg.id)}
                  onRetry={() => handleRegenerate(msg.id)}
                  disableActions={isStreaming}
                />
              ))}
            </div>
          )}
        </main>

        {/* Scroll-to-bottom button */}
        {showScrollBottom && activeChat && activeChat.messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              stickToBottomRef.current = true;
              scrollToBottom("smooth");
            }}
            aria-label="Scroll to bottom"
            title="Scroll to bottom"
            className="absolute bottom-[126px] sm:bottom-[108px] left-1/2 z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-[#d9d9d9] dark:border-[#3d3d3d] bg-white dark:bg-[#2a2a2a] text-[#3d3d3d] dark:text-[#ececec] shadow-sm hover:bg-[#f4f4f4] dark:hover:bg-[#343434] transition-colors"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}

        {/* Strictly text-only bottom composer */}
        <Composer
          value={draft}
          onChange={setDraft}
          onSubmit={() => sendMessage()}
          onStop={stopStreaming}
          isStreaming={isStreaming}
        />
      </div>
    </div>
  );
}
