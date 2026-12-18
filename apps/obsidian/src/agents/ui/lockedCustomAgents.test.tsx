import * as customAgentsGate from "@/agents/customAgentsGate";
import type { CustomAgent } from "@/agents/CustomAgentStore";
import { fakeAgentStore } from "@/agents/ui/testing/fakeAgentStore";
import { CustomAgentStoreContext } from "@/agents/ui/useCustomAgents";
import {
  openLockedAgentProfile,
  openLockedCustomAgents,
  useNewAgentAction,
  useLockedAgentMention,
} from "@/agents/ui/lockedCustomAgents";
import type { CustomAgentsGate } from "@/agents/customAgentsGate";
import { setCustomAgentsAccess } from "@/agents/testing/customAgentsAccess";
import { AppContext } from "@/context";
import { verifyEntitlement, type EntitlementFeature } from "@/entitlement";
import { BrevilabsClient } from "@/LLMProviders/brevilabsClient";
import { verifyCachedEntitlement } from "@/plusUtils";
import { setSettings } from "@/settings/model";
import { act, renderHook } from "@testing-library/react";
import * as obsidianModule from "obsidian";
import { App } from "obsidian";
import React from "react";

jest.mock("@/entitlement");

const mockOpenUpsell = jest.fn();
jest.mock("@/agents/ui/CustomAgentsUpsell", () => ({
  CustomAgentsUpsellModal: jest.fn(() => ({ open: mockOpenUpsell })),
}));

const mockOpenLockedAgents = jest.fn();
jest.mock("@/agents/ui/LockedAgentsUpsell", () => ({
  LockedAgentsUpsellModal: jest.fn(() => ({ open: mockOpenLockedAgents })),
}));

const mockOpenExpired = jest.fn();
jest.mock("@/components/modals/CopilotPlusExpiredModal", () => ({
  CopilotPlusExpiredModal: jest.fn(() => ({ open: mockOpenExpired })),
}));

const { __setRequestUrlImpl: setRequestUrlImpl } = obsidianModule as unknown as {
  __setRequestUrlImpl: (impl: unknown) => void;
};

const ISSUE = "https://github.com/Brevilabs/obsidian-copilot-private/issues/582";
const LOCKED_AGENTS_ISSUE = "https://github.com/Brevilabs/obsidian-copilot-private/issues/950";
const UNLOCK_ISSUE = "https://github.com/Brevilabs/obsidian-copilot-private/issues/1016";
const NO_AGENTS: readonly CustomAgent[] = [];

interface LicenseReply {
  status: number;
  json: unknown;
}

const GRANTED: LicenseReply = {
  status: 200,
  json: { is_valid: true, plan: "supporter", entitlement: "fresh-token" },
};

function mockSignedClaims(features: EntitlementFeature[]): void {
  jest.mocked(verifyEntitlement).mockResolvedValue({
    user_id: "user-1",
    plan: "supporter",
    tier: "plus",
    features,
    iat: 0,
    exp: 9_999_999_999,
  });
}

function answerLicenseChecks(reply: LicenseReply | Error): jest.Mock {
  const requestUrl = jest.fn(async () => {
    if (reply instanceof Error) throw reply;
    return reply;
  });
  setRequestUrlImpl(requestUrl);
  return requestUrl;
}

async function enterLicenseKey(key: string): Promise<void> {
  setSettings({
    userId: "user-1",
    plusLicenseKey: key,
    isPaidUser: false,
    isPlusUser: false,
    entitlementToken: "",
    entitlementExpiresAt: 0,
  });
  await verifyCachedEntitlement();
}

function awaitRunningLicenseCheck(): Promise<void> {
  return act(() => openLockedCustomAgents(new App(), "custom_agent_dialog", NO_AGENTS));
}

function renderMentionHook(enabled: boolean, agents = NO_AGENTS) {
  const { store } = fakeAgentStore(agents);
  return renderHook(() => useLockedAgentMention(enabled), {
    wrapper: ({ children }) => (
      <AppContext.Provider value={new App()}>
        <CustomAgentStoreContext.Provider value={store}>
          {children}
        </CustomAgentStoreContext.Provider>
      </AppContext.Provider>
    ),
  });
}

function renderNewAgent(gate: CustomAgentsGate, onCreate: () => void, agents = NO_AGENTS) {
  const { store } = fakeAgentStore(agents);
  return renderHook(() => useNewAgentAction(gate, onCreate), {
    wrapper: ({ children }) => (
      <AppContext.Provider value={new App()}>
        <CustomAgentStoreContext.Provider value={store}>
          {children}
        </CustomAgentStoreContext.Provider>
      </AppContext.Provider>
    ),
  }).result;
}

describe("lockedCustomAgents", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    BrevilabsClient.getInstance().setPluginVersion("4.0.20");
    await enterLicenseKey("free-key");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("openLockedCustomAgents()", () => {
    it(`opens what was clicked, and no dialog, when the click's own check grants custom_agents (${UNLOCK_ISSUE})`, async () => {
      await enterLicenseKey("supporter-key");
      mockSignedClaims(["multi_agent", "custom_agents"]);
      answerLicenseChecks(GRANTED);
      const onUnlocked = jest.fn();

      await openLockedCustomAgents(new App(), "custom_agent_dialog", NO_AGENTS, onUnlocked);

      expect(customAgentsGate.getCustomAgentsGate()).toBe("full");
      expect(onUnlocked).toHaveBeenCalledTimes(1);
      expect(mockOpenUpsell).not.toHaveBeenCalled();
    });
  });

  describe("openLockedAgentProfile()", () => {
    it(`opens the profile unlocked when the check grants custom_agents (${LOCKED_AGENTS_ISSUE})`, async () => {
      await enterLicenseKey("supporter-key");
      mockSignedClaims(["multi_agent", "custom_agents"]);
      answerLicenseChecks(GRANTED);
      const openProfile = jest.fn();

      await openLockedAgentProfile(new App(), openProfile);

      expect(customAgentsGate.getCustomAgentsGate()).toBe("full");
      expect(openProfile).toHaveBeenCalledTimes(1);
      expect(mockOpenUpsell).not.toHaveBeenCalled();
    });
  });

  describe("useNewAgentAction()", () => {
    it(`offers no new-agent action at all while the gate is pending, so nothing locked flashes at startup (${ISSUE})`, () => {
      expect(renderNewAgent("pending", jest.fn()).current).toBeUndefined();
    });

    it("opens the create dialog when the gate is full", () => {
      const onCreate = jest.fn();
      const action = renderNewAgent("full", onCreate);

      action.current?.onClick();

      expect(action.current?.locked).toBeFalsy();
      expect(onCreate).toHaveBeenCalledTimes(1);
    });

    it(`opens the create dialog from the locked New teammate action when the license it checks grants custom_agents (${UNLOCK_ISSUE})`, async () => {
      await setCustomAgentsAccess("free");
      mockSignedClaims(["multi_agent", "custom_agents"]);
      answerLicenseChecks(GRANTED);
      const onCreate = jest.fn();
      const action = renderNewAgent("locked", onCreate);

      action.current?.onClick();
      await awaitRunningLicenseCheck();

      expect(onCreate).toHaveBeenCalledTimes(1);
      expect(mockOpenUpsell).not.toHaveBeenCalled();
    });
  });

  describe("useLockedAgentMention()", () => {
    it("offers no row in a chat that cannot use custom agents", () => {
      const { result } = renderMentionHook(false);

      expect(result.current).toBeNull();
    });
  });
});
