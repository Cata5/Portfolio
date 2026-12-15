"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lock, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { useEditor } from "./editor-context";
import { Button } from "@/components/ui/button";

export function AuthDialog() {
  const { isAuthModalOpen, setIsAuthModalOpen, unlockWithPassword } = useEditor();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = useCallback(() => {
    setIsAuthModalOpen(false);
    setError(null);
    setPassword("");
  }, [setIsAuthModalOpen]);

  // The custom overlay needs the dialog contract too: Escape closes, Tab is
  // trapped inside, focus starts in the passphrase field, and the previously
  // focused control gets focus back on close.
  useEffect(() => {
    if (!isAuthModalOpen) return;
    const dialog = dialogRef.current;
    const previous = document.activeElement as HTMLElement | null;

    const getFocusable = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter(
        (el) =>
          el.offsetParent !== null &&
          el.tabIndex >= 0 &&
          !el.matches(":disabled, [aria-disabled='true']"),
      );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !dialog?.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus?.();
    };
  }, [isAuthModalOpen, handleClose]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;

    setIsLoading(true);
    setError(null);

    const result = await unlockWithPassword(password);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || "Incorrect passphrase");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } else {
      setPassword("");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Card */}
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
          aria-describedby="auth-dialog-description"
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            x: shake ? [-8, 8, -6, 6, -3, 3, 0] : 0,
          }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="dark relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-border/80 bg-neutral-950/95 text-neutral-100 p-6 shadow-2xl shadow-black/80 ring-1 ring-white/10 backdrop-blur-xl sm:p-8"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-2 text-muted-foreground transition-colors hover:bg-neutral-800 hover:text-foreground"
          >
            <X className="size-4" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-signal/30 bg-signal/10 text-signal">
              <Lock className="size-5" />
            </div>
            <div>
              <h2
                id="auth-dialog-title"
                className="text-lg font-medium tracking-tight text-foreground"
              >
                Visual Editor Access
              </h2>
              <p
                id="auth-dialog-description"
                className="font-mono text-[11px] text-muted-foreground"
              >
                Enter your admin passphrase to unlock in-place editing
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground"
              >
                Passphrase
              </label>
              <div className="relative">
                <input
                  ref={inputRef}
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  aria-invalid={!!error}
                  aria-describedby={error ? "auth-error" : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password…"
                  autoComplete="current-password"
                  autoFocus
                  required
                  className="w-full rounded-xl border border-border bg-neutral-900/90 px-3.5 py-2.5 pr-10 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-signal focus:outline-none focus:ring-1 focus:ring-signal"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {error && (
                <p
                  id="auth-error"
                  role="alert"
                  className="mt-2 font-mono text-[11px] text-destructive"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-muted-foreground">
                Local development only
              </span>
              <Button
                type="submit"
                disabled={isLoading || !password.trim()}
                aria-busy={isLoading}
                className="gap-2 bg-signal px-5 text-white hover:bg-signal/90"
              >
                {isLoading ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Lock className="size-4" />
                )}
                Unlock Editor
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
