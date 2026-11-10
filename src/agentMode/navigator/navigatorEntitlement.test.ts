import {
  isNavigatorEnabled,
  useIsNavigatorEnabled,
} from "@/agentMode/navigator/navigatorEntitlement";
import { renderHook } from "@testing-library/react";

jest.mock("@/entitlement");

describe("navigatorEntitlement", () => {
  describe("isNavigatorEnabled()", () => {
    it("is true for every user because the fork ships without the Supporter preview gate", () => {
      expect(isNavigatorEnabled()).toBe(true);
    });
  });

  describe("useIsNavigatorEnabled()", () => {
    it("reads true through the entitlement store so a Navigator stays usable at startup", () => {
      const { result } = renderHook(() => useIsNavigatorEnabled());

      expect(result.current).toBe(true);
    });
  });
});
