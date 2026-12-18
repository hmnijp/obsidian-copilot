import { ProjectConfig } from "@/aiParams";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { openWorkspaceFolderPicker, ProjectFileManager } from "@/projects/ProjectFileManager";
import { err2String, randomUUID } from "@/utils";
import { Notice, type App } from "obsidian";
import React, { useState } from "react";

interface AgentProjectCreateFormProps {
  onSave: (data: { name: string; workspace?: string }) => Promise<void>;
  onCancel: () => void;
  app?: App;
}

export function AgentProjectCreateForm({
  onSave,
  onCancel,
  app,
}: AgentProjectCreateFormProps): React.ReactElement {
  const [name, setName] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const canSave = name.trim().length > 0 && !isSaving;

  const handleSave = async () => {
    if (name.trim().length === 0 || isSaving) return;
    setIsSaving(true);
    try {
      const trimmedWorkspace = workspace.trim();
      await onSave({
        name: name.trim(),
        ...(trimmedWorkspace ? { workspace: trimmedWorkspace } : {}),
      });
    } catch (e) {
      new Notice(err2String(e));
    } finally {
      setIsSaving(false);
    }
  };

  const nameInput = (
    <Input
      type="text"
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder="Project name"
      autoFocus
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          void handleSave();
        }
      }}
      className="tw-w-full"
    />
  );

  return (
    <div className="tw-flex tw-flex-col tw-gap-4">
      <FormField label="Name" required>
        {nameInput}
      </FormField>
      <FormField
        label="Workspace"
        description="Folder the agent works in. Leave empty for the project folder."
      >
        <div className="tw-flex tw-flex-col tw-gap-2">
          <Input
            type="text"
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            placeholder="Default (project folder)"
            className="tw-w-full"
          />
          <div className="tw-flex tw-justify-end tw-gap-2">
            {app && (
              <Button
                variant="secondary"
                onClick={() =>
                  openWorkspaceFolderPicker(app, {
                    onPick: (folderPath) => setWorkspace(folderPath),
                  })
                }
                disabled={isSaving}
              >
                Browse
              </Button>
            )}
            {workspace && (
              <Button variant="ghost" onClick={() => setWorkspace("")} disabled={isSaving}>
                Clear
              </Button>
            )}
          </div>
        </div>
      </FormField>
      <div className="tw-flex tw-justify-end tw-gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button variant="default" onClick={() => void handleSave()} disabled={!canSave}>
          {isSaving ? "Saving..." : "Create"}
        </Button>
      </div>
    </div>
  );
}

export function makeNewProjectConfig(name: string, workspace?: string): ProjectConfig {
  const now = Date.now();
  const trimmedWorkspace = workspace?.trim() ?? "";
  return {
    id: randomUUID(),
    name,
    systemPrompt: "",
    contextSource: { inclusions: "", exclusions: "", webUrls: "", youtubeUrls: "" },
    created: now,
    UsageTimestamps: now,
    ...(trimmedWorkspace ? { workspace: trimmedWorkspace } : {}),
  };
}

export async function createNamedProject(
  app: App,
  name: string,
  workspace?: string
): Promise<string> {
  const project = makeNewProjectConfig(name, workspace);
  await ProjectFileManager.getInstance(app).createProject(project);
  return project.id;
}
