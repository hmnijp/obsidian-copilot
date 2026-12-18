import { DEFAULT_FOLDER_ITEM, type FolderPickerItem } from "@/projects/projectCwdTypes";
import {
  collectSessionFolders,
  fetchOpencodeSessionFolders,
} from "@/projects/opencodeSessionFolders";
import { fetchOpencodeProjectFolders } from "@/projects/opencodeProjectFolders";
import { getSettings } from "@/settings/model";
import { App, FuzzyMatch, FuzzySuggestModal, TFolder } from "obsidian";

export const OPENCODE_ICON = "🅾️";
export const VAULT_ICON = "🗂️";
export const PROJECT_ICON = "📁";

export interface VaultFolderPickerOptions {
  title?: string;
  placeholder?: string;
  onPick: (folderPath: string) => void;
  onCancel?: () => void;
  getSessionFolders?: () => Promise<string[]>;
}

export function vaultConfigDir(app: App): string {
  return (app.vault as unknown as { configDir?: string }).configDir ?? "";
}

export function getExcludedTopLevelFolders(app: App): Set<string> {
  const configDir = vaultConfigDir(app);
  return new Set(["copilot", ".trash", ...(configDir ? [configDir] : [])]);
}

export function isVaultFolderSelectable(folderPath: string, excluded: Set<string>): boolean {
  const segments = folderPath.split("/").filter(Boolean);
  if (segments.length === 0) return false;
  return !excluded.has(segments[0].toLowerCase());
}

export function listSelectableVaultFolders(app: App): string[] {
  const excluded = getExcludedTopLevelFolders(app);
  return app.vault
    .getAllLoadedFiles()
    .filter((f): f is TFolder => f instanceof TFolder && f.path !== "/")
    .map((f) => f.path)
    .filter((path) => isVaultFolderSelectable(path, excluded))
    .sort((a, b) => a.localeCompare(b));
}

export async function listOpencodeWorkspaceFolders(
  options: { binaryPath?: string; getSessionFolders?: () => Promise<string[]> } = {}
): Promise<string[]> {
  const binaryPath = options.binaryPath ?? getSettings().agentMode?.backends?.opencode?.binaryPath;
  const projectsPromise = binaryPath
    ? fetchOpencodeProjectFolders({ binaryPath }).then((entries) => entries.map((e) => e.path))
    : Promise.resolve<string[]>([]);
  const sessionsPromise = options.getSessionFolders
    ? options.getSessionFolders()
    : binaryPath
      ? fetchOpencodeSessionFolders({ binaryPath })
      : Promise.resolve<string[]>([]);
  const [projects, sessions] = await Promise.all([
    projectsPromise.catch(() => []),
    sessionsPromise.catch(() => []),
  ]);
  return collectSessionFolders([
    ...projects.map((cwd) => ({ cwd })),
    ...sessions.map((cwd) => ({ cwd })),
  ]);
}

export class VaultFolderPickerModal extends FuzzySuggestModal<FolderPickerItem> {
  private items: FolderPickerItem[];

  constructor(
    app: App,
    private readonly options: VaultFolderPickerOptions
  ) {
    super(app);
    this.items = [
      { ...DEFAULT_FOLDER_ITEM, icon: PROJECT_ICON },
      ...listSelectableVaultFolders(app).map((path) => ({
        path,
        label: path,
        icon: VAULT_ICON,
      })),
    ];
    this.setPlaceholder(options.placeholder ?? "Pick a workspace folder");
    void this.loadOpencodeFolders();
  }

  private async loadOpencodeFolders(): Promise<void> {
    const folders = await listOpencodeWorkspaceFolders({
      getSessionFolders: this.options.getSessionFolders,
    });
    if (folders.length === 0) return;

    const opencodeItems: FolderPickerItem[] = folders.map((folder) => ({
      path: folder,
      label: folder,
      icon: OPENCODE_ICON,
    }));
    const vaultItems: FolderPickerItem[] = listSelectableVaultFolders(this.app).map((path) => ({
      path,
      label: path,
      icon: VAULT_ICON,
    }));
    this.items = [{ ...DEFAULT_FOLDER_ITEM, icon: PROJECT_ICON }, ...opencodeItems, ...vaultItems];
    this.inputEl?.dispatchEvent(new Event("input"));
  }

  getItems(): FolderPickerItem[] {
    return this.items;
  }

  getItemText(item: FolderPickerItem): string {
    return item.path || item.label;
  }

  renderSuggestion(match: FuzzyMatch<FolderPickerItem>, el: HTMLElement): void {
    el.setText(`${match.item.icon ?? ""} ${match.item.label}`.trim());
  }

  onChooseItem(item: FolderPickerItem): void {
    this.options.onPick(item.path);
  }

  onClose(): void {
    super.onClose();
    this.options.onCancel?.();
  }
}

export function openWorkspaceFolderPicker(
  app: App,
  options: VaultFolderPickerOptions
): VaultFolderPickerModal {
  const modal = new VaultFolderPickerModal(app, options);
  modal.open();
  return modal;
}
