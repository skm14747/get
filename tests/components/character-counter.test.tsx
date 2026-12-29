/** @vitest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CharacterTool } from "@/components/character-tool";

describe("CharacterTool", () => {
  it("applies a preset limit and shows remaining characters", () => {
    render(<CharacterTool />);
    const textbox = screen.getByRole("textbox", { name: "Text" });
    fireEvent.change(textbox, { target: { value: "hello" } });
    fireEvent.click(screen.getByRole("button", { name: "X (280)" }));
    expect(screen.getByDisplayValue("280")).toBeTruthy();
    expect(screen.getByText("Remaining")).toBeTruthy();
    expect(screen.getByText("275")).toBeTruthy();
  });
});
