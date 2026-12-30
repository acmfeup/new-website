import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MarkdownEditor } from "./markdown-editor";

const render = () =>
  renderToStaticMarkup(
    <MarkdownEditor label="Notes" value="**hi**" onChange={() => {}} />,
  );

describe("MarkdownEditor", () => {
  it("links the label to the textarea", () => {
    const html = render();
    const id = html.match(/<textarea[^>]*id="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`for="${id}"`);
  });

  it("starts on Write, with only the selected tab in the Tab order", () => {
    const html = render();
    expect(html).toMatch(/aria-selected="true"[^>]*tabindex="0"[^>]*>Write</);
    expect(html).toMatch(
      /aria-selected="false"[^>]*tabindex="-1"[^>]*>Preview</,
    );
  });

  it("has a closed Export menu button and no print copy yet", () => {
    const html = render();
    expect(html).toMatch(
      /<button[^>]*aria-haspopup="menu"[^>]*aria-expanded="false"[^>]*>.*?Export.*?<\/button>/,
    );
    expect(html).not.toContain("data-markdown-print");
  });
});
