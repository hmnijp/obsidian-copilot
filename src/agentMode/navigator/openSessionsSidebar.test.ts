import { openSessionsSidebar } from "@/agentMode/navigator/openSessionsSidebar";
import { revealSessionsSidebar } from "@/agentMode/navigator/revealSessionsSidebar";
import { NavigatorUpsellModal } from "@/agentMode/navigator/ui/NavigatorUpsell";
import type CopilotPlugin from "@/main";

jest.mock("@/agentMode/navigator/revealSessionsSidebar", () => ({
  revealSessionsSidebar: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/agentMode/navigator/ui/NavigatorUpsell", () => ({
  NavigatorUpsellModal: jest.fn(() => ({ open: jest.fn() })),
}));

function makePlugin(): CopilotPlugin {
  return { app: {}, register: jest.fn() } as unknown as CopilotPlugin;
}

describe("openSessionsSidebar", () => {
  beforeEach(() => jest.clearAllMocks());

  describe("openSessionsSidebar()", () => {
    it("opens the Navigator without a license dialog because the fork ships without the Supporter preview gate", async () => {
      const plugin = makePlugin();

      await openSessionsSidebar(plugin);

      expect(revealSessionsSidebar).toHaveBeenCalledWith(plugin);
      expect(NavigatorUpsellModal).not.toHaveBeenCalled();
    });
  });
});
