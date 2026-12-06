import { describe, expect, it } from "vitest";
import {
  addCard,
  deleteCard,
  findColumnByItemId,
  getInitials,
  moveCard,
  renameColumn,
} from "./kanban";
import { getInitialColumns } from "./initial-data";

describe("kanban state helpers", () => {
  it("provides five fixed initial columns with seeded cards", () => {
    const cols = getInitialColumns();
    expect(cols).toHaveLength(5);
    expect(cols.map((c) => c.title)).toEqual([
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ]);

    const allCards = cols.flatMap((c) => c.cards);
    expect(allCards.length).toBeGreaterThanOrEqual(5);
    for (const card of allCards) {
      expect(card.title.trim().length).toBeGreaterThan(0);
      expect(card.details.trim().length).toBeGreaterThan(0);
      expect(card.assignee.trim().length).toBeGreaterThan(0);
    }
  });

  it("returns fresh cloned columns from getInitialColumns", () => {
    const first = getInitialColumns();
    const second = getInitialColumns();
    first[0].title = "Modified";
    first[0].cards[0].title = "Mutated";

    expect(second[0].title).toBe("Backlog");
    expect(second[0].cards[0].title).not.toBe("Mutated");
  });

  it("renames a column and ignores blank titles", () => {
    const cols = getInitialColumns();
    const renamed = renameColumn(cols, "col-todo", "  Sprint Ready  ");
    expect(renamed[1].title).toBe("Sprint Ready");
    expect(cols[1].title).toBe("To Do");

    const unchanged = renameColumn(renamed, "col-todo", "   ");
    expect(unchanged[1].title).toBe("Sprint Ready");
    expect(unchanged).toHaveLength(5);
  });

  it("adds a card to the target column with trimmed fields", () => {
    const cols = getInitialColumns();
    const updated = addCard(
      cols,
      "col-backlog",
      {
        title: "  Write integration tests  ",
        details: "  Cover drag and drop flows  ",
        assignee: "  Tariq Hassan  ",
      },
      "card-new"
    );

    expect(updated[0].cards).toHaveLength(cols[0].cards.length + 1);
    const added = updated[0].cards.at(-1);
    expect(added).toEqual({
      id: "card-new",
      title: "Write integration tests",
      details: "Cover drag and drop flows",
      assignee: "Tariq Hassan",
    });
  });

  it("defaults empty assignee to Unassigned and ignores blank title on add", () => {
    const cols = getInitialColumns();
    const skipped = addCard(cols, "col-backlog", {
      title: "   ",
      details: "Ignored",
      assignee: "Maya Lin",
    });
    expect(skipped).toBe(cols);

    const added = addCard(
      cols,
      "col-done",
      { title: "Verify deploy", details: "", assignee: "  " },
      "card-unassigned"
    );
    expect(added[4].cards.at(-1)?.assignee).toBe("Unassigned");
  });

  it("deletes a card from whichever column holds it", () => {
    const cols = getInitialColumns();
    const targetId = cols[2].cards[0].id;
    const updated = deleteCard(cols, targetId);

    expect(updated[2].cards.some((c) => c.id === targetId)).toBe(false);
    expect(updated[2].cards).toHaveLength(cols[2].cards.length - 1);
  });

  it("reorders cards within the same column", () => {
    const cols = getInitialColumns();
    const firstId = cols[0].cards[0].id;
    const secondId = cols[0].cards[1].id;

    const updated = moveCard(cols, firstId, secondId);
    expect(updated[0].cards.map((c) => c.id)).toEqual([secondId, firstId]);

    const sameContainerDrop = moveCard(cols, firstId, "col-backlog");
    expect(sameContainerDrop).toBe(cols);
  });

  it("moves a card across columns onto another card", () => {
    const cols = getInitialColumns();
    const movingId = cols[0].cards[0].id;
    const targetCardId = cols[1].cards[0].id;

    const updated = moveCard(cols, movingId, targetCardId);
    expect(updated[0].cards.some((c) => c.id === movingId)).toBe(false);
    expect(updated[1].cards[0].id).toBe(movingId);
    expect(updated[1].cards[1].id).toBe(targetCardId);
  });

  it("moves a card across columns onto a column container (including empty column)", () => {
    let cols = getInitialColumns();
    const reviewCardId = cols[3].cards[0].id;
    cols = deleteCard(cols, reviewCardId);
    expect(cols[3].cards).toHaveLength(0);

    const movingId = cols[0].cards[0].id;
    const updated = moveCard(cols, movingId, "col-review");

    expect(updated[0].cards.some((c) => c.id === movingId)).toBe(false);
    expect(updated[3].cards.map((c) => c.id)).toEqual([movingId]);
  });

  it("finds columns by either column id or card id", () => {
    const cols = getInitialColumns();
    expect(findColumnByItemId(cols, "col-todo")?.id).toBe("col-todo");
    expect(findColumnByItemId(cols, cols[4].cards[0].id)?.id).toBe("col-done");
    expect(findColumnByItemId(cols, "missing")).toBeUndefined();
  });

  it("computes crisp initials for assignees", () => {
    expect(getInitials("Maya Lin")).toBe("ML");
    expect(getInitials("Liam O'Connor")).toBe("LO");
    expect(getInitials("Elena")).toBe("EL");
    expect(getInitials("   ")).toBe("UN");
  });
});
