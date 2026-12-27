import { useState, useMemo, useRef, useEffect } from "react";
import {
  Check,
  Moon,
  PanelLeftClose,
  Pencil,
  Search,
  SquarePen,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import {
  groupChatsByDate,
  type ChatSession,
  type ThemeMode,
} from "../types";
import { CatLogo } from "./CatLogo";

interface SidebarProps {
  chats: ChatSession[];
  activeChatId: string | null;
  isOpen: boolean;
  theme: ThemeMode;
  onClose: () => void;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onRenameChat: (chatId: string, title: string) => void;
  onDeleteChat: (chatId: string) => void;
  onClearAllChats: () => void;
  onToggleTheme: () => void;
}

export function Sidebar({
  chats,
  activeChatId,
  isOpen,
  theme,
  onClose,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  onClearAllChats,
  onToggleTheme,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const editInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [editingId]);

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (chat) =>
        chat.title.toLowerCase().includes(q) ||
        chat.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [chats, searchQuery]);

  const groups = useMemo(() => groupChatsByDate(filteredChats), [filteredChats]);

  const startRename = (chat: ChatSession) => {
    setEditingId(chat.id);
    setEditingTitle(chat.title);
  };

  const commitRename = () => {
    if (editingId) {
      const next = editingTitle.trim();
      if (next) {
        onRenameChat(editingId, next);
      }
      setEditingId(null);
      setEditingTitle("");
    }
  };

  const cancelRename = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/45 md:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Chat history sidebar"
        className={`fixed md:static inset-y-0 left-0 z-40 flex h-full w-[264px] shrink-0 flex-col bg-[#f9f9f9] dark:bg-[#171717] border-r border-[#e8e8e8] dark:border-[#2a2a2a] transition-transform duration-200 ease-out ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full md:hidden"
        }`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            title="Close sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-[#ececec] dark:hover:bg-[#2a2a2a] hover:text-[#0d0d0d] dark:hover:text-white transition-colors"
          >
            <PanelLeftClose className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onNewChat}
            aria-label="New chat"
            title="New chat"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-[#ececec] dark:hover:bg-[#2a2a2a] hover:text-[#0d0d0d] dark:hover:text-white transition-colors"
          >
            <SquarePen className="h-5 w-5" />
          </button>
        </div>

        {/* Brand & New Chat row */}
        <div className="px-2.5 pb-2 space-y-1">
          <button
            type="button"
            onClick={onNewChat}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[#0d0d0d] dark:text-[#ececec] hover:bg-[#ececec] dark:hover:bg-[#242424] transition-colors"
          >
            <CatLogo size={26} />
            <span className="truncate whitespace-nowrap font-semibold">Cat</span>
            <span className="ml-auto text-xs font-normal text-[#737373] dark:text-[#8e8e8e] whitespace-nowrap">
              New chat
            </span>
          </button>

          <div className="relative flex items-center px-1 pt-1">
            <Search className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#737373] dark:text-[#8e8e8e]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats"
              aria-label="Search chats"
              className="h-9 w-full rounded-lg bg-[#efefef] dark:bg-[#222222] pl-8 pr-7 text-[13px] text-[#0d0d0d] dark:text-[#ececec] placeholder:text-[#737373] dark:placeholder:text-[#8e8e8e] focus:outline-none focus:ring-1 focus:ring-[#b5b5b5] dark:focus:ring-[#4a4a4a]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 flex h-5 w-5 items-center justify-center rounded text-[#737373] hover:text-[#0d0d0d] dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Grouped chat list */}
        <nav className="chat-scroll flex-1 overflow-y-auto px-2.5 py-2 space-y-4">
          {groups.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-[#737373] dark:text-[#8e8e8e]">
              {searchQuery
                ? "No matching chats found."
                : "Your conversations will appear here."}
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.label}>
                <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#737373] dark:text-[#8e8e8e]">
                  {group.label}
                </div>
                <ul className="space-y-0.5">
                  {group.items.map((chat) => {
                    const isActive = chat.id === activeChatId;
                    const isEditing = chat.id === editingId;

                    return (
                      <li key={chat.id}>
                        {isEditing ? (
                          <div className="flex items-center gap-1 rounded-lg bg-[#ececec] dark:bg-[#2a2a2a] px-2 py-1.5">
                            <input
                              ref={editInputRef}
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitRename();
                                if (e.key === "Escape") cancelRename();
                              }}
                              onBlur={commitRename}
                              className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[#0d0d0d] dark:text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={commitRename}
                              aria-label="Save chat title"
                              className="flex h-6 w-6 items-center justify-center rounded text-[#5d5d5d] dark:text-[#b4b4b4] hover:text-[#0d0d0d] dark:hover:text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div
                            className={`group flex items-center rounded-lg transition-colors ${
                              isActive
                                ? "bg-[#e8e8e8] dark:bg-[#282828] text-[#0d0d0d] dark:text-white"
                                : "text-[#2d2d2d] dark:text-[#d6d6d6] hover:bg-[#efefef] dark:hover:bg-[#222222]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectChat(chat.id)}
                              className="min-w-0 flex-1 px-2.5 py-2 text-left text-[13.5px] leading-5 truncate"
                              title={chat.title}
                            >
                              {chat.title}
                            </button>

                            <div
                              className={`flex shrink-0 items-center pr-1.5 transition-opacity ${
                                isActive
                                  ? "opacity-100"
                                  : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => startRename(chat)}
                                aria-label="Rename chat"
                                title="Rename"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-[#6e6e6e] dark:text-[#9a9a9a] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[#0d0d0d] dark:hover:text-white transition-colors"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteChat(chat.id)}
                                aria-label="Delete chat"
                                title="Delete"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-[#6e6e6e] dark:text-[#9a9a9a] hover:bg-[#dc2626]/10 hover:text-[#dc2626] dark:hover:text-[#f87171] transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </nav>

        {/* Bottom footer controls */}
        <div className="border-t border-[#e8e8e8] dark:border-[#2a2a2a] p-2.5 space-y-1">
          {chats.length > 0 &&
            (confirmClear ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[#dc2626]/8 dark:bg-[#dc2626]/15 px-3 py-2 text-xs">
                <span className="text-[#991b1b] dark:text-[#fca5a5] font-medium">
                  Delete all chats?
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllChats();
                      setConfirmClear(false);
                    }}
                    className="rounded px-2 py-1 font-medium text-white bg-[#dc2626] hover:bg-[#b91c1c] transition-colors whitespace-nowrap"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded px-2 py-1 text-[#5d5d5d] dark:text-[#c7c7c7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-[#5d5d5d] dark:text-[#b4b4b4] hover:bg-[#ececec] dark:hover:bg-[#242424] hover:text-[#dc2626] dark:hover:text-[#f87171] transition-colors"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">Clear all chats</span>
              </button>
            ))}

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-[#2d2d2d] dark:text-[#d6d6d6] hover:bg-[#ececec] dark:hover:bg-[#242424] transition-colors"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">Light mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">Dark mode</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
