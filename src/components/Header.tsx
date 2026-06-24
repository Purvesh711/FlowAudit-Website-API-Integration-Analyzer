import React from 'react';
import { Activity } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="bg-brand-600 p-2 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">FlowAudit</h1>
              <p className="text-sm text-slate-500 leading-tight">Website API Integration Analyzer</p>
            </div>
          </div>
          <div className="flex items-center">
            {/* Future account/settings actions can go here */}
            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-medium text-sm">
              FA
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
