import { expect, test, type Locator, type Page } from "@playwright/test";

async function dragElementTo(page: Page, source: Locator, target: Locator) {
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) {
    throw new Error("Unable to determine bounding boxes for drag-and-drop");
  }

  const startX = sourceBox.x + sourceBox.width / 2;
  const startY = sourceBox.y + sourceBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + Math.min(targetBox.height / 2, 60);

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 12, startY + 12, { steps: 5 });
  await page.mouse.move(endX, endY, { steps: 20 });
  await page.waitForTimeout(50);
  await page.mouse.up();
}

test.describe("Meridian Kanban Board", () => {
  test("loads with dummy data, five columns, no emojis, and no console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Meridian" })).toBeVisible();
    await expect(page.getByTestId("total-cards")).toHaveText("9");

    const expectedColumns = [
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ];
    for (const name of expectedColumns) {
      await expect(page.getByRole("heading", { name })).toBeVisible();
    }

    await expect(page.getByText("Audit API rate limiting")).toBeVisible();
    await expect(page.getByText("Maya Lin").first()).toBeVisible();

    const bodyText = await page.evaluate(() => document.body.innerText);
    expect(/\p{Extended_Pictographic}/u.test(bodyText)).toBe(false);
    expect(errors).toEqual([]);
  });

  test("switches cleanly between Day and Night color modes", async ({ page }) => {
    await page.goto("/");

    const html = page.locator("html");
    const dayBtn = page.getByRole("button", { name: "Day" });
    const nightBtn = page.getByRole("button", { name: "Night" });

    await expect(html).toHaveAttribute("data-theme", "day");
    await expect(dayBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(244, 246, 251)"
    );

    await nightBtn.click();
    await expect(html).toHaveAttribute("data-theme", "night");
    await expect(html).toHaveClass(/dark/);
    await expect(nightBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(8, 13, 24)"
    );

    await dayBtn.click();
    await expect(html).toHaveAttribute("data-theme", "day");
    await expect(html).not.toHaveClass(/dark/);
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(244, 246, 251)"
    );
  });

  test("renames columns inline and guards against blank or canceled edits", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Rename column Backlog" }).click();
    const input = page.getByRole("textbox", {
      name: "Column name for Backlog",
    });
    await input.fill("Discovery");
    await input.press("Enter");

    await expect(page.getByRole("heading", { name: "Discovery" })).toBeVisible();

    await page.getByRole("button", { name: "Rename column Discovery" }).click();
    const cancelInput = page.getByRole("textbox", {
      name: "Column name for Discovery",
    });
    await cancelInput.fill("Should Revert");
    await cancelInput.press("Escape");

    await expect(page.getByRole("heading", { name: "Discovery" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Should Revert" })
    ).toHaveCount(0);

    await page.getByRole("button", { name: "Rename column Discovery" }).click();
    const blankInput = page.getByRole("textbox", {
      name: "Column name for Discovery",
    });
    await blankInput.fill("   ");
    await blankInput.press("Enter");

    await expect(page.getByRole("heading", { name: "Discovery" })).toBeVisible();
  });

  test("adds and deletes a card with title, details, and assignee", async ({
    page,
  }) => {
    await page.goto("/");

    const todoCol = page.getByTestId("column-col-todo");
    await todoCol.getByRole("button", { name: "Add card to To Do" }).click();

    await page.getByLabel("Card title").fill("Configure edge cache");
    await page
      .getByLabel("Card details")
      .fill("Invalidate stale assets after deployment.");
    await page.getByLabel("Responsible person").fill("Priya Nair");
    await page.getByRole("button", { name: "Add", exact: true }).click();

    await expect(todoCol.getByText("Configure edge cache")).toBeVisible();
    await expect(
      todoCol.getByText("Invalidate stale assets after deployment.")
    ).toBeVisible();
    await expect(todoCol.getByText("Priya Nair")).toBeVisible();
    await expect(page.getByTestId("count-col-todo")).toHaveText("3");
    await expect(page.getByTestId("total-cards")).toHaveText("10");

    await page
      .getByRole("button", { name: "Delete card Configure edge cache" })
      .click();

    await expect(todoCol.getByText("Configure edge cache")).toHaveCount(0);
    await expect(page.getByTestId("count-col-todo")).toHaveText("2");
    await expect(page.getByTestId("total-cards")).toHaveText("9");
  });

  test("drags a card across columns and into an empty column", async ({
    page,
  }) => {
    await page.goto("/");

    const backlogCol = page.getByTestId("column-col-backlog");
    const progressDropzone = page.getByTestId("dropzone-col-progress");
    const progressCol = page.getByTestId("column-col-progress");

    await dragElementTo(
      page,
      page.getByTestId("card-card-1"),
      progressDropzone
    );

    await expect(
      backlogCol.getByText("Audit API rate limiting")
    ).toHaveCount(0);
    await expect(
      progressCol.getByText("Audit API rate limiting")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-backlog")).toHaveText("1");
    await expect(page.getByTestId("count-col-progress")).toHaveText("3");

    await page
      .getByRole("button", { name: "Delete card Accessibility contrast pass" })
      .click();
    await expect(page.getByTestId("count-col-review")).toHaveText("0");

    const reviewDropzone = page.getByTestId("dropzone-col-review");
    const reviewCol = page.getByTestId("column-col-review");

    await dragElementTo(
      page,
      page.getByTestId("card-card-1"),
      reviewDropzone
    );

    await expect(
      reviewCol.getByText("Audit API rate limiting")
    ).toBeVisible();
    await expect(page.getByTestId("count-col-review")).toHaveText("1");
    await expect(page.getByTestId("count-col-progress")).toHaveText("2");
  });

  test("resets board state on page reload confirming no persistence", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Rename column Done" }).click();
    const input = page.getByRole("textbox", { name: "Column name for Done" });
    await input.fill("Shipped");
    await input.press("Enter");
    await expect(page.getByRole("heading", { name: "Shipped" })).toBeVisible();

    await page.reload();

    await expect(page.getByRole("heading", { name: "Done" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Shipped" })).toHaveCount(0);
    await expect(page.getByTestId("total-cards")).toHaveText("9");
  });
});
