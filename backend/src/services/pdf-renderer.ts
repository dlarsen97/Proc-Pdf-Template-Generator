import { TemplateSchema, RFIData } from '../types.js';
import { templateSchemaToDynamicHtml } from './template-to-html.js';
import puppeteer, { Browser } from 'puppeteer';

let browserInstance: Browser | null = null;

/**
 * Get or create a Puppeteer browser instance
 */
async function getBrowser(): Promise<Browser> {
  if (!browserInstance) {
    browserInstance = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage', // Prevent memory issues
      ],
    });
  }
  return browserInstance;
}

/**
 * Render template with RFI data to PDF buffer
 */
export async function renderTemplateToPDF(template: TemplateSchema, rfiData: RFIData): Promise<Buffer> {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    // Generate HTML from template
    const html = templateSchemaToDynamicHtml(template, rfiData);

    // Set page content
    await page.setContent(html, { waitUntil: 'networkidle0' });

    // Get page dimensions for PDF output
    const pageSize = template.pageSize.name || 'letter';
    const pdfOptions = {
      format: pageSize,
      margin: {
        top: `${template.margins.top}in`,
        bottom: `${template.margins.bottom}in`,
        left: `${template.margins.left}in`,
        right: `${template.margins.right}in`,
      },
      printBackground: true,
      scale: 1,
    };

    // Generate PDF
    const pdfBuffer = await page.pdf(pdfOptions);

    return pdfBuffer as Buffer;
  } finally {
    await page.close();
  }
}

/**
 * Cleanup browser connection (call on app shutdown)
 */
export async function closeBrowser(): Promise<void> {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
}
