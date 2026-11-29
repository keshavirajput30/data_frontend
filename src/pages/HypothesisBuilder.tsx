import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Lightbulb,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  FlaskConical,
  HelpCircle,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

export const HypothesisBuilder: React.FC = () => {
  const { datasetId, overview, setActiveTab } = useDataset();

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState<boolean>(true);

  // Wizard state
  const [step, setStep] = useState<number>(1);
  const [question, setQuestion] = useState<string>('');
  const [selectedTestType, setSelectedTestType] = useState<string>('welch_t');
  const [testName, setTestName] = useState<string>("Welch's Independent Samples t-Test");
  const [h0, setH0] = useState<string>('');
  const [h1, setH1] = useState<string>('');
  const [alpha, setAlpha] = useState<number>(0.05);
  const [alternative, setAlternative] = useState<string>('two-sided');

  // Variable roles
  const [outcomeVar, setOutcomeVar] = useState<string>('');
  const [groupVar, setGroupVar] = useState<string>('');
  const [groupA, setGroupA] = useState<string>('');
  const [groupB, setGroupB] = useState<string>('');
  const [testVal, setTestVal] = useState<string>('0');
  const [varX, setVarX] = useState<string>('');
  const [varY, setVarY] = useState<string>('');
  const [cat1, setCat1] = useState<string>('');
  const [cat2, setCat2] = useState<string>('');

  const [isExecuting, setIsExecuting] = useState<boolean>(false);

  useEffect(() => {
    if (datasetId) {
      loadSuggestions();
    }
  }, [datasetId]);

  const loadSuggestions = async () => {
    if (!datasetId) return;
    setLoadingSuggestions(true);
    try {
      const res = await api.getHypothesisSuggestions(datasetId);
      setSuggestions(res.data);
      if (res.data.length > 0) {
        applySuggestion(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to load hypothesis suggestions', err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const applySuggestion = (sug: any) => {
    setQuestion(sug.research_question);
    setSelectedTestType(sug.test_type);
    setTestName(sug.test_name);
    setH0(sug.h0);
    setH1(sug.h1);

    const v = sug.variables || {};
    if (v.outcome) setOutcomeVar(v.outcome);
    if (v.group) setGroupVar(v.group);
    if (v.group_a) setGroupA(v.group_a);
    if (v.group_b) setGroupB(v.group_b);
    if (v.test_value !== undefined) setTestVal(String(v.test_value));
    if (v.variable_x) setVarX(v.variable_x);
    if (v.variable_y) setVarY(v.variable_y);
    if (v.variable_1) setCat1(v.variable_1);
    if (v.variable_2) setCat2(v.variable_2);
  };

  const handleRunTest = async () => {
    if (!datasetId) return;
    setIsExecuting(true);
    try {
      let variablesPayload: any = {};
      if (selectedTestType === 'one_sample_t') {
        variablesPayload = { outcome: outcomeVar, test_value: parseFloat(testVal) || 0 };
      } else if (['welch_t', 'ind_t', 'mann_whitney'].includes(selectedTestType)) {
        variablesPayload = {
          outcome: outcomeVar,
          group: groupVar,
          group_a: groupA,
          group_b: groupB,
        };
      } else if (['one_way_anova', 'kruskal_wallis'].includes(selectedTestType)) {
        variablesPayload = { outcome: outcomeVar, group: groupVar };
      } else if (['pearson_corr', 'spearman_corr', 'linear_regression'].includes(selectedTestType)) {
        variablesPayload = { variable_x: varX || outcomeVar, variable_y: varY || groupVar };
      } else if (['chi_square', 'fisher_exact'].includes(selectedTestType)) {
        variablesPayload = { variable_1: cat1 || outcomeVar, variable_2: cat2 || groupVar };
      }

      const payload = {
        test_type: selectedTestType,
        research_question: question,
        h0,
        h1,
        variables: variablesPayload,
        alpha,
        alternative,
      };

      const res = await api.runHypothesisTest(datasetId, payload);
      // Navigate to results page
      sessionStorage.setItem('datalens_last_test_result', JSON.stringify(res.data));
      setActiveTab('hypothesis_results');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to execute hypothesis test.');
    } finally {
      setIsExecuting(false);
    }
  };

  if (!overview) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 border border-blue-200">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Scientific Hypothesis Builder</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-amber-500" /> Hypothesis Generation & Formulation
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Formulate testable research questions, specify null (H0) and alternative (H1) hypotheses,
          configure decision criteria, and receive automatic test recommendations.
        </p>
      </div>

      {/* Stepper Progress */}
      <div className="grid grid-cols-4 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs">
        <button
          onClick={() => setStep(1)}
          className={`py-2 px-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 ${
            step === 1 ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          <span>1. Research Question</span>
        </button>
        <button
          onClick={() => setStep(2)}
          className={`py-2 px-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 ${
            step === 2 ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          <span>2. Variable Assignment</span>
        </button>
        <button
          onClick={() => setStep(3)}
          className={`py-2 px-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 ${
            step === 3 ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          <span>3. H0 & H1 Hypotheses</span>
        </button>
        <button
          onClick={() => setStep(4)}
          className={`py-2 px-3 rounded-xl font-semibold transition-all flex items-center justify-center space-x-2 ${
            step === 4 ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'
          }`}
        >
          <span>4. Significance & Run</span>
        </button>
      </div>

      {/* Step 1: Research Question */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" /> Formulate Your Research Question
            </h3>
            <textarea
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Is there a significant difference in average sales amount between North and South regions?"
              className="w-full border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-blue-500 text-slate-800"
            />
          </div>

          {/* AI Curated Suggestions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Data-Driven Candidate Hypotheses
                </h3>
              </div>
              <button
                onClick={loadSuggestions}
                disabled={loadingSuggestions}
                className="text-xs text-blue-600 hover:underline flex items-center space-x-1"
              >
                <RefreshCw className={`w-3 h-3 ${loadingSuggestions ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>
            </div>

            {loadingSuggestions ? (
              <p className="text-xs text-slate-400 py-4 text-center">Formulating hypotheses from dataset...</p>
            ) : (
              <div className="space-y-3">
                {suggestions.map((sug) => (
                  <div
                    key={sug.id}
                    onClick={() => applySuggestion(sug)}
                    className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-all cursor-pointer space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700">
                        {sug.research_question}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                        {sug.test_name}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      <strong>H0:</strong> {sug.h0}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              disabled={!question}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-40"
            >
              <span>Next: Select Variables</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Variable Selection & Test Recommendation */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Step 2: Assign Variables to Analytical Roles
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Outcome Variable (Dependent / Metric)
                </label>
                <select
                  value={outcomeVar}
                  onChange={(e) => setOutcomeVar(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white"
                >
                  <option value="">Select column</option>
                  {overview.columns?.map((c: any) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.classified_type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Grouping Variable (Independent / Factor)
                </label>
                <select
                  value={groupVar}
                  onChange={(e) => setGroupVar(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white"
                >
                  <option value="">Select column (or leave blank for 1-sample)</option>
                  {overview.columns?.map((c: any) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.classified_type})
                    </option>
                  ))}
                </select>
              </div>

              {/* Group A & Group B selectors if comparing 2 groups */}
              {groupVar && (
                <>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Group A Name / Label</label>
                    <input
                      type="text"
                      value={groupA}
                      onChange={(e) => setGroupA(e.target.value)}
                      placeholder="e.g. Treatment or North"
                      className="w-full border border-slate-300 rounded-lg p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Group B Name / Label</label>
                    <input
                      type="text"
                      value={groupB}
                      onChange={(e) => setGroupB(e.target.value)}
                      placeholder="e.g. Control or South"
                      className="w-full border border-slate-300 rounded-lg p-2.5"
                    />
                  </div>
                </>
              )}

              {/* Test Value for 1-sample */}
              {!groupVar && (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Theoretical Benchmark (μ0)</label>
                  <input
                    type="number"
                    value={testVal}
                    onChange={(e) => setTestVal(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              )}
            </div>

            {/* Test Selection */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-slate-700 font-semibold mb-1.5 text-xs">
                Statistical Test Engine
              </label>
              <select
                value={selectedTestType}
                onChange={(e) => setSelectedTestType(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs bg-white"
              >
                <option value="welch_t">Welch's Independent Samples t-test (Robust to unequal variances)</option>
                <option value="ind_t">Student's Independent Samples t-test (Equal variances assumed)</option>
                <option value="mann_whitney">Mann-Whitney U Test (Non-parametric for 2 groups)</option>
                <option value="one_sample_t">One-Sample t-Test (Compare against benchmark mean)</option>
                <option value="one_way_anova">One-Way ANOVA (Compare 3+ groups)</option>
                <option value="kruskal_wallis">Kruskal-Wallis Test (Non-parametric 3+ groups)</option>
                <option value="chi_square">Chi-Square Test of Independence (Categorical association)</option>
                <option value="pearson_corr">Pearson Correlation Significance Test</option>
                <option value="spearman_corr">Spearman Rank Correlation Significance Test</option>
                <option value="linear_regression">Linear Regression Coefficient Test</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
            >
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
            >
              <span>Next: Define Hypotheses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: H0 & H1 Formulation */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
              Step 3: Define Null (H0) & Alternative (H1) Hypotheses
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Null Hypothesis (H0) — Status Quo / No Difference
                </label>
                <input
                  type="text"
                  value={h0}
                  onChange={(e) => setH0(e.target.value)}
                  placeholder="e.g. The mean sales of Group A and Group B are equal (μ1 = μ2)."
                  className="w-full border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Alternative Hypothesis (H1) — Claim to Validate
                </label>
                <input
                  type="text"
                  value={h1}
                  onChange={(e) => setH1(e.target.value)}
                  placeholder="e.g. The mean sales of Group A and Group B differ significantly (μ1 ≠ μ2)."
                  className="w-full border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="w-full sm:w-1/2">
                <label className="block text-slate-700 font-semibold mb-1">Hypothesis Direction</label>
                <select
                  value={alternative}
                  onChange={(e) => setAlternative(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 bg-white"
                >
                  <option value="two-sided">Two-Sided (≠ Difference in either direction)</option>
                  <option value="greater">Greater Than (&gt; Directional)</option>
                  <option value="less">Less Than (&lt; Directional)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
            >
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center space-x-1.5"
            >
              <span>Next: Configure & Run</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Alpha & Run */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Significance Level & Execution
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Significance Threshold (α)
                </label>
                <select
                  value={alpha}
                  onChange={(e) => setAlpha(parseFloat(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white font-mono"
                >
                  <option value={0.05}>α = 0.05 (Standard 95% Confidence Level)</option>
                  <option value={0.01}>α = 0.01 (Strict 99% Confidence Level)</option>
                  <option value={0.10}>α = 0.10 (Exploratory 90% Confidence Level)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 space-y-1">
                <span className="font-bold text-slate-900 block">Decision Criterion</span>
                <p>If p-value &lt; α, Reject H0 in favor of H1.</p>
                <p>If p-value ≥ α, Fail to reject H0.</p>
              </div>
            </div>

            {/* Test Summary Review Card */}
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 text-xs space-y-1.5 text-slate-700">
              <div><strong>Question:</strong> {question}</div>
              <div><strong>Engine:</strong> {selectedTestType}</div>
              <div><strong>H0:</strong> {h0}</div>
              <div><strong>H1:</strong> {h1}</div>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(3)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-xl"
            >
              Back
            </button>
            <button
              onClick={handleRunTest}
              disabled={isExecuting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center space-x-2"
            >
              <FlaskConical className="w-4 h-4" />
              <span>{isExecuting ? 'Running Test in Python...' : 'Run Statistical Hypothesis Test'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
