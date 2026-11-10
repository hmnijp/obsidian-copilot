import { subscribeToEntitlementChange } from "@/plusUtils";
import type { App } from "obsidian";
import { useSyncExternalStore } from "react";

export function isConnectorsEnabled(): boolean | undefined {
  return true;
}

export function useIsConnectorsEnabled(): boolean | undefined {
  return useSyncExternalStore(subscribeToEntitlementChange, isConnectorsEnabled);
}

export function ensureConnectorsEntitlement(app?: App): Promise<boolean> {
  void app;
  return Promise.resolve(true);
}
