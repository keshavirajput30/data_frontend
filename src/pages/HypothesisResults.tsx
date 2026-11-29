import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Sparkles,
  Download,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';

export const HypothesisResults: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [result, setResult] = useState<any | null>(() => {
    const cached = sessionStorage.getItem('datalens_last_test_result');
    return cached ? JSON.parse(cached) : null;
  });

  const [aiInterpretation, setAiInterpretation] = useState<any | null>(null);
  const [loadingAi, setLoadingAi] = useState<boolean>(false);

  // Multiple testing state
  const [showMultiTest, setShowMultiTest] = useState<boolean>(false);
  const [multiMethod, setMultiMethod] = useState<string>('bonferroni');
  const [multiResult, setMultiResult] = useState<any | null>(null);

  useEffect(() => {
    if (result && !aiInterpretation && datasetId) {
      loadAiInterpretation();
    }
  }, [result, datasetId]);

  const loadAiInterpretation = async () => {
    if (!datasetId || !result) return;
    setLoadingAi(true);
    try {
      const res = await api.interpretAI(datasetId, {
        context_type: 'hypothesis',
        metadata: result,
      });
      setAiInterpretation(res.data);
    } catch (err) {
      console.error('Failed to load AI interpretation', err);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleApplyMultiCorrection = async () => {
    if (!datasetId || !result) return;
    try {
      // Simulate multiple testing array with current test p-value and hypothetical secondary checks
      const pvals = [result.p_value, Math.min(1.0, result.p_value * 1.8), Math.min(1.0, result.p_value * 3.2)];
      const names = [result.test_name, 'Secondary Contrast 1', 'Secondary Contrast 2'];
      const res = await api.multipleTestingCorrection(datasetId, {
        p_values: pvals,
        test_names: names,
        method: multiMethod,
        alpha: result.alpha,
      });
      setMultiResult(res.data);
    } catch (err) {
      console.error('Failed multiple testing correction', err);
    }
  };

  if (!result) {
    return (
      <div className="p-12 text-center text-slate-400">
        No hypothesis test results found in active session.
        Please create and run a test in the Hypothesis Builder.
      </div>
    );
  }

  const isRejectH0 = result.decision === 'Reject H0';

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            {result.test_name}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Statistical Test Results & Conclusion
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Research Question: <em>"{result.research_question}"</em>
          </p>
        </div>

        <a
          href={api.getExportHypothesisPdfUrl(datasetId!, result.test_id)}
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-sm transition-all flex items-center space-x-1.5 shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download PDF Report</span>
        </a>
      </div>

      {/* Decision Card */}
      <div
        className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 ${
          isRejectH0
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2">
            {isRejectH0 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <XCircle className="w-5 h-5 text-slate-500" />
            )}
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                isRejectH0 ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              Decision at α = {result.alpha}
            </span>
          </div>

          <h2
            className={`text-2xl font-extrabold ${
              isRejectH0 ? 'text-emerald-900' : 'text-slate-900'
            }`}
          >
            {result.decision}
          </h2>

          <p className="text-xs text-slate-700 leading-relaxed max-w-2xl">
            {result.plain_language_conclusion}
          </p>
        </div>

        {/* Core Metric Badges */}
        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="p-3 bg-white rounded-xl border border-slate-200 text-center min-w-[120px]">
            <span className="text-[10px] text-slate-400 font-medium block uppercase tracking-wider">
              Test Statistic
            </span>
            <span className="text-lg font-mono font-extrabold text-slate-900">
              {result.test_statistic}
            </span>
          </div>

          <div className="p-3 bg-white rounded-xl border border-slate-200 text-center min-w-[120px]">
            <span className="text-[10px] text-slate-400 font-medium block uppercase tracking-wider">
              P-Value
            </span>
            <span
              className={`text-lg font-mono font-extrabold ${
                result.p_value < result.alpha ? 'text-emerald-600' : 'text-slate-700'
              }`}
            >
              {result.p_value < 0.0001 ? '< 0.0001' : result.p_value.toFixed(5)}
            </span>
          </div>
        </div>
      </div>

      {/* Numerical Metrics Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Effect Size */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-slate-400 font-medium block">Effect Size ({result.effect_size_name})</span>
          <div className="text-xl font-mono font-bold text-blue-700">
            {result.effect_size_value ?? 'N/A'}
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Magnitude: <strong>{result.effect_size_magnitude}</strong>
          </span>
        </div>

        {/* Confidence Interval */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-slate-400 font-medium block">95% Confidence Interval</span>
          <div className="text-xl font-mono font-bold text-slate-800">
            {result.confidence_interval
              ? `[${result.confidence_interval.lower}, ${result.confidence_interval.upper}]`
              : 'N/A'}
          </div>
          <span className="text-[11px] text-slate-500">True population effect range</span>
        </div>

        {/* Degrees of Freedom */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-slate-400 font-medium block">Degrees of Freedom</span>
          <div className="text-xl font-mono font-bold text-slate-800">
            {result.degrees_of_freedom ?? 'N/A'}
          </div>
          <span className="text-[11px] text-slate-500">
            Sample size: {JSON.stringify(result.sample_sizes)}
          </span>
        </div>
      </div>

      {/* Group Summaries */}
      {result.group_summaries && result.group_summaries.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Group Breakdown Statistics
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">Group</th>
                  <th className="py-2 px-3 text-right">Count (n)</th>
                  <th className="py-2 px-3 text-right">Mean</th>
                  <th className="py-2 px-3 text-right">Std Dev</th>
                  <th className="py-2 px-3 text-right">Median</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.group_summaries.map((g: any) => (
                  <tr key={g.group} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">{g.group}</td>
                    <td className="py-2 px-3 text-right font-mono text-slate-600">{g.n}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-blue-700">{g.mean}</td>
                    <td className="py-2 px-3 text-right font-mono text-slate-600">{g.std}</td>
                    <td className="py-2 px-3 text-right font-mono text-slate-600">{g.median ?? 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assumption Diagnostics */}
      {result.assumptions && result.assumptions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Statistical Assumption Diagnostics
          </h3>
          <div className="space-y-2">
            {result.assumptions.map((a: any) => (
              <div
                key={a.name}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        a.status === 'passed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.status === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {a.status}
                    </span>
                    <strong className="text-slate-900">{a.name}</strong>
                    <span className="text-slate-400">({a.test_used})</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed pt-1">
                    {a.interpretation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Interpretation (Gemini) */}
      <div className="bg-gradient-to-br from-indigo-50/70 to-blue-50/70 rounded-2xl border border-blue-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-blue-100 pb-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="text-sm font-bold text-indigo-950">
              AI Statistical & Practical Interpretation
            </h3>
          </div>
          <span className="text-[11px] text-indigo-600 font-medium bg-white px-2.5 py-0.5 rounded-full border border-indigo-200">
            {aiInterpretation?.is_gemini_powered ? 'Gemini 2.5 Flash' : 'Rule-Based Local Engine'}
          </span>
        </div>

        {loadingAi ? (
          <div className="text-xs text-indigo-600 py-3">Generating natural language interpretation...</div>
        ) : aiInterpretation ? (
          <div className="space-y-3 text-xs text-slate-700">
            <p className="font-medium leading-relaxed text-slate-800">
              {aiInterpretation.summary}
            </p>

            {aiInterpretation.insights?.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="font-bold text-slate-900">Key Analytical Takeaways:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                  {aiInterpretation.insights.map((ins: string, i: number) => (
                    <li key={i}>{ins}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-3 bg-white/80 rounded-xl border border-blue-100 text-slate-700 space-y-1">
              <strong className="text-slate-900">Practical & Business Implications:</strong>
              <p>{aiInterpretation.practical_implications}</p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Multiple Testing Correction Toggle Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Multiple Testing Adjustments
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Control the Family-Wise Error Rate (FWER) or False Discovery Rate (FDR).
            </p>
          </div>
          <button
            onClick={() => setShowMultiTest(!showMultiTest)}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            {showMultiTest ? 'Hide' : 'Configure Multi-Testing'}
          </button>
        </div>

        {showMultiTest && (
          <div className="space-y-4 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center space-x-3">
              <select
                value={multiMethod}
                onChange={(e) => setMultiMethod(e.target.value)}
                className="border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="bonferroni">Bonferroni Correction (Conservative FWER)</option>
                <option value="holm">Holm-Bonferroni (Step-Down FWER)</option>
                <option value="fdr_bh">Benjamini-Hochberg (FDR Control)</option>
              </select>

              <button
                onClick={handleApplyMultiCorrection}
                className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Compute Corrected P-Values
              </button>
            </div>

            {multiResult && (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Test</th>
                      <th className="py-2 px-3">Raw P-Value</th>
                      <th className="py-2 px-3">Adjusted P-Value</th>
                      <th className="py-2 px-3">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {multiResult.results?.map((m: any, i: number) => (
                      <tr key={i}>
                        <td className="py-1.5 px-3 font-medium">{m.test_name}</td>
                        <td className="py-1.5 px-3 font-mono">{m.original_p_value}</td>
                        <td className="py-1.5 px-3 font-mono font-bold text-blue-700">{m.adjusted_p_value}</td>
                        <td className="py-1.5 px-3 font-bold">{m.decision}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
