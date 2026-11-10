import type { AgentSessionManager } from "@/agentMode/session/AgentSessionManager";
import { CHAT_AGENT_VIEWTYPE } from "@/constants";
import { subscribeToEntitlementChange } from "@/plusUtils";
import type { Plugin } from "obsidian";

export function trackTabStripShown(plugin: Plugin, manager: AgentSessionManager): void {
  const { app } = plugin;
  // The strip keeps its chats while any Agent Chat leaf is open, the Navigator beside it included; a React
  // mount would let go whenever Agent Chat briefly shows a setup screen or moves to another window.
  const sync = () =>
    manager.setTabStripShown(app.workspace.getLeavesOfType(CHAT_AGENT_VIEWTYPE).length > 0);
  plugin.registerEvent(app.workspace.on("layout-change", sync));
  plugin.register(subscribeToEntitlementChange(sync));
  app.workspace.onLayoutReady(sync);
}
