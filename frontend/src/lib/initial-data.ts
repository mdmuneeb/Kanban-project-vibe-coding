import type { Column } from "./kanban";

export const TEAM_MEMBERS = [
  "Maya Lin",
  "Liam O'Connor",
  "Elena Rostova",
  "Tariq Hassan",
  "Jonas Vance",
] as const;

const SEED_COLUMNS: Column[] = [
  {
    id: "col-backlog",
    title: "Backlog",
    accent: "indigo",
    cards: [
      {
        id: "card-1",
        title: "Audit API rate limiting",
        details:
          "Review gateway burst thresholds across public endpoints and document recommended quotas.",
        assignee: "Maya Lin",
      },
      {
        id: "card-2",
        title: "Design empty state illustrations",
        details:
          "Create crisp vector placeholders for newly initialized project workspaces.",
        assignee: "Jonas Vance",
      },
    ],
  },
  {
    id: "col-todo",
    title: "To Do",
    accent: "coral",
    cards: [
      {
        id: "card-3",
        title: "Implement webhook retry policy",
        details:
          "Add exponential backoff with jitter for failed outbound delivery attempts.",
        assignee: "Tariq Hassan",
      },
      {
        id: "card-4",
        title: "Refine typography scale",
        details:
          "Align heading weights and tabular numerals across column counters and cards.",
        assignee: "Elena Rostova",
      },
    ],
  },
  {
    id: "col-progress",
    title: "In Progress",
    accent: "teal",
    cards: [
      {
        id: "card-5",
        title: "Build real-time board layout",
        details:
          "Finalize responsive five-column grid with keyboard and pointer drag support.",
        assignee: "Liam O'Connor",
      },
      {
        id: "card-6",
        title: "Optimize client bundle size",
        details:
          "Remove unused polyfills and verify tree-shaking on the production build.",
        assignee: "Maya Lin",
      },
    ],
  },
  {
    id: "col-review",
    title: "In Review",
    accent: "coral",
    cards: [
      {
        id: "card-7",
        title: "Accessibility contrast pass",
        details:
          "Verify WCAG AA contrast ratios for all interactive badges in day and night modes.",
        assignee: "Elena Rostova",
      },
    ],
  },
  {
    id: "col-done",
    title: "Done",
    accent: "teal",
    cards: [
      {
        id: "card-8",
        title: "Establish design tokens",
        details:
          "Define primary indigo, coral, and teal CSS custom properties for both themes.",
        assignee: "Jonas Vance",
      },
      {
        id: "card-9",
        title: "Scaffold Next.js workspace",
        details:
          "Initialize TypeScript, Tailwind CSS, and automated testing harnesses.",
        assignee: "Liam O'Connor",
      },
    ],
  },
];

export function getInitialColumns(): Column[] {
  return SEED_COLUMNS.map((col) => ({
    ...col,
    cards: col.cards.map((card) => ({ ...card })),
  }));
}
