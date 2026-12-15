import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";

import { AdminConsole } from "@/components/admin/admin-console";
import { Container } from "@/components/container";
import { isGhPages } from "@/lib/base-path";

export const metadata: Metadata = {
  title: "Console - Admin",
  description:
    "Operations console for the portfolio: RAG pipeline, retrieval index, page structure and deployment.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: { canonical: "/admin/" },
};

export default function AdminPage() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0 -z-10 opacity-30"
      />
      {isGhPages ? (
        <Container className="relative z-10 flex min-h-[60vh] flex-col items-start justify-center py-24">
          <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-muted-foreground">
            local tool
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-tight md:text-4xl">
            The admin console runs locally.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            This is a static GitHub Pages deployment, so there is no server to
            authenticate against or save content to. Start the portfolio with{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground">
              npm run dev
            </code>{" "}
            and open this page locally to use the editor and RAG controls.
          </p>
          <Link
            href="/"
            className="group mt-8 inline-flex items-center gap-2 text-sm font-medium transition-colors hover:text-signal"
          >
            <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
            back to the portfolio
          </Link>
          <p className="mt-10 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Editing is disabled on the public build
          </p>
        </Container>
      ) : (
        <AdminConsole />
      )}
    </div>
  );
}
