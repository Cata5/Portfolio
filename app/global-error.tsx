"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Global error", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000",
          color: "#fff",
          fontFamily: "system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 520 }}>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#a3a3a3",
            }}
          >
            application error
          </p>
          <h1 style={{ margin: "16px 0 0", fontSize: 32, lineHeight: 1.15 }}>
            The portfolio could not start.
          </h1>
          <p style={{ margin: "16px 0 0", lineHeight: 1.6, color: "#d4d4d4" }}>
            A runtime error prevented the page from rendering. Reloading usually
            fixes it.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 24,
              border: 0,
              borderRadius: 8,
              padding: "10px 18px",
              background: "#8052ff",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
