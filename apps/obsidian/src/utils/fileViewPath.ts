interface ViewLike {
  file?: { path?: string } | null;
  getState?: () => unknown;
  leaf?: { getViewState?: () => { state?: Record<string, unknown> } | null };
}

function viewState(view: unknown): Record<string, unknown> {
  const candidate = view as ViewLike | null;
  const state: Record<string, unknown> = {};
  const leaf = candidate?.leaf;
  if (leaf && typeof leaf.getViewState === "function") {
    const leafState = leaf.getViewState()?.state;
    if (leafState && typeof leafState === "object") Object.assign(state, leafState);
  }
  if (candidate && typeof candidate.getState === "function") {
    const ownState = candidate.getState();
    if (ownState && typeof ownState === "object") Object.assign(state, ownState);
  }
  return state;
}

export function viewFilePath(view: unknown): string {
  const candidate = view as ViewLike | null;
  const filePath = candidate?.file?.path;
  if (typeof filePath === "string" && filePath) return filePath;
  const state = viewState(view);
  for (const key of ["file", "filePath", "path", "notePath"]) {
    const value = state[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}

export function viewNoteTitle(view: unknown, notePath = viewFilePath(view)): string {
  const name =
    notePath
      .replace(/[\\/]+$/, "")
      .split(/[\\/]/)
      .pop() ?? notePath;
  return name.replace(/\.md$/i, "");
}
