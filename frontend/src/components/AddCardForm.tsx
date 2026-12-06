"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";
import { TEAM_MEMBERS } from "@/lib/initial-data";
import type { NewCardInput } from "@/lib/kanban";

interface AddCardFormProps {
  columnId: string;
  columnTitle: string;
  onAdd: (columnId: string, input: NewCardInput) => void;
  onCancel: () => void;
}

export function AddCardForm({
  columnId,
  columnTitle,
  onAdd,
  onCancel,
}: AddCardFormProps) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");

  const datalistId = `assignee-options-${columnId}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(columnId, { title, details, assignee });
    setTitle("");
    setDetails("");
    setAssignee("");
    onCancel();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      aria-label={`Add card to ${columnTitle}`}
      className="rounded-xl border border-indigo-200 bg-white p-3 shadow-sm dark:border-indigo-500/40 dark:bg-slate-800"
    >
      <div className="space-y-2.5">
        <div>
          <label htmlFor={`card-title-${columnId}`} className="sr-only">
            Card title
          </label>
          <input
            id={`card-title-${columnId}`}
            type="text"
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
          />
        </div>

        <div>
          <label htmlFor={`card-details-${columnId}`} className="sr-only">
            Card details
          </label>
          <textarea
            id={`card-details-${columnId}`}
            rows={2}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Brief details"
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
          />
        </div>

        <div>
          <label htmlFor={`card-assignee-${columnId}`} className="sr-only">
            Responsible person
          </label>
          <input
            id={`card-assignee-${columnId}`}
            type="text"
            list={datalistId}
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="Responsible person"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
          />
          <datalist id={datalistId}>
            {TEAM_MEMBERS.map((member) => (
              <option key={member} value={member} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel adding card"
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Cancel</span>
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>
    </form>
  );
}
