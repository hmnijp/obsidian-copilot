import {
  ensureConnectorsEntitlement,
  isConnectorsEnabled,
  useIsConnectorsEnabled,
} from "@/connectors/connectorsEntitlement";
import { renderHook } from "@testing-library/react";

describe("connectorsEntitlement", () => {
  describe("isConnectorsEnabled()", () => {
    it("is true for every user because the fork ships without the Supporter preview gate", () => {
      expect(isConnectorsEnabled()).toBe(true);
    });
  });

  describe("useIsConnectorsEnabled()", () => {
    it("reads true through the entitlement store so connectors stay usable at startup", () => {
      const { result } = renderHook(() => useIsConnectorsEnabled());

      expect(result.current).toBe(true);
    });
  });

  describe("ensureConnectorsEntitlement()", () => {
    it("grants connectors without a license check or an upsell", async () => {
      await expect(ensureConnectorsEntitlement({} as never)).resolves.toBe(true);
    });
  });
});
