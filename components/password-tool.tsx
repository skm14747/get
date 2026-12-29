"use client";

import { useMemo, useState } from "react";
import { PrivacyBadge } from "@/components/ui/privacy-badge";
import { useToolSession } from "@/components/use-tool-session";
import {
  entropyBits,
  generatePassphrase,
  generatePassword,
  PASSPHRASE_MAX,
  PASSPHRASE_MIN,
  passwordAlphabetSize,
  PASSWORD_MAX,
  PASSWORD_MIN,
  type PasswordOptions,
} from "@/lib/password";
import { PASSPHRASE_WORDS } from "@/lib/password-words";

const initial: PasswordOptions = {
  length: 16,
  lower: true,
  upper: true,
  digits: true,
  symbols: false,
  excludeSimilar: true,
};

function cryptoByte() {
  const bytes = new Uint8Array(1);
  crypto.getRandomValues(bytes);
  return bytes[0] ?? 0;
}

export function PasswordTool() {
  const session = useToolSession("password-generator");
  const [mode, setMode] = useState<"password" | "passphrase">("password");
  const [options, setOptions] = useState<PasswordOptions>(initial);
  const [wordCount, setWordCount] = useState(4);
  const [secret, setSecret] = useState("");
  const [hidden, setHidden] = useState(false);
  const [message, setMessage] = useState("Choose the sets to include, then generate. The password is not sent anywhere.");

  const bits = useMemo(() => {
    if (mode === "passphrase") return entropyBits(wordCount, PASSPHRASE_WORDS.length);
    return entropyBits(options.length, passwordAlphabetSize(options));
  }, [mode, options, wordCount]);

  function generate() {
    if (mode === "passphrase") {
      const result = generatePassphrase(wordCount, cryptoByte);
      if (!result.ok) {
        setSecret("");
        setMessage("Use a word count from 3 to 10.");
        session.markError(result.reason);
        return;
      }
      setSecret(result.passphrase);
      setMessage(`${result.wordCount} random words from a ${PASSPHRASE_WORDS.length}-word list. The passphrase was not sent anywhere.`);
      session.markSuccess("passphrase");
      return;
    }
    const result = generatePassword(options, cryptoByte);
    if (!result.ok) {
      setSecret("");
      setMessage(result.reason === "no_set" ? "Select at least one character set." : "Use a length from 8 to 128 that can fit every selected set.");
      session.markError(result.reason);
      return;
    }
    setSecret(result.password);
    setMessage(`Included sets: ${result.sets.join(", ")}.${options.excludeSimilar !== false ? " Ambiguous characters such as 0, O, I, l, and 1 are left out." : ""}`);
    session.markSuccess("generate");
  }

  return (
    <form className="mx-auto max-w-xl" onSubmit={(e) => e.preventDefault()}>
      <PrivacyBadge message="Generated with your browser's cryptographic random generator. The password never leaves this page." />
      <div className="mt-4 rounded-lg bg-canvas p-5">
        <p className={`min-h-[2.5rem] break-all font-mono text-xl leading-relaxed ${hidden ? "tracking-[0.2em]" : ""}`} aria-live="polite">
          {secret ? (hidden ? "•".repeat(secret.length) : secret) : <span className="text-muted">No password yet.</span>}
        </p>
        <p className="mt-3 text-sm text-muted" aria-live="polite">
          Entropy: <span className="font-medium tabular-nums text-ink">{bits.toFixed(1)} bits</span>
          <span className="block text-xs text-faint">
            {mode === "passphrase"
              ? `word count × log₂(${PASSPHRASE_WORDS.length} words)`
              : "length × log₂(alphabet size)"}
          </span>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={generate}>Generate</button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!secret}
          onClick={() => {
            void navigator.clipboard.writeText(secret)
              .then(() => setMessage(mode === "passphrase" ? "Passphrase copied. It was not sent anywhere." : "Password copied. It was not sent anywhere."))
              .catch(() => setMessage("Clipboard writing was blocked."));
            session.markCopy(mode === "passphrase" ? "passphrase" : "password");
          }}
        >
          Copy {mode === "passphrase" ? "passphrase" : "password"}
        </button>
        <button type="button" className="btn btn-tertiary" onClick={() => setHidden((v) => !v)}>{hidden ? "Show" : "Hide"}</button>
      </div>

      <fieldset className="mt-6">
        <legend className="sr-only">Mode</legend>
        <div className="flex gap-1.5">
          {(["password", "passphrase"] as const).map((item) => (
            <label key={item} className={`flex min-h-9 cursor-pointer items-center rounded-md border px-4 text-[0.8125rem] font-medium transition-colors ${mode === item ? "border-action bg-action-soft text-action" : "border-line text-muted hover:border-line-strong"}`}>
              <input type="radio" className="sr-only" name="password-mode" checked={mode === item} onChange={() => setMode(item)} />
              {item === "password" ? "Password" : "Passphrase"}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-4">
        {mode === "password" ? (
          <>
            <label className="text-sm font-medium">
              <span className="flex items-baseline justify-between">
                <span>Length</span>
                <span className="tabular-nums text-muted">{options.length}</span>
              </span>
              <input type="range" className="mt-2 w-full" min={PASSWORD_MIN} max={PASSWORD_MAX} value={options.length} onChange={(e) => setOptions({ ...options, length: Number(e.target.value) })} />
              <span className="flex justify-between text-xs text-faint"><span>{PASSWORD_MIN}</span><span>{PASSWORD_MAX}</span></span>
            </label>

            <fieldset>
              <legend className="text-sm font-medium">Character sets</legend>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {(["lower", "upper", "digits", "symbols"] as const).map((key) => (
                  <label key={key} className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 text-sm transition-colors ${options[key] ? "border-action bg-action-soft" : "border-line"}`}>
                    <input type="checkbox" checked={options[key]} onChange={(e) => setOptions({ ...options, [key]: e.target.checked })} />
                    <span className="capitalize">{key}</span>
                  </label>
                ))}
                <label className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md border px-3 text-sm transition-colors sm:col-span-2 ${options.excludeSimilar !== false ? "border-action bg-action-soft" : "border-line"}`}>
                  <input type="checkbox" checked={options.excludeSimilar !== false} onChange={(e) => setOptions({ ...options, excludeSimilar: e.target.checked })} />
                  <span>Exclude similar characters (0 O I l 1)</span>
                </label>
              </div>
            </fieldset>
          </>
        ) : (
          <label className="text-sm font-medium">
            <span className="flex items-baseline justify-between">
              <span>Words</span>
              <span className="tabular-nums text-muted">{wordCount}</span>
            </span>
            <input type="range" className="mt-2 w-full" min={PASSPHRASE_MIN} max={PASSPHRASE_MAX} value={wordCount} onChange={(e) => setWordCount(Number(e.target.value))} />
            <span className="flex justify-between text-xs text-faint"><span>{PASSPHRASE_MIN}</span><span>{PASSPHRASE_MAX}</span></span>
          </label>
        )}
      </div>

      <p className="mt-4 text-[0.8125rem] leading-relaxed text-muted">{message}</p>
    </form>
  );
}
