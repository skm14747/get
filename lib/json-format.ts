export const MAX_JSON_CHARS = 1_000_000;

export type JsonErrorLocation = {
  position: number;
  line: number;
  column: number;
};

export type JsonFormatResult =
  | { ok: true; value: string }
  | { ok: false; reason: "empty" | "too_large"; message: string }
  | { ok: false; reason: "invalid"; message: string; location?: JsonErrorLocation };

export function locationFromPosition(input: string, position: number): JsonErrorLocation {
  const clamped = Math.max(0, Math.min(position, input.length));
  let line = 1;
  let column = 1;
  for (let i = 0; i < clamped; i += 1) {
    if (input[i] === "\n") {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { position: clamped, line, column };
}

export function jsonErrorLocation(input: string, message: string): JsonErrorLocation | undefined {
  const positionMatch = message.match(/position\s+(\d+)/i);
  if (positionMatch) return locationFromPosition(input, Number(positionMatch[1]));
  const lineCol = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (!lineCol) return undefined;
  const targetLine = Number(lineCol[1]);
  const targetColumn = Number(lineCol[2]);
  let position = 0;
  let line = 1;
  while (line < targetLine && position < input.length) {
    if (input[position] === "\n") line += 1;
    position += 1;
  }
  position += Math.max(0, targetColumn - 1);
  return locationFromPosition(input, position);
}

function withSortedKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withSortedKeys);
  if (value !== null && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      sorted[key] = withSortedKeys(source[key]);
    }
    return sorted;
  }
  return value;
}

export function minifyJson(input: string): JsonFormatResult {
  return formatJson(input, null, false);
}

export function formatJson(input: string, space: number | null, sortKeys = false): JsonFormatResult {
  if (input.trim() === "") return { ok: false, reason: "empty", message: "Enter JSON to format." };
  if (input.length > MAX_JSON_CHARS) {
    return { ok: false, reason: "too_large", message: "This JSON is over 1,000,000 characters. Shorten it and try again." };
  }
  try {
    const parsed: unknown = JSON.parse(input);
    const prepared = sortKeys ? withSortedKeys(parsed) : parsed;
    const value = space === null ? JSON.stringify(prepared) : JSON.stringify(prepared, null, space);
    return { ok: true, value };
  } catch (error) {
    const message = error instanceof SyntaxError ? error.message : "The JSON could not be parsed.";
    return {
      ok: false,
      reason: "invalid",
      message,
      location: jsonErrorLocation(input, message) ?? locationFromPosition(input, 0),
    };
  }
}
