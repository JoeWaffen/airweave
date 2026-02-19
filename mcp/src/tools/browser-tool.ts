import { z } from "zod";
import { BrowserManager } from "../utils/browser.js";

const browserManager = BrowserManager.getInstance();

export function createBrowserTools() {
  return [
    {
      name: "browser_navigate",
      description: "Navigate to a URL using the headless browser. Returns the page title and text content.",
      schema: z.object({
        url: z.string().url().describe("The URL to navigate to"),
      }),
      handler: async ({ url }: { url: string }) => {
        try {
          const page = await browserManager.getPage();
          await page.goto(url, { waitUntil: "networkidle2" });
          const title = await page.title();
          const content = await page.evaluate(() => document.body.innerText);

          return {
            content: [
              {
                type: "text" as const,
                text: `**Navigated to:** ${url}\n**Title:** ${title}\n\n**Content:**\n${content.substring(0, 5000)}${content.length > 5000 ? "\n...(truncated)" : ""}`,
              },
            ],
          };
        } catch (error: any) {
          return {
            content: [{ type: "text" as const, text: `Error navigating to ${url}: ${error.message}` }],
            isError: true,
          };
        }
      },
    },
    {
      name: "browser_click",
      description: "Click an element on the current page using a CSS selector.",
      schema: z.object({
        selector: z.string().describe("CSS selector of the element to click"),
      }),
      handler: async ({ selector }: { selector: string }) => {
        try {
          const page = await browserManager.getPage();
          await page.waitForSelector(selector, { timeout: 5000 });
          await page.click(selector);
          return {
            content: [{ type: "text" as const, text: `Clicked element: ${selector}` }],
          };
        } catch (error: any) {
          return {
            content: [{ type: "text" as const, text: `Error clicking ${selector}: ${error.message}` }],
            isError: true,
          };
        }
      },
    },
    {
      name: "browser_type",
      description: "Type text into an input element on the current page.",
      schema: z.object({
        selector: z.string().describe("CSS selector of the input element"),
        text: z.string().describe("Text to type"),
      }),
      handler: async ({ selector, text }: { selector: string; text: string }) => {
        try {
          const page = await browserManager.getPage();
          await page.waitForSelector(selector, { timeout: 5000 });
          await page.type(selector, text);
          return {
            content: [{ type: "text" as const, text: `Typed into ${selector}` }],
          };
        } catch (error: any) {
          return {
            content: [{ type: "text" as const, text: `Error typing into ${selector}: ${error.message}` }],
            isError: true,
          };
        }
      },
    },
    {
      name: "browser_screenshot",
      description: "Take a screenshot of the current page.",
      schema: z.object({}),
      handler: async () => {
        try {
          const page = await browserManager.getPage();
          const screenshot = await page.screenshot({ encoding: "base64" });
          return {
            content: [
              {
                type: "image" as const,
                data: screenshot,
                mimeType: "image/png",
              },
            ],
          };
        } catch (error: any) {
          return {
            content: [{ type: "text" as const, text: `Error taking screenshot: ${error.message}` }],
            isError: true,
          };
        }
      },
    },
    {
        name: "browser_extract",
        description: "Extract text content from an element matching the selector.",
        schema: z.object({
            selector: z.string().describe("CSS selector to extract text from"),
        }),
        handler: async ({ selector }: { selector: string }) => {
            try {
                const page = await browserManager.getPage();
                await page.waitForSelector(selector, { timeout: 5000 });
                const content = await page.$eval(selector, (el) => el.innerText);
                return {
                    content: [{ type: "text" as const, text: content }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: "text" as const, text: `Error extracting from ${selector}: ${error.message}` }],
                    isError: true,
                };
            }
        },
    },
    {
        name: "browser_evaluate",
        description: "Execute JavaScript code in the browser context.",
        schema: z.object({
            script: z.string().describe("JavaScript code to execute. The last expression is returned."),
        }),
        handler: async ({ script }: { script: string }) => {
            try {
                const page = await browserManager.getPage();
                const result = await page.evaluate((code) => {
                    // This is running inside the browser
                    // Be careful with eval
                    // eslint-disable-next-line no-eval
                    return eval(code);
                }, script);
                return {
                    content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }],
                };
            } catch (error: any) {
                return {
                    content: [{ type: "text" as const, text: `Error executing script: ${error.message}` }],
                    isError: true,
                };
            }
        },
    }
  ];
}
