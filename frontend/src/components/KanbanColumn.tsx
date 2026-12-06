"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import type { AccentTone, Column, NewCardInput } from "@/lib/kanban";
import { AddCardForm } from "./AddCardForm";
import { CardItem } from "./CardItem";

const ACCENT_STYLES: Record<
  AccentTone,
  {
    bar: string;
    badge: string;
    dropRing: string;
  }
> = {
  indigo: {
    bar: "bg-indigo-600 dark:bg-indigo-500",
    badge:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    dropRing:
      "ring-2 ring-indigo-500/45 bg-indigo-50/50 dark:bg-indigo-950/30",
  },
  coral: {
    bar: "bg-orange-500 dark:bg-orange-400",
    badge:
      "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300",
    dropRing:
      "ring-2 ring-orange-500/45 bg-orange-50/50 dark:bg-orange-950/30",
  },
  teal: {
    bar: "bg-teal-600 dark:bg-teal-400",
    badge: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
    dropRing: "ring-2 ring-teal-500/45 bg-teal-50/50 dark:bg-teal-950/30",
  },
};

interface KanbanColumnProps {
  column: Column;
  onRename: (columnId: string, nextTitle: string) => void;
  onAddCard: (columnId: string, input: NewCardInput) => void;
  onDeleteCard: (cardId: string) => void;
}

export function KanbanColumn({
  column,
  onRename,
  onAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const cancelingRef = useRef(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  const styles = ACCENT_STYLES[column.accent];

  const startEditing = () => {
    cancelingRef.current = false;
    setDraftTitle(column.title);
    setIsEditingTitle(true);
  };

  const commitRename = () => {
    if (cancelingRef.current) {
      cancelingRef.current = false;
      return;
    }
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRename(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditingTitle(false);
  };

  const handleTitleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitRename();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelingRef.current = true;
      setDraftTitle(column.title);
      setIsEditingTitle(false);
    }
  };

  return (
    <section
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className={`flex h-full min-h-[480px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100/85 shadow-xs transition-all dark:border-slate-800 dark:bg-slate-900/85 ${
        isOver ? styles.dropRing : ""
      }`}
    >
      <div className={`h-1.5 w-full shrink-0 ${styles.bar}`} />

      <header className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitRename}
            onKeyDown={handleTitleKeyDown}
            aria-label={`Column name for ${column.title}`}
            className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-1 text-sm font-bold text-slate-900 focus:outline-none dark:border-indigo-400 dark:bg-slate-800 dark:text-white"
          />
        ) : (
          <button
            type="button"
            onClick={startEditing}
            title="Click to rename column"
            aria-label={`Rename column ${column.title}`}
            className="group/title flex min-w-0 items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left transition-colors hover:bg-white/70 dark:hover:bg-slate-800/80 cursor-pointer"
          >
            <h2 className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {column.title}
            </h2>
            <Pencil
              className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover/title:opacity-100 dark:text-slate-500"
              aria-hidden="true"
            />
          </button>
        )}

        <span
          data-testid={`count-${column.id}`}
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${styles.badge}`}
        >
          {column.cards.length}
        </span>
      </header>

      <div
        ref={setNodeRef}
        data-testid={`dropzone-${column.id}`}
        className="flex flex-1 flex-col gap-2.5 px-3 pb-3 pt-1"
      >
        <SortableContext
          items={column.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.length === 0 ? (
            <div className="flex flex-1 min-h-[110px] items-center justify-center rounded-xl border border-dashed border-slate-300/80 px-4 py-6 text-center text-xs font-medium text-slate-400 dark:border-slate-700/80 dark:text-slate-500">
              Drop a card here
            </div>
          ) : (
            column.cards.map((card) => (
              <CardItem key={card.id} card={card} onDelete={onDeleteCard} />
            ))
          )}
        </SortableContext>

        {isAddingCard ? (
          <AddCardForm
            columnId={column.id}
            columnTitle={column.title}
            onAdd={onAddCard}
            onCancel={() => setIsAddingCard(false)}
          />
        ) : null}
      </div>

      {!isAddingCard ? (
        <footer className="px-3 pb-3">
          <button
            type="button"
            onClick={() => setIsAddingCard(true)}
            aria-label={`Add card to ${column.title}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300/90 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-indigo-400 hover:bg-white hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-indigo-500/60 dark:hover:bg-slate-800/80 dark:hover:text-indigo-300 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add card</span>
          </button>
        </footer>
      ) : null}
    </section>
  );
}
