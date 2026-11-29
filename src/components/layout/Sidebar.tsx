import React from 'react';
import { useDataset } from '../../context/DatasetContext';
import {
  LayoutDashboard,
  Table2,
  BarChart3,
  ShieldCheck,
  Wand2,
  Calculator,
  PieChart,
  Layers,
  GitCompare,
  Lightbulb,
  FlaskConical,
  CheckCircle2,
  BrainCircuit,
  PlayCircle,
  Target,
  BarChart2,
  Sparkles,
  FileText,
  Upload
} from 'lucide-react';

interface NavSection {
  title: string;
  items: {
    id: string;
    label: string;
    icon: React.ElementType;
    badge?: string;
  }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'DATA',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'preview', label: 'Data Preview', icon: Table2 },
      { id: 'profiling', label: 'Data Profiling', icon: BarChart3 },
      { id: 'quality', label: 'Data Quality', icon: ShieldCheck },
      { id: 'cleaning', label: 'Data Cleaning Studio', icon: Wand2, badge: 'Interactive' },
    ],
  },
  {
    title: 'EXPLORATION',
    items: [
      { id: 'statistics', label: 'Descriptive Statistics', icon: Calculator },
      { id: 'visualization', label: 'Visualization Studio', icon: PieChart },
      { id: 'categorical', label: 'Categorical Analysis', icon: Layers },
      { id: 'correlation', label: 'Correlation Analysis', icon: GitCompare },
    ],
  },
  {
    title: 'STATISTICS',
    items: [
      { id: 'hypothesis_builder', label: 'Hypothesis Builder', icon: Lightbulb },
      { id: 'hypothesis_testing', label: 'Hypothesis Testing', icon: FlaskConical },
      { id: 'hypothesis_results', label: 'Statistical Results', icon: CheckCircle2 },
    ],
  },
  {
    title: 'MACHINE LEARNING',
    items: [
      { id: 'ml_selection', label: 'Model Selection', icon: BrainCircuit },
      { id: 'ml_training', label: 'Model Training', icon: PlayCircle },
      { id: 'ml_evaluation', label: 'Model Evaluation', icon: Target },
      { id: 'ml_comparison', label: 'Model Comparison', icon: BarChart2 },
    ],
  },
  {
    title: 'AI & EXPORT',
    items: [
      { id: 'ai_insights', label: 'AI Insights', icon: Sparkles, badge: 'Gemini' },
      { id: 'reports', label: 'Reports & Export', icon: FileText },
    ],
  },
];

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, datasetId } = useDataset();

  if (!datasetId) {
    return null;
  }

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
      <div className="py-4 px-3 flex-1 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="space-y-1">
            <h3 className="px-3 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              {section.title}
            </h3>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-400'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-semibold tracking-wide ${
                          isActive
                            ? 'bg-blue-700 text-blue-100'
                            : 'bg-slate-800 text-blue-400 border border-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={() => setActiveTab('import')}
          className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-800 rounded-lg transition-colors border border-slate-700"
        >
          <Upload className="w-3.5 h-3.5 text-blue-400" />
          <span>Upload Another File</span>
        </button>
      </div>
    </aside>
  );
};
