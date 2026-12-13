import type { Prompt, View } from "./types";

function scoreOf(prompt: Prompt, tokens: string[]): number | null {
  const title = prompt.title.toLowerCase();
  const body = prompt.body.toLowerCase();
  const collection = prompt.collection.toLowerCase();
  const tags = prompt.tags.map((tag) => tag.toLowerCase());

  let score = 0;
  for (const token of tokens) {
    let tokenScore = 0;
    if (title.startsWith(token)) tokenScore = 26;
    else if (title.includes(token)) tokenScore = 18;

    if (tags.some((tag) => tag === token)) tokenScore = Math.max(tokenScore, 22);
    else if (tags.some((tag) => tag.startsWith(token))) tokenScore = Math.max(tokenScore, 14);

    if (collection.includes(token)) tokenScore = Math.max(tokenScore, 9);
    if (body.includes(token)) tokenScore = Math.max(tokenScore, 5);

    if (tokenScore === 0) return null;
    score += tokenScore;
  }

  if (prompt.favorite) score += 2;
  return score;
}

/**
 * Everything currently on the shelf, best match first.
 * An empty query keeps the natural order for the view.
 */
export function visiblePrompts(prompts: Prompt[], view: View, query: string): Prompt[] {
  const scoped = prompts.filter((prompt) => {
    switch (view.kind) {
      case "all":
        return true;
      case "favorites":
        return prompt.favorite;
      case "recent":
        return prompt.lastUsedAt !== null;
      case "collection":
        return prompt.collection === view.name;
    }
  });

  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    if (view.kind === "recent") {
      return [...scoped]
        .sort((a, b) => (b.lastUsedAt ?? "").localeCompare(a.lastUsedAt ?? ""))
        .slice(0, 24);
    }
    return [...scoped].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  const tokens = trimmed
    .split(/\s+/)
    .map((token) => token.replace(/^#/, ""))
    .filter(Boolean);
  const scored: { prompt: Prompt; score: number }[] = [];
  for (const prompt of scoped) {
    const score = scoreOf(prompt, tokens);
    if (score !== null) scored.push({ prompt, score });
  }

  scored.sort((a, b) => b.score - a.score || b.prompt.updatedAt.localeCompare(a.prompt.updatedAt));
  return scored.map((entry) => entry.prompt);
}

export function viewTitle(view: View): string {
  switch (view.kind) {
    case "all":
      return "All prompts";
    case "favorites":
      return "Favourites";
    case "recent":
      return "Recently used";
    case "collection":
      return view.name;
  }
}
