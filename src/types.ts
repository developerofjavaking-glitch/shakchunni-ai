export type MessageRole = "user" | "assistant";

export type ThemeMode = "dark" | "light";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  error?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface StarterPrompt {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
}

export const STARTER_PROMPTS: StarterPrompt[] = [
  {
    id: "roast",
    title: "Roast my friend gently",
    subtitle: "Lighthearted funny banter in Bangla",
    prompt: "আমার একটা বন্ধু খুব অলস, সারাদিন ঘুমায়। ওকে নিয়ে একটা মজার হালকা রোস্ট দাও!",
  },
  {
    id: "intro",
    title: "Introduce yourself",
    subtitle: "Ask who Cat really is",
    prompt: "হাই Cat! তুমি কে আর আমাদের সাথে কী কী মজা করতে পারো?",
  },
  {
    id: "riddle",
    title: "Tell a clever riddle",
    subtitle: "A quick brain teaser to challenge friends",
    prompt: "আমাকে একটা ট্রিকি কিন্তু মজার ধাঁধা বলো, আমি আমার বন্ধুদের জিজ্ঞেস করবো।",
  },
  {
    id: "debate",
    title: "Settle a classic debate",
    subtitle: "Biriyani vs Pizza — pick one side",
    prompt: "বিরিয়ানি নাকি পিজ্জা — কোনটা সেরা? দারুণ যুক্তি দিয়ে একটা দিক বেছে নাও!",
  },
];

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deriveChatTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "New chat";
  if (cleaned.length <= 42) return cleaned;
  return `${cleaned.slice(0, 42).trimEnd()}…`;
}

export interface ChatGroup {
  label: string;
  items: ChatSession[];
}

export function groupChatsByDate(chats: ChatSession[]): ChatGroup[] {
  const sorted = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const startOfSevenDays = startOfToday - 7 * 24 * 60 * 60 * 1000;

  const today: ChatSession[] = [];
  const yesterday: ChatSession[] = [];
  const previousSeven: ChatSession[] = [];
  const older: ChatSession[] = [];

  for (const chat of sorted) {
    if (chat.updatedAt >= startOfToday) {
      today.push(chat);
    } else if (chat.updatedAt >= startOfYesterday) {
      yesterday.push(chat);
    } else if (chat.updatedAt >= startOfSevenDays) {
      previousSeven.push(chat);
    } else {
      older.push(chat);
    }
  }

  const groups: ChatGroup[] = [];
  if (today.length > 0) groups.push({ label: "Today", items: today });
  if (yesterday.length > 0) groups.push({ label: "Yesterday", items: yesterday });
  if (previousSeven.length > 0)
    groups.push({ label: "Previous 7 days", items: previousSeven });
  if (older.length > 0) groups.push({ label: "Older", items: older });

  return groups;
}
