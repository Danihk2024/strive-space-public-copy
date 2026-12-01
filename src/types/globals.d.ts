// src/types/globals.d.ts
type GtagCommand = "config" | "event" | "js" | "set"| "consent";

interface Window {
  gtag: (
    command: GtagCommand,
    targetId: string,
    params?: Record<string, string | number | boolean>
  ) => void;
}