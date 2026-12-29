/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JsonTool } from "@/components/json-tool";

afterEach(cleanup);

describe("JsonTool", () => {
  it("exposes a labeled JSON field and an indentation control", () => {
    render(<JsonTool />);
    expect(screen.getByRole("textbox", { name: "JSON" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Indentation" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Sort keys" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Indentation" }).innerHTML).toContain("Minify");
  });

  it("jumps the textarea caret to the parse error", () => {
    render(<JsonTool />);
    const field = screen.getByRole("textbox", { name: "JSON" }) as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "{invalid" } });
    const jump = screen.getByRole("button", { name: "Jump to error" });
    fireEvent.click(jump);
    expect(field.selectionStart).toBeGreaterThanOrEqual(0);
    expect(document.activeElement).toBe(field);
  });
});
