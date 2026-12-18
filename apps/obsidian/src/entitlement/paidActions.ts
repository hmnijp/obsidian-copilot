import type { EntitlementFeature, PaidAction } from "@/entitlement/types";
import type { App } from "obsidian";

type UsageAction = "teammate_chat" | "connector_tool_use";

export async function authorizePaidAction(
  app: App,
  action: Exclude<PaidAction, UsageAction>
): Promise<boolean> {
  void app;
  void action;
  return true;
}

export async function ensureLicenseEntitlement(
  app: App | undefined,
  feature: EntitlementFeature,
  isGranted: () => boolean
): Promise<boolean> {
  void app;
  void feature;
  void isGranted;
  return true;
}

export function createLicensedActionGate(app: App, action: UsageAction) {
  void app;
  void action;
  return {
    isEnabled: () => true,
    refresh: () => Promise.resolve(),
    dispose: () => {},
  };
}
