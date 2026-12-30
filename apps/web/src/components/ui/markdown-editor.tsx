"use client";

import {
  type ComponentProps,
  type KeyboardEvent,
  useId,
  useState,
} from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Markdown } from "@/components/ui/markdown";
import { cn } from "@/lib/utils";

const tabs = ["write", "preview"] as const;
type Tab = (typeof tabs)[number];

// `className` sets the size of both panels (h-128 by default), so Write and
// Preview are always the same height. Other props go to the textarea.
function MarkdownEditor({
  id: textareaIdProp,
  label,
  value,
  onChange,
  onInvalid,
  className,
  ...props
}: Omit<ComponentProps<"textarea">, "value" | "onChange"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  // A caller's id goes on the textarea, so the label still points at it.
  const textareaId = textareaIdProp ?? `${id}-textarea`;
  const [tab, setTab] = useState<Tab>("write");

  // WAI-ARIA tabs: Left/Right arrows move between Write and Preview.
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const next = tab === "write" ? "preview" : "write";
    setTab(next);
    document.getElementById(`${id}-${next}-tab`)?.focus();
  }

  return (
    <div data-slot="markdown-editor" className="flex flex-col gap-2">
      <Label htmlFor={textareaId}>{label}</Label>
      <div role="tablist" aria-label={label} className="flex gap-1">
        {tabs.map((t) => (
          <Button
            key={t}
            id={`${id}-${t}-tab`}
            type="button"
            role="tab"
            size="sm"
            variant={tab === t ? "secondary" : "ghost"}
            aria-selected={tab === t}
            aria-controls={`${id}-${t}-panel`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={onTabKeyDown}
          >
            {t === "write" ? "Write" : "Preview"}
          </Button>
        ))}
      </div>
      <div className={cn("h-128", className)}>
        <div
          id={`${id}-write-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-write-tab`}
          hidden={tab !== "write"}
          className="h-full"
        >
          <textarea
            id={textareaId}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            // A hidden field can't show its error, so a failed form check
            // brings Write back and focuses the textarea.
            onInvalid={(event) => {
              onInvalid?.(event);
              if (tab === "write") return;
              // From the event, not a ref: a caller's ref would replace ours.
              const textarea = event.currentTarget;
              flushSync(() => setTab("write"));
              textarea.focus();
            }}
            className={cn(
              "border-border bg-input text-foreground placeholder:text-muted-foreground/60 h-full w-full rounded-md border px-3 py-2 font-mono text-sm shadow-xs outline-none",
              "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
              "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
            )}
            {...props}
          />
        </div>
        <div
          id={`${id}-preview-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-preview-tab`}
          hidden={tab !== "preview"}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: WAI-ARIA tabs give a panel with nothing focusable a tab stop, so keyboard users can scroll it.
          tabIndex={0}
          className="border-border focus-visible:ring-ring/50 h-full overflow-y-auto rounded-md border px-3 py-2 outline-none focus-visible:ring-[3px]"
        >
          <Markdown>{value}</Markdown>
        </div>
      </div>
    </div>
  );
}

export { MarkdownEditor };
