/**
 * Dynamic Template Types
 * Shared frontend/backend shape for JSON-driven template editing
 */

export type SectionType = "heading" | "text" | "module" | "table" | "field";

export interface ModuleItem {
  title: string;
  description?: string;
}

export interface TableCell {
  content: string;
  colspan?: number;
  rowspan?: number;
  width?: number; // optional visual width for column resizing
}

export interface TableData {
  headers: string[];
  // rows are arrays of TableCell objects to support colspan/rowspan merging
  rows: TableCell[][];
  columnWidths?: number[];
}

export interface SectionStyle {
  fontSize?: number;
  fontWeight?: "normal" | "medium" | "bold";
  alignment?: "left" | "center" | "right";
}

export interface TemplateSection {
  id: string;
  type: SectionType;
  label: string;
  content: string;
  order: number;
  style?: SectionStyle;
  modules?: ModuleItem[];
  table?: TableData;
  fieldKey?: string;
}

export interface DynamicTemplate {
  _id?: string;
  templateName: string;
  sections: TemplateSection[];
  createdAt?: string;
  updatedAt?: string;
  userId?: string;
}

export interface TemplateListItem {
  _id: string;
  templateName: string;
  sectionCount: number;
  updatedAt: string;
  createdAt: string;
}

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  heading: "Heading",
  text: "Text",
  module: "Syllabus Module",
  table: "Table",
  field: "Custom Field",
};

export const SECTION_TYPE_DESCRIPTIONS: Record<SectionType, string> = {
  heading: "Large title or section heading",
  text: "Paragraph or free text content",
  module: "Course modules with nested topics",
  table: "Structured tabular content",
  field: "Custom key/value field placeholder",
};
