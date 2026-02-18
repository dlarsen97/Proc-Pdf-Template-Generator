import { TemplateSchema, RFIData, TemplateElement, TextElement, ImageElement, ImageGridElement } from '../types.js';
import { escapeHtml } from './html-utils.js';

/**
 * Converts a TemplateSchema and RFI data into HTML that matches the template layout
 * This HTML is used both for live preview and as input to Puppeteer for PDF rendering
 */
export function templateSchemaToDynamicHtml(template: TemplateSchema, rfiData: RFIData): string {
  // Convert page size to pixel dimensions (assuming 96 DPI)
  const pageSizeMap: Record<string, { width: number; height: number }> = {
    letter: { width: 816, height: 1056 }, // 8.5" x 11"
    a4: { width: 794, height: 1123 }, // 210mm x 297mm
    legal: { width: 816, height: 1344 }, // 8.5" x 14"
  };

  const pageSize = pageSizeMap[template.pageSize.name] || pageSizeMap.letter;
  const pixelsPerInch = 96;
  const marginTop = template.margins.top * pixelsPerInch;
  const marginBottom = template.margins.bottom * pixelsPerInch;
  const marginLeft = template.margins.left * pixelsPerInch;
  const marginRight = template.margins.right * pixelsPerInch;

  const contentWidth = pageSize.width - marginLeft - marginRight;

  // Build elements HTML
  const elementsHtml = template.elements
    .map(element => renderElement(element, rfiData, marginLeft, marginTop))
    .join('\n');

  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>PDF Preview</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #f5f5f5;
            padding: 20px;
          }

          .page {
            width: ${pageSize.width}px;
            height: ${pageSize.height}px;
            background: white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            margin: 0 auto 20px;
            position: relative;
            overflow: hidden;
          }

          .page-content {
            width: 100%;
            height: 100%;
            position: relative;
          }

          .element {
            position: absolute;
            overflow: hidden;
          }

          .element.text {
            display: flex;
            align-items: flex-start;
            word-wrap: break-word;
            white-space: pre-wrap;
          }

          .element.image {
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f9f9f9;
            border: 1px solid #eee;
          }

          .element.image img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }

          .element-label {
            position: absolute;
            top: -20px;
            left: 0;
            font-size: 10px;
            color: #999;
            background: #fafafa;
            padding: 2px 4px;
            display: none;
          }

          .element:hover .element-label {
            display: block;
          }

          @media print {
            body {
              background: white;
              padding: 0;
            }
            .page {
              box-shadow: none;
              margin: 0;
              page-break-after: always;
            }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="page-content">
            ${elementsHtml}
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * Render a single template element
 */
function renderElement(element: TemplateElement, rfiData: RFIData, offsetX: number, offsetY: number): string {
  const x = element.position.x + offsetX;
  const y = element.position.y + offsetY;
  const width = element.position.width;
  const height = element.position.height;

  if (element.type === 'text') {
    return renderTextElement(element as TextElement, rfiData, x, y, width, height);
  } else if (element.type === 'image') {
    return renderImageElement(element as ImageElement, rfiData, x, y, width, height);
  } else if (element.type === 'image-grid') {
    return renderImageGridElement(element as ImageGridElement, rfiData, x, y, width, height);
  }

  return '';
}

/**
 * Render text element with overflow handling
 */
function renderTextElement(
  element: TextElement,
  rfiData: RFIData,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  let content = rfiData[element.field] || element.placeholder || '';

  // Apply character limit if specified
  if (element.charLimit && content.length > element.charLimit) {
    if (element.overflow === 'truncate') {
      content = content.substring(0, element.charLimit) + '...';
    }
  }

  const style = (element.style || {}) as Record<string, any>;
  const fontSize = style.fontSize || 12;
  const fontFamily = style.fontFamily || 'sans-serif';
  const fontWeight = style.fontWeight || 'normal';
  const color = style.color || '#000';
  const textAlign = style.textAlign || 'left';
  const lineHeight = style.lineHeight || 1.5;

  const elementStyle = `
    position: absolute;
    left: ${x}px;
    top: ${y}px;
    width: ${width}px;
    height: ${height}px;
    font-family: ${fontFamily};
    font-size: ${fontSize}px;
    font-weight: ${fontWeight};
    color: ${color};
    text-align: ${textAlign};
    line-height: ${lineHeight};
    padding: 4px;
  `;

  return `
    <div class="element text" style="${elementStyle}">
      <span class="element-label">${escapeHtml(element.label)}</span>
      ${escapeHtml(content)}
    </div>
  `;
}

/**
 * Render single image element
 */
function renderImageElement(
  element: ImageElement,
  rfiData: RFIData,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  const imageUrl = rfiData[element.field] || '';

  const elementStyle = `
    position: absolute;
    left: ${x}px;
    top: ${y}px;
    width: ${width}px;
    height: ${height}px;
  `;

  if (!imageUrl) {
    return `
      <div class="element image" style="${elementStyle}">
        <span class="element-label">${escapeHtml(element.label)}</span>
        <div style="text-align: center; color: #999;">No image</div>
      </div>
    `;
  }

  return `
    <div class="element image" style="${elementStyle}">
      <span class="element-label">${escapeHtml(element.label)}</span>
      <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(element.altText || element.label)}" />
    </div>
  `;
}

/**
 * Render image grid element (multiple images from array field)
 */
function renderImageGridElement(
  element: ImageGridElement,
  rfiData: RFIData,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  const images = (rfiData[element.field] as string[]) || [];
  const imagesPerRow = element.imagesPerRow || 2;
  const imageWidth = width / imagesPerRow;
  const imageHeight = imageWidth; // Square images

  if (images.length === 0) {
    return `
      <div style="position: absolute; left: ${x}px; top: ${y}px; width: ${width}px;">
        <span class="element-label">${escapeHtml(element.label)}</span>
        <div style="text-align: center; color: #999; padding: 20px;">No images</div>
      </div>
    `;
  }

  const imagesHtml = images
    .slice(0, element.imagesPerPage)
    .map((url, idx) => {
      const row = Math.floor(idx / imagesPerRow);
      const col = idx % imagesPerRow;
      const imgX = x + col * imageWidth;
      const imgY = y + row * imageHeight;

      return `
        <div style="position: absolute; left: ${imgX}px; top: ${imgY}px; width: ${imageWidth}px; height: ${imageHeight}px; border: 1px solid #eee; display: flex; align-items: center; justify-content: center; overflow: hidden; background: #f9f9f9;">
          <img src="${escapeHtml(url)}" style="max-width: 100%; max-height: 100%; object-fit: contain;" alt="attachment" />
        </div>
      `;
    })
    .join('\n');

  return `
    <div style="position: absolute; left: ${x}px; top: ${y}px; width: ${width}px; height: ${height}px;">
      <span class="element-label">${escapeHtml(element.label)}</span>
      ${imagesHtml}
    </div>
  `;
}
