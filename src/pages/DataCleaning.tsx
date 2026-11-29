import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Wand2,
  RotateCcw,
  Undo2,
  AlertTriangle,
  Copy,
  TrendingDown,
  Type,
  Binary,
  Layers,
  Columns,
  CheckCircle2,
  ArrowRight,
  Info,
  Clock,
  Sparkles
} from 'lucide-react';

export const DataCleaning: React.FC = () => {
  const { datasetId, overview, refreshOverview, showToast } = useDataset();

  const [activeCategory, setActiveCategory] = useState<string>('missing');
  const [history, setHistory] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Missing values state
  const [missingCol, setMissingCol] = useState<string>('');
  const [missingAction, setMissingAction] = useState<string>('impute');
  const [imputeStrategy, setImputeStrategy] = useState<string>('mean');
  const [imputeConstant, setImputeConstant] = useState<string>('0');

  // Duplicates state
  const [dupKeep, setDupKeep] = useState<string>('first');

  // Outliers state
  const [outlierCol, setOutlierCol] = useState<string>('');
  const [outlierMethod, setOutlierMethod] = useState<string>('iqr');
  const [outlierThreshold, setOutlierThreshold] = useState<number>(1.5);
  const [outlierAction, setOutlierAction] = useState<string>('cap');

  // Data Types state
  const [dtypeCol, setDtypeCol] = useState<string>('');
  const [targetDtype, setTargetDtype] = useState<string>('float');

  // String clean state
  const [strCol, setStrCol] = useState<string>('');
  const [strOp, setStrOp] = useState<string>('trim');
  const [strTarget, setStrTarget] = useState<string>('');
  const [strReplacement, setStrReplacement] = useState<string>('');

  // Categorical clean state
  const [catCol, setCatCol] = useState<string>('');
  const [catOp, setCatOp] = useState<string>('group_rare');
  const [rarePct, setRarePct] = useState<number>(2.0);

  // Column management state
  const [renameCol, setRenameCol] = useState<string>('');
  const [newName, setNewName] = useState<string>('');
  const [dropCol, setDropCol] = useState<string>('');

  // Preview dialog modal
  const [previewResult, setPreviewResult] = useState<any | null>(null);

  useEffect(() => {
    if (datasetId) {
      loadHistory();
      if (overview?.columns && overview.columns.length > 0) {
        if (!missingCol) setMissingCol(overview.columns[0].name);
        if (!outlierCol) {
          const numC = overview.columns.find((c: any) => c.classified_type === 'numerical');
          if (numC) setOutlierCol(numC.name);
        }
        if (!dtypeCol) setDtypeCol(overview.columns[0].name);
        if (!strCol) setStrCol(overview.columns[0].name);
        if (!catCol) {
          const catC = overview.columns.find((c: any) => c.classified_type === 'categorical');
          if (catC) setCatCol(catC.name);
        }
        if (!renameCol) setRenameCol(overview.columns[0].name);
        if (!dropCol) setDropCol(overview.columns[0].name);
      }
    }
  }, [datasetId, overview]);

  const loadHistory = async () => {
    if (!datasetId) return;
    try {
      const res = await api.getCleaningHistory(datasetId);
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to load history', err);
    }
  };

  const handleUndo = async () => {
    if (!datasetId) return;
    setIsProcessing(true);
    try {
      const res = await api.undoCleaning(datasetId);
      if (res.data.success) {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
      } else {
        showToast(res.data.message, 'info');
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to undo operation', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = async () => {
    if (!datasetId) return;
    if (!window.confirm('Reset dataset to its original imported state? All cleaning steps will be cleared.')) return;
    setIsProcessing(true);
    try {
      const res = await api.resetCleaning(datasetId);
      if (res.data.success) {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to reset dataset', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Execution Handlers
  const handleApplyMissing = async (previewOnly: boolean = false) => {
    if (!datasetId || !missingCol) return;
    setIsProcessing(true);
    try {
      const res = await api.cleanMissingValues(
        datasetId,
        {
          action: missingAction,
          columns: [missingCol],
          strategy: imputeStrategy,
          fill_value: imputeStrategy === 'constant' ? imputeConstant : undefined,
        },
        previewOnly
      );
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Cleaning operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyDuplicates = async (previewOnly: boolean = false) => {
    if (!datasetId) return;
    setIsProcessing(true);
    try {
      const res = await api.cleanDuplicates(
        datasetId,
        { keep: dupKeep },
        previewOnly
      );
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyOutliers = async (previewOnly: boolean = false) => {
    if (!datasetId || !outlierCol) return;
    setIsProcessing(true);
    try {
      const res = await api.cleanOutliers(
        datasetId,
        {
          column: outlierCol,
          method: outlierMethod,
          threshold: outlierThreshold,
          action: outlierAction,
        },
        previewOnly
      );
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyDtypes = async (previewOnly: boolean = false) => {
    if (!datasetId || !dtypeCol) return;
    setIsProcessing(true);
    try {
      const res = await api.cleanDtypes(
        datasetId,
        { column: dtypeCol, target_dtype: targetDtype },
        previewOnly
      );
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyStrings = async (previewOnly: boolean = false) => {
    if (!datasetId || !strCol) return;
    setIsProcessing(true);
    try {
      const res = await api.cleanStrings(
        datasetId,
        {
          columns: [strCol],
          operation: strOp,
          target_str: strTarget || undefined,
          replacement_str: strReplacement || undefined,
        },
        previewOnly
      );
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyCategories = async (previewOnly: boolean = false) => {
    if (!datasetId || !catCol) return;
    setIsProcessing(true);
    try {
      const res = await api.cleanCategories(
        datasetId,
        {
          column: catCol,
          operation: catOp,
          rare_threshold_percent: rarePct,
        },
        previewOnly
      );
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyColumns = async (previewOnly: boolean = false) => {
    if (!datasetId) return;
    setIsProcessing(true);
    try {
      const req: any = {};
      if (renameCol && newName) {
        req.operation = 'rename';
        req.rename_mapping = { [renameCol]: newName };
      } else if (dropCol) {
        req.operation = 'drop';
        req.columns_to_drop = [dropCol];
      }
      const res = await api.cleanColumns(datasetId, req, previewOnly);
      if (previewOnly) {
        setPreviewResult(res.data);
      } else {
        showToast(res.data.message, 'success');
        await refreshOverview();
        await loadHistory();
        setPreviewResult(null);
        setNewName('');
      }
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Operation failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!overview) return null;

  const categories = [
    { id: 'missing', label: 'Missing Values', icon: AlertTriangle },
    { id: 'duplicates', label: 'Duplicates', icon: Copy },
    { id: 'outliers', label: 'Outliers', icon: TrendingDown },
    { id: 'dtypes', label: 'Data Types', icon: Binary },
    { id: 'strings', label: 'Text Cleaning', icon: Type },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'columns', label: 'Manage Columns', icon: Columns },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Wand2 className="w-6 h-6 text-blue-600" /> Data Cleaning Studio
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Safely transform, impute, and refine your dataset with instant previews, undo capability, and original data protection.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleUndo}
            disabled={isProcessing || history.length === 0}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl disabled:opacity-40 flex items-center space-x-1.5 shadow-sm"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo Last Action</span>
          </button>

          <button
            onClick={handleReset}
            disabled={isProcessing || history.length === 0}
            className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl disabled:opacity-40 flex items-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Original</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Operation Selection & Form */}
        <div className="lg:col-span-8 space-y-6">
          {/* Operation Navigation Tabs */}
          <div className="flex overflow-x-auto space-x-2 p-1.5 bg-slate-100 rounded-xl border border-slate-200">
            {categories.map((c) => {
              const Icon = c.icon;
              const isSelected = activeCategory === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>

          {/* Operation Form Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            {/* 1. Missing Values */}
            {activeCategory === 'missing' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Missing Values Remediation
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Target Column</label>
                    <select
                      value={missingCol}
                      onChange={(e) => setMissingCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      {overview.columns?.map((c: any) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.missing_count} missing - {c.missing_percentage}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Action Type</label>
                    <select
                      value={missingAction}
                      onChange={(e) => setMissingAction(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="impute">Impute (Fill Missing Cells)</option>
                      <option value="drop_rows">Drop Rows with Missing Values</option>
                      <option value="drop_columns">Drop Column Entirely</option>
                    </select>
                  </div>

                  {missingAction === 'impute' && (
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Imputation Strategy</label>
                      <select
                        value={imputeStrategy}
                        onChange={(e) => setImputeStrategy(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                      >
                        <option value="mean">Mean (Numerical)</option>
                        <option value="median">Median (Numerical - Outlier Robust)</option>
                        <option value="mode">Mode (Most Frequent Category)</option>
                        <option value="constant">Custom Constant Value</option>
                        <option value="ffill">Forward Fill (Time-series / Sequence)</option>
                        <option value="bfill">Backward Fill</option>
                      </select>
                    </div>
                  )}

                  {missingAction === 'impute' && imputeStrategy === 'constant' && (
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Constant Value</label>
                      <input
                        type="text"
                        value={imputeConstant}
                        onChange={(e) => setImputeConstant(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg p-2"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyMissing(true)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Preview Transformation
                  </button>
                  <button
                    onClick={() => handleApplyMissing(false)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <span>Apply Operation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. Duplicates */}
            {activeCategory === 'duplicates' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <Copy className="w-4 h-4 text-purple-500" /> Deduplicate Records
                </h3>
                <p className="text-xs text-slate-500">
                  Currently detected: <strong>{overview.duplicate_rows_count} exact duplicate rows</strong> ({overview.duplicate_rows_percentage}%).
                </p>

                <div className="w-full sm:w-1/2 text-xs">
                  <label className="block text-slate-700 font-semibold mb-1">Occurrence to Keep</label>
                  <select
                    value={dupKeep}
                    onChange={(e) => setDupKeep(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                  >
                    <option value="first">Keep First Occurrence (Drop subsequent)</option>
                    <option value="last">Keep Last Occurrence</option>
                    <option value="none">Drop All Occurrences of Duplicates</option>
                  </select>
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyDuplicates(true)}
                    disabled={isProcessing || overview.duplicate_rows_count === 0}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-40"
                  >
                    Preview Deduplication
                  </button>
                  <button
                    onClick={() => handleApplyDuplicates(false)}
                    disabled={isProcessing || overview.duplicate_rows_count === 0}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1 disabled:opacity-40"
                  >
                    <span>Remove Duplicates</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 3. Outliers */}
            {activeCategory === 'outliers' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-rose-500" /> Outlier Handling
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Numerical Column</label>
                    <select
                      value={outlierCol}
                      onChange={(e) => setOutlierCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      {overview.columns?.filter((c: any) => c.classified_type === 'numerical').map((c: any) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Detection Method</label>
                    <select
                      value={outlierMethod}
                      onChange={(e) => setOutlierMethod(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="iqr">Interquartile Range (IQR 1.5× Rule)</option>
                      <option value="zscore">Z-Score Standard Deviation (|z| &gt; 3)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Action</label>
                    <select
                      value={outlierAction}
                      onChange={(e) => setOutlierAction(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="cap">Cap Values to Bounds (Winsorize - Safest)</option>
                      <option value="remove">Remove Outlier Rows</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyOutliers(true)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Preview Outlier Action
                  </button>
                  <button
                    onClick={() => handleApplyOutliers(false)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <span>Apply Outlier Action</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 4. Data Types */}
            {activeCategory === 'dtypes' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <Binary className="w-4 h-4 text-indigo-500" /> Convert Column Data Type
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Select Column</label>
                    <select
                      value={dtypeCol}
                      onChange={(e) => setDtypeCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      {overview.columns?.map((c: any) => (
                        <option key={c.name} value={c.name}>
                          {c.name} (Current: {c.dtype})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Target Data Type</label>
                    <select
                      value={targetDtype}
                      onChange={(e) => setTargetDtype(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="float">Float (Floating point number)</option>
                      <option value="int">Integer (Whole number)</option>
                      <option value="string">String (Text)</option>
                      <option value="boolean">Boolean (True / False)</option>
                      <option value="datetime">Datetime (Date / Time)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyDtypes(true)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Preview Conversion
                  </button>
                  <button
                    onClick={() => handleApplyDtypes(false)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <span>Convert Type</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 5. Strings */}
            {activeCategory === 'strings' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <Type className="w-4 h-4 text-teal-600" /> Text & String Cleaning
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Target Column</label>
                    <select
                      value={strCol}
                      onChange={(e) => setStrCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      {overview.columns?.map((c: any) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">String Transformation</label>
                    <select
                      value={strOp}
                      onChange={(e) => setStrOp(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      <option value="trim">Trim Leading & Trailing Whitespace</option>
                      <option value="lowercase">Convert to Lowercase</option>
                      <option value="uppercase">Convert to Uppercase</option>
                      <option value="capitalize">Capitalize (Title Case)</option>
                      <option value="replace">Find & Replace Text</option>
                    </select>
                  </div>

                  {strOp === 'replace' && (
                    <>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Find Text</label>
                        <input
                          type="text"
                          value={strTarget}
                          onChange={(e) => setStrTarget(e.target.value)}
                          placeholder="e.g. N/A or -"
                          className="w-full border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Replace With</label>
                        <input
                          type="text"
                          value={strReplacement}
                          onChange={(e) => setStrReplacement(e.target.value)}
                          placeholder="Replacement text"
                          className="w-full border border-slate-300 rounded-lg p-2"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyStrings(true)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Preview Transformation
                  </button>
                  <button
                    onClick={() => handleApplyStrings(false)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <span>Apply Clean</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 6. Categories */}
            {activeCategory === 'categories' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-600" /> Categorical Category Management
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Categorical Column</label>
                    <select
                      value={catCol}
                      onChange={(e) => setCatCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                    >
                      {overview.columns?.map((c: any) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Group Rare Categories</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="0.5"
                        max="20"
                        step="0.5"
                        value={rarePct}
                        onChange={(e) => setRarePct(parseFloat(e.target.value) || 2.0)}
                        className="w-24 border border-slate-300 rounded-lg p-2"
                      />
                      <span className="text-slate-500">% threshold into 'Other'</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyCategories(true)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Preview Rare Grouping
                  </button>
                  <button
                    onClick={() => handleApplyCategories(false)}
                    disabled={isProcessing}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <span>Group Rare Categories</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 7. Column Management */}
            {activeCategory === 'columns' && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                  <Columns className="w-4 h-4 text-blue-600" /> Rename or Drop Columns
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                    <h4 className="font-bold text-slate-800">Rename Column</h4>
                    <select
                      value={renameCol}
                      onChange={(e) => setRenameCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-1.5 bg-white"
                    >
                      {overview.columns?.map((c: any) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="New column name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-1.5 bg-white"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                    <h4 className="font-bold text-slate-800 text-rose-700">Drop Column</h4>
                    <select
                      value={dropCol}
                      onChange={(e) => setDropCol(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg p-1.5 bg-white"
                    >
                      {overview.columns?.map((c: any) => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                    <p className="text-[11px] text-slate-400">Permanently removes attribute from active session.</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleApplyColumns(false)}
                    disabled={isProcessing || (!newName && !dropCol)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center space-x-1"
                  >
                    <span>Execute Column Operation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cleaning Transformation Preview Modal / Box */}
          {previewResult && (
            <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Transformation Preview
                  </h4>
                </div>
                <button
                  onClick={() => setPreviewResult(null)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Dismiss
                </button>
              </div>

              <div className="text-xs text-slate-700 bg-blue-50/60 p-3 rounded-xl border border-blue-100 flex items-center justify-between">
                <span>{previewResult.message}</span>
                <span className="font-semibold text-blue-800">
                  Rows: {previewResult.rows_before} → {previewResult.rows_after} (Affected: {previewResult.affected_count})
                </span>
              </div>

              {previewResult.preview_rows?.length > 0 && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-48">
                  <table className="w-full text-left text-[11px] text-slate-700">
                    <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 text-slate-600">
                      <tr>
                        {Object.keys(previewResult.preview_rows[0]).map((k) => (
                          <th key={k} className="py-1.5 px-2.5 font-semibold whitespace-nowrap">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previewResult.preview_rows.slice(0, 5).map((r: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-50">
                          {Object.values(r).map((v: any, cIdx: number) => (
                            <td key={cIdx} className="py-1 px-2.5 whitespace-nowrap">
                              {v !== null ? String(v) : <span className="text-slate-300 italic">null</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Cleaning History Audit Trail */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" /> Cleaning Audit Trail
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {history.length} ops
            </span>
          </div>

          {history.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 space-y-1">
              <p>No cleaning operations applied yet.</p>
              <p className="text-[11px] text-slate-400">All transformations are tracked here with full undo support.</p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {history.map((h, idx) => (
                <div key={h.action_id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      #{idx + 1}. {h.action_type}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(h.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono truncate">
                    {JSON.stringify(h.details)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
