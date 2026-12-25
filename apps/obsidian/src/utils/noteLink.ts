import { logWarn } from "@/logger";

export type VaultLinkStyle = "wikilinks" | "markdown";

export function noteLinkBrackets(style: VaultLinkStyle): { open: string; close: string } {
  return style === "markdown" ? { open: "[", close: "](...)" } : { open: "[[", close: "]]" };
}

export interface LinkableNote {
  path: string;
  basename: string;
}

export function vaultLinkStyle(app: unknown): VaultLinkStyle {
  try {
    const vault = (app as { vault?: { getConfig?: (key: string) => unknown } } | undefined)?.vault;
    return vault?.getConfig?.("useMarkdownLinks") === true ? "markdown" : "wikilinks";
  } catch {
    return "wikilinks";
  }
}

export function vaultNoteLink(app: unknown, file: LinkableNote, sourcePath = ""): string {
  try {
    const fileManager = (
      app as
        | {
            fileManager?: {
              generateMarkdownLink?: (file: LinkableNote, sourcePath: string) => string;
            };
          }
        | undefined
    )?.fileManager;
    const link = fileManager?.generateMarkdownLink?.(file, sourcePath);
    if (link) return link;
  } catch (error) {
    logWarn(`[noteLink] could not generate a link for ${file.path}`, error);
  }
  return vaultLinkStyle(app) === "markdown"
    ? `[${file.basename}](${file.path})`
    : `[[${file.basename}]]`;
}
