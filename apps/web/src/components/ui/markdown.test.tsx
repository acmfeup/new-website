import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Markdown } from "./markdown";

const render = (md: string) => renderToStaticMarkup(<Markdown>{md}</Markdown>);

describe("Markdown", () => {
  it("renders headings, bold, italics, lists, links and code", () => {
    const html = render(
      "# Title\n\n**bold** *italic* `code`\n\n- item\n\n1. first\n\n[site](https://acmfeup.eu)\n\n```\nblock\n```",
    );
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<code>code</code>");
    expect(html).toContain("<ul>\n<li>item</li>\n</ul>");
    expect(html).toContain("<ol>\n<li>first</li>\n</ol>");
    expect(html).toContain(
      '<a href="https://acmfeup.eu" target="_blank" rel="noopener noreferrer">site</a>',
    );
    expect(html).toContain("<pre><code>block\n</code></pre>");
  });

  it("shows raw HTML as text instead of running it", () => {
    const html = render(
      '<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">',
    );
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
  });

  it("strips javascript: links", () => {
    const html = render("[x](javascript:alert(1))");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("<span>x</span>");
    expect(html).not.toContain("<a");
  });

  it("shows only the alt text of images, without loading them", () => {
    const html = render("![logo](https://example.com/logo.png)");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("example.com");
    expect(html).toContain("<span>logo</span>");
  });

  it("keeps #links on the page and prefixes footnote ids per text", () => {
    const html = renderToStaticMarkup(
      <>
        <Markdown>{"a[^1]\n\n[^1]: one"}</Markdown>
        <Markdown>{"b[^1]\n\n[^1]: two"}</Markdown>
      </>,
    );
    const ids = [...html.matchAll(/ id="([^"]+fn-1)"/g)].map((m) => m[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
    expect(html).toMatch(/href="#[^"]+fn-1"/);
    expect(html).not.toMatch(/href="#[^"]*"[^>]*target=/);
  });
});
