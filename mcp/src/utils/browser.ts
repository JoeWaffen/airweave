import puppeteer, { Browser, Page } from "puppeteer";

export class BrowserManager {
  private static instance: BrowserManager | null = null;
  private browser: Browser | null = null;
  private page: Page | null = null;

  private constructor() {}

  public static getInstance(): BrowserManager {
    if (!BrowserManager.instance) {
      BrowserManager.instance = new BrowserManager();
    }
    return BrowserManager.instance;
  }

  public async getBrowser(): Promise<Browser> {
    if (!this.browser || !this.browser.isConnected()) {
      const args = [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage", // Important for Docker
        "--disable-gpu",
      ];

      this.browser = await puppeteer.launch({
        headless: true,
        args,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
      });
    }
    return this.browser;
  }

  public async getPage(): Promise<Page> {
    const browser = await this.getBrowser();

    // Check if we have an existing valid page
    if (this.page && !this.page.isClosed()) {
        return this.page;
    }

    // Reuse existing pages if available
    const pages = await browser.pages();
    if (pages.length > 0) {
      this.page = pages[0];
    } else {
      this.page = await browser.newPage();
    }

    // Set a reasonable viewport
    await this.page.setViewport({ width: 1280, height: 800 });

    return this.page;
  }

  public async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }
}
