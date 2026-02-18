import { TemplateSchema } from '../types';
import { create } from 'zustand';

interface TemplateStore {
  // Current template being edited
  template: TemplateSchema | null;
  setTemplate: (template: TemplateSchema) => void;

  // Selected element ID
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;

  // Preview RFI data
  previewData: Record<string, any>;
  setPreviewData: (data: Record<string, any>) => void;

  // Saved templates list
  savedTemplates: TemplateSchema[];
  setSavedTemplates: (templates: TemplateSchema[]) => void;

  // Loading state
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useTemplateStore = create<TemplateStore>((set) => ({
  template: null,
  setTemplate: (template) => set({ template }),

  selectedElementId: null,
  setSelectedElementId: (id) => set({ selectedElementId: id }),

  previewData: {
    id: '1',
    number: 'RFI-001',
    title: 'Sample RFI Title',
    description: 'This is a sample RFI description for testing the template designer.',
    dueDate: '2026-03-01',
    status: 'Open',
    assignee: 'John Doe',
  },
  setPreviewData: (data) => set({ previewData: data }),

  savedTemplates: [],
  setSavedTemplates: (templates) => set({ savedTemplates: templates }),

  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
}));
