import {
  ensureMultiAgentEntitlement,
  isMultiAgentEnabled,
  showMultiAgentUpgradePrompt,
  useCanUseMultiAgent,
} from "@/agentMode/session/fanout/multiAgentEntitlement";
import { navigateToPlusPage } from "@/plusUtils";
import { renderHook } from "@testing-library/react";
import { Notice } from "obsidian";

jest.mock("@/plusUtils", () => ({
  ...jest.requireActual("@/plusUtils"),
  navigateToPlusPage: jest.fn(),
}));

describe("multiAgentEntitlement", () => {
  beforeEach(() => jest.clearAllMocks());

  describe("isMultiAgentEnabled()", () => {
    it("is true for every user because the fork ships without the Plus gate", () => {
      expect(isMultiAgentEnabled()).toBe(true);
    });
  });

  describe("useCanUseMultiAgent()", () => {
    it("reads true for every user so multi-agent answers stay available", () => {
      expect(renderHook(() => useCanUseMultiAgent()).result.current).toBe(true);
    });
  });

  describe("ensureMultiAgentEntitlement()", () => {
    it("grants multi-agent answers without a license check", async () => {
      await expect(ensureMultiAgentEntitlement({} as never)).resolves.toBe(true);
    });
  });

  describe("showMultiAgentUpgradePrompt()", () => {
    it("explains multi-agent answers are a Plus feature and opens the pricing page", () => {
      showMultiAgentUpgradePrompt();

      expect(jest.mocked(Notice).mock.calls[0][0]).toContain("Copilot Plus feature");
      expect(navigateToPlusPage).toHaveBeenCalledWith("multi_agent");
    });
  });
});
