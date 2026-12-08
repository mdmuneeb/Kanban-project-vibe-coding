"use client";

import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  getFirstCollision,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  addCard,
  deleteCard,
  findColumnByItemId,
  moveCard,
  renameColumn,
  type Card,
  type Column,
  type NewCardInput,
} from "@/lib/kanban";
import { createClient } from "@/lib/supabase/client";
import { CardSurface } from "./CardItem";
import { KanbanColumn } from "./KanbanColumn";
import { ThemeToggle, type ThemeMode } from "./ThemeToggle";

interface KanbanBoardProps {
  initialColumns: Column[];
  userEmail: string;
  boardId: string;
}

export function KanbanBoard({ initialColumns, userEmail, boardId }: KanbanBoardProps) {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [saveMessage, setSaveMessage] = useState("All changes saved");
  const hasEditedBoard = useRef(false);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("day");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "night") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "night");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "day");
    }
  }, [theme]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const totalCards = columns.reduce((sum, col) => sum + col.cards.length, 0);

  useEffect(() => {
    if (!hasEditedBoard.current) return;
    const timeout = window.setTimeout(async () => {
      setSaveMessage("Saving changes…");
      const supabase = createClient();
      const { error } = await supabase.from("boards").update({ columns }).eq("id", boardId);
      setSaveMessage(error ? `Save failed: ${error.message}` : "All changes saved");
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [columns, boardId]);

  const handleRenameColumn = (columnId: string, nextTitle: string) => {
    hasEditedBoard.current = true;
    setColumns((prev) => renameColumn(prev, columnId, nextTitle));
  };

  const handleAddCard = (columnId: string, input: NewCardInput) => {
    hasEditedBoard.current = true;
    setColumns((prev) => addCard(prev, columnId, input));
  };

  const handleDeleteCard = (cardId: string) => {
    hasEditedBoard.current = true;
    setColumns((prev) => deleteCard(prev, cardId));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const card = event.active.data.current?.card as Card | undefined;
    if (card) {
      setActiveCard(card);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    hasEditedBoard.current = true;
    setColumns((prev) => {
      const sourceCol = findColumnByItemId(prev, activeId);
      const targetCol = findColumnByItemId(prev, overId);
      if (!sourceCol || !targetCol || sourceCol.id === targetCol.id) {
        return prev;
      }

      const translatedTop = active.rect.current.translated?.top;
      const isBelowOverItem =
        typeof translatedTop === "number" &&
        translatedTop > over.rect.top + over.rect.height / 2;

      return moveCard(prev, activeId, overId, Boolean(isBelowOverItem));
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    hasEditedBoard.current = true;
    setColumns((prev) => moveCard(prev, activeId, overId));
  };

  const handleDragCancel = () => {
    setActiveCard(null);
  };

  const detectCollision: CollisionDetection = (args) => {
    const pointerCollisions = pointerWithin(args);
    const intersections =
      pointerCollisions.length > 0 ? pointerCollisions : rectIntersection(args);

    const overId = getFirstCollision(intersections, "id");
    if (!overId) return [];

    const overColumn = columns.find((col) => col.id === overId);
    if (overColumn) {
      if (overColumn.cards.length > 0) {
        const cardIds = new Set(overColumn.cards.map((c) => c.id));
        const cardContainers = args.droppableContainers.filter((container) =>
          cardIds.has(String(container.id))
        );
        const closestCard = closestCorners({
          ...args,
          droppableContainers: cardContainers,
        });
        if (closestCard.length > 0) {
          return closestCard;
        }
      }
      return [{ id: overId }];
    }

    return intersections;
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-indigo-500/12 blur-3xl dark:bg-indigo-500/18" />
        <div className="absolute top-12 right-1/4 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl dark:bg-orange-500/12" />
        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-teal-500/12 blur-3xl dark:bg-teal-500/15" />
      </div>

      <header className="relative z-10 border-b border-slate-200/80 bg-white/75 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/75">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-teal-500 to-orange-500 p-[2px] shadow-sm"
              aria-hidden="true"
            >
              <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-white dark:bg-slate-950">
                <span className="grid grid-cols-3 gap-0.5">
                  <span className="h-3.5 w-1 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  <span className="h-2.5 w-1 rounded-full bg-orange-500 dark:bg-orange-400" />
                  <span className="h-3 w-1 rounded-full bg-teal-600 dark:bg-teal-400" />
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Meridian
                </h1>
                <span className="hidden rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 sm:inline-flex dark:bg-indigo-500/15 dark:text-indigo-300">
                  Product Board
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                5 stages &middot;{" "}
                <span data-testid="total-cards" className="tabular-nums font-medium">
                  {totalCards}
                </span>{" "}
                {totalCards === 1 ? "task" : "tasks"}
              </p>
            </div>
          </div>

          <ThemeToggle theme={theme} onToggle={setTheme} />
          <div className="hidden items-center gap-3 sm:flex">
            <span className="max-w-48 truncate text-xs text-slate-500 dark:text-slate-400" title={userEmail}>{userEmail}</span>
            <form action="/auth/signout" method="post"><button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">Sign out</button></form>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-8">
        <p aria-live="polite" className="mb-3 text-right text-xs text-slate-500 dark:text-slate-400">{saveMessage}</p>
        <DndContext
          id="meridian-board-dnd"
          sensors={sensors}
          collisionDetection={detectCollision}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="flex-1 overflow-x-auto pb-4">
            <div className="grid grid-flow-col auto-cols-[minmax(260px,1fr)] gap-4 xl:grid-flow-row xl:grid-cols-5">
              {columns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  onRename={handleRenameColumn}
                  onAddCard={handleAddCard}
                  onDeleteCard={handleDeleteCard}
                />
              ))}
            </div>
          </div>

          <DragOverlay dropAnimation={null}>
            {activeCard ? <CardSurface card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}
