import React from 'react';
import { AnalysisStatus, AnalyzeResponse, Recommendation } from '../types';
import { LayoutDashboard, PenLine, MousePointerClick, AppWindow, Link as LinkIcon, Info } from 'lucide-react';

interface ResultsPlaceholderProps {
  status: AnalysisStatus;
  result?: AnalyzeResponse | null;
}

export const ResultsPlaceholder: React.FC<ResultsPlaceholderProps> = ({ status, result }) => {
  if (status === 'idle') {
    return (
      <div className="mt-8 bg-white border border-slate-200 border-dashed rounded-xl p-12 text-center">
        <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <LayoutDashboard className="h-8 w-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-2">No Analysis Run Yet</h3>
        <p className="text-slate-500 max-w-sm mx-auto">
          Enter a URL above to start an audit. Results will appear here identifying architecture insights and integration opportunities.
        </p>
      </div>
    );
  }

  if (status === 'analyzing') {
    return (
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
            <div className="w-10 h-10 bg-slate-200 rounded-lg mb-4"></div>
            <div className="h-4 bg-slate-200 rounded w-3/4 mb-3"></div>
            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
          </div>
        ))}
        <div className="md:col-span-2 lg:col-span-4 bg-white border border-slate-100 rounded-xl p-6 shadow-sm mt-4 h-64 flex flex-col justify-between">
          <div>
            <div className="h-5 bg-slate-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              <div className="h-4 bg-slate-100 rounded w-full"></div>
              <div className="h-4 bg-slate-100 rounded w-5/6"></div>
              <div className="h-4 bg-slate-100 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'completed' && result) {
    return (
      <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900">Audit Overview: <span className="font-normal text-slate-600">{result.url}</span></h3>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            Analysis Complete
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<AppWindow className="text-blue-500" />} title="Forms Detected" count={result.forms} />
          <StatCard icon={<PenLine className="text-amber-500" />} title="Input Fields" count={result.inputs} />
          <StatCard icon={<MousePointerClick className="text-purple-500" />} title="Buttons" count={result.buttons} />
          <StatCard icon={<LinkIcon className="text-green-500" />} title="Total Links" count={result.links} />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h4 className="text-lg font-medium text-slate-900">Integration Opportunities</h4>
            <span className="text-sm font-medium text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full">
              {result.recommendations.length} Detected
            </span>
          </div>
          <div className="p-0">
            {result.recommendations.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {result.recommendations.map((rec, index) => (
                  <RecommendationItem key={index} recommendation={rec} />
                ))}
              </ul>
            ) : (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <Info className="h-8 w-8 text-slate-400 mb-3" />
                <p>No immediate integration opportunities detected based on the current rules.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

const StatCard = ({ icon, title, count }: { icon: React.ReactNode, title: string, count: number }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-2">
      <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
        {React.cloneElement(icon as React.ReactElement, { className: 'h-6 w-6 ' + (icon as any).props.className })}
      </div>
      <span className="text-3xl font-bold text-slate-900">{count}</span>
    </div>
    <h4 className="font-medium text-slate-700">{title}</h4>
  </div>
);

const RecommendationItem = ({ recommendation }: { recommendation: Recommendation }) => (
  <li className="px-6 py-5 hover:bg-slate-50 transition-colors">
    <div className="flex items-start gap-4">
      <div className="mt-1 flex-shrink-0">
        <div className="h-2 w-2 mt-2 rounded-full bg-brand-500"></div>
      </div>
      <div>
        <h5 className="font-semibold text-slate-900 text-base">{recommendation.suggestion}</h5>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{recommendation.reason}</p>
        <div className="mt-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 font-mono overflow-hidden text-ellipsis whitespace-nowrap max-w-full">
            {recommendation.element}
          </span>
        </div>
      </div>
    </div>
  </li>
);
