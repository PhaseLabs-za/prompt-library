import type { Collection, Library, Prompt } from "./types";

const PALETTE = [
  "#B85C38",
  "#6C8467",
  "#6B85A3",
  "#C99A3E",
  "#96688A",
  "#4F8683",
  "#A2764C",
  "#A6524B",
];

/** Stable colour for a shelf name, so shelves keep their spine across restarts. */
export function colorFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length] ?? PALETTE[0]!;
}

export function collectionsOf(prompts: Prompt[]): Collection[] {
  const counts = new Map<string, number>();
  for (const prompt of prompts) {
    const name = prompt.collection.trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count, color: colorFor(name) }));
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function parseTags(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(/[,\n]/)
        .map((tag) => tag.trim().replace(/^#/, "").toLowerCase())
        .filter(Boolean),
    ),
  ];
}

export function titleFromBody(body: string): string {
  const firstLine = body
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (!firstLine) return "Untitled prompt";
  const short = firstLine.length > 60 ? `${firstLine.slice(0, 57).trimEnd()}…` : firstLine;
  return short;
}

function isoDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

export function seedLibrary(): Library {
  const prompts: Prompt[] = [
    {
      id: newId(),
      title: "Name things",
      body:
        "Give me twelve names for [thing].\n\nMix three registers: plain, playful, and a little literary. One line on why each one fits. No names ending in -ly or -ify, and nothing that sounds like a startup.",
      collection: "Writing",
      tags: ["naming", "brainstorm"],
      favorite: true,
      createdAt: isoDaysAgo(21),
      updatedAt: isoDaysAgo(2),
      useCount: 6,
      lastUsedAt: isoDaysAgo(2),
    },
    {
      id: newId(),
      title: "Sharp edit",
      body:
        "Edit the draft below.\n\nKeep my voice. Cut 20% of the words. Kill every adverb you can live without, and flag any sentence doing two jobs at once.\n\nReturn the edited version first, then a short list of what you changed and why.\n\n---\n[paste draft]",
      collection: "Writing",
      tags: ["editing"],
      favorite: false,
      createdAt: isoDaysAgo(18),
      updatedAt: isoDaysAgo(5),
      useCount: 3,
      lastUsedAt: isoDaysAgo(5),
    },
    {
      id: newId(),
      title: "Code review, kindly",
      body:
        "Review the diff below like a senior engineer who likes the author.\n\nFind the bug that pages someone at 3am. Name the failure mode concretely, then suggest the smallest change that fixes it. Mention style only if it hides a bug.\n\n---\n[paste diff]",
      collection: "Code",
      tags: ["review"],
      favorite: true,
      createdAt: isoDaysAgo(30),
      updatedAt: isoDaysAgo(1),
      useCount: 9,
      lastUsedAt: isoDaysAgo(1),
    },
    {
      id: newId(),
      title: "Commit message",
      body:
        "Write a conventional commit for the staged changes.\n\nSubject line under 60 characters, imperative mood. Then a body of at most four lines explaining why the change exists, not what it does.",
      collection: "Code",
      tags: ["git"],
      favorite: false,
      createdAt: isoDaysAgo(12),
      updatedAt: isoDaysAgo(12),
      useCount: 1,
      lastUsedAt: null,
    },
    {
      id: newId(),
      title: "Read a paper with me",
      body:
        "Summarise the attached paper for someone technical but outside this field.\n\nFour parts: the question, the method, the result that actually matters, and three reasons it might not replicate. No hype.",
      collection: "Research",
      tags: ["papers"],
      favorite: false,
      createdAt: isoDaysAgo(9),
      updatedAt: isoDaysAgo(9),
      useCount: 0,
      lastUsedAt: null,
    },
    {
      id: newId(),
      title: "Explain it simply",
      body:
        "Explain the following in plain language, as if to a curious twelve-year-old.\n\nGive me one concrete analogy first, then the precise version in two sentences, then the one thing people usually get wrong about it.\n\nTopic: [topic]",
      collection: "Research",
      tags: ["explain", "teaching"],
      favorite: false,
      createdAt: isoDaysAgo(2),
      updatedAt: isoDaysAgo(2),
      useCount: 0,
      lastUsedAt: null,
    },
    {
      id: newId(),
      title: "Rubber duck",
      body:
        "I'm stuck on a bug. Here's what I think is happening:\n\n[my mental model]\n\nPlay my reasoning back to me, find the step where I'm assuming something unproven, and ask the one question that would expose it. Don't fix it yet.",
      collection: "Code",
      tags: ["debugging"],
      favorite: false,
      createdAt: isoDaysAgo(7),
      updatedAt: isoDaysAgo(7),
      useCount: 0,
      lastUsedAt: null,
    },
    {
      id: newId(),
      title: "Rewrite for the reader",
      body:
        "Rewrite the passage below for someone who will read it once, quickly, on a phone.\n\nFrontload the point. Short paragraphs. No throat-clearing. Keep every fact.\n\n---\n[paste passage]",
      collection: "Writing",
      tags: ["editing"],
      favorite: false,
      createdAt: isoDaysAgo(4),
      updatedAt: isoDaysAgo(4),
      useCount: 0,
      lastUsedAt: null,
    },
    {
      id: newId(),
      title: "Notes into actions",
      body:
        "Turn these notes into three lists: decisions made, open questions, and actions with an owner and a date.\n\nIf an action has no owner, say so rather than inventing one.\n\n---\n[paste notes]",
      collection: "Work",
      tags: ["meetings"],
      favorite: false,
      createdAt: isoDaysAgo(0.4),
      updatedAt: isoDaysAgo(0.4),
      useCount: 0,
      lastUsedAt: null,
    },
  ];

  return { version: 1, prompts };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asDate(value: unknown, fallback: string): string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : fallback;
}

/**
 * Read someone's library defensively: keep every prompt we can understand and
 * quietly drop anything corrupt rather than losing the whole shelf.
 */
export function normaliseLibrary(raw: unknown): Library {
  if (!isRecord(raw) || !Array.isArray(raw.prompts)) {
    return { version: 1, prompts: [] };
  }

  const seen = new Set<string>();
  const prompts: Prompt[] = [];

  for (const entry of raw.prompts) {
    if (!isRecord(entry)) continue;
    const title = asString(entry.title).trim();
    const body = asString(entry.body);
    if (!title && !body) continue;

    let id = asString(entry.id).trim() || newId();
    while (seen.has(id)) id = newId();
    seen.add(id);

    const createdAt = asDate(entry.createdAt, new Date().toISOString());
    prompts.push({
      id,
      title: title || titleFromBody(body),
      body,
      collection: asString(entry.collection).trim(),
      tags: Array.isArray(entry.tags)
        ? entry.tags.filter((tag): tag is string => typeof tag === "string" && tag.trim().length > 0)
        : [],
      favorite: entry.favorite === true,
      createdAt,
      updatedAt: asDate(entry.updatedAt, createdAt),
      useCount: typeof entry.useCount === "number" && entry.useCount > 0 ? Math.floor(entry.useCount) : 0,
      lastUsedAt: typeof entry.lastUsedAt === "string" ? entry.lastUsedAt : null,
    });
  }

  return { version: 1, prompts };
}
