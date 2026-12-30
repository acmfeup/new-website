"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, Download, FileText } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  useId,
  useState,
} from "react";
import { createPortal, flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Markdown } from "@/components/ui/markdown";
import { cn } from "@/lib/utils";

const tabs = ["write", "preview"] as const;
type Tab = (typeof tabs)[number];

const menuItem =
  "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg]:size-4";

function MarkdownEditor({
  id: textareaIdProp,
  label,
  value,
  onChange,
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
  const [printing, setPrinting] = useState(false);

  // WAI-ARIA tabs: Left/Right arrows move between Write and Preview.
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const next = tab === "write" ? "preview" : "write";
    setTab(next);
    document.getElementById(`${id}-${next}-tab`)?.focus();
  }

  function exportMarkdown() {
    const url = URL.createObjectURL(
      new Blob([value], { type: "text/markdown" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${label}.md`;
    link.click();
    // Revoking right away can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url));
  }

  // PDF via the browser's print dialog ("Save as PDF"): no new dependency.
  // globals.css hides the rest of the page while the print copy exists.
  function exportPdf() {
    const title = document.title;
    document.title = label; // default PDF file name
    // afterprint, because print() doesn't block in some mobile browsers.
    window.addEventListener(
      "afterprint",
      () => {
        setPrinting(false);
        document.title = title;
      },
      { once: true },
    );
    flushSync(() => setPrinting(true));
    window.print();
  }

  return (
    <div data-slot="markdown-editor" className="flex flex-col gap-2">
      <Label htmlFor={textareaId}>{label}</Label>
      <div className="flex items-center justify-between gap-2">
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
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button type="button" size="sm" variant="outline">
              <Download />
              Export
              <ChevronDown />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={4}
              className="bg-popover text-popover-foreground z-50 min-w-36 rounded-md border p-1 shadow-md"
            >
              <DropdownMenu.Item onSelect={exportMarkdown} className={menuItem}>
                <Download />
                Markdown (.md)
              </DropdownMenu.Item>
              <DropdownMenu.Item onSelect={exportPdf} className={menuItem}>
                <FileText />
                PDF
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <div
        id={`${id}-write-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-write-tab`}
        hidden={tab !== "write"}
      >
        <textarea
          id={textareaId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "border-border bg-input text-foreground placeholder:text-muted-foreground/60 h-128 w-full rounded-md border px-3 py-2 font-mono text-sm shadow-xs outline-none",
            "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
            className,
          )}
          {...props}
        />
      </div>
      <div
        id={`${id}-preview-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-preview-tab`}
        hidden={tab !== "preview"}
        className="border-border h-128 overflow-y-auto rounded-md border px-3 py-2"
      >
        <Markdown>{value}</Markdown>
      </div>
      {printing &&
        createPortal(
          <div data-markdown-print className="hidden print:block">
            <Markdown>{value}</Markdown>
          </div>,
          document.body,
        )}
    </div>
  );
}

export { MarkdownEditor };
