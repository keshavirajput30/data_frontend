import React, { useState, useEffect, useRef } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  UploadCloud,
  FileSpreadsheet,
  FileCode,
  FileText,
  Database,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Settings2,
  Table as TableIcon,
  Sparkles,
  Layers,
  X,
  FileCheck
} from 'lucide-react';

interface SampleDataset {
  id: string;
  name: string;
  filename: string;
  description: string;
  category: string;
  rows: number;
  cols: number;
}

export const DataImport: React.FC = () => {
  const { setDataset, showToast } = useDataset();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [samples, setSamples] = useState<SampleDataset[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sampleLoading, setSampleLoading] = useState<string | null>(null);

  // Advanced import options
  const [showOptions, setShowOptions] = useState<boolean>(false);
  const [delimiter, setDelimiter] = useState<string>(',');
  const [encoding, setEncoding] = useState<string>('utf-8');
  const [headerRow, setHeaderRow] = useState<number>(0);
  const [skipRows, setSkipRows] = useState<number>(0);
  const [decimal, setDecimal] = useState<string>('.');
  const [sheetName, setSheetName] = useState<string>('');
  const [flattenNested, setFlattenNested] = useState<boolean>(true);

  // Preview state
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [availableSheets, setAvailableSheets] = useState<string[]>([]);

  useEffect(() => {
    loadSamples();
  }, []);

  const loadSamples = async () => {
    try {
      const res = await api.getSamples();
      setSamples(res.data);
    } catch (err) {
      console.error('Failed to load sample datasets', err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    const validExts = ['.csv', '.xlsx', '.xls', '.json', '.jsonl', '.tsv', '.txt', '.parquet'];
    if (!validExts.includes(ext)) {
      showToast(`Unsupported format '${ext}'. Allowed: ${validExts.join(', ')}`, 'error');
      return;
    }
    const maxMb = 25;
    if (file.size > maxMb * 1024 * 1024) {
      showToast(`File size exceeds ${maxMb} MB limit.`, 'error');
      return;
    }

    setSelectedFile(file);
    // Automatically trigger preview
    fetchPreview(file);
  };

  const fetchPreview = async (file: File) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const opts = {
        delimiter,
        encoding,
        header_row: headerRow,
        skip_rows: skipRows,
        decimal,
        sheet_name: sheetName || undefined,
        flatten_nested: flattenNested,
      };
      formData.append('options', JSON.stringify(opts));

      const res = await api.previewUpload(formData);
      setPreviewData(res.data);
      if (res.data.sheets && res.data.sheets.length > 0) {
        setAvailableSheets(res.data.sheets);
        if (!sheetName) setSheetName(res.data.sheets[0]);
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to parse file preview.';
      showToast(msg, 'error');
      setPreviewData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      const opts = {
        delimiter,
        encoding,
        header_row: headerRow,
        skip_rows: skipRows,
        decimal,
        sheet_name: sheetName || undefined,
        flatten_nested: flattenNested,
      };
      formData.append('options', JSON.stringify(opts));

      const res = await api.uploadDataset(formData);
      if (res.data.success) {
        setDataset(res.data.dataset_id, res.data.overview);
      }
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Failed to import dataset.';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSample = async (sampleId: string) => {
    setSampleLoading(sampleId);
    try {
      const res = await api.loadSample(sampleId);
      if (res.data.success) {
        setDataset(res.data.dataset_id, res.data.overview);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to load sample dataset', 'error');
    } finally {
      setSampleLoading(null);
    }
  };

  return (
    <div className="min-h-full bg-slate-50 py-10 px-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Interactive Data Exploration & Machine Learning</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Start Your Data Analysis
        </h1>
        <p className="text-slate-600 mt-3 text-base leading-relaxed">
          Upload, connect, or import your dataset to begin exploring, cleaning, testing, and modelling your data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Upload Area & Options */}
        <div className="lg:col-span-7 space-y-6">
          {/* Drag & Drop Card */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 bg-white shadow-sm ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 scale-[1.01]'
                : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/80'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv,.xlsx,.xls,.json,.jsonl,.tsv,.txt,.parquet"
              className="hidden"
            />
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <UploadCloud className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              Drag and drop your dataset here
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              or <span className="text-blue-600 font-semibold underline underline-offset-2">browse files</span> from your computer
            </p>

            <div className="mt-6 flex flex-wrap justify-center items-center gap-2 text-[11px] font-medium text-slate-500">
              <span className="px-2 py-1 rounded bg-slate-100 border border-slate-200">CSV</span>
              <span className="px-2 py-1 rounded bg-slate-100 border border-slate-200">Excel (XLSX, XLS)</span>
              <span className="px-2 py-1 rounded bg-slate-100 border border-slate-200">JSON / JSONL</span>
              <span className="px-2 py-1 rounded bg-slate-100 border border-slate-200">TSV / TXT</span>
              <span className="px-2 py-1 rounded bg-slate-100 border border-slate-200">Parquet</span>
              <span className="text-slate-400">· Max 25 MB</span>
            </div>
          </div>

          {/* Selected File Card */}
          {selectedFile && (
            <div className="bg-white rounded-xl p-4 border border-blue-200 shadow-sm flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{selectedFile.name}</h4>
                  <p className="text-xs text-slate-500">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · {selectedFile.name.split('.').pop()?.toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowOptions(!showOptions)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center space-x-1 border border-slate-200"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>Options</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewData(null);
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Advanced Import Settings Drawer */}
          {selectedFile && showOptions && (
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Settings2 className="w-4 h-4 text-blue-600" /> Advanced Import Configuration
                </h4>
                <button
                  onClick={() => fetchPreview(selectedFile)}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Apply & Re-preview
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                {/* Delimiter */}
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Delimiter</label>
                  <select
                    value={delimiter}
                    onChange={(e) => setDelimiter(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value=",">Comma (,)</option>
                    <option value=";">Semicolon (;)</option>
                    <option value="&#9;">Tab (\t)</option>
                    <option value="|">Pipe (|)</option>
                  </select>
                </div>

                {/* Encoding */}
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Encoding</label>
                  <select
                    value={encoding}
                    onChange={(e) => setEncoding(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="utf-8">UTF-8</option>
                    <option value="latin1">Latin-1 / ISO-8859-1</option>
                  </select>
                </div>

                {/* Header Row */}
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Header Row (0-indexed)</label>
                  <input
                    type="number"
                    min="0"
                    value={headerRow}
                    onChange={(e) => setHeaderRow(parseInt(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Skip Rows */}
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Skip Rows</label>
                  <input
                    type="number"
                    min="0"
                    value={skipRows}
                    onChange={(e) => setSkipRows(parseInt(e.target.value) || 0)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Decimal separator */}
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Decimal Symbol</label>
                  <select
                    value={decimal}
                    onChange={(e) => setDecimal(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value=".">Dot (.)</option>
                    <option value=",">Comma (,)</option>
                  </select>
                </div>

                {/* Excel Sheet selector if sheets available */}
                {availableSheets.length > 0 && (
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Excel Sheet</label>
                    <select
                      value={sheetName}
                      onChange={(e) => setSheetName(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      {availableSheets.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* JSON flattening */}
              <div className="pt-2 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="flattenJson"
                  checked={flattenNested}
                  onChange={(e) => setFlattenNested(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="flattenJson" className="text-xs text-slate-700">
                  Automatically flatten nested JSON structures into tabular columns
                </label>
              </div>
            </div>
          )}

          {/* Import Preview Section */}
          {previewData && (
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <TableIcon className="w-4 h-4 text-blue-600" />
                    Dataset Preview
                  </h3>
                  <p className="text-xs text-slate-500">
                    Showing first {previewData.preview_rows?.length} of {previewData.total_rows?.toLocaleString()} rows ({previewData.total_columns} columns)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setPreviewData(null);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmImport}
                    disabled={isLoading}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all flex items-center space-x-1.5"
                  >
                    <span>{isLoading ? 'Importing...' : 'Confirm & Open Workspace'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Preview Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-72">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 text-slate-600">
                    <tr>
                      <th className="py-2 px-3 font-semibold text-[11px] text-slate-400">#</th>
                      {previewData.detected_columns?.map((col: any) => (
                        <th key={col.name} className="py-2 px-3 font-semibold whitespace-nowrap">
                          <div>{col.name}</div>
                          <span className="text-[10px] text-blue-600 font-normal">
                            {col.type}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewData.preview_rows?.map((row: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50/60">
                        <td className="py-1.5 px-3 text-[11px] text-slate-400">{idx + 1}</td>
                        {previewData.detected_columns?.map((col: any) => (
                          <td key={col.name} className="py-1.5 px-3 whitespace-nowrap">
                            {row[col.name] !== null && row[col.name] !== undefined ? String(row[col.name]) : (
                              <span className="text-slate-300 italic">null</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Curated Sample Datasets */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-2">
              <Database className="w-4 h-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Or Load a Curated Sample Dataset
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Explore the platform instantly using authentic sample datasets pre-configured for statistics and ML modeling.
            </p>

            <div className="space-y-3">
              {samples.map((s) => (
                <div
                  key={s.id}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-slate-50/70 transition-all duration-150 group flex items-start justify-between"
                >
                  <div className="space-y-1 pr-3">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {s.name}
                      </h4>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                        {s.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {s.description}
                    </p>
                    <div className="text-[10px] text-slate-400 font-medium flex items-center space-x-3 pt-1">
                      <span>{s.rows} rows</span>
                      <span>·</span>
                      <span>{s.cols} attributes</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleLoadSample(s.id)}
                    disabled={sampleLoading === s.id}
                    className="shrink-0 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-600 hover:text-white rounded-lg transition-colors flex items-center space-x-1 border border-indigo-100"
                  >
                    <span>{sampleLoading === s.id ? 'Loading...' : 'Load'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
