import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Target,
  Download,
  Sparkles,
  BarChart2,
  TrendingUp,
  Cpu,
  CheckCircle2,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export const ModelEvaluation: React.FC = () => {
  const { datasetId, overview, setActiveTab } = useDataset();

  const [evalData, setEvalData] = useState<any | null>(() => {
    const cached = sessionStorage.getItem('datalens_last_ml_eval');
    return cached ? JSON.parse(cached) : null;
  });

  const [aiInterpretation, setAiInterpretation] = useState<any | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  useEffect(() => {
    if (evalData && !aiInterpretation && datasetId) {
      loadAiInterpretation();
    }
  }, [evalData, datasetId]);

  const loadAiInterpretation = async () => {
    if (!datasetId || !evalData) return;
    setLoadingAi(true);
    try {
      const res = await api.interpretAI(datasetId, {
        context_type: 'ml',
        metadata: evalData,
      });
      setAiInterpretation(res.data);
    } catch (err) {
      console.error('Failed to load ML AI interpretation', err);
    } finally {
      setLoadingAi(false);
    }
  };

  if (!evalData) {
    return (
      <div className="p-12 text-center text-slate-400">
        No trained model evaluation found in active session.
        Please configure and train a model in the Model Training Studio.
      </div>
    );
  }

  const isClassification = evalData.problem_type === 'classification';
  const isRegression = evalData.problem_type === 'regression';

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            {evalData.model_name.replace('_', ' ').toUpperCase()}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Model Evaluation & Interpretation
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Predictive performance, cross-validation generalization, and feature attribution.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setActiveTab('ml_comparison')}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl flex items-center space-x-1.5 shadow-sm"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Compare Models</span>
          </button>

          <a
            href={api.getExportMLPdfUrl(datasetId!, evalData.model_id)}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-all flex items-center space-x-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export ML Report</span>
          </a>
        </div>
      </div>

      {/* Core Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {isClassification ? (
          <>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Accuracy</span>
              <div className="text-2xl font-mono font-extrabold text-blue-600 mt-1">
                {(evalData.accuracy * 100).toFixed(1)}%
              </div>
              <span className="text-[10px] text-slate-400">Overall correct predictions</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">F1-Score</span>
              <div className="text-2xl font-mono font-extrabold text-indigo-600 mt-1">
                {evalData.f1_score}
              </div>
              <span className="text-[10px] text-slate-400">Harmonic mean (Prec & Rec)</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Precision / Recall</span>
              <div className="text-lg font-mono font-bold text-slate-800 mt-1">
                {evalData.precision} / {evalData.recall}
              </div>
              <span className="text-[10px] text-slate-400">Weighted average</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">ROC-AUC</span>
              <div className="text-2xl font-mono font-extrabold text-emerald-600 mt-1">
                {evalData.roc_auc ?? 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400">Discrimination ability</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">CV Mean F1</span>
              <div className="text-2xl font-mono font-extrabold text-slate-800 mt-1">
                {evalData.cv_mean_score ?? 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400">± {evalData.cv_std_score ?? 0} std</span>
            </div>
          </>
        ) : isRegression ? (
          <>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">R² Score</span>
              <div className="text-2xl font-mono font-extrabold text-blue-600 mt-1">
                {evalData.r2_score}
              </div>
              <span className="text-[10px] text-slate-400">Variance explained</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">RMSE</span>
              <div className="text-2xl font-mono font-extrabold text-rose-600 mt-1">
                {evalData.rmse}
              </div>
              <span className="text-[10px] text-slate-400">Root mean squared error</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">MAE</span>
              <div className="text-2xl font-mono font-extrabold text-amber-600 mt-1">
                {evalData.mae}
              </div>
              <span className="text-[10px] text-slate-400">Mean absolute error</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">Adjusted R²</span>
              <div className="text-2xl font-mono font-extrabold text-indigo-600 mt-1">
                {evalData.adjusted_r2}
              </div>
              <span className="text-[10px] text-slate-400">Penalized for features</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] text-slate-400 font-medium block">CV Mean R²</span>
              <div className="text-2xl font-mono font-extrabold text-slate-800 mt-1">
                {evalData.cv_mean_score ?? 'N/A'}
              </div>
              <span className="text-[10px] text-slate-400">± {evalData.cv_std_score ?? 0} std</span>
            </div>
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Confusion Matrix or Residuals */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          {isClassification && evalData.confusion_matrix ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Confusion Matrix (Out-of-Sample Test Set)
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">
                  Rows: Actual · Cols: Predicted
                </span>
              </div>

              <div className="overflow-x-auto py-2">
                <table className="w-full text-center text-xs">
                  <thead>
                    <tr>
                      <th className="py-2 text-[10px] text-slate-400 uppercase">Act \ Pred</th>
                      {evalData.class_labels?.map((label: string) => (
                        <th key={label} className="py-2 font-bold text-slate-700">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {evalData.confusion_matrix.map((row: number[], rIdx: number) => (
                      <tr key={rIdx}>
                        <td className="py-2 font-bold text-slate-700 text-right pr-3">
                          {evalData.class_labels[rIdx]}
                        </td>
                        {row.map((cell: number, cIdx: number) => {
                          const isDiagonal = rIdx === cIdx;
                          return (
                            <td key={cIdx} className="py-2 px-3">
                              <div
                                className={`py-3 rounded-xl font-mono font-bold text-sm ${
                                  isDiagonal
                                    ? 'bg-blue-100 text-blue-900 border border-blue-200'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {cell}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : isRegression && evalData.residual_stats ? (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Residual Distribution Statistics
              </h3>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Mean Residual</span>
                  <span className="text-base font-bold text-slate-800">{evalData.residual_stats.mean_residual}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Std Residual</span>
                  <span className="text-base font-bold text-slate-800">{evalData.residual_stats.std_residual}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-400 block">Max Residual</span>
                  <span className="text-base font-bold text-slate-800">{evalData.residual_stats.max_residual}</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Right Column: Feature Importance */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900">
              Feature Importance Ranking
            </h3>
            <span className="text-[11px] text-slate-400">Relative predictive contribution</span>
          </div>

          {evalData.feature_importance?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={evalData.feature_importance.slice(0, 8)}
                  layout="vertical"
                  margin={{ left: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="importance" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              Feature importance not directly exposed for this estimator architecture.
            </div>
          )}
        </div>
      </div>

      {/* Predictions Preview Table */}
      {evalData.predictions_preview?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Test Set Predictions Sample (Unseen Out-of-Sample Data)
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-3">Actual Value</th>
                  <th className="py-2 px-3">Predicted Value</th>
                  <th className="py-2 px-3">Match / Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {evalData.predictions_preview.map((p: any, idx: number) => {
                  const isMatch = String(p.actual) === String(p.predicted);
                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-slate-900">{String(p.actual)}</td>
                      <td className="py-2 px-3 font-mono font-bold text-blue-700">{String(p.predicted)}</td>
                      <td className="py-2 px-3">
                        {isClassification ? (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isMatch ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {isMatch ? 'CORRECT' : 'MISCLASSIFIED'}
                          </span>
                        ) : (
                          <span className="font-mono text-slate-500">
                            Error: {(parseFloat(p.predicted) - parseFloat(p.actual)).toFixed(2)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI ML Interpretation */}
      <div className="bg-gradient-to-br from-indigo-50/70 to-blue-50/70 rounded-2xl border border-blue-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-blue-100 pb-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-indigo-950">
              AI Machine Learning Insights & Generalization Audit
            </h3>
          </div>
          <span className="text-[11px] text-indigo-600 font-medium bg-white px-2.5 py-0.5 rounded-full border border-indigo-200">
            {aiInterpretation?.is_gemini_powered ? 'Gemini 2.5 Flash' : 'Rule-Based Local Engine'}
          </span>
        </div>

        {loadingAi ? (
          <div className="text-xs text-indigo-600 py-3">Generating model evaluation explanation...</div>
        ) : aiInterpretation ? (
          <div className="space-y-3 text-xs text-slate-700">
            <p className="font-medium leading-relaxed text-slate-800">{aiInterpretation.summary}</p>
            {aiInterpretation.insights?.length > 0 && (
              <div className="space-y-1">
                <span className="font-bold text-slate-900">Performance Observations:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                  {aiInterpretation.insights.map((ins: string, i: number) => (
                    <li key={i}>{ins}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
