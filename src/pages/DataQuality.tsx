import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  ShieldCheck,
  AlertTriangle,
  Copy,
  TrendingDown,
  Wand2,
  CheckCircle2,
  Info
} from 'lucide-react';

export const DataQuality: React.FC = () => {
  const { datasetId, setActiveTab } = useDataset();
  const [quality, setQuality] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (datasetId) {
      loadQuality();
    }
  }, [datasetId]);

  const loadQuality = async () => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await api.getDataQuality(datasetId);
      setQuality(res.data);
    } catch (err) {
      console.error('Failed to load quality data', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !quality) {
    return <div className="p-8 text-center text-slate-400">Evaluating dataset quality...</div>;
  }

  const scoreColor =
    quality.overall_quality_score >= 85
      ? 'text-emerald-600'
      : quality.overall_quality_score >= 65
      ? 'text-amber-500'
      : 'text-rose-500';

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" /> Data Quality Assessment
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Systematic evaluation of dataset completeness, row uniqueness, and anomaly prevalence.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('cleaning')}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Launch Cleaning Studio</span>
        </button>
      </div>

      {/* Score Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-6">
          <div className="text-center p-4 rounded-2xl bg-slate-50 border border-slate-100 min-w-[130px]">
            <div className={`text-4xl font-extrabold ${scoreColor}`}>
              {quality.overall_quality_score}
            </div>
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-1">
              Quality Score / 100
            </div>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {quality.overall_quality_score >= 85
                ? 'High Data Readiness'
                : quality.overall_quality_score >= 65
                ? 'Moderate Quality - Remediation Advised'
                : 'Significant Data Health Concerns Detected'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-xl">
              Composite index based on cell completeness (60% weight) and record uniqueness (40% weight).
              Review the detailed column audit below to apply interactive cleaning operations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs shrink-0">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-slate-400 block">Total Missing Cells</span>
            <span className="text-base font-bold text-slate-800">
              {quality.missing_cells_total?.toLocaleString()}
            </span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-slate-400 block">Duplicate Rows</span>
            <span className="text-base font-bold text-slate-800">
              {quality.duplicate_rows_count} ({quality.duplicate_rows_percentage}%)
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Missing Values Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Columns with Missing Data ({quality.missing_by_column?.length || 0})
          </h3>

          {quality.missing_by_column?.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-600 font-medium flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>No missing values detected across any column!</span>
            </div>
          ) : (
            <div className="space-y-3">
              {quality.missing_by_column?.map((m: any) => (
                <div key={m.column} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-800">
                    <span>{m.column}</span>
                    <span className="text-amber-600 font-mono">
                      {m.missing_percentage}% ({m.missing_count} rows)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${Math.min(100, m.missing_percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Outlier Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-rose-500" />
            Numerical Columns with Outliers ({quality.outliers_by_column?.length || 0})
          </h3>

          {quality.outliers_by_column?.length === 0 ? (
            <div className="py-8 text-center text-xs text-emerald-600 font-medium flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>No extreme IQR outliers detected in numerical columns.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {quality.outliers_by_column?.map((o: any) => (
                <div key={o.column} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-semibold text-slate-900">{o.column}</h4>
                    <span className="text-slate-500 text-[11px]">IQR 1.5× Rule Anomaly Detection</span>
                  </div>
                  <span className="px-2 py-1 rounded bg-rose-50 text-rose-700 font-bold border border-rose-100">
                    {o.outlier_count} outliers ({o.outlier_percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
