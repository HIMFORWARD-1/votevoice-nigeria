import type { ErrorComponentProps } from "@tanstack/react-router";

export function AppErrorComponent({ error, reset }: ErrorComponentProps) {
  const message = error instanceof Error && error.message ? error.message : "Please reload the page.";
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-serif text-3xl">Something went wrong</h1>
      <p className="text-lg text-muted">{message}</p>
      <button type="button" className="min-h-12 rounded-full bg-green px-6 font-bold text-on-green" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
