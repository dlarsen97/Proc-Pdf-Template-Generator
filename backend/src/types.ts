// Template schema types - represents the structure of a PDF template
export type ElementType = 'text' | 'image' | 'image-grid' | 'table';
export type OverflowBehavior = 'truncate' | 'auto-shrink' | 'overflow' | 'split-page';

export interface Position {
  x: number; // pixels
  y: number; // pixels
  width: number; // pixels
  height: number; // pixels
}

export interface TextStyle {
  fontSize: number;
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold' | '500' | '600' | '700';
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
}

export interface TextElement {
  id: string;
  type: 'text';
  label: string;
  field: string; // Procore RFI field name (e.g., 'title', 'description')
  position: Position;
  style: TextStyle;
  overflow: OverflowBehavior;
  charLimit?: number;
  minFontSize?: number;
  placeholder?: string;
}

export interface ImageElement {
  id: string;
  type: 'image';
  label: string;
  field: string; // Procore field that contains image URL
  position: Position;
  fit?: 'contain' | 'cover' | 'fill';
  altText?: string;
}

export interface ImageGridElement {
  id: string;
  type: 'image-grid';
  label: string;
  field: string; // Procore field that contains array of image URLs
  position: Position;
  layout: 'grid' | 'vertical';
  imagesPerRow?: number;
  imagesPerPage?: number;
}

export type TemplateElement = TextElement | ImageElement | ImageGridElement;

export interface PageSize {
  name: 'letter' | 'a4' | 'legal';
  width: number; // pixels (assuming 96 DPI)
  height: number; // pixels
}

export interface PageMargins {
  top: number; // inches
  bottom: number;
  left: number;
  right: number;
}

export interface TemplateSchema {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  type: 'rfi' | 'correspondence' | 'inspection'; // For future expansion
  pageSize: PageSize;
  margins: PageMargins;
  elements: TemplateElement[];
}

// Live preview data for showing how template will look
export interface PreviewData {
  templateId: string;
  rfiData: Record<string, any>;
  timestamp: number;
}

// RFI data shape from Procore (simplified for MVP)
export interface RFIData {
  id: string;
  number: string;
  title: string;
  description: string;
  dueDate: string;
  status: string;
  assignee?: string;
  attachments?: string[]; // Image URLs
  [key: string]: any;
}
