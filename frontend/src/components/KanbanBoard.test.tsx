import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { KanbanBoard } from "./KanbanBoard";
import { getInitialColumns } from "@/lib/initial-data";

describe("KanbanBoard UI", () => {
  beforeEach(() => {
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-theme");
  });

  it("renders Meridian header, 5 columns, and seeded dummy cards", () => {
    render(<KanbanBoard initialColumns={getInitialColumns()} userEmail="test@example.com" boardId="test-board" />);

    expect(
      screen.getByRole("heading", { name: "Meridian" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("total-cards")).toHaveTextContent("9");

    const columns = [
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ];
    for (const title of columns) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }

    expect(screen.getByText("Audit API rate limiting")).toBeInTheDocument();
    expect(screen.getAllByText("Maya Lin").length).toBeGreaterThanOrEqual(1);
  });

  it("toggles between Day and Night color modes", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard initialColumns={getInitialColumns()} userEmail="test@example.com" boardId="test-board" />);

    const dayBtn = screen.getByRole("button", { name: "Day" });
    const nightBtn = screen.getByRole("button", { name: "Night" });

    expect(dayBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(nightBtn);
    expect(nightBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.getAttribute("data-theme")).toBe("night");

    await user.click(dayBtn);
    expect(dayBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.getAttribute("data-theme")).toBe("day");
  });

  it("renames a column on Enter and cancels on Escape", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard initialColumns={getInitialColumns()} userEmail="test@example.com" boardId="test-board" />);

    await user.click(screen.getByRole("button", { name: "Rename column To Do" }));
    const input = screen.getByRole("textbox", {
      name: "Column name for To Do",
    });
    await user.clear(input);
    await user.type(input, "Queued{Enter}");

    expect(screen.getByRole("heading", { name: "Queued" })).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Rename column Queued" })
    );
    const secondInput = screen.getByRole("textbox", {
      name: "Column name for Queued",
    });
    await user.clear(secondInput);
    await user.type(secondInput, "Discarded{Escape}");

    expect(screen.getByRole("heading", { name: "Queued" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Discarded" })
    ).not.toBeInTheDocument();
  });

  it("adds a new card with title, details, and assignee and deletes a card", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard initialColumns={getInitialColumns()} userEmail="test@example.com" boardId="test-board" />);

    const backlogColumn = screen.getByTestId("column-col-backlog");
    await user.click(
      within(backlogColumn).getByRole("button", {
        name: "Add card to Backlog",
      })
    );

    await user.type(screen.getByLabelText("Card title"), "Ship release notes");
    await user.type(
      screen.getByLabelText("Card details"),
      "Summarize all MVP milestones for stakeholders."
    );
    await user.type(
      screen.getByLabelText("Responsible person"),
      "Nadia Kapoor"
    );
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(within(backlogColumn).getByText("Ship release notes")).toBeInTheDocument();
    expect(
      within(backlogColumn).getByText(
        "Summarize all MVP milestones for stakeholders."
      )
    ).toBeInTheDocument();
    expect(within(backlogColumn).getByText("Nadia Kapoor")).toBeInTheDocument();
    expect(screen.getByTestId("total-cards")).toHaveTextContent("10");

    await user.click(
      screen.getByRole("button", { name: "Delete card Ship release notes" })
    );

    expect(
      within(backlogColumn).queryByText("Ship release notes")
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("total-cards")).toHaveTextContent("9");
  });
});
