import {
  getVaultBasePath,
  isAbsoluteWorkspacePath,
  isExternalWorkspacePath,
} from "./projectWorkspacePath";

describe("projectWorkspacePath", () => {
  describe("isAbsoluteWorkspacePath()", () => {
    it.each(["/etc", "C:/x", "C:\\x", "D:/y"])("accepts %s", (value) => {
      expect(isAbsoluteWorkspacePath(value)).toBe(true);
    });

    it.each(["CODE/repo", "./x", "../x", "~", ""])("rejects %s", (value) => {
      expect(isAbsoluteWorkspacePath(value)).toBe(false);
    });
  });

  describe("isExternalWorkspacePath()", () => {
    it("treats a vault-relative path as inside the vault", () => {
      expect(isExternalWorkspacePath("CODE/repo", "/vault")).toBe(false);
    });

    it("treats an absolute path inside the vault as inside", () => {
      expect(isExternalWorkspacePath("C:\\vault\\repo", "C:\\vault")).toBe(false);
      expect(isExternalWorkspacePath("c:/vault/repo/", "C:\\Vault")).toBe(false);
    });

    it("treats an absolute path outside the vault as external", () => {
      expect(isExternalWorkspacePath("C:\\work\\repo", "C:\\vault")).toBe(true);
      expect(isExternalWorkspacePath("/work/repo", "/vault")).toBe(true);
    });

    it("treats an absolute path as external when the vault base is unknown", () => {
      expect(isExternalWorkspacePath("/work/repo", null)).toBe(true);
    });

    it("treats an empty or missing workspace as not external", () => {
      expect(isExternalWorkspacePath("", "/vault")).toBe(false);
      expect(isExternalWorkspacePath(undefined, "/vault")).toBe(false);
    });
  });

  describe("getVaultBasePath()", () => {
    it("reads the adapter base path and tolerates a missing adapter", () => {
      expect(getVaultBasePath({ vault: { adapter: { getBasePath: () => "C:\\vault" } } })).toBe(
        "C:\\vault"
      );
      expect(getVaultBasePath({})).toBeNull();
      expect(getVaultBasePath(null)).toBeNull();
    });
  });
});
