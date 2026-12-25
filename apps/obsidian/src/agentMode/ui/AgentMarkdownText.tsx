import { EMPTY_MIYO_PATHS } from "@/miyo/agentMode/miyoSearchRun";
import { useMiyoLinkBadges } from "@/miyo/useMiyoLinkBadges";
import { Markdown } from "@/components/Markdown";
import { useSmoothedText } from "@/hooks/useSmoothedText";
import type { App } from "obsidian";
import React from "react";

interface AgentMarkdownTextProps {
  text: string;
  streaming?: boolean;
  app: App;
  miyoPaths?: readonly string[];
  sourcePath?: string;
  linkRoot?: string;
}

export const AgentMarkdownText: React.FC<AgentMarkdownTextProps> = ({
  text,
  streaming = false,
  app,
  miyoPaths = EMPTY_MIYO_PATHS,
  sourcePath,
  linkRoot,
}) => {
  const resolvedSourcePath = sourcePath ?? app.workspace.getActiveFile()?.path ?? "";
  const { markFoundLinks, badges } = useMiyoLinkBadges(app, resolvedSourcePath, miyoPaths);
  const shown = useSmoothedText(text, streaming);
  return (
    <>
      <Markdown
        className="tw-p-1 tw-text-sm"
        sourcePath={resolvedSourcePath}
        text={shown}
        streaming={streaming}
        onRendered={markFoundLinks}
        runDataviewQueries
        linkRoot={linkRoot}
      />
      {badges}
    </>
  );
};
