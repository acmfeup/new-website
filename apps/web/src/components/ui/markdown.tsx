import { useId } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";

// Safe by default: react-markdown shows raw HTML as plain text (no rehype-raw)
// and its default urlTransform empties javascript: and other unsafe links.
function Markdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  // Footnote ids get a per-instance prefix, so two texts on one page don't
  // share ids like user-content-fn-1.
  const id = useId();
  return (
    <div
      data-slot="markdown"
      className={cn(
        "text-foreground space-y-4 leading-7",
        "[&_h1]:text-2xl [&_h1]:font-bold",
        "[&_h2]:text-xl [&_h2]:font-semibold",
        "[&_h3]:text-lg [&_h3]:font-semibold",
        "[&_h4]:font-semibold [&_h5]:font-semibold [&_h6]:font-semibold",
        "[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6",
        "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4",
        "[&_code]:bg-card [&_code]:rounded-sm [&_code]:px-1 [&_code]:font-mono [&_code]:text-sm",
        "[&_pre]:bg-card [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:p-4 [&_pre_code]:p-0",
        "[&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:italic",
        "[&_table]:w-full [&_table]:border-collapse",
        "[&_th]:border [&_td]:border [&_th]:px-3 [&_td]:px-3 [&_th]:py-1 [&_td]:py-1 [&_th]:text-left",
        "[&_.contains-task-list]:list-none [&_.contains-task-list]:pl-0",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        remarkRehypeOptions={{ clobberPrefix: `${id}-` }}
        components={{
          // An emptied (unsafe) link shows as plain text, not a dead anchor.
          // Other links open in a new tab, so leaving Preview can't lose
          // unsaved text; #links (footnotes) stay on the page.
          a: ({ node: _node, ...props }) => {
            if (!props.href) return <span>{props.children}</span>;
            if (props.href.startsWith("#")) return <a {...props} />;
            return <a {...props} target="_blank" rel="noopener noreferrer" />;
          },
          // No images until uploads exist (#99): loading any URL would show
          // that site who opened the text. Only the alt text is shown.
          img: ({ alt }) => <span>{alt}</span>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

export { Markdown };
