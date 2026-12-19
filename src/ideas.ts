// The rules of the Idea Board. Nothing here touches the screen, so it is easy to test.

export interface Idea {
  id: string;
  title: string;
  done: boolean;
  /** Missing when there is no note, as in ideas saved before notes existed. */
  note?: string;
  /** Missing when there are no tags. */
  tags?: string[];
}

export const MAX_TITLE_LENGTH = 120;
export const MAX_NOTE_LENGTH = 200;
export const MAX_TAG_LENGTH = 30;

export function addIdea(ideas: Idea[], id: string, rawTitle: string): Idea[] {
  const title = rawTitle.trim().slice(0, MAX_TITLE_LENGTH);
  return title === "" ? ideas : [...ideas, { id, title, done: false }];
}

export function toggleIdea(ideas: Idea[], id: string): Idea[] {
  return ideas.map((idea) => (idea.id === id ? { ...idea, done: !idea.done } : idea));
}

/** Sets an idea's note. A blank note removes it. */
export function setNote(ideas: Idea[], id: string, text: string): Idea[] {
  return ideas.map((idea) => {
    if (idea.id !== id) return idea;
    const { note: _previous, ...rest } = idea;
    return text.trim() === "" ? rest : { ...rest, note: text.slice(0, MAX_NOTE_LENGTH) };
  });
}

/** Tags match in any mix of capitals, so "Home" and "home" are the same tag. */
export function sameTag(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Adds a tag. Ignores a blank tag, or one the idea already has in any mix of capitals. */
export function addTag(ideas: Idea[], id: string, rawTag: string): Idea[] {
  const tag = rawTag.trim().slice(0, MAX_TAG_LENGTH).trim();
  const tags = ideas.find((idea) => idea.id === id)?.tags ?? [];
  const taken = tags.some((existing) => sameTag(existing, tag));
  if (tag === "" || taken) return ideas;
  return ideas.map((idea) => (idea.id === id ? { ...idea, tags: [...tags, tag] } : idea));
}

export function removeTag(ideas: Idea[], id: string, tag: string): Idea[] {
  return ideas.map((idea) => {
    if (idea.id !== id) return idea;
    const { tags = [], ...rest } = idea;
    const left = tags.filter((existing) => existing !== tag);
    return left.length === 0 ? rest : { ...rest, tags: left };
  });
}

/** Lists every tag in use once, in alphabetical order. */
export function allTags(ideas: Idea[]): string[] {
  const tags = ideas.flatMap((idea) => idea.tags ?? []);
  return tags
    .filter((tag, index) => tags.findIndex((other) => sameTag(other, tag)) === index)
    .sort((a, b) => a.localeCompare(b));
}

/** Keeps only the ideas with the chosen tag. A blank tag keeps them all. */
export function filterByTag(ideas: Idea[], tag: string): Idea[] {
  if (tag === "") return ideas;
  return ideas.filter((idea) => idea.tags?.some((existing) => sameTag(existing, tag)));
}

export function removeIdea(ideas: Idea[], id: string): Idea[] {
  return ideas.filter((idea) => idea.id !== id);
}

/** Moves an idea one place up (-1) or down (1). Does nothing at either end. */
export function moveIdea(ideas: Idea[], id: string, step: -1 | 1): Idea[] {
  const from = ideas.findIndex((idea) => idea.id === id);
  const idea = ideas[from];
  const to = from + step;
  if (!idea || to < 0 || to >= ideas.length) return ideas;
  const others = removeIdea(ideas, id);
  return [...others.slice(0, to), idea, ...others.slice(to)];
}

function isIdea(value: unknown): value is Idea {
  if (typeof value !== "object" || value === null) return false;
  const idea = value as Record<string, unknown>;
  return (
    typeof idea.id === "string" && typeof idea.title === "string" && typeof idea.done === "boolean"
  );
}

/** Keeps an idea whose note or tags are damaged, but drops the damaged part. */
function dropDamagedExtras(idea: Idea): Idea {
  const { note, tags, ...rest } = idea as Idea & { note?: unknown; tags?: unknown };
  const goodTags = Array.isArray(tags) ? tags.filter((tag) => typeof tag === "string") : [];
  return {
    ...rest,
    ...(typeof note === "string" && { note }),
    ...(goodTags.length > 0 && { tags: goodTags }),
  };
}

/** Reads saved ideas, skipping anything damaged instead of crashing. */
export function parseIdeas(saved: string | null): Idea[] {
  if (saved === null) return [];
  try {
    const data: unknown = JSON.parse(saved);
    return Array.isArray(data) ? data.filter(isIdea).map(dropDamagedExtras) : [];
  } catch {
    return [];
  }
}
