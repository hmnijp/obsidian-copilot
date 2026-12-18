import {
  collectSessionFolders,
  fetchOpencodeSessionFolders,
  isVolumeRoot,
} from "@/projects/opencodeSessionFolders";

describe("opencodeSessionFolders", () => {
  describe("isVolumeRoot()", () => {
    it.each(["C:/", "C:\\", "C:", "D:\\", "/", ""])(
      "treats %p as a volume root or empty",
      (value) => {
        expect(isVolumeRoot(value)).toBe(true);
      }
    );

    it.each(["C:/Users", "C:\\Users\\K", "/home/k", "//wsl.localhost/Debian"])(
      "keeps %p as a real folder",
      (value) => {
        expect(isVolumeRoot(value)).toBe(false);
      }
    );
  });

  describe("collectSessionFolders()", () => {
    it("deduplicates folders, drops roots and sorts the result", () => {
      const folders = collectSessionFolders([
        { cwd: "C:\\Users\\K\\Documents\\INFO" },
        { cwd: "C:\\Users\\K\\Documents\\INFO/" },
        { cwd: "C:/" },
        { cwd: "" },
        { cwd: null },
        {},
        { cwd: "C:\\Users\\K\\Documents\\OpenCode" },
      ]);

      expect(folders).toEqual([
        "C:\\Users\\K\\Documents\\INFO",
        "C:\\Users\\K\\Documents\\OpenCode",
      ]);
    });
  });

  describe("fetchOpencodeSessionFolders()", () => {
    it("reads session working directories from the CLI JSON response", async () => {
      const stdout =
        'timestamp=... level=INFO cli starting\n{"data":[{"location":{"directory":"C:\\\\work\\\\a"}},{"location":{"directory":"C:/work/b"}},{"location":{"directory":"C:/"}}]}';

      await expect(
        fetchOpencodeSessionFolders({ binaryPath: "/bin/opencode", runCommand: async () => stdout })
      ).resolves.toEqual(["C:/work/b", "C:\\work\\a"]);
    });

    it("returns an empty list when the command fails", async () => {
      await expect(
        fetchOpencodeSessionFolders({
          binaryPath: "/bin/opencode",
          runCommand: async () => {
            throw new Error("boom");
          },
        })
      ).resolves.toEqual([]);
    });
  });
});
