import { describe, it, expect, afterAll } from "vitest";
import { createBrowserTools } from "../src/tools/browser-tool.js";
import { BrowserManager } from "../src/utils/browser.js";

describe("Browser Tools", () => {
    afterAll(async () => {
        await BrowserManager.getInstance().closeBrowser();
    });

    it("should navigate to example.com and extract content", async () => {
        const tools = createBrowserTools();
        const navigateTool = tools.find(t => t.name === "browser_navigate");
        expect(navigateTool).toBeDefined();

        const result = await navigateTool!.handler({ url: "https://example.com" }) as any;

        expect(result.isError).toBeFalsy();
        expect(result.content).toBeDefined();
        expect(result.content[0].type).toBe("text");
        expect(result.content[0].text).toContain("Example Domain");
    }, 30000); // Increase timeout for browser launch
});
