import axios, { AxiosInstance } from 'axios';
import { TemplateSchema, RFIData } from './types';

const API_BASE_URL = '/api';

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Template endpoints
  templates: {
    list: () => client.get<TemplateSchema[]>('/templates'),
    get: (id: string) => client.get<TemplateSchema>(`/templates/${id}`),
    create: (template: TemplateSchema) => client.post<TemplateSchema>('/templates', template),
    update: (template: TemplateSchema) => client.post<TemplateSchema>('/templates', template),
    delete: (id: string) => client.delete(`/templates/${id}`),
  },

  // PDF endpoints
  pdf: {
    preview: (template: TemplateSchema, rfiData: RFIData) =>
      client.post<{ html: string }>('/pdf/preview', { template, rfiData }),
    generate: (template: TemplateSchema, rfiData: RFIData) =>
      client.post('/pdf/generate', { template, rfiData }, { responseType: 'blob' }),
    batchGenerate: (template: TemplateSchema, rfiDataList: RFIData[]) =>
      client.post('/pdf/batch-generate', { template, rfiDataList }),
  },
};
