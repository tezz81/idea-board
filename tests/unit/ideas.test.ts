import { expect, test } from "vitest";
import {
  addIdea,
  type Idea,
  moveIdea,
  parseIdeas,
  removeIdea,
  setNote,
  toggleIdea,
} from "../../src/ideas";

const board: Idea[] = ["a", "b", "c"].map((id) => ({ id, title: `Idea ${id}`, done: false }));
const order = (ideas: Idea[]) => ideas.map(({ id }) => id).join("");

test("adds a tidied idea to the bottom", () => {
  expect(addIdea(board, "d", "  Recipe finder ").at(-1)).toEqual({
    id: "d",
    title: "Recipe finder",
    done: false,
  });
});

test("ignores a blank idea and shortens a very long one", () => {
  expect(addIdea(board, "d", "   ")).toBe(board);
  expect(addIdea([], "d", "x".repeat(500))[0]?.title).toHaveLength(120);
});

test("ticks and unticks only the chosen idea", () => {
  const ticked = toggleIdea(board, "b");
  expect(ticked.map(({ done }) => done)).toEqual([false, true, false]);
  expect(toggleIdea(ticked, "b")).toEqual(board);
});

test("adds, shortens and clears a note on only the chosen idea", () => {
  const noted = setNote(board, "b", "For Sam");
  expect(noted.map(({ note }) => note)).toEqual([undefined, "For Sam", undefined]);
  expect(setNote(board, "b", "x".repeat(500))[1]?.note).toHaveLength(200);
  expect(setNote(noted, "b", "  ")).toEqual(board);
});

test("keeps notes when reading saved ideas, and drops only a damaged note", () => {
  const noted = setNote(board, "b", "For Sam");
  expect(parseIdeas(JSON.stringify(noted))).toEqual(noted);
  expect(parseIdeas(JSON.stringify([{ ...board[0], note: 5 }]))).toEqual([board[0]]);
});

test("removes only the chosen idea", () => {
  expect(order(removeIdea(board, "b"))).toBe("ac");
});

test("moves ideas up and down, stopping at the ends", () => {
  expect(order(moveIdea(board, "b", -1))).toBe("bac");
  expect(order(moveIdea(board, "b", 1))).toBe("acb");
  expect(order(moveIdea(board, "a", -1))).toBe("abc");
  expect(order(moveIdea(board, "c", 1))).toBe("abc");
  expect(order(moveIdea(board, "missing", 1))).toBe("abc");
});

test("reads saved ideas and survives damaged data", () => {
  expect(parseIdeas(JSON.stringify(board))).toEqual(board);
  expect(parseIdeas(null)).toEqual([]);
  expect(parseIdeas("not json")).toEqual([]);
  expect(parseIdeas("{}")).toEqual([]);
  expect(parseIdeas(JSON.stringify([board[0], null, { id: 1 }]))).toEqual([board[0]]);
});
