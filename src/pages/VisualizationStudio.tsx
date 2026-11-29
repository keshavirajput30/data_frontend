import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  PieChart as PieIcon,
  BarChart3,
  LineChart as LineIcon,
  ScatterChart as ScatterIcon,
  SlidersHorizontal,
  RefreshCw,
  Sparkles,
  Layers,
  ChevronDown
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, ScatterChart, Scatter,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const CHART_TYPES = [
  { id: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { id: 'grouped_bar', label: 'Grouped Bar', icon: BarChart3 },
  { id: 'stacked_bar', label: 'Stacked Bar', icon: BarChart3 },
  { id: 'line', label: 'Line Chart', icon: LineIcon },
  { id: 'area', label: 'Area Chart', icon: LineIcon },
  { id: 'histogram', label: 'Histogram', icon: BarChart3 },
  { id: 'scatter', label: 'Scatter Plot', icon: ScatterIcon },
  { id: 'pie', label: 'Pie Chart', icon: PieIcon },
  { id: 'donut', label: 'Donut Chart', icon: PieIcon },
  { id: 'box', label: 'Box Plot Distribution', icon: BarChart3 },
];

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#6366f1', '#14b8a6'];

export const VisualizationStudio: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [chartType, setChartType] = useState<string>('bar');
  const [xCol, setXCol] = useState<string>('');
  const [yCol, setYCol] = useState<string>('');
  const [groupCol, setGroupCol] = useState<string>('');
  const [agg, setAgg] = useState<string>('count');
  const [chartTitle, setChartTitle] = useState<string>('');

  const [chartData, setChartData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (overview?.columns && overview.columns.length > 0) {
      const cat = overview.columns.find((c: any) => c.classified_type === 'categorical') || overview.columns[0];
      const num = overview.columns.find((c: any) => c.classified_type === 'numerical') || overview.columns[1] || overview.columns[0];
      setXCol(cat.name);
      setYCol(num.name);
    }
  }, [overview]);

  useEffect(() => {
    if (datasetId && xCol) {
      renderChart();
    }
  }, [datasetId, chartType, xCol, yCol, groupCol, agg]);

  const renderChart = async () => {
    if (!datasetId || !xCol) return;
    setLoading(true);
    try {
      const config = {
        chart_type: chartType,
        x_column: xCol,
        y_column: yCol || undefined,
        group_column: groupCol || undefined,
        aggregation: agg,
        title: chartTitle || undefined,
      };
      const res = await api.generateChart(datasetId, config);
      setChartData(res.data);
    } catch (err) {
      console.error('Failed to generate chart', err);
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
            <PieIcon className="w-6 h-6 text-blue-600" /> Visualization Studio
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Build and configure advanced interactive data visualizations with multi-variable aggregations.
          </p>
        </div>

        <button
          onClick={renderChart}
          disabled={loading}
          className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl flex items-center space-x-1.5 shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh Chart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Visual Controls Configuration */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Chart Parameters
            </h3>
          </div>

          {/* Chart Type Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Chart Archetype</label>
            <div className="grid grid-cols-2 gap-1.5">
              {CHART_TYPES.map((t) => {
                const isSelected = chartType === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setChartType(t.id)}
                    className={`p-2 rounded-lg text-xs font-medium border text-left transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50 text-blue-900 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Variable Selection */}
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                {['histogram', 'pie', 'donut'].includes(chartType) ? 'Target Variable' : 'X-Axis Variable (Dimension)'}
              </label>
              <select
                value={xCol}
                onChange={(e) => setXCol(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white"
              >
                {overview.columns?.map((c: any) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.classified_type})
                  </option>
                ))}
              </select>
            </div>

            {!['histogram', 'pie', 'donut'].includes(chartType) && (
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Y-Axis Variable (Metric)
                </label>
                <select
                  value={yCol}
                  onChange={(e) => setYCol(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                >
                  <option value="">None (Count frequency)</option>
                  {overview.columns?.filter((c: any) => c.classified_type === 'numerical').map((c: any) => (
                    <option key={c.name} value={c.name}>
                      {c.name} (numerical)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {['grouped_bar', 'stacked_bar'].includes(chartType) && (
              <div>
                <label className="block text-slate-700 font-bold mb-1">
                  Group / Stack Variable
                </label>
                <select
                  value={groupCol}
                  onChange={(e) => setGroupCol(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                >
                  <option value="">Select grouping attribute</option>
                  {overview.columns?.filter((c: any) => c.classified_type === 'categorical' && c.name !== xCol).map((c: any) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}

            {!['scatter', 'histogram'].includes(chartType) && (
              <div>
                <label className="block text-slate-700 font-bold mb-1">Aggregation Function</label>
                <select
                  value={agg}
                  onChange={(e) => setAgg(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                >
                  <option value="count">Count Observations</option>
                  <option value="sum">Sum</option>
                  <option value="mean">Mean (Average)</option>
                  <option value="median">Median</option>
                  <option value="min">Minimum</option>
                  <option value="max">Maximum</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-slate-700 font-bold mb-1">Custom Chart Title</label>
              <input
                type="text"
                placeholder="Optional chart heading..."
                value={chartTitle}
                onChange={(e) => setChartTitle(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Chart Rendering */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between min-h-[500px]">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              {chartData?.title || 'Interactive Visual Analysis'}
            </h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
              Aggregated via {agg.toUpperCase()}
            </span>
          </div>

          <div className="h-96 w-full py-4">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                Rendering chart data...
              </div>
            ) : !chartData?.data || chartData.data.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                Select suitable attributes on the left to render the visualization.
              </div>
            ) : chartType === 'bar' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : chartType === 'grouped_bar' || chartType === 'stacked_bar' ? (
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
                      stackId={chartType === 'stacked_bar' ? 'a' : undefined}
                      fill={COLORS[idx % COLORS.length]}
                      radius={chartType === 'grouped_bar' ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            ) : chartType === 'line' ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="x" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="y" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : chartType === 'area' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="x" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="y" stroke="#2563eb" fill="#93c5fd" fillOpacity={0.4} />
                </AreaChart>
              </ResponsiveContainer>
            ) : chartType === 'scatter' ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="x" name={xCol} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="y" name={yCol} tick={{ fontSize: 11 }} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Scatter name="Points" data={chartData.data} fill="#4f46e5" />
                </ScatterChart>
              </ResponsiveContainer>
            ) : chartType === 'pie' || chartType === 'donut' ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.data}
                    cx="50%"
                    cy="50%"
                    innerRadius={chartType === 'donut' ? 60 : 0}
                    outerRadius={95}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.data.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              /* Fallback Bar */
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Rendered using Recharts with full viewport responsiveness</span>
            <span className="font-mono text-slate-400">Total bins / categories: {chartData?.data?.length || 0}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
