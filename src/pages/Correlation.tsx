import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  GitCompare,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Sparkles,
  Info,
  CheckCircle2
} from 'lucide-react';

export const Correlation: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [method, setMethod] = useState<'pearson' | 'spearman'>('pearson');
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [hoveredCell, setHoveredCell] = useState<{ c1: string; c2: string; r: number; p: number } | null>(null);

  useEffect(() => {
    if (datasetId) {
      loadCorrelations();
    }
  }, [datasetId, method]);

  const loadCorrelations = async () => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await api.getCorrelations(datasetId, method);
      setData(res.data);
    } catch (err) {
      console.error('Failed to load correlations', err);
    } finally {
      setLoading(false);
    }
  };

  const getColorForCorrelation = (r: number | null) => {
    if (r === null) return '#f8fafc';
    if (r === 1.0) return '#1d4ed8'; // Diagonal
    if (r > 0) {
      // Blue scale
      const alpha = Math.min(1, Math.max(0.1, Math.abs(r)));
      return `rgba(37, 99, 235, ${alpha.toFixed(2)})`;
    } else {
      // Red/Rose scale
      const alpha = Math.min(1, Math.max(0.1, Math.abs(r)));
      return `rgba(225, 29, 72, ${alpha.toFixed(2)})`;
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <GitCompare className="w-6 h-6 text-blue-600" /> Correlation Analysis
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pairwise bivariate linear (Pearson) and monotonic rank (Spearman) association matrices with exact p-values.
          </p>
        </div>

        {/* Method Toggle */}
        <div className="flex items-center space-x-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setMethod('pearson')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              method === 'pearson' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            Pearson (Linear)
          </button>
          <button
            onClick={() => setMethod('spearman')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              method === 'spearman' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            Spearman (Rank / Monotonic)
          </button>
        </div>
      </div>

      {/* Causation Warning Banner */}
      <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl flex items-center space-x-3 text-xs text-amber-800">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Methodological Note:</strong> Correlation reflects mathematical co-movement, not causal direction. High coefficients may be mediated by latent confounders or common underlying drivers.
        </span>
      </div>

      {loading || !data ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          Calculating correlation matrices and p-values...
        </div>
      ) : data.columns?.length < 2 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          Fewer than 2 varying numerical attributes available for correlation analysis.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Heatmap Grid */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900">
                {method.toUpperCase()} Correlation Heatmap ({data.columns.length} × {data.columns.length})
              </h3>
              <span className="text-[11px] text-slate-500">
                Hover over any cell to view exact r and p-value
              </span>
            </div>

            <div className="overflow-x-auto pb-2">
              <div
                className="inline-grid gap-1 text-center"
                style={{
                  gridTemplateColumns: `auto repeat(${data.columns.length}, minmax(48px, 1fr))`,
                }}
              >
                {/* Top header row */}
                <div />
                {data.columns.map((col: string) => (
                  <div
                    key={col}
                    title={col}
                    className="text-[10px] font-bold text-slate-600 py-1 truncate max-w-[64px]"
                  >
                    {col}
                  </div>
                ))}

                {/* Matrix rows */}
                {data.columns.map((rowCol: string, rIdx: number) => (
                  <React.Fragment key={rowCol}>
                    <div
                      title={rowCol}
                      className="text-[10px] font-bold text-slate-600 text-right pr-2 py-2 truncate max-w-[80px]"
                    >
                      {rowCol}
                    </div>

                    {data.columns.map((colCol: string, cIdx: number) => {
                      const rVal = data.matrix[rIdx][cIdx];
                      const pVal = data.p_value_matrix[rIdx][cIdx];
                      const isHovered =
                        hoveredCell?.c1 === rowCol && hoveredCell?.c2 === colCol;

                      return (
                        <div
                          key={`${rowCol}-${colCol}`}
                          onMouseEnter={() =>
                            setHoveredCell({
                              c1: rowCol,
                              c2: colCol,
                              r: rVal,
                              p: pVal,
                            })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`h-12 flex items-center justify-center rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                            Math.abs(rVal) > 0.5 ? 'text-white' : 'text-slate-800'
                          } ${isHovered ? 'ring-2 ring-blue-600 z-10 scale-105 shadow-md' : ''}`}
                          style={{
                            backgroundColor: getColorForCorrelation(rVal),
                          }}
                        >
                          {rVal !== null ? rVal.toFixed(2) : '-'}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Hover details box */}
            {hoveredCell && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between text-slate-700">
                <div>
                  <strong>{hoveredCell.c1}</strong> ↔ <strong>{hoveredCell.c2}</strong>
                </div>
                <div className="flex items-center space-x-3 font-mono">
                  <span>r = <strong>{hoveredCell.r}</strong></span>
                  <span>p = <strong>{hoveredCell.p?.toFixed(5)}</strong></span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                      hoveredCell.p < 0.05
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {hoveredCell.p < 0.05 ? 'Significant (p < 0.05)' : 'Not Significant'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Strong & Moderate Relationships */}
          <div className="lg:col-span-4 space-y-4">
            {/* Strong Positive */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-blue-600">
                <TrendingUp className="w-4 h-4" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Strong Positive (r ≥ 0.70)
                </h3>
              </div>

              {data.strong_positive?.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">No strong positive correlations found.</p>
              ) : (
                <div className="space-y-2">
                  {data.strong_positive.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between text-xs"
                    >
                      <div className="truncate pr-2">
                        <span className="font-semibold text-slate-800">{item.column1}</span>
                        <span className="text-slate-400 px-1">&</span>
                        <span className="font-semibold text-slate-800">{item.column2}</span>
                      </div>
                      <span className="font-mono font-bold text-blue-700 shrink-0">
                        +{item.correlation}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Strong Negative */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center space-x-2 text-rose-600">
                <TrendingDown className="w-4 h-4" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Strong Negative (r ≤ -0.70)
                </h3>
              </div>

              {data.strong_negative?.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">No strong negative correlations found.</p>
              ) : (
                <div className="space-y-2">
                  {data.strong_negative.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-rose-50/50 border border-rose-100 flex items-center justify-between text-xs"
                    >
                      <div className="truncate pr-2">
                        <span className="font-semibold text-slate-800">{item.column1}</span>
                        <span className="text-slate-400 px-1">&</span>
                        <span className="font-semibold text-slate-800">{item.column2}</span>
                      </div>
                      <span className="font-mono font-bold text-rose-700 shrink-0">
                        {item.correlation}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Moderate */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Moderate Associations (0.30 ≤ |r| &lt; 0.70)
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {data.moderate?.slice(0, 6).map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div className="truncate pr-2 text-slate-700">
                      <span>{item.column1}</span> & <span>{item.column2}</span>
                    </div>
                    <span className="font-mono font-medium text-slate-800 shrink-0">
                      {item.correlation > 0 ? `+${item.correlation}` : item.correlation}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
