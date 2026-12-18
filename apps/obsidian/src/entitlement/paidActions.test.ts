import {
  authorizePaidAction,
  createLicensedActionGate,
  ensureLicenseEntitlement,
} from "@/entitlement/paidActions";
import type { App } from "obsidian";

const mockValidate = jest.fn<Promise<{ isValid: boolean | undefined }>, unknown[]>();
jest.mock("@/plusUtils", () => ({
  requestLicenseCheck: (...args: unknown[]): Promise<unknown> => mockValidate(...args),
}));

describe("paidActions", () => {
  beforeEach(() => {
    mockValidate.mockReset().mockResolvedValue({ isValid: true });
  });

  describe("ensureLicenseEntitlement()", () => {
    it("grants every feature without checking the license server", async () => {
      await expect(ensureLicenseEntitlement(undefined, "custom_agents", () => false)).resolves.toBe(
        true
      );
      expect(mockValidate).not.toHaveBeenCalled();
    });
  });

  describe("authorizePaidAction()", () => {
    it.each([
      "ai_boost_attempt",
      "ai_boost_enable",
      "teammate_create",
      "connector_activate",
    ] as const)("authorizes %s without checking the license server", async (action) => {
      await expect(authorizePaidAction({} as App, action)).resolves.toBe(true);
      expect(mockValidate).not.toHaveBeenCalled();
    });
  });

  describe("createLicensedActionGate()", () => {
    it("stays enabled and refreshes without asking the license server", async () => {
      const gate = createLicensedActionGate({} as App, "teammate_chat");

      expect(gate.isEnabled()).toBe(true);
      await gate.refresh();
      expect(mockValidate).not.toHaveBeenCalled();
      gate.dispose();
    });
  });
});
