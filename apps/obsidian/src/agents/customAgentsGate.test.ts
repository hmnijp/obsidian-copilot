import {
  ensureCustomAgentsEntitlement,
  getCustomAgentsGate,
  subscribeToCustomAgentsGate,
  useCustomAgentsGate,
} from "@/agents/customAgentsGate";
import { setCustomAgentsAccess, verifyStoredToken } from "@/agents/testing/customAgentsAccess";
import { App } from "obsidian";
import { renderHook } from "@testing-library/react";

jest.mock("@/entitlement");

describe("customAgentsGate", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("getCustomAgentsGate()", () => {
    it("is full without a license", async () => {
      await setCustomAgentsAccess("free");

      expect(getCustomAgentsGate()).toBe("full");
    });
  });

  describe("ensureCustomAgentsEntitlement()", () => {
    it("grants custom agents without a license", async () => {
      await setCustomAgentsAccess("free");

      await expect(ensureCustomAgentsEntitlement(new App())).resolves.toBe(true);
    });
  });

  describe("useCustomAgentsGate()", () => {
    it("reports the full gate", async () => {
      await setCustomAgentsAccess("unverified");
      const { result } = renderHook(() => useCustomAgentsGate());

      expect(result.current).toBe("full");
    });
  });

  describe("subscribeToCustomAgentsGate()", () => {
    it("notifies on license verification until unsubscribed", async () => {
      await setCustomAgentsAccess("unverified");
      const listener = jest.fn();
      const unsubscribe = subscribeToCustomAgentsGate(listener);

      await verifyStoredToken(false);
      expect(listener).toHaveBeenCalled();
      listener.mockClear();

      unsubscribe();
      await verifyStoredToken(true);
      expect(listener).not.toHaveBeenCalled();
    });
  });
});
