export type ElementType = 'text' | 'image' | 'image-grid' | 'table';
export type OverflowBehavior = 'truncate' | 'auto-shrink' | 'overflow' | 'split-page';

export interface Position {
  x: number;
  y: number;
  width: number;
  height: number;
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
  field: string;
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
  field: string;
  position: Position;
  fit?: 'contain' | 'cover' | 'fill';
  altText?: string;
}

export interface ImageGridElement {
  id: string;
  type: 'image-grid';
  label: string;
  field: string;
  position: Position;
  layout: 'grid' | 'vertical';
  imagesPerRow?: number;
  imagesPerPage?: number;
}

export type TemplateElement = TextElement | ImageElement | ImageGridElement;

export interface PageSize {
  name: 'letter' | 'a4' | 'legal';
  width: number;
  height: number;
}

export interface PageMargins {
  top: number;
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
  type: 'rfi' | 'correspondence' | 'inspection';
  pageSize: PageSize;
  margins: PageMargins;
  elements: TemplateElement[];
}

export interface PreviewData {
  templateId: string;
  rfiData: Record<string, any>;
  timestamp: number;
}

export interface RFIData {
  id: string;
  number: string;
  title: string;
  description: string;
  dueDate: string;
  status: string;
  assignee?: string;
  attachments?: string[];
  [key: string]: any;
}
