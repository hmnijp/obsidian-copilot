export const EXTERNAL_PROJECT_ICON_CLASS = "tw-text-[color:var(--color-cyan)]";

function trimTrailingSeparators(value: string): string {
  return value.replace(/[\\/]+$/, "");
}

function comparisonKey(value: string): string {
  const slashed = trimTrailingSeparators(value.replace(/\\/g, "/"));
  return /^[A-Za-z]:/.test(slashed) ? slashed.toLowerCase() : slashed;
}

export function isAbsoluteWorkspacePath(value: string): boolean {
  if (value.startsWith("/")) return true;
  return /^[A-Za-z]:[/\\]/.test(value);
}

export function isExternalWorkspacePath(
  workspace: string | undefined,
  vaultBasePath: string | null | undefined
): boolean {
  const value = (workspace ?? "").trim();
  if (!value) return false;
  if (!isAbsoluteWorkspacePath(value)) return false;
  if (!vaultBasePath) return true;
  const target = comparisonKey(value);
  const base = comparisonKey(vaultBasePath);
  return !(target === base || target.startsWith(`${base}/`));
}

interface AppWithVaultPath {
  vault?: { adapter?: { getBasePath?: () => string } };
}

export function getVaultBasePath(app: unknown): string | null {
  try {
    const adapter = (app as AppWithVaultPath | undefined)?.vault?.adapter;
    const basePath = adapter?.getBasePath?.();
    return typeof basePath === "string" && basePath.length > 0 ? basePath : null;
  } catch {
    return null;
  }
}
