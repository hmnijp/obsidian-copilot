import { AgentTabStrip } from "@/agentMode/ui/AgentTabStrip";
import type { AgentSessionManager } from "@/agentMode/session/AgentSessionManager";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SESSIONS_SIDEBAR_VIEWTYPE } from "@/constants";
import { AppContext } from "@/context";
import {
  makeFakeWorkspaceApp,
  type FakeWorkspaceApp,
} from "@/agentMode/ui/testing/fakeWorkspaceApp";
import { setNavigatorAccess } from "@/agentMode/ui/testing/navigatorAccess";
import { act, fireEvent, render, screen } from "@testing-library/react";
import React from "react";

jest.mock("@/entitlement");

function renderStrip(
  manager: unknown,
  { workspace = makeFakeWorkspaceApp(), onOpenSidebar = jest.fn() } = {}
) {
  return render(
    React.createElement(
      AppContext.Provider,
      { value: workspace.app },
      React.createElement(
        TooltipProvider,
        null,
        React.createElement(AgentTabStrip, {
          manager: manager as AgentSessionManager,
          onOpenSidebar,
        })
      )
    )
  );
}

function makeManagerWithOneChat() {
  const session = {
    internalId: "existing",
    backendId: "test",
    subscribe: () => () => {},
    getLabel: () => "Existing chat",
    getStatus: () => "idle",
    getNeedsAttention: () => false,
  };
  return {
    subscribe: () => () => {},
    getSessionsForAllScopes: () => [session],
    getActiveProjectId: () => null,
    getActiveSession: () => session,
    getIsStarting: () => false,
  };
}

