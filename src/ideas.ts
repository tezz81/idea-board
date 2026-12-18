// The rules of the Idea Board. Nothing here touches the screen, so it is easy to test.

export interface Idea {
  id: string;
  title: string;
  done: boolean;
  /** Missing when there is no note, as in ideas saved before notes existed. */
  note?: string;
}

export const MAX_TITLE_LENGTH = 120;
export const MAX_NOTE_LENGTH = 200;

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

/** Keeps an idea whose note is damaged, but drops the note. */
function dropDamagedNote(idea: Idea): Idea {
  if (idea.note === undefined || typeof idea.note === "string") return idea;
  const { note: _damaged, ...rest } = idea;
  return rest;
}

/** Reads saved ideas, skipping anything damaged instead of crashing. */
export function parseIdeas(saved: string | null): Idea[] {
  if (saved === null) return [];
  try {
    const data: unknown = JSON.parse(saved);
    return Array.isArray(data) ? data.filter(isIdea).map(dropDamagedNote) : [];
  } catch {
    return [];
  }
}
