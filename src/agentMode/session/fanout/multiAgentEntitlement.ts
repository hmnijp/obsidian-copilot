import { ensureEntitlement, navigateToPlusPage } from "@/plusUtils";
import { App, Notice } from "obsidian";

export function isMultiAgentEnabled(): boolean {
  return true;
}

export function useCanUseMultiAgent(): boolean {
  return true;
}

export function ensureMultiAgentEntitlement(app?: App): Promise<boolean> {
  return ensureEntitlement(app, "multi_agent", isMultiAgentEnabled);
}

export function showMultiAgentUpgradePrompt(): void {
  new Notice(
    "Multi-agent answers (@-mentioning more than one agent in a message) are a Copilot Plus feature. Opening the upgrade page…",
    8000
  );
  navigateToPlusPage("multi_agent");
}
