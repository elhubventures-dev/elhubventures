"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

function encodeAccessCode(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return btoa(String(hash));
}

export function ProtectedDocLink({
  href,
  children,
  className = "text-ink-muted transition-colors hover:text-ink",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const handleClose = () => {
    setOpen(false);
    setCode("");
    setError("");
    setUnlocked(false);
  };

  const handleVerify = (event: React.FormEvent) => {
    event.preventDefault();
    if (!code.trim()) {
      setError("Enter the partnership access code.");
      return;
    }
    if (encodeAccessCode(code.trim()) !== "MTUwOTQ0Mg==") {
      setError("Invalid access code. Request access via contact@elhubventures.com.");
      return;
    }
    setError("");
    setUnlocked(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`text-left ${className}`}
      >
        {children}
      </button>

      <Dialog open={open} title="Partnership Document Access" onClose={handleClose}>
        {unlocked ? (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-ink-muted">
              Access code verified. You may download the EL-HUB VENTURES Investment Agreement below.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={href}
                download
                className="inline-flex items-center justify-center rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-[#ffffff] transition-colors hover:bg-gold-hover dark:text-[#070b14]"
              >
                Download PDF
              </a>
              <Button variant="secondary" onClick={handleClose}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="text-sm leading-relaxed text-ink-muted">
              Enter your provided access code to unlock the structured investment partnership
              document.
            </p>
            <div>
              <label htmlFor="doc-access-code" className="text-xs font-semibold tracking-[0.06em] text-ink">
                Access code
              </label>
              <div className="relative mt-2">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="doc-access-code"
                  type="password"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="Enter access code"
                  className="w-full border border-rule bg-paper py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus-visible:border-gold"
                />
              </div>
              {error ? (
                <p className="form-error mt-2 text-xs text-red-700 dark:text-red-400">{error}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="submit">Verify access</Button>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
