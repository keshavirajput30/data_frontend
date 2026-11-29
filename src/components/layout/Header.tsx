import React from 'react';
import { useDataset } from '../../context/DatasetContext';
import {
  Database,
  Sparkles,
  Download,
  FolderInput,
  RefreshCw,
  SlidersHorizontal,
  FileSpreadsheet
} from 'lucide-react';

export const Header: React.FC = () => {
  const { overview, clearDataset, refreshOverview, loading, setActiveTab } = useDataset();

  return (
    <header className="h-16 border-b border-slate-200 bg-white/95 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-lg tracking-tight flex items-center gap-1.5">
              DataLens <span className="text-blue-600 font-extrabold">AI</span>
            </h1>
          </div>
        </div>

        {overview && (
          <div className="hidden md:flex items-center space-x-2.5 pl-6 border-l border-slate-200">
            <span className="font-semibold text-slate-800 text-sm">{overview.name}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium border border-blue-200 uppercase">
              {overview.file_format}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {overview.row_count?.toLocaleString()} rows × {overview.column_count} cols
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-3">
        {overview && (
          <>
            <button
              onClick={() => refreshOverview()}
              disabled={loading}
              title="Refresh Dataset Data"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>

            <button
              onClick={clearDataset}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200"
            >
              <FolderInput className="w-3.5 h-3.5" />
              <span>Switch Dataset</span>
            </button>
          </>
        )}

        <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Gemini AI Ready</span>
        </div>
      </div>
    </header>
  );
};
