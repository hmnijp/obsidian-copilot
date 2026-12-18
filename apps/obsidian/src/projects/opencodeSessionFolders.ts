import { requireNodeModule } from "@/utils/desktopRuntime";
import { logWarn } from "@/logger";

const WINDOWS_DRIVE_ROOT = /^[A-Za-z]:[\\/]?$/;
const SINGLE_SEPARATOR = /^[\\/]$/;

export function isVolumeRoot(cwd: string): boolean {
  const trimmed = cwd.trim();
  if (!trimmed) return true;
  if (SINGLE_SEPARATOR.test(trimmed)) return true;
  return WINDOWS_DRIVE_ROOT.test(trimmed);
}

export function collectSessionFolders(sessions: readonly { cwd?: string | null }[]): string[] {
  const seen = new Set<string>();
  for (const session of sessions) {
    const cwd = session.cwd?.trim();
    if (!cwd || isVolumeRoot(cwd)) continue;
    seen.add(cwd.replace(/[\\/]+$/, ""));
  }
  return [...seen].sort((a, b) => a.localeCompare(b));
}

export interface FetchSessionFoldersOptions {
  binaryPath: string;
  timeoutMs?: number;
  runCommand?: (args: string[]) => Promise<string>;
}

const DEFAULT_TIMEOUT_MS = 15_000;

export async function fetchOpencodeSessionFolders(
  options: FetchSessionFoldersOptions
): Promise<string[]> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const run = options.runCommand ?? defaultRunner(options.binaryPath, timeoutMs);
  try {
    const raw = await run(["api", "GET", "/api/session?limit=500"]);
    const jsonLine = raw
      .split(/\r?\n/)
      .find((line) => line.trim().startsWith("{") || line.trim().startsWith("["));
    if (!jsonLine) return [];
    const payload = JSON.parse(jsonLine.trim()) as { data?: unknown };
    const list = Array.isArray(payload.data) ? payload.data : Array.isArray(payload) ? payload : [];
    const cwds = list
      .map((entry) => {
        if (!entry || typeof entry !== "object") return null;
        const record = entry as {
          cwd?: unknown;
          location?: { directory?: unknown };
        };
        const directory = record.location?.directory ?? record.cwd;
        return typeof directory === "string" ? { cwd: directory } : null;
      })
      .filter((entry): entry is { cwd: string } => entry !== null);
    return collectSessionFolders(cwds);
  } catch (e) {
    logWarn("[AgentMode] opencode session folder listing failed", e);
    return [];
  }
}

function defaultRunner(binaryPath: string, timeoutMs: number) {
  return async (args: string[]): Promise<string> => {
    const { execFile } = requireNodeModule<typeof import("node:child_process")>("child_process");
    const { promisify } = requireNodeModule<typeof import("node:util")>("util");
    const { stdout } = await promisify(execFile)(binaryPath, args, {
      timeout: timeoutMs,
      windowsHide: true,
      maxBuffer: 8 * 1024 * 1024,
    });
    return String(stdout);
  };
}
