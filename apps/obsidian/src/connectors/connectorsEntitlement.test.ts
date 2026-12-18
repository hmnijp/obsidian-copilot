import {
  ensureConnectorsEntitlement,
  isConnectorsEnabled,
  useIsConnectorsEnabled,
  useIsConnectorsEnabledWithRecheck,
} from "@/connectors/connectorsEntitlement";
import { renderHook } from "@testing-library/react";

const mockValidateLicenseKey = jest.fn<Promise<unknown>, [unknown, Record<string, unknown>]>();
jest.mock("@/LLMProviders/brevilabsClient", () => ({
  BrevilabsClient: {
    getInstance: () => ({
      validateLicenseKey: (app: unknown, context: Record<string, unknown>) =>
        mockValidateLicenseKey(app, context),
    }),
  },
}));

describe("connectorsEntitlement", () => {
  beforeEach(() => {
    mockValidateLicenseKey.mockReset().mockResolvedValue({ isValid: undefined });
  });

  describe("isConnectorsEnabled()", () => {
    it("keeps connectors enabled without a license", () => {
      expect(isConnectorsEnabled()).toBe(true);
    });
  });

  describe("useIsConnectorsEnabled()", () => {
    it("reports connectors enabled", () => {
      const { result } = renderHook(() => useIsConnectorsEnabled());

      expect(result.current).toBe(true);
    });
  });

  describe("useIsConnectorsEnabledWithRecheck()", () => {
    it("reports connectors enabled without asking the license server", () => {
      const { result } = renderHook(() => useIsConnectorsEnabledWithRecheck({} as never));

      expect(result.current).toBe(true);
      expect(mockValidateLicenseKey).not.toHaveBeenCalled();
    });
  });

  describe("ensureConnectorsEntitlement()", () => {
    it("grants access without a license check", async () => {
      const app = {} as never;

      await expect(ensureConnectorsEntitlement(app)).resolves.toBe(true);
      expect(mockValidateLicenseKey).not.toHaveBeenCalled();
    });
  });
});
