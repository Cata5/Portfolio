"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { Container } from "@/components/container";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Route error", error);
  }, [error]);

  return (
    <Container className="relative z-10 flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-muted-foreground">
        something broke
      </p>
      <h1 className="mt-4 text-3xl font-medium tracking-tight md:text-4xl">
        This section could not be loaded.
      </h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground">
        The rest of the portfolio is still available. Try loading this section
        again, or head back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center gap-2 rounded-lg bg-signal px-4 py-2.5 text-sm font-medium text-signal-ink transition-opacity hover:opacity-90"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-foreground/30"
        >
          <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          back home
        </Link>
      </div>
    </Container>
  );
}
