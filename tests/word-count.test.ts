import { describe, expect, it } from "vitest";
import {
  countSentences,
  countText,
  countWords,
  readingTimeLabel,
  WORDS_PER_MINUTE,
  remainingToGoal,
  SPEAKING_WORDS_PER_MINUTE,
  speakingTimeLabel,
} from "@/lib/word-count";

describe("countText", () => {
  it("returns zeros for an empty string", () => {
    const counts = countText("");
    expect(counts.words).toBe(0);
    expect(counts.characters).toBe(0);
    expect(counts.sentences).toBe(0);
    expect(counts.paragraphs).toBe(0);
    expect(counts.lines).toBe(0);
    expect(counts.uniqueWords).toBe(0);
    expect(counts.averageWordLength).toBe(0);
    expect(counts.speakingMinutes).toBe(0);
    expect(counts.pagesSingle).toBe(0);
    expect(counts.pagesDouble).toBe(0);
    expect(readingTimeLabel(0)).toBe("0 minutes");
    expect(speakingTimeLabel(0)).toBe("0 minutes");
  });

  it("counts the documented doctor example", () => {
    const text = "Dr. Smith paid 3.14. Then she left.";
    const counts = countText(text);
    expect(counts.words).toBe(7);
    expect(counts.sentences).toBe(2);
    expect(counts.paragraphs).toBe(1);
    expect(counts.lines).toBe(1);
  });

  it("separates paragraphs on a blank line and lines on a newline", () => {
    const counts = countText("one\ntwo\n\nthree");
    expect(counts.lines).toBe(4);
    expect(counts.paragraphs).toBe(2);
    expect(counts.words).toBe(3);
  });

  it("counts a trailing newline as an extra line", () => {
    expect(countText("a\n").lines).toBe(2);
  });

  it("counts code points and graphemes separately", () => {
    const emoji = "👍";
    const counts = countText(emoji);
    expect(counts.characters).toBe(1);
    expect(counts.graphemes).toBe(1);
    expect(emoji.length).toBe(2);
    const family = "👨‍👩‍👧‍👦";
    const familyCounts = countText(family);
    expect(familyCounts.graphemes).toBe(1);
    expect(familyCounts.characters).toBeGreaterThan(1);
  });

  it("excludes whitespace from the no-space character count", () => {
    const counts = countText("a b");
    expect(counts.characters).toBe(3);
    expect(counts.charactersNoSpaces).toBe(2);
  });

  it("labels reading time from a 200 word pace", () => {
    expect(readingTimeLabel(1)).toBe("Less than 1 minute");
    expect(readingTimeLabel(200)).toBe("About 1 minute");
    expect(readingTimeLabel(201)).toBe("About 2 minutes");
  });

  it("does not split decimals into sentences", () => {
    expect(countSentences("Pi is 3.14 today.")).toBe(1);
  });

  it("countWords without locale splits on whitespace", () => {
    expect(countWords("hello world")).toBe(2);
    expect(countWords("")).toBe(0);
    expect(countWords("こんにちは世界")).toBe(1);
  });

  it("countWords with Japanese locale uses Intl.Segmenter", () => {
    expect(countWords("こんにちは世界", "ja")).toBeGreaterThan(1);
  });

  it("countWords with English locale still works for spaced text", () => {
    expect(countWords("hello world foo", "en")).toBe(3);
  });

  it("counts unique words case-insensitively on whitespace tokens", () => {
    const counts = countText("The the THE cat");
    expect(counts.words).toBe(4);
    expect(counts.uniqueWords).toBe(2);
  });

  it("counts unique segmented words when a locale is passed", () => {
    const counts = countText("Hello hello WORLD", WORDS_PER_MINUTE, "en");
    expect(counts.words).toBe(3);
    expect(counts.uniqueWords).toBe(2);
  });

  it("averages letters and digits per word and ignores punctuation", () => {
    const counts = countText("ab, cd");
    expect(counts.words).toBe(2);
    expect(counts.averageWordLength).toBe(2);
  });

  it("labels speaking time from a 150 word pace", () => {
    expect(SPEAKING_WORDS_PER_MINUTE).toBe(150);
    expect(speakingTimeLabel(1)).toBe("Less than 1 minute");
    expect(speakingTimeLabel(150)).toBe("About 1 minute");
    expect(speakingTimeLabel(151)).toBe("About 2 minutes");
  });

  it("computes page estimates from 500 and 250 words", () => {
    const counts = countText("word ".repeat(500).trim());
    expect(counts.pagesSingle).toBeCloseTo(1, 5);
    expect(counts.pagesDouble).toBeCloseTo(2, 5);
    expect(counts.speakingMinutes).toBeCloseTo(500 / 150, 5);
  });

  it("reports remaining toward a goal, including negatives", () => {
    expect(remainingToGoal(80, 100)).toBe(20);
    expect(remainingToGoal(120, 100)).toBe(-20);
    expect(remainingToGoal(0, 50)).toBe(50);
  });
});
