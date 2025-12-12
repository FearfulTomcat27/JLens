// JSONL Viewer 类型定义

export interface JsonLine {
  id: number;
  raw: string;
  parsed: Record<string, unknown> | null;
  error?: string;
}

export type ViewMode = "card" | "table" | "raw";
