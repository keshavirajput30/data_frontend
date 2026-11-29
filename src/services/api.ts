import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || 'https://datalens-ai-backend.onrender.com').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Datasets & Import
  getSamples: () => apiClient.get('/datasets/samples'),
  loadSample: (sampleId: string) => apiClient.post(`/datasets/samples/${sampleId}/load`),
  previewUpload: (formData: FormData) =>
    apiClient.post('/datasets/import/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  uploadDataset: (formData: FormData) =>
    apiClient.post('/datasets/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getOverview: (datasetId: string) => apiClient.get(`/datasets/${datasetId}/overview`),
  getPreview: (datasetId: string, params: any) =>
    apiClient.get(`/datasets/${datasetId}/preview`, { params }),
  getDataQuality: (datasetId: string) => apiClient.get(`/datasets/${datasetId}/quality`),

  // Profiling
  getProfile: (datasetId: string) => apiClient.get(`/datasets/${datasetId}/profile`),
  getColumnProfile: (datasetId: string, column: string) =>
    apiClient.get(`/datasets/${datasetId}/profile/column/${column}`),

  // Cleaning
  getCleaningHistory: (datasetId: string) => apiClient.get(`/datasets/${datasetId}/clean/history`),
  undoCleaning: (datasetId: string) => apiClient.post(`/datasets/${datasetId}/clean/undo`),
  resetCleaning: (datasetId: string) => apiClient.post(`/datasets/${datasetId}/clean/reset`),
  cleanMissingValues: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/missing-values`, data, { params: { preview_only: previewOnly } }),
  cleanDuplicates: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/duplicates`, data, { params: { preview_only: previewOnly } }),
  cleanOutliers: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/outliers`, data, { params: { preview_only: previewOnly } }),
  cleanDtypes: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/dtypes`, data, { params: { preview_only: previewOnly } }),
  cleanStrings: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/strings`, data, { params: { preview_only: previewOnly } }),
  cleanCategories: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/categories`, data, { params: { preview_only: previewOnly } }),
  cleanColumns: (datasetId: string, data: any, previewOnly: boolean = false) =>
    apiClient.post(`/datasets/${datasetId}/clean/columns`, data, { params: { preview_only: previewOnly } }),

  // Statistics & Visualization
  getStatistics: (datasetId: string) => apiClient.get(`/datasets/${datasetId}/statistics`),
  generateChart: (datasetId: string, config: any) =>
    apiClient.post(`/datasets/${datasetId}/charts`, config),
  getCorrelations: (datasetId: string, method: string = 'pearson', columns?: string) =>
    apiClient.get(`/datasets/${datasetId}/correlation`, { params: { method, columns } }),

  // Hypothesis
  getHypothesisSuggestions: (datasetId: string) =>
    apiClient.get(`/datasets/${datasetId}/hypothesis/suggestions`),
  recommendTest: (datasetId: string, variables: any) =>
    apiClient.post(`/datasets/${datasetId}/hypothesis/recommend-test`, variables),
  runHypothesisTest: (datasetId: string, req: any) =>
    apiClient.post(`/datasets/${datasetId}/hypothesis/run`, req),
  multipleTestingCorrection: (datasetId: string, req: any) =>
    apiClient.post(`/datasets/${datasetId}/hypothesis/multiple-testing`, req),

  // Machine Learning
  recommendMLProblem: (datasetId: string, target?: string) =>
    apiClient.get(`/datasets/${datasetId}/ml/recommend-problem`, { params: { target } }),
  getModelOptions: (problemType: string) =>
    apiClient.get('/datasets/dataset_id_dummy/ml/model-options', { params: { problem_type: problemType } }),
  trainMLModel: (datasetId: string, config: any) =>
    apiClient.post(`/datasets/${datasetId}/ml/train`, config),
  compareMLModels: (datasetId: string, req: any) =>
    apiClient.post(`/datasets/${datasetId}/ml/compare`, req),

  // AI
  getAIStatus: () => apiClient.get('/datasets/status/ai/status'),
  interpretAI: (datasetId: string, data: any) =>
    apiClient.post(`/datasets/${datasetId}/ai/interpret`, data),

  // Export URLs
  getExportCsvUrl: (datasetId: string) => `${API_BASE}/api/datasets/${datasetId}/export/csv`,
  getExportExcelUrl: (datasetId: string) => `${API_BASE}/api/datasets/${datasetId}/export/excel`,
  getExportEdaPdfUrl: (datasetId: string, title?: string) =>
    `${API_BASE}/api/datasets/${datasetId}/export/eda-report${title ? `?title=${encodeURIComponent(title)}` : ''}`,
  getExportHypothesisPdfUrl: (datasetId: string, testId: string) =>
    `${API_BASE}/api/datasets/${datasetId}/export/hypothesis-report?test_id=${testId}`,
  getExportMLPdfUrl: (datasetId: string, modelId: string) =>
    `${API_BASE}/api/datasets/${datasetId}/export/ml-report?model_id=${modelId}`,
};
