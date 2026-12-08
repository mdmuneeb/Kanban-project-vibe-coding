export type AccentTone = "indigo" | "coral" | "teal";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
}

export interface Column {
  id: string;
  title: string;
  accent: AccentTone;
  cards: Card[];
}

export interface BoardData {
  id: string;
  columns: Column[];
}

export interface NewCardInput {
  title: string;
  details: string;
  assignee: string;
}

export function createId(prefix = "card"): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 14)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "UN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function renameColumn(
  columns: Column[],
  columnId: string,
  nextTitle: string
): Column[] {
  const trimmed = nextTitle.trim();
  if (!trimmed) return columns;

  return columns.map((col) =>
    col.id === columnId ? { ...col, title: trimmed } : col
  );
}

export function addCard(
  columns: Column[],
  columnId: string,
  input: NewCardInput,
  cardId: string = createId("card")
): Column[] {
  const title = input.title.trim();
  if (!title) return columns;

  const details = input.details.trim();
  const assignee = input.assignee.trim() || "Unassigned";

  return columns.map((col) => {
    if (col.id !== columnId) return col;
    return {
      ...col,
      cards: [...col.cards, { id: cardId, title, details, assignee }],
    };
  });
}

export function deleteCard(columns: Column[], cardId: string): Column[] {
  return columns.map((col) => {
    if (!col.cards.some((card) => card.id === cardId)) return col;
    return {
      ...col,
      cards: col.cards.filter((card) => card.id !== cardId),
    };
  });
}

export function findColumnByItemId(
  columns: Column[],
  id: string
): Column | undefined {
  return (
    columns.find((col) => col.id === id) ??
    columns.find((col) => col.cards.some((card) => card.id === id))
  );
}

export function moveCard(
  columns: Column[],
  activeCardId: string,
  overId: string,
  insertAfter = false
): Column[] {
  if (activeCardId === overId) return columns;

  const sourceCol = findColumnByItemId(columns, activeCardId);
  const targetCol = findColumnByItemId(columns, overId);

  if (!sourceCol || !targetCol) return columns;

  const activeIndex = sourceCol.cards.findIndex((c) => c.id === activeCardId);
  if (activeIndex === -1) return columns;

  const movingCard = sourceCol.cards[activeIndex];

  if (sourceCol.id === targetCol.id) {
    if (overId === sourceCol.id) return columns;
    const overIndex = sourceCol.cards.findIndex((c) => c.id === overId);
    const targetIndex =
      overIndex === -1 ? sourceCol.cards.length - 1 : overIndex;

    if (activeIndex === targetIndex) return columns;

    const reordered = [...sourceCol.cards];
    reordered.splice(activeIndex, 1);
    reordered.splice(targetIndex, 0, movingCard);

    return columns.map((col) =>
      col.id === sourceCol.id ? { ...col, cards: reordered } : col
    );
  }

  const overIndex = targetCol.cards.findIndex((c) => c.id === overId);
  let insertIndex = targetCol.cards.length;
  if (overIndex !== -1) {
    insertIndex = insertAfter ? overIndex + 1 : overIndex;
  }

  return columns.map((col) => {
    if (col.id === sourceCol.id) {
      return {
        ...col,
        cards: col.cards.filter((c) => c.id !== activeCardId),
      };
    }
    if (col.id === targetCol.id) {
      const nextCards = [...col.cards];
      nextCards.splice(insertIndex, 0, movingCard);
      return { ...col, cards: nextCards };
    }
    return col;
  });
}
