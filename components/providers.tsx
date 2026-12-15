"use client";

import type { ReactNode } from "react";

import { ThemeProvider } from "next-themes";

import { AuthDialog } from "@/components/editor/auth-dialog";
import { EditorProvider } from "@/components/editor/editor-context";
import { LazyOverlays } from "@/components/lazy-overlays";
import { Cursor } from "@/components/motion/cursor";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { TooltipProvider } from "@/components/ui/tooltip";

import { RAGProvider } from "@/components/rag/rag-context";
import { RAGFloatingTrigger } from "@/components/rag/rag-floating-trigger";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delay={250}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange
      >
        <EditorProvider>
          <RAGProvider>
            <SmoothScroll>
              <Cursor />
              {children}
            </SmoothScroll>
            <AuthDialog />
            <LazyOverlays />
            <RAGFloatingTrigger />
          </RAGProvider>
        </EditorProvider>
      </ThemeProvider>
    </TooltipProvider>
  );
}

