/** @vitest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WordCounterTool } from "@/components/word-counter-tool";

describe("WordCounterTool", () => {
  it("counts typed text and starts from an empty state", () => {
    render(<WordCounterTool />);
    const textbox = screen.getByRole("textbox", { name: "Text" });
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
    expect(screen.getByText("Counts appear when the text box has text.")).toBeTruthy();
    fireEvent.change(textbox, { target: { value: "hello world" } });
    expect(screen.getAllByText("2").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Less than 1 minute").length).toBeGreaterThan(0);
    expect(screen.getByText("Unique words")).toBeTruthy();
    expect(screen.getByText("Speaking time")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Target"), { target: { value: "5" } });
    expect(screen.getByText(/Remaining:/)).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
  });
});
