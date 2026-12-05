import type { ErrorEvent } from "@sentry/nextjs";

// Errors thrown by scripts injected by scanners (addEL_hook) and the Obscura headless browser.
export function dropInjectedScriptErrors(event: ErrorEvent): ErrorEvent | null {
  const injected = event.exception?.values?.some((value) =>
    value.stacktrace?.frames?.some(
      (frame) =>
        frame.function === "addEL_hook" ||
        frame.filename?.startsWith("<obscura:"),
    ),
  );
  return injected ? null : event;
}
