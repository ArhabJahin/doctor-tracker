"use client";

import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { Toast } from "radix-ui";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

import { Button } from "./button";
import { cn } from "@/lib/utils";

type Notification = { title: string; description?: string; variant?: "success" | "error" };
type ToastItem = Notification & { id: number };
const ToastContext = createContext<((notification: Notification) => void) | null>(null);

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("ToastProvider is required");
  return notify;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const nextId = useRef(0);
  const [items, setItems] = useState<ToastItem[]>([]);
  const notify = useCallback((notification: Notification) => {
    const item = { ...notification, id: nextId.current++ };
    setItems((current) => [...current.slice(-2), item]);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      <Toast.Provider duration={6500}>
        {children}
        {items.map(({ id, title, description, variant }) => {
          const failed = variant === "error";
          const Icon = failed ? CircleAlert : CheckCircle2;
          return (
            <Toast.Root key={id} type="foreground" onOpenChange={(open) => {
              if (!open) setItems((current) => current.filter((item) => item.id !== id));
            }} className="page-enter grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-3 shadow-overlay">
              <Icon aria-hidden="true" className={cn("size-5", failed ? "text-destructive" : "text-primary-action")} />
              <div className="min-w-0 py-1">
                <Toast.Title className="text-sm font-semibold">{title}</Toast.Title>
                {description && <Toast.Description className="mt-0.5 text-sm text-muted-foreground">{description}</Toast.Description>}
              </div>
              <Toast.Close asChild><Button type="button" size="icon" variant="ghost" aria-label="Dismiss notification"><X aria-hidden="true" /></Button></Toast.Close>
            </Toast.Root>
          );
        })}
        <Toast.Viewport label="Notifications ({hotkey})" className="fixed right-0 bottom-0 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]" />
      </Toast.Provider>
    </ToastContext.Provider>
  );
}
