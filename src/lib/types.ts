export type Prompt = {
  id: string;
  title: string;
  body: string;
  collection: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  useCount: number;
  lastUsedAt: string | null;
};

export type Library = {
  version: 1;
  prompts: Prompt[];
};

export type View =
  | { kind: "all" }
  | { kind: "favorites" }
  | { kind: "recent" }
  | { kind: "collection"; name: string };

export type Collection = {
  name: string;
  color: string;
  count: number;
};

export type PromptDraft = {
  id: string | null;
  title: string;
  body: string;
  collection: string;
  tags: string;
  favorite: boolean;
};
