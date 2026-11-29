import React from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  FileText,
  Download,
  FileSpreadsheet,
  FlaskConical,
  BrainCircuit,
  CheckCircle2,
  Table
} from 'lucide-react';

export const Reports: React.FC = () => {
  const { datasetId, overview } = useDataset();

  if (!overview || !datasetId) {
    return <div className="p-8 text-center text-slate-400">Please load a dataset first.</div>;
  }

  const lastTest = sessionStorage.getItem('datalens_last_test_result');
  const testObj = lastTest ? JSON.parse(lastTest) : null;

  const lastModel = sessionStorage.getItem('datalens_last_ml_eval');
  const modelObj = lastModel ? JSON.parse(lastModel) : null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" /> Reports & Data Exports
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Export publication-ready PDF reports, audit summaries, and cleaned datasets in industry-standard formats.
        </p>
      </div>

      {/* Export Cleaned Dataset Files */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">1. Cleaned Dataset Export</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Download the active dataset state reflecting all applied cleaning operations, imputation, and transformations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <a
            href={api.getExportCsvUrl(datasetId)}
            className="p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Table className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                  Export as CSV (.csv)
                </h4>
                <p className="text-[11px] text-slate-400">Standard comma-separated format</p>
              </div>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
          </a>

          <a
            href={api.getExportExcelUrl(datasetId)}
            className="p-4 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                  Export as Excel (.xlsx)
                </h4>
                <p className="text-[11px] text-slate-400">Formatted workbook file</p>
              </div>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-emerald-600" />
          </a>
        </div>
      </div>

      {/* PDF Analytical Reports */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">2. Professional PDF Analytics Reports</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-generate comprehensive executive and technical PDF reports with embedded metrics, tables, and interpretation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {/* EDA Report */}
          <div className="p-5 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">EDA & Profiling Report</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Covers executive dataset summary, column attribute manifest, missingness breakdown, and cleaning history.
              </p>
            </div>
            <a
              href={api.getExportEdaPdfUrl(datasetId)}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 px-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download EDA PDF</span>
            </a>
          </div>

          {/* Hypothesis Testing Report */}
          <div className="p-5 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <FlaskConical className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">Hypothesis Testing Report</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Detailed test statistics, p-values, decision criteria, Cohen's d effect sizes, and assumption diagnostics.
              </p>
            </div>
            {testObj?.test_id ? (
              <a
                href={api.getExportHypothesisPdfUrl(datasetId, testObj.test_id)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Hypothesis PDF</span>
              </a>
            ) : (
              <div className="text-[11px] text-slate-400 py-2 text-center bg-slate-50 rounded-xl border border-slate-100">
                Run a test in Hypothesis Builder first
              </div>
            )}
          </div>

          {/* Machine Learning Report */}
          <div className="p-5 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-slate-900">Machine Learning Evaluation</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Out-of-sample test metrics, confusion matrix, cross-validation stability, and feature importance rankings.
              </p>
            </div>
            {modelObj?.model_id ? (
              <a
                href={api.getExportMLPdfUrl(datasetId, modelObj.model_id)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ML PDF</span>
              </a>
            ) : (
              <div className="text-[11px] text-slate-400 py-2 text-center bg-slate-50 rounded-xl border border-slate-100">
                Train a model in ML Studio first
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
