import { describe, expect, it } from "vitest";
import type { ErrorEvent } from "@sentry/nextjs";
import { dropInjectedScriptErrors } from "./sentry-filter";

const event = (frame: { function?: string; filename?: string }) =>
  ({ exception: { values: [{ stacktrace: { frames: [frame] } }] } }) as ErrorEvent;

describe("dropInjectedScriptErrors", () => {
  it("drops injected-script errors only", () => {
    expect(dropInjectedScriptErrors(event({ function: "addEL_hook" }))).toBeNull();
    expect(dropInjectedScriptErrors(event({ filename: "<obscura:bootstrap>" }))).toBeNull();
    const ours = event({ function: "NotFound", filename: "app:///src/app/not-found.tsx" });
    expect(dropInjectedScriptErrors(ours)).toBe(ours);
  });
});
