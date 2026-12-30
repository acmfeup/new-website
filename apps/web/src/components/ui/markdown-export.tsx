"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, Download, FileText } from "lucide-react";
import { useState } from "react";
import { createPortal, flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";

const menuItem =
  "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground [&_svg]:size-4";

// Its own component, so each page decides whether readers get Export.
// `filename` has no extension: it becomes "<filename>.md" or the PDF's name.
function MarkdownExport({
  value,
  filename,
}: {
  value: string;
  filename: string;
}) {
  const [printing, setPrinting] = useState(false);

  function exportMarkdown() {
    const url = URL.createObjectURL(
      new Blob([value], { type: "text/markdown" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.md`;
    link.click();
    // Revoking right away can cancel the download in some browsers.
    setTimeout(() => URL.revokeObjectURL(url));
  }

  // PDF via the browser's print dialog ("Save as PDF"): no new dependency.
  // globals.css hides the rest of the page while the print copy exists.
  function exportPdf() {
    const title = document.title;
    document.title = filename; // default PDF file name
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
    <>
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
      {printing &&
        createPortal(
          <div data-markdown-print className="hidden print:block">
            <Markdown>{value}</Markdown>
          </div>,
          document.body,
        )}
    </>
  );
}

export { MarkdownExport };
