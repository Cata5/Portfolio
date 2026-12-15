"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { useEditor } from "@/components/editor/editor-context";
import { useRAG } from "@/components/rag/rag-context";

// These panels are large and rarely used on a first visit. Load their chunks
// only when the visitor actually opens them, keeping the initial JS lighter.
const EditorBar = dynamic(
  () => import("@/components/editor/editor-bar").then((m) => m.EditorBar),
  { ssr: false },
);
const InspectorDrawer = dynamic(
  () =>
    import("@/components/editor/inspector-drawer").then(
      (m) => m.InspectorDrawer,
    ),
  { ssr: false },
);
const RAGChatModal = dynamic(
  () => import("@/components/rag/rag-chat-modal").then((m) => m.RAGChatModal),
  { ssr: false },
);

export function LazyOverlays() {
  const { isOpen } = useRAG();
  const { isEditing, isAuthModalOpen } = useEditor();
  const [ragReady, setRagReady] = useState(false);
  const [editorReady, setEditorReady] = useState(false);

  // Defer the state flip out of the effect body: the lint rule (and React)
  // prefer effects that synchronize with external systems, and the panel
  // chunk can load on the next task without blocking the opening paint.
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => setRagReady(true), 0);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isEditing && !isAuthModalOpen) return;
    const timer = window.setTimeout(() => setEditorReady(true), 0);
    return () => window.clearTimeout(timer);
  }, [isEditing, isAuthModalOpen]);

  return (
    <>
      {editorReady && (
        <>
          <EditorBar />
          <InspectorDrawer />
        </>
      )}
      {ragReady && <RAGChatModal />}
    </>
  );
}