describe("AgentTabStrip", () => {
  describe("AgentTabStrip()", () => {
    beforeEach(() => setNavigatorAccess("supporter"));
    afterEach(() => jest.restoreAllMocks());

    it("pins the active chat into the last visible slot and lists the rest in the overflow menu when the strip is too narrow for https://github.com/Brevilabs/obsidian-copilot-private/issues/891", () => {
      const sessions = ["First", "Second", "Third", "Fourth"].map((label) => ({
        internalId: label.toLowerCase(),
        backendId: "test",
        subscribe: () => () => {},
        getLabel: () => label,
        getStatus: () => "idle",
        getNeedsAttention: () => false,
      }));
      const manager = {
        subscribe: () => () => {},
        getSessionsForAllScopes: () => sessions,
        getActiveProjectId: () => null,
        getActiveSession: () => sessions[3],
        getIsStarting: () => false,
      };
      jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);

      renderStrip(manager);

      expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["First", "Fourth"]);
      expect(screen.getByRole("tab", { selected: true }).textContent).toBe("Fourth");
      expect(screen.getByRole("button", { name: "Show 2 more chats" })).not.toBeNull();
    });

    it("separates the active scope's chats from the other scopes' chats", () => {
      const sessions = [
        { internalId: "a", projectId: "project", label: "Project chat" },
        { internalId: "b", projectId: "other", label: "Other project chat" },
        { internalId: "c", projectId: null, label: "Global chat" },
      ].map(({ internalId, projectId, label }) => ({
        internalId,
        projectId,
        backendId: "test",
        subscribe: () => () => {},
        getLabel: () => label,
        getStatus: () => "idle",
        getNeedsAttention: () => false,
      }));
      const manager = {
        subscribe: () => () => {},
        getSessionsForAllScopes: () => sessions,
        getActiveProjectId: () => "project",
        getActiveSession: () => sessions[0],
        getIsStarting: () => false,
      };
      jest.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);

      renderStrip(manager);

      const labels = screen.getAllByRole("tab").map((tab) => tab.textContent);
      expect(labels).toEqual(["Project chat", "Other project chat", "Global chat"]);
      expect(document.querySelectorAll('[role="separator"]')).toHaveLength(1);
    });

    it("shows no separator when every open chat belongs to the active scope", () => {
      const session = {
        internalId: "a",
        projectId: "project",
        backendId: "test",
        subscribe: () => () => {},
        getLabel: () => "Project chat",
        getStatus: () => "idle",
        getNeedsAttention: () => false,
      };
      const manager = {
        subscribe: () => () => {},
        getSessionsForAllScopes: () => [session],
        getActiveProjectId: () => "project",
        getActiveSession: () => session,
        getIsStarting: () => false,
      };

      renderStrip(manager);

      expect(document.querySelectorAll('[role="separator"]')).toHaveLength(0);
    });

    it("detaches a closed tab without closing its backend session for https://github.com/Brevilabs/obsidian-copilot-private/issues/429", () => {
      const session = {
        internalId: "existing",
        backendId: "test",
        subscribe: () => () => {},
        getLabel: () => "Existing chat",
        getStatus: () => "idle",
        getNeedsAttention: () => false,
      };
      const manager = {
        subscribe: () => () => {},
        getSessionsForAllScopes: () => [session],
        getActiveProjectId: () => null,
        getActiveSession: () => session,
        getIsStarting: () => false,
        detachSessionFromTab: jest.fn(),
        closeSession: jest.fn(),
      };
      renderStrip(manager);

      fireEvent.click(screen.getByRole("button", { name: "Close tab" }));

      expect(manager.detachSessionFromTab).toHaveBeenCalledWith(session.internalId);
      expect(manager.closeSession).not.toHaveBeenCalled();
    });

    it("detaches a tab when it is middle-clicked and ignores other auxiliary buttons", () => {
      const session = {
        internalId: "existing",
        backendId: "test",
        subscribe: () => () => {},
        getLabel: () => "Existing chat",
        getStatus: () => "idle",
        getNeedsAttention: () => false,
      };
      const manager = {
        subscribe: () => () => {},
        getSessionsForAllScopes: () => [session],
        getActiveProjectId: () => null,
        getActiveSession: () => session,
        getIsStarting: () => false,
        detachSessionFromTab: jest.fn(),
      };
      renderStrip(manager);
      const tab = screen.getByRole("tab");

      fireEvent(tab, new MouseEvent("auxclick", { bubbles: true, button: 2 }));
      expect(manager.detachSessionFromTab).not.toHaveBeenCalled();

      fireEvent(tab, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
      expect(manager.detachSessionFromTab).toHaveBeenCalledWith(session.internalId);
    });

    it("starts a new chat when the new-chat button is clicked", () => {
      const session = {
        internalId: "existing",
        backendId: "test",
        subscribe: () => () => {},
        getLabel: () => "Existing chat",
        getStatus: () => "idle",
        getNeedsAttention: () => false,
      };
      const manager = {
        subscribe: () => () => {},
        getSessionsForAllScopes: () => [session],
        getActiveProjectId: () => null,
        getActiveSession: () => session,
        getIsStarting: () => false,
        createSession: jest.fn(async () => undefined),
      };
      renderStrip(manager);
      fireEvent.click(screen.getByRole("button", { name: "New chat" }));
      expect(manager.createSession).toHaveBeenCalledTimes(1);
    });

    it("opens the sessions sidebar from the icon at the left end of the strip for https://github.com/Brevilabs/obsidian-copilot-private/issues/801", () => {
      const onOpenSidebar = jest.fn();
      renderStrip(makeManagerWithOneChat(), { onOpenSidebar });

      const [leftmost] = screen.getAllByRole("button");
      expect(leftmost).toBe(screen.getByRole("button", { name: "Open Copilot Navigator" }));
      fireEvent.click(leftmost);

      expect(onOpenSidebar).toHaveBeenCalledTimes(1);
    });

    it("keeps every tab and the Navigator icon visible while a sessions sidebar leaf is open", () => {
      const workspace = makeFakeWorkspaceApp();
      renderStrip(makeManagerWithOneChat(), { workspace });
      expect(screen.getByRole("tab", { name: /Existing chat/ })).toBeTruthy();

      act(() => workspace.setLeaves({ [SESSIONS_SIDEBAR_VIEWTYPE]: 1 }));
      expect(screen.getByRole("tab", { name: /Existing chat/ })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Open Copilot Navigator" })).toBeTruthy();

      act(() => workspace.setLeaves({}));
      expect(screen.getByRole("tab", { name: /Existing chat/ })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Open Copilot Navigator" })).toBeTruthy();
    });

    it("keeps the tabs visible when a sessions sidebar leaf already exists as the strip mounts", () => {
      const workspace: FakeWorkspaceApp = makeFakeWorkspaceApp();
      workspace.setLeaves({ [SESSIONS_SIDEBAR_VIEWTYPE]: 1 });

      renderStrip(makeManagerWithOneChat(), { workspace });

      expect(screen.getByRole("tab", { name: /Existing chat/ })).toBeTruthy();
    });

    it("keeps the tabs and the Navigator icon beside a Navigator leaf blocked for a user without Navigator access for https://github.com/Brevilabs/obsidian-copilot-private/issues/819", async () => {
      await setNavigatorAccess("free");
      const workspace: FakeWorkspaceApp = makeFakeWorkspaceApp();
      workspace.setLeaves({ [SESSIONS_SIDEBAR_VIEWTYPE]: 1 });

      renderStrip(makeManagerWithOneChat(), { workspace });

      expect(screen.getByRole("tab", { name: /Existing chat/ })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Open Copilot Navigator" })).toBeTruthy();
    });
  });
});
