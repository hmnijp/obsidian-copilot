import { resolveProjectIdForWorkspaceCwd } from "@/agentMode/session/sessionScope";
import { updateCachedProjectRecords } from "@/projects/state";
import type { ProjectFileRecord } from "@/projects/type";

function record(id: string, filePath: string, workspace?: string): ProjectFileRecord {
  return {
    project: {
      id,
      name: id,
      systemPrompt: "",
      contextSource: {},
      created: 0,
      UsageTimestamps: 0,
      ...(workspace ? { workspace } : {}),
    },
    filePath,
    folderName: id,
  };
}

describe("resolveProjectIdForWorkspaceCwd()", () => {
  const vault = "/vault";

  beforeEach(() => {
    updateCachedProjectRecords([
      record("p1", "copilot/projects/demo/project.md", "CODE/repo"),
      record("p2", "copilot/projects/other/project.md", "C:\\work\\repo"),
    ]);
  });

  it("matches a session cwd to the project's vault-relative workspace", () => {
    expect(resolveProjectIdForWorkspaceCwd(vault, "/vault/CODE/repo")).toBe("p1");
  });

  it("matches an absolute workspace path case-insensitively", () => {
    expect(resolveProjectIdForWorkspaceCwd(vault, "c:/work/repo/")).toBe("p2");
  });

  it("returns undefined when no project names that folder", () => {
    expect(resolveProjectIdForWorkspaceCwd(vault, "/vault/CODE/other")).toBeUndefined();
  });

  it("ignores projects without a workspace and the vault root itself", () => {
    expect(resolveProjectIdForWorkspaceCwd(vault, "/vault")).toBeUndefined();
  });
});
