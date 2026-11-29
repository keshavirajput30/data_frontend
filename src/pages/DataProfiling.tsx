import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  BarChart3,
  Layers,
  Hash,
  Calendar,
  AlertTriangle,
  Info,
  TrendingUp,
  Percent,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export const DataProfiling: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [selectedColumn, setSelectedColumn] = useState<string>('');
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (overview?.columns && overview.columns.length > 0 && !selectedColumn) {
      setSelectedColumn(overview.columns[0].name);
    }
  }, [overview]);

  useEffect(() => {
    if (datasetId && selectedColumn) {
      fetchColumnProfile(selectedColumn);
    }
  }, [datasetId, selectedColumn]);

  const fetchColumnProfile = async (colName: string) => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await api.getColumnProfile(datasetId, colName);
      setProfile(res.data);
    } catch (err) {
      console.error('Failed to fetch column profile', err);
    } finally {
      setLoading(false);
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-blue-600" /> Data Profiling
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Detailed column-by-column statistical metrics, distributional properties, and anomaly indicators.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column Selector Menu */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-2">
          <div className="text-xs font-bold text-slate-900 px-2 pb-2 border-b border-slate-100 flex items-center justify-between">
            <span>Select Attribute ({overview.columns?.length})</span>
            <span className="text-[10px] text-slate-400 font-normal">Click to profile</span>
          </div>

          <div className="space-y-1 max-h-[600px] overflow-y-auto">
            {overview.columns?.map((col: any) => {
              const isSelected = selectedColumn === col.name;
              return (
                <button
                  key={col.name}
                  onClick={() => setSelectedColumn(col.name)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-all text-left ${
                    isSelected
                      ? 'bg-blue-50 border border-blue-200 text-blue-900 font-semibold shadow-sm'
                      : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate pr-2">
                    {col.classified_type === 'numerical' ? (
                      <Hash className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    ) : col.classified_type === 'datetime' ? (
                      <Calendar className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Layers className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                    )}
                    <span className="truncate">{col.name}</span>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                      {col.classified_type}
                    </span>
                    <ChevronRight className={`w-3 h-3 ${isSelected ? 'text-blue-600' : 'text-slate-300'}`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Details Panel */}
        <div className="lg:col-span-8 space-y-6">
          {loading || !profile ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
              Generating column profile...
            </div>
          ) : (
            <>
              {/* Header Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase font-semibold">
                        {profile.classified_type}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{profile.dtype}</span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mt-1">{profile.name}</h2>
                  </div>

                  <div className="flex items-center space-x-3 text-xs">
                    <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400">Non-null: </span>
                      <span className="font-bold text-slate-800">{profile.total_count - profile.missing_count}</span>
                    </div>
                    <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400">Missing: </span>
                      <span className={`font-bold ${profile.missing_count > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {profile.missing_percentage}% ({profile.missing_count})
                      </span>
                    </div>
                    <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400">Unique: </span>
                      <span className="font-bold text-slate-800">{profile.unique_count} ({profile.unique_percentage}%)</span>
                    </div>
                  </div>
                </div>

                {/* 1. Numerical Details */}
                {profile.details?.mean !== undefined && (
                  <div className="space-y-6">
                    {/* Stat Metrics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Mean</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.mean}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Median</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.median}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Std Deviation</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.std}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Variance</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.variance}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Min</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.min}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Max</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.max}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">IQR</span>
                        <span className="text-base font-bold text-slate-900">{profile.details.iqr}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Skewness / Kurtosis</span>
                        <span className="text-base font-bold text-slate-900">
                          {profile.details.skewness} / {profile.details.kurtosis}
                        </span>
                      </div>
                    </div>

                    {/* Histogram Chart */}
                    {profile.details.histogram && (
                      <div className="space-y-2 pt-2">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Distribution Histogram
                        </h4>
                        <div className="h-60 w-full border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={profile.details.histogram}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={2} />
                              <YAxis tick={{ fontSize: 10 }} />
                              <Tooltip
                                formatter={(val: any) => [`${val} records`, 'Frequency']}
                                contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                              />
                              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Boxplot Summary Card */}
                    {profile.details.boxplot && (
                      <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2">
                        <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                          Five-Number Boxplot Summary
                        </h4>
                        <div className="grid grid-cols-5 gap-2 text-center text-xs">
                          <div className="bg-white p-2 rounded-lg border border-blue-100">
                            <span className="text-slate-400 text-[10px] block">Min</span>
                            <span className="font-bold text-slate-900">{profile.details.boxplot.min}</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-blue-100">
                            <span className="text-slate-400 text-[10px] block">Q1 (25%)</span>
                            <span className="font-bold text-slate-900">{profile.details.boxplot.q1}</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-blue-200 bg-blue-50/70">
                            <span className="text-blue-600 text-[10px] block font-semibold">Median</span>
                            <span className="font-extrabold text-blue-900">{profile.details.boxplot.median}</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-blue-100">
                            <span className="text-slate-400 text-[10px] block">Q3 (75%)</span>
                            <span className="font-bold text-slate-900">{profile.details.boxplot.q3}</span>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-blue-100">
                            <span className="text-slate-400 text-[10px] block">Max</span>
                            <span className="font-bold text-slate-900">{profile.details.boxplot.max}</span>
                          </div>
                        </div>

                        {profile.details.outlier_count > 0 && (
                          <div className="text-xs text-amber-700 font-medium pt-1 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            <span>
                              Detected {profile.details.outlier_count} potential outlier values ({profile.details.outlier_percentage}%) outside bounds [{profile.details.outlier_bounds.lower}, {profile.details.outlier_bounds.upper}].
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Categorical Details */}
                {profile.details?.frequencies && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Category Frequency Breakdown (Top {profile.details.frequencies?.length})
                      </h4>
                      {profile.details.mode && (
                        <span className="text-xs text-slate-500">
                          Mode Category: <strong className="text-slate-900 font-semibold">{profile.details.mode}</strong>
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {profile.details.frequencies.map((f: any) => (
                        <div key={f.category} className="space-y-1">
                          <div className="flex justify-between text-xs text-slate-700">
                            <span className="font-medium">{f.category}</span>
                            <span className="font-mono text-slate-500">
                              {f.count.toLocaleString()} ({f.percentage}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(100, f.percentage)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {profile.details.rare_categories_count > 0 && (
                      <div className="text-xs p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                        <strong className="text-slate-800">Rare Categories (&lt; 2%): </strong>
                        {profile.details.rare_categories?.join(', ')}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Datetime Details */}
                {profile.details?.min_date && (
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">Earliest Date</span>
                      <span className="text-sm font-bold text-slate-900">{profile.details.min_date}</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">Latest Date</span>
                      <span className="text-sm font-bold text-slate-900">{profile.details.max_date}</span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-400 block">Time Span</span>
                      <span className="text-sm font-bold text-slate-900">{profile.details.date_range_human}</span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
