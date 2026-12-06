"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { getInitials, type AccentTone, type Card } from "@/lib/kanban";

const AVATAR_TONES: Record<AccentTone, string> = {
  indigo:
    "bg-indigo-600 text-white ring-indigo-500/20 dark:bg-indigo-500 dark:ring-indigo-400/25",
  coral:
    "bg-orange-600 text-white ring-orange-500/20 dark:bg-orange-500 dark:ring-orange-400/25",
  teal: "bg-teal-600 text-white ring-teal-500/20 dark:bg-teal-500 dark:ring-teal-400/25",
};

const TONE_KEYS: AccentTone[] = ["indigo", "coral", "teal"];

function getAssigneeTone(name: string): AccentTone {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return TONE_KEYS[hash % TONE_KEYS.length];
}

interface CardSurfaceProps {
  card: Card;
  isOverlay?: boolean;
}

export function CardSurface({ card, isOverlay = false }: CardSurfaceProps) {
  const tone = getAssigneeTone(card.assignee);

  return (
    <div
      className={`rounded-xl border bg-white p-3.5 transition-all dark:bg-slate-800/95 ${
        isOverlay
          ? "rotate-1 border-indigo-400 shadow-xl ring-2 ring-indigo-500/25 dark:border-indigo-400/80"
          : "border-slate-200/90 shadow-xs group-hover:-translate-y-0.5 group-hover:border-indigo-300/80 group-hover:shadow-md dark:border-slate-700/80 dark:group-hover:border-indigo-500/60"
      }`}
    >
      <div className="flex items-start gap-2 pr-6">
        <GripVertical
          className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-500 dark:text-slate-600 dark:group-hover:text-indigo-400"
          aria-hidden="true"
        />
        <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-50 break-words">
          {card.title}
        </h3>
      </div>

      {card.details ? (
        <p className="mt-2 pl-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300/90 break-words">
          {card.details}
        </p>
      ) : null}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 pl-6 dark:border-slate-700/60">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tracking-wide ring-2 ${AVATAR_TONES[tone]}`}
            aria-hidden="true"
          >
            {getInitials(card.assignee)}
          </span>
          <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
            {card.assignee}
          </span>
        </div>
      </div>
    </div>
  );
}

interface SortableCardItemProps {
  card: Card;
  onDelete: (cardId: string) => void;
}

export function CardItem({ card, onDelete }: SortableCardItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      className={`group relative rounded-xl ${
        isDragging ? "opacity-35" : "opacity-100"
      }`}
    >
      <div
        {...attributes}
        {...listeners}
        aria-label={card.title}
        className="touch-none cursor-grab active:cursor-grabbing rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <CardSurface card={card} />
      </div>

      <button
        type="button"
        onClick={() => onDelete(card.id)}
        aria-label={`Delete card ${card.title}`}
        className="absolute top-3 right-3 rounded-lg p-1 text-slate-400 opacity-75 transition-colors hover:bg-orange-50 hover:text-orange-600 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-slate-500 dark:hover:bg-orange-950/60 dark:hover:text-orange-400 cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </article>
  );
}
