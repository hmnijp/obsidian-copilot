import { cn } from "@/lib/utils";
import { EXTERNAL_PROJECT_ICON_CLASS } from "@/utils/projectWorkspacePath";
import { Folder } from "lucide-react";
import React from "react";

interface ProjectFolderIconProps {
  className?: string;
  external?: boolean;
}

export function ProjectFolderIcon({
  className,
  external,
}: ProjectFolderIconProps): React.ReactElement {
  return (
    <Folder
      aria-hidden="true"
      className={cn(
        "tw-size-4 tw-shrink-0 tw-text-muted",
        external && EXTERNAL_PROJECT_ICON_CLASS,
        className
      )}
    />
  );
}
