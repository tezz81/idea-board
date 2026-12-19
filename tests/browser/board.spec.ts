import { expect, type Page, test } from "@playwright/test";

async function add(page: Page, title: string) {
  await page.getByLabel("New idea").fill(title);
  await page.getByRole("button", { name: "Add idea" }).click();
}

async function addTagTo(page: Page, title: string, tag: string) {
  await page.getByLabel(`New tag for "${title}"`).fill(tag);
  await page.keyboard.press("Enter");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("adds, ranks and ticks ideas, and remembers them after a reload", async ({ page }) => {
  await expect(page.getByText("No ideas yet")).toBeVisible();
  await add(page, "Recipe finder");
  await add(page, "Chore tracker");
  await page.getByRole("button", { name: 'Move "Chore tracker" up' }).click();
  await page.getByRole("checkbox", { name: "Chore tracker" }).check();

  await page.reload();
  await expect(page.locator("#ideas span")).toHaveText(["Chore tracker", "Recipe finder"]);
  await expect(page.getByRole("checkbox", { name: "Chore tracker" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Recipe finder" })).not.toBeChecked();
});

test("remembers a note as soon as it is typed, and moves it with its idea", async ({ page }) => {
  await add(page, "Recipe finder");
  await add(page, "Chore tracker");
  await page.getByLabel('Note for "Chore tracker"').pressSequentially("Share the housework");
  await page.reload();
  await expect(page.getByLabel('Note for "Chore tracker"')).toHaveValue("Share the housework");
  await expect(page.getByLabel('Note for "Recipe finder"')).toHaveValue("");

  await page.getByRole("button", { name: 'Move "Chore tracker" up' }).click();
  await page.getByRole("checkbox", { name: "Chore tracker" }).check();
  await page.reload();
  await expect(
    page.locator("#ideas li").first().getByLabel('Note for "Chore tracker"'),
  ).toHaveValue("Share the housework");
});

test("adds and removes tags, and remembers them after a reload", async ({ page }) => {
  await add(page, "Recipe finder");
  await add(page, "Chore tracker");
  const tagBox = page.getByLabel('New tag for "Chore tracker"');
  await tagBox.fill("Home");
  await tagBox.press("Enter");
  await expect(tagBox).toBeFocused();
  await tagBox.fill("Fun");
  await page.getByRole("button", { name: 'Add tag to "Chore tracker"' }).click();

  await page.reload();
  await expect(page.locator(".tag")).toHaveText(["Home ×", "Fun ×"]);
  await page.getByRole("button", { name: 'Remove tag "Home" from "Chore tracker"' }).click();
  await page.reload();
  await expect(page.locator(".tag")).toHaveText(["Fun ×"]);
  await expect(page.locator("#ideas li").nth(1).locator(".tag")).toHaveCount(1);
});

test("shows only ideas with the chosen tag, and all of them when cleared", async ({ page }) => {
  const filter = page.getByLabel("Show", { exact: true });
  const titles = page.locator("#ideas span");
  await add(page, "Recipe finder");
  await expect(filter).toBeHidden();
  await add(page, "Invoice maker");
  await add(page, "Chore tracker");
  await addTagTo(page, "Recipe finder", "Home");
  await addTagTo(page, "Invoice maker", "Work");
  await addTagTo(page, "Chore tracker", "Home");

  await filter.selectOption("Home");
  await expect(titles).toHaveText(["Recipe finder", "Chore tracker"]);
  await filter.selectOption("All ideas");
  await expect(titles).toHaveText(["Recipe finder", "Invoice maker", "Chore tracker"]);
});

test("keeps working while the list is filtered", async ({ page }) => {
  const filter = page.getByLabel("Show", { exact: true });
  const titles = page.locator("#ideas span");
  for (const title of ["Recipe finder", "Invoice maker", "Chore tracker"]) await add(page, title);
  await addTagTo(page, "Recipe finder", "Home");
  await addTagTo(page, "Chore tracker", "Home");
  await filter.selectOption("Home");

  // Moves past the hidden idea in between.
  await page.getByRole("button", { name: 'Move "Chore tracker" up' }).click();
  await expect(titles).toHaveText(["Chore tracker", "Recipe finder"]);

  // An idea that loses the chosen tag leaves the list.
  await page.getByRole("button", { name: 'Remove tag "Home" from "Chore tracker"' }).click();
  await expect(titles).toHaveText(["Recipe finder"]);
  await expect(filter).toBeFocused();

  // A new idea is never hidden by the filter.
  await add(page, "Bird spotter");
  await expect(filter).toHaveValue("");
  await expect(titles).toHaveText([
    "Chore tracker",
    "Recipe finder",
    "Invoice maker",
    "Bird spotter",
  ]);

  // When the chosen tag is gone for good, everything shows again.
  await filter.selectOption("Home");
  await page.getByRole("button", { name: 'Delete "Recipe finder"' }).click();
  await expect(titles).toHaveText(["Chore tracker", "Invoice maker", "Bird spotter"]);
  await expect(filter).toBeHidden();
});

test("still opens ideas saved before notes existed", async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem("idea-board", '[{"id":"old","title":"Old idea","done":true}]'),
  );
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Old idea" })).toBeChecked();
  await page.getByLabel('Note for "Old idea"').fill("Still works");
  await page.reload();
  await expect(page.getByLabel('Note for "Old idea"')).toHaveValue("Still works");
});

test("deletes an idea for good", async ({ page }) => {
  await add(page, "Bad idea");
  await page.getByRole("button", { name: 'Delete "Bad idea"' }).click();
  await page.reload();
  await expect(page.getByText("No ideas yet")).toBeVisible();
  await expect(page.locator("#ideas li")).toHaveCount(0);
});

test("shows typed code as plain text", async ({ page }) => {
  const text = "<img src=x onerror=alert(1)>";
  await add(page, text);
  await expect(page.locator("#ideas span")).toHaveText(text);
  await expect(page.locator("#ideas img")).toHaveCount(0);
});

test("fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await add(page, "x".repeat(120));
  await page.getByPlaceholder("Add a tag").fill("W".repeat(30));
  await page.keyboard.press("Enter");
  await expect(page.locator(".tag")).toHaveCount(1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
