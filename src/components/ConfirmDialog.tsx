import { useEffect, useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

type Opts = { title?: string | undefined; confirmLabel?: string | undefined; cancelLabel?: string | undefined; destructive?: boolean | undefined };
type Req = Opts & { message: string; resolve: (v: boolean) => void };

let push: ((r: Req) => void) | null = null;

/** In-app replacement for window.confirm. Resolves true when the user confirms. */
export function confirmDialog(message: string, opts: Opts = {}): Promise<boolean> {
  return new Promise((resolve) => {
    if (!push) return resolve(window.confirm(message));
    push({ message, resolve, ...opts });
  });
}

/** Mount once near the app root. */
export function ConfirmHost() {
  const [req, setReq] = useState<Req | null>(null);
  useEffect(() => { push = setReq; return () => { push = null; }; }, []);
  const close = (v: boolean) => { req?.resolve(v); setReq(null); };
  const destructive = req?.destructive ?? /delete|remove|discard|trash/i.test(`${req?.title ?? ""} ${req?.message ?? ""}`);
  return (
    <>
    <AlertDialog open={!!req} onOpenChange={(o) => { if (!o) close(false); }}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            <span className={cn("mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full", destructive ? "bg-destructive/10 text-destructive" : "bg-accent-soft text-accent")}>
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="space-y-1.5 text-left">
              <AlertDialogTitle>{req?.title ?? (destructive ? "Are you sure?" : "Please confirm")}</AlertDialogTitle>
              <AlertDialogDescription>{req?.message}</AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => close(false)}>{req?.cancelLabel ?? "Cancel"}</AlertDialogCancel>
          <AlertDialogAction onClick={() => close(true)} className={cn(destructive && "bg-destructive text-destructive-foreground hover:bg-destructive/90")}>
            {req?.confirmLabel ?? (destructive ? "Yes, continue" : "Confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <PromptHost />
    </>
  );
}

type PromptOpts = { title?: string | undefined; label?: string | undefined; placeholder?: string | undefined; confirmLabel?: string | undefined; cancelLabel?: string | undefined; destructive?: boolean | undefined; requireText?: string | undefined };
type PromptReq = PromptOpts & { message?: string | undefined; initial: string; resolve: (v: string | null) => void };
let pushPrompt: ((r: PromptReq) => void) | null = null;

/** In-app replacement for window.prompt. Resolves the typed text, or null when cancelled. */
export function promptDialog(message: string, initial = "", opts: PromptOpts = {}): Promise<string | null> {
  return new Promise((resolve) => {
    if (!pushPrompt) return resolve(window.prompt(message, initial));
    pushPrompt({ message, initial, resolve, ...opts });
  });
}

export function PromptHost() {
  const [req, setReq] = useState<PromptReq | null>(null);
  const [value, setValue] = useState("");
  useEffect(() => { pushPrompt = (r) => { setValue(r.initial); setReq(r); }; return () => { pushPrompt = null; }; }, []);
  const close = (v: string | null) => { req?.resolve(v); setReq(null); };
  const ok = req?.requireText ? value.trim() === req.requireText : value.trim().length > 0;
  return (
    <AlertDialog open={!!req} onOpenChange={(o) => { if (!o) close(null); }}>
      <AlertDialogContent className="max-w-md">
        <form onSubmit={(e) => { e.preventDefault(); if (ok) close(value.trim()); }} className="space-y-4">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-left">{req?.title ?? req?.message}</AlertDialogTitle>
            {req?.title && req.message && <AlertDialogDescription className="text-left">{req.message}</AlertDialogDescription>}
          </AlertDialogHeader>
          <label className="block space-y-1.5">
            {req?.label && <span className="text-sm font-semibold text-foreground">{req.label}</span>}
            <input autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder={req?.placeholder}
              className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/30" />
          </label>
          <AlertDialogFooter>
            <AlertDialogCancel type="button" onClick={() => close(null)}>{req?.cancelLabel ?? "रद्द गर्नुहोस्"}</AlertDialogCancel>
            <button type="submit" disabled={!ok}
              className={cn("inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold disabled:opacity-50", req?.destructive ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground")}>
              {req?.confirmLabel ?? "ठीक छ"}
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
