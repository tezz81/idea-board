import { expect, test } from "vitest";
import {
  addIdea,
  addTag,
  allTags,
  filterByTag,
  type Idea,
  moveIdea,
  parseIdeas,
  removeIdea,
  removeTag,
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

test("adds and removes tags on only the chosen idea", () => {
  const tagged = addTag(addTag(board, "b", " Home "), "b", "Fun");
  expect(tagged.map(({ tags }) => tags)).toEqual([undefined, ["Home", "Fun"], undefined]);
  expect(removeTag(tagged, "b", "Home")[1]?.tags).toEqual(["Fun"]);
  expect(removeTag(removeTag(tagged, "b", "Home"), "b", "Fun")).toEqual(board);
});

test("ignores blank and repeated tags, and shortens a very long one", () => {
  const tagged = addTag(board, "b", "Home");
  expect(addTag(tagged, "b", "  ")).toBe(tagged);
  expect(addTag(tagged, "b", "home")).toBe(tagged);
  expect(addTag(board, "b", "x".repeat(500))[1]?.tags?.[0]).toHaveLength(30);
});

test("keeps tags when reading saved ideas, and drops only damaged ones", () => {
  const tagged = addTag(setNote(board, "b", "For Sam"), "b", "Home");
  expect(parseIdeas(JSON.stringify(tagged))).toEqual(tagged);
  expect(parseIdeas(JSON.stringify([{ ...board[0], tags: "Home" }]))).toEqual([board[0]]);
  expect(parseIdeas(JSON.stringify([{ ...board[0], tags: ["Home", 5] }]))).toEqual([
    { ...board[0], tags: ["Home"] },
  ]);
});

test("lists each tag once, in alphabetical order", () => {
  const tagged = addTag(addTag(addTag(board, "a", "Work"), "b", "Home"), "c", "home");
  expect(allTags(tagged)).toEqual(["Home", "Work"]);
  expect(allTags(board)).toEqual([]);
});

test("shows only ideas with the chosen tag, or all of them when cleared", () => {
  const tagged = addTag(addTag(addTag(board, "a", "Home"), "b", "Work"), "c", "home");
  expect(order(filterByTag(tagged, "Home"))).toBe("ac");
  expect(order(filterByTag(tagged, ""))).toBe("abc");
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
