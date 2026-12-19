// Connects the rules in ideas.ts to the page and to the browser's storage.
import "./style.css";
import {
  addIdea,
  addTag,
  allTags,
  filterByTag,
  type Idea,
  MAX_NOTE_LENGTH,
  MAX_TAG_LENGTH,
  moveIdea,
  parseIdeas,
  removeIdea,
  removeTag,
  sameTag,
  setNote,
  toggleIdea,
} from "./ideas";

const STORAGE_KEY = "idea-board";

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`The page is missing ${selector}`);
  return element;
}

const form = find<HTMLFormElement>("#add-form");
const input = find<HTMLInputElement>("#new-idea");
const list = find<HTMLOListElement>("#ideas");
const filter = find<HTMLElement>("#filter");
const filterSelect = find<HTMLSelectElement>("#filter-tag");
const empty = find<HTMLElement>("#empty");
const status = find<HTMLElement>("#status");

function load(): Idea[] {
  try {
    return parseIdeas(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

let ideas = load();
/** The tag being shown, or blank to show every idea. */
let chosenTag = "";

function save(next: Idea[], message: string): void {
  ideas = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    status.textContent = message;
  } catch {
    status.textContent = "Your browser blocked saving, so this change will be lost on reload.";
  }
}

function update(next: Idea[], message: string): void {
  save(next, message);
  render();
}

function button(text: string, label: string, onClick: () => void, disabled = false) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = text;
  element.setAttribute("aria-label", label);
  element.disabled = disabled;
  element.addEventListener("click", onClick);
  return element;
}

/** Finds an idea's row on the page. It has none if the filter hides it. */
function rowOf(idea: Idea): Element | undefined {
  return list.children[filterByTag(ideas, chosenTag).findIndex(({ id }) => id === idea.id)];
}

function move(idea: Idea, step: -1 | 1): void {
  // Go past any ideas hidden by the filter, so the idea visibly moves one place.
  const shown = filterByTag(ideas, chosenTag);
  const neighbour = shown[shown.findIndex(({ id }) => id === idea.id) + step];
  const target = ideas.findIndex(({ id }) => id === neighbour?.id);
  let next = ideas;
  while (target !== -1 && next[target]?.id !== idea.id) next = moveIdea(next, idea.id, step);

  update(next, `Moved "${idea.title}" ${step === -1 ? "up" : "down"}.`);
  // The list was redrawn, so put keyboard focus back on the idea that moved.
  const buttons = rowOf(idea)?.querySelectorAll("button:not(:disabled)");
  const button = step === -1 ? buttons?.[0] : buttons?.[1];
  if (button instanceof HTMLButtonElement) button.focus();
}

function renderTags(idea: Idea): HTMLFormElement {
  const tagForm = document.createElement("form");
  tagForm.className = "tags";

  // The list is redrawn after each change, so put keyboard focus back in this idea's tag box,
  // or on the filter if the idea no longer has the chosen tag.
  const updateTags = (next: Idea[], message: string) => {
    update(next, message);
    (rowOf(idea)?.querySelector<HTMLInputElement>(".tag-input") ?? filterSelect).focus();
  };

  const tagInput = document.createElement("input");
  tagInput.type = "text";
  tagInput.className = "tag-input";
  tagInput.maxLength = MAX_TAG_LENGTH;
  tagInput.placeholder = "Add a tag";
  tagInput.autocomplete = "off";
  tagInput.setAttribute("aria-label", `New tag for "${idea.title}"`);

  const addButton = document.createElement("button");
  addButton.textContent = "Add tag";
  addButton.className = "tag-add";
  addButton.setAttribute("aria-label", `Add tag to "${idea.title}"`);

  tagForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const tag = tagInput.value.trim();
    const next = addTag(ideas, idea.id, tag);
    if (next === ideas) {
      status.textContent =
        tag === "" ? "Type a tag first." : `"${idea.title}" already has the tag "${tag}".`;
      return;
    }
    updateTags(next, `Added the tag "${tag}" to "${idea.title}".`);
  });

  tagForm.append(
    ...(idea.tags ?? []).map((tag) => {
      const remove = button(`${tag} ×`, `Remove tag "${tag}" from "${idea.title}"`, () =>
        updateTags(
          removeTag(ideas, idea.id, tag),
          `Removed the tag "${tag}" from "${idea.title}".`,
        ),
      );
      remove.className = "tag";
      return remove;
    }),
    tagInput,
    addButton,
  );
  return tagForm;
}

function renderIdea(idea: Idea, index: number, shown: Idea[]): HTMLLIElement {
  const item = document.createElement("li");
  item.classList.toggle("done", idea.done);

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = idea.done;
  checkbox.addEventListener("change", () => {
    update(
      toggleIdea(ideas, idea.id),
      `Marked "${idea.title}" as ${idea.done ? "not done" : "done"}.`,
    );
    list.children[index]?.querySelector("input")?.focus();
  });
  const title = document.createElement("span");
  // textContent shows typed text as plain text, so it can never run as code.
  title.textContent = idea.title;
  label.append(checkbox, title);

  const note = document.createElement("input");
  note.type = "text";
  note.className = "note-input";
  note.maxLength = MAX_NOTE_LENGTH;
  note.placeholder = "Add a note (optional)";
  note.autocomplete = "off";
  note.setAttribute("aria-label", `Note for "${idea.title}"`);
  note.value = idea.note ?? "";
  // Saves on every keystroke without redrawing, so the cursor stays where it is.
  note.addEventListener("input", () => save(setNote(ideas, idea.id, note.value), ""));

  item.append(
    label,
    button("↑", `Move "${idea.title}" up`, () => move(idea, -1), index === 0),
    button("↓", `Move "${idea.title}" down`, () => move(idea, 1), index === shown.length - 1),
    button("Delete", `Delete "${idea.title}"`, () => {
      update(removeIdea(ideas, idea.id), `Deleted "${idea.title}".`);
      input.focus();
    }),
    note,
    renderTags(idea),
  );
  return item;
}

function renderFilter(): void {
  const tags = allTags(ideas);
  // Go back to all ideas if the chosen tag is no longer used anywhere.
  chosenTag = tags.find((tag) => sameTag(tag, chosenTag)) ?? "";
  filterSelect.replaceChildren(
    new Option("All ideas", ""),
    ...tags.map((tag) => new Option(tag, tag)),
  );
  filterSelect.value = chosenTag;
  filter.hidden = tags.length === 0;
}

function render(): void {
  renderFilter();
  list.replaceChildren(...filterByTag(ideas, chosenTag).map(renderIdea));
  empty.hidden = ideas.length > 0;
}

filterSelect.addEventListener("change", () => {
  chosenTag = filterSelect.value;
  render();
  status.textContent =
    chosenTag === "" ? "Showing all ideas." : `Showing only ideas tagged "${chosenTag}".`;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const next = addIdea(ideas, `${Date.now()}-${Math.random()}`, input.value);
  if (next === ideas) {
    status.textContent = "Type an idea first.";
    return;
  }
  // A new idea has no tags yet, so a filter would hide it.
  const message = chosenTag === "" ? "Idea added." : "Idea added. Showing all ideas.";
  chosenTag = "";
  update(next, message);
  form.reset();
  input.focus();
});

render();
