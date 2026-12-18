import { collectSessions, fetchOpencodeSessions } from "./opencodeSessionsSource";

describe("opencodeSessionsSource", () => {
  describe("collectSessions()", () => {
    it("keeps sessions with an id and a working directory", () => {
      expect(
        collectSessions([
          {
            id: "s1",
            title: " Fix bug ",
            location: { directory: "C:\\work" },
            time: { updated: 42 },
          },
          { id: "s2", title: "No cwd" },
          { id: "", title: "No id", location: { directory: "C:\\work" } },
          null,
        ])
      ).toEqual([{ sessionId: "s1", cwd: "C:\\work", title: "Fix bug", updatedAtMs: 42 }]);
    });

    it("returns an empty list for a null payload", () => {
      expect(collectSessions(null)).toEqual([]);
    });
  });

  describe("fetchOpencodeSessions()", () => {
    it("parses JSON that follows CLI log lines and asks for the full session list", async () => {
      const runCommand = jest.fn(
        async () =>
          'timestamp=... level=INFO\n{"data":[{"id":"s1","title":"Hi","location":{"directory":"C:\\\\work"},"time":{"updated":7}}]}'
      );

      await expect(
        fetchOpencodeSessions({ binaryPath: "/bin/opencode", runCommand })
      ).resolves.toEqual([{ sessionId: "s1", cwd: "C:\\work", title: "Hi", updatedAtMs: 7 }]);
      expect(runCommand).toHaveBeenCalledWith(["api", "GET", "/api/session?limit=500"]);
    });

    it("returns an empty list when the command fails", async () => {
      await expect(
        fetchOpencodeSessions({
          binaryPath: "/bin/opencode",
          runCommand: async () => {
            throw new Error("boom");
          },
        })
      ).resolves.toEqual([]);
    });
  });
});
