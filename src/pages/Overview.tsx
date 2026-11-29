import React from 'react';
import { useDataset } from '../context/DatasetContext';
import {
  Layers,
  Hash,
  AlertTriangle,
  Copy,
  HardDrive,
  CheckCircle2,
  Table,
  BarChart3,
  Wand2,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const Overview: React.FC = () => {
  const { overview, setActiveTab } = useDataset();

  if (!overview) {
    return (
      <div className="p-8 text-center text-slate-500">
        No dataset currently loaded. Please import a dataset first.
      </div>
    );
  }

  const typeData = [
    { name: 'Numerical', value: overview.numerical_columns_count, color: '#3b82f6' },
    { name: 'Categorical', value: overview.categorical_columns_count, color: '#8b5cf6' },
    { name: 'Datetime', value: overview.datetime_columns_count, color: '#10b981' },
    { name: 'Boolean', value: overview.boolean_columns_count, color: '#f59e0b' },
  ].filter((d) => d.value > 0);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 uppercase">
              {overview.file_format} Dataset
            </span>
            <span className="text-xs text-slate-400">
              Active Session ID: {overview.dataset_id?.slice(0, 8)}...
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{overview.name}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete data health status, attribute classifications, and quick analysis launchers.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setActiveTab('cleaning')}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center space-x-1.5 border border-slate-200"
          >
            <Wand2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Clean Data</span>
          </button>
          <button
            onClick={() => setActiveTab('hypothesis_builder')}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Build Hypothesis</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {/* Total Rows */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Rows</span>
            <Table className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.row_count?.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Observations</div>
        </div>

        {/* Total Columns */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Columns</span>
            <Layers className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.column_count}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Attributes</div>
        </div>

        {/* Numerical Columns */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Numerical</span>
            <Hash className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.numerical_columns_count}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Metrics / Measures</div>
        </div>

        {/* Categorical Columns */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Categorical</span>
            <Layers className="w-3.5 h-3.5 text-violet-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.categorical_columns_count}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Dimensions</div>
        </div>

        {/* Missing Values */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Missing Cells</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.missing_cells_percentage}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {overview.missing_cells_count} cells
          </div>
        </div>

        {/* Duplicates */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Duplicates</span>
            <Copy className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.duplicate_rows_count}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {overview.duplicate_rows_percentage}% duplicate
          </div>
        </div>

        {/* Memory */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Memory</span>
            <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 mt-2">
            {overview.memory_usage_human}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">RAM footprint</div>
        </div>
      </div>

      {/* Visual Overview & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Type Breakdown Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Attribute Type Distribution
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any, name: any) => [`${val} columns`, name]}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            {typeData.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-medium text-slate-700">{item.name}</span>
                </div>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Column Manifest Table */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Columns Manifest
            </h3>
            <button
              onClick={() => setActiveTab('profiling')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>Detailed Profiling</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-80">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Column</th>
                  <th className="py-2.5 px-3 font-semibold">Type</th>
                  <th className="py-2.5 px-3 font-semibold">Missing</th>
                  <th className="py-2.5 px-3 font-semibold">Unique</th>
                  <th className="py-2.5 px-3 font-semibold">Sample</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.columns?.map((col: any) => (
                  <tr key={col.name} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 font-medium text-slate-900">{col.name}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                        {col.classified_type}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      {col.missing_count > 0 ? (
                        <span className="text-amber-600 font-semibold">
                          {col.missing_percentage}% ({col.missing_count})
                        </span>
                      ) : (
                        <span className="text-emerald-600">0%</span>
                      )}
                    </td>
                    <td className="py-2 px-3">{col.unique_count}</td>
                    <td className="py-2 px-3 text-slate-500 truncate max-w-[150px]">
                      {col.sample_values?.slice(0, 3).join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
