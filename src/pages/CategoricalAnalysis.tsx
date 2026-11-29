import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Layers,
  Table as TableIcon,
  BarChart3,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

export const CategoricalAnalysis: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [cat1, setCat1] = useState<string>('');
  const [cat2, setCat2] = useState<string>('');
  const [chartData, setChartData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const categoricalCols = overview?.columns?.filter((c: any) => c.classified_type === 'categorical') || [];

  useEffect(() => {
    if (categoricalCols.length >= 1 && !cat1) {
      setCat1(categoricalCols[0].name);
    }
    if (categoricalCols.length >= 2 && !cat2) {
      setCat2(categoricalCols[1].name);
    }
  }, [overview]);

  useEffect(() => {
    if (datasetId && cat1 && cat2) {
      loadCrossTab();
    }
  }, [datasetId, cat1, cat2]);

  const loadCrossTab = async () => {
    if (!datasetId || !cat1 || !cat2) return;
    setLoading(true);
    try {
      const res = await api.generateChart(datasetId, {
        chart_type: 'grouped_bar',
        x_column: cat1,
        group_column: cat2,
        aggregation: 'count',
        title: `${cat1} segmented by ${cat2}`,
      });
      setChartData(res.data);
    } catch (err) {
      console.error('Failed to load cross-tabulation', err);
    } finally {
      setLoading(false);
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Layers className="w-6 h-6 text-purple-600" /> Categorical Analysis & Cross-Tabulation
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Explore bivariate distributions, segment frequencies, and contingency relationships.
        </p>
      </div>

      {categoricalCols.length < 2 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          This dataset contains fewer than 2 categorical columns. Cross-tabulation requires at least 2 categories.
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:w-1/2 text-xs">
              <label className="block text-slate-700 font-bold mb-1">Primary Category (X-Axis)</label>
              <select
                value={cat1}
                onChange={(e) => setCat1(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white"
              >
                {categoricalCols.map((c: any) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="w-full sm:w-1/2 text-xs">
              <label className="block text-slate-700 font-bold mb-1">Segmentation Category (Legend / Stacks)</label>
              <select
                value={cat2}
                onChange={(e) => setCat2(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white"
              >
                {categoricalCols.filter((c: any) => c.name !== cat1).map((c: any) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Grouped Bar Chart */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Bivariate Segment Breakdown: {cat1} vs {cat2}
            </h3>

            <div className="h-80 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Calculating contingency cross-tabulation...
                </div>
              ) : chartData?.data?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData.data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Legend />
                    {chartData.meta?.group_keys?.map((k: string, idx: number) => (
                      <Bar
                        key={k}
                        dataKey={k}
                        fill={COLORS[idx % COLORS.length]}
                        radius={[4, 4, 0, 0]}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  No cross-tabulation data available.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
