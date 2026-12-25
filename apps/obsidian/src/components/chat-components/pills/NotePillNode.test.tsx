import { AppContext } from "@/context";
import { TooltipProvider } from "@/components/ui/tooltip";
import { render } from "@testing-library/react";
import { createEditor } from "lexical";
import type { App } from "obsidian";
import React from "react";
import { NotePillNode, $createNotePillNode } from "./NotePillNode";

function appWithMarkdownLinks(useMarkdownLinks: boolean): App {
  return {
    vault: {
      getConfig: (key: string) => (key === "useMarkdownLinks" ? useMarkdownLinks : undefined),
    },
  } as unknown as App;
}

function renderPill(useMarkdownLinks: boolean) {
  const editor = createEditor({ namespace: "note-pill-test", nodes: [NotePillNode] });
  editor.setRootElement(document.body.createDiv());
  let node!: NotePillNode;
  editor.update(
    () => {
      node = $createNotePillNode("README", "README.md", "[README](README.md)");
    },
    { discrete: true }
  );
  return render(
    <AppContext.Provider value={appWithMarkdownLinks(useMarkdownLinks)}>
      <TooltipProvider>{node.decorate()}</TooltipProvider>
    </AppContext.Provider>
  );
}

describe("NotePillNode", () => {
  describe("decorate()", () => {
    it("shows a markdown link shape when the vault uses markdown links", () => {
      const { container } = renderPill(true);
      expect(container.textContent).toContain("[README](...)");
      expect(container.textContent).not.toContain("[[README]]");
    });

    it("shows a wikilink shape when the vault uses wikilinks", () => {
      const { container } = renderPill(false);
      expect(container.textContent).toContain("[[README]]");
    });
  });
});
