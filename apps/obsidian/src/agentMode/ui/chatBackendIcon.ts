import { backendRegistry } from "@/agentMode/backends/registry";
import type { ChatHistoryItem } from "@/components/chat-components/ChatHistoryPopover";
import { MessageCircle, MessageSquare } from "lucide-react";
import type React from "react";

export function chatBackendIcon(
  item: Pick<ChatHistoryItem, "backendId" | "quick">
): React.ComponentType<{ className?: string }> {
  if (item.quick) return MessageSquare;
  return (item.backendId && backendRegistry[item.backendId]?.Icon) || MessageCircle;
}
