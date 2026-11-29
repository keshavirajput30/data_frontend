import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Calculator,
  Hash,
  Layers,
  ArrowUpDown,
  Download,
  Info,
  Sparkles
} from 'lucide-react';

export const Statistics: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [stats, setStats] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'numerical' | 'categorical'>('numerical');

  useEffect(() => {
    if (datasetId) {
      loadStats();
    }
  }, [datasetId]);

  const loadStats = async () => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await api.getStatistics(datasetId);
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load statistics', err);
    } finally {
      setLoading(false);
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Calculator className="w-6 h-6 text-blue-600" /> Descriptive Statistics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Parametric and non-parametric central tendency, dispersion, shape metrics, and frequency tables.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('numerical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              activeTab === 'numerical' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>Numerical ({stats?.numerical_columns?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab('categorical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
              activeTab === 'categorical' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Categorical ({stats?.categorical_columns?.length || 0})</span>
          </button>
        </div>
      </div>

      {loading || !stats ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          Calculating descriptive metrics across all dimensions...
        </div>
      ) : activeTab === 'numerical' ? (
        /* Numerical Statistics Table */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Summary of parametric & non-parametric estimators</span>
            <span>All metrics calculated in Python via SciPy & NumPy</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                <tr>
                  <th className="py-3 px-3.5 font-semibold">Column</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Count</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Mean</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Median</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Std Dev</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Min</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Q1 (25%)</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Q3 (75%)</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Max</th>
                  <th className="py-3 px-3.5 font-semibold text-right">IQR</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Skewness</th>
                  <th className="py-3 px-3.5 font-semibold text-right">Kurtosis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.numerical_columns?.map((col: any) => (
                  <tr key={col.column} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3.5 font-bold text-slate-900">{col.column}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-500">{col.count}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-semibold text-blue-700">{col.mean}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono font-medium text-slate-800">{col.median}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.std}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.min}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.q1}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.q3}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.max}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.iqr}</td>
                    <td className="py-2.5 px-3.5 text-right font-mono">
                      <span className={`px-1.5 py-0.5 rounded ${Math.abs(col.skewness) > 1 ? 'bg-amber-50 text-amber-700' : 'text-slate-600'}`}>
                        {col.skewness}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-mono text-slate-600">{col.kurtosis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Categorical Statistics Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stats.categorical_columns?.map((col: any) => (
            <div key={col.column} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{col.column}</h3>
                  <span className="text-xs text-slate-500 font-medium">
                    {col.unique_count} distinct categories · Mode: <strong>{col.mode}</strong>
                  </span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-semibold border border-purple-100">
                  {col.count} non-null
                </span>
              </div>

              <div className="space-y-2">
                {col.top_categories?.map((cat: any) => (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-700">
                      <span className="font-medium truncate max-w-[200px]">{cat.category}</span>
                      <span className="font-mono text-slate-500">
                        {cat.count} ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-purple-500 h-full rounded-full"
                        style={{ width: `${Math.min(100, cat.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
