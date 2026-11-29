import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  BarChart2,
  Trophy,
  Sliders,
  TrendingUp,
  Cpu,
  ArrowRight
} from 'lucide-react';

export const ModelComparison: React.FC = () => {
  const { datasetId, overview, setActiveTab } = useDataset();

  const [rankingMetric, setRankingMetric] = useState<string>('f1_score');
  const [comparison, setComparison] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Retrieve trained model IDs from session
  const lastModel = sessionStorage.getItem('datalens_last_ml_eval');
  const modelObj = lastModel ? JSON.parse(lastModel) : null;
  const modelIds = modelObj?.model_id ? [modelObj.model_id] : [];

  useEffect(() => {
    if (datasetId && modelIds.length > 0) {
      loadComparison();
    } else {
      setLoading(false);
    }
  }, [datasetId, rankingMetric]);

  const loadComparison = async () => {
    if (!datasetId || modelIds.length === 0) return;
    setLoading(true);
    try {
      const res = await api.compareMLModels(datasetId, {
        model_ids: modelIds,
        ranking_metric: rankingMetric,
      });
      setComparison(res.data);
    } catch (err) {
      console.error('Failed to compare models', err);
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
            <BarChart2 className="w-6 h-6 text-indigo-600" /> Model Comparison & Leaderboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Compare candidate models across cross-validation and test metrics to select the optimal model.
          </p>
        </div>

        {/* Metric Selector */}
        <div className="flex items-center space-x-2 text-xs">
          <label className="font-semibold text-slate-700">Rank by Metric:</label>
          <select
            value={rankingMetric}
            onChange={(e) => setRankingMetric(e.target.value)}
            className="border border-slate-300 rounded-lg p-1.5 bg-white font-medium"
          >
            <option value="f1_score">F1-Score (Classification)</option>
            <option value="accuracy">Accuracy (Classification)</option>
            <option value="roc_auc">ROC-AUC (Classification)</option>
            <option value="r2_score">R² Score (Regression)</option>
            <option value="rmse">RMSE (Regression - Lower is better)</option>
            <option value="mae">MAE (Regression - Lower is better)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          Compiling model performance comparison...
        </div>
      ) : !comparison?.ranked_models || comparison.ranked_models.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
          <p className="text-xs text-slate-500">No models trained yet in this session.</p>
          <button
            onClick={() => setActiveTab('ml_selection')}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
          >
            Train Your First Model
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" /> Model Leaderboard
            </h3>
            <span className="text-xs text-slate-400">
              Sorted by {rankingMetric.toUpperCase()}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Rank</th>
                  <th className="py-2.5 px-3">Model</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Score ({rankingMetric})</th>
                  <th className="py-2.5 px-3 text-right">CV Mean</th>
                  <th className="py-2.5 px-3 text-right">Training Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparison.ranked_models.map((m: any, idx: number) => (
                  <tr key={m.model_id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-400">#{idx + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{m.model_name}</td>
                    <td className="py-2.5 px-3 text-slate-500 capitalize">{m.problem_type}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-blue-700">{m.score}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600">{m.cv_mean ?? 'N/A'}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-500">{m.training_time}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
