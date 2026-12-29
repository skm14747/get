import { PASSPHRASE_WORDS } from "@/lib/password-words";

const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*_-+=?";
const SIMILAR = /[0OIl1]/g;

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const PASSPHRASE_MIN = 3;
export const PASSPHRASE_MAX = 10;

export type PasswordOptions = {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  /** When true (default), omit 0, O, I, l, and 1 from the pools. */
  excludeSimilar?: boolean;
};

export type PasswordResult =
  | { ok: true; password: string; sets: string[] }
  | { ok: false; reason: "no_set" | "too_short_for_sets" | "length" };

export type PassphraseResult =
  | { ok: true; passphrase: string; wordCount: number }
  | { ok: false; reason: "word_count" };

function pool(alphabet: string, excludeSimilar: boolean): string {
  return excludeSimilar ? alphabet.replace(SIMILAR, "") : alphabet;
}

export function passwordSets(options: PasswordOptions): { id: string; alphabet: string }[] {
  const excludeSimilar = options.excludeSimilar !== false;
  const sets: { id: string; alphabet: string }[] = [];
  if (options.lower) sets.push({ id: "lower", alphabet: pool(LOWER, excludeSimilar) });
  if (options.upper) sets.push({ id: "upper", alphabet: pool(UPPER, excludeSimilar) });
  if (options.digits) sets.push({ id: "digits", alphabet: pool(DIGITS, excludeSimilar) });
  if (options.symbols) sets.push({ id: "symbols", alphabet: pool(SYMBOLS, excludeSimilar) });
  return sets;
}

export function passwordAlphabetSize(options: PasswordOptions): number {
  return passwordSets(options).reduce((sum, set) => sum + set.alphabet.length, 0);
}

/**
 * Independent-uniform estimate: H = length × log2(|alphabet|).
 * Guaranteed-set placement is ignored; this is the number shown in the widget.
 */
export function entropyBits(length: number, alphabetSize: number): number {
  if (length <= 0 || alphabetSize <= 1) return 0;
  return length * Math.log2(alphabetSize);
}

function indexBelow(limit: number, nextByte: () => number): number {
  const span = Math.floor(256 / limit) * limit;
  let byte = nextByte();
  while (byte >= span) byte = nextByte();
  return byte % limit;
}

function pick(alphabet: string, nextByte: () => number): string {
  const index = indexBelow(alphabet.length, nextByte);
  return alphabet[index] ?? alphabet[0] ?? "a";
}

export function generatePassword(options: PasswordOptions, nextByte: () => number): PasswordResult {
  if (!Number.isInteger(options.length) || options.length < PASSWORD_MIN || options.length > PASSWORD_MAX) {
    return { ok: false, reason: "length" };
  }
  const sets = passwordSets(options);
  if (sets.length === 0) return { ok: false, reason: "no_set" };
  if (options.length < sets.length) return { ok: false, reason: "too_short_for_sets" };
  const combined = sets.map((set) => set.alphabet).join("");
  const chars = sets.map((set) => pick(set.alphabet, nextByte));
  while (chars.length < options.length) chars.push(pick(combined, nextByte));
  for (let index = chars.length - 1; index > 0; index -= 1) {
    const swap = indexBelow(index + 1, nextByte);
    const current = chars[index];
    chars[index] = chars[swap] ?? current;
    chars[swap] = current;
  }
  return { ok: true, password: chars.join(""), sets: sets.map((set) => set.id) };
}

export function generatePassphrase(wordCount: number, nextByte: () => number, separator = " "): PassphraseResult {
  if (!Number.isInteger(wordCount) || wordCount < PASSPHRASE_MIN || wordCount > PASSPHRASE_MAX) {
    return { ok: false, reason: "word_count" };
  }
  const words: string[] = [];
  for (let i = 0; i < wordCount; i += 1) {
    words.push(PASSPHRASE_WORDS[indexBelow(PASSPHRASE_WORDS.length, nextByte)] ?? PASSPHRASE_WORDS[0]);
  }
  return { ok: true, passphrase: words.join(separator), wordCount };
}
