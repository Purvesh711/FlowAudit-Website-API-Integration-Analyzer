import React, { useState } from 'react';
import { Search, Loader2, Upload, FileCode } from 'lucide-react';
import { AnalysisStatus } from '../types';

interface AnalysisFormProps {
  status: AnalysisStatus;
  onAnalyzeUrl: (url: string) => void;
  onAnalyzeCode: (file: File) => void;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({ status, onAnalyzeUrl, onAnalyzeCode }) => {
  const [mode, setMode] = useState<'url' | 'code'>('url');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a website URL to analyze.');
      return;
    }

    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      onAnalyzeUrl(url);
    } catch {
      setError('Please enter a valid URL.');
    }
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!file) {
      setError('Please select a .zip file containing your source code.');
      return;
    }

    if (!file.name.endsWith('.zip')) {
      setError('Only .zip files are supported.');
      return;
    }

    onAnalyzeCode(file);
  };

  const isAnalyzing = status === 'analyzing';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="border-b border-slate-200">
        <div className="flex">
          <button
            type="button"
            className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2 ${mode === 'url' ? 'border-brand-500 text-brand-600 bg-brand-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
            onClick={() => { setMode('url'); setError(''); }}
          >
            <Search className="h-4 w-4" />
            Analyze Live URL
          </button>
          <button
            type="button"
            className={`flex-1 py-4 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2 ${mode === 'code' ? 'border-brand-500 text-brand-600 bg-brand-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
            onClick={() => { setMode('code'); setError(''); }}
          >
            <FileCode className="h-4 w-4" />
            Upload Source Code
          </button>
        </div>
      </div>

      <div className="px-6 py-8 sm:p-10">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Discover API Integration Opportunities
          </h2>
          <p className="text-slate-600 mb-8">
            {mode === 'url' 
              ? 'Enter any website URL to automatically detect its technology stack and uncover potential areas where custom API integrations can streamline workflow.'
              : 'Upload a .zip file of your repository. We will scan your raw source code and tell you exactly which files need API integrations.'}
          </p>

          {mode === 'url' ? (
            <form onSubmit={handleUrlSubmit} className="max-w-2xl mx-auto relative">
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-12 pr-32 py-4 text-base border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 bg-slate-50 transition-colors"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isAnalyzing}
                />
                <div className="absolute inset-y-0 right-2 flex items-center">
                  <button
                    type="submit"
                    disabled={isAnalyzing}
                    className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  >
                    {isAnalyzing ? (
                      <><Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />Analyzing</>
                    ) : 'Analyze'}
                  </button>
                </div>
              </div>
              {error && <p className="absolute -bottom-6 left-0 text-sm text-red-600 font-medium">{error}</p>}
            </form>
          ) : (
            <form onSubmit={handleCodeSubmit} className="max-w-2xl mx-auto relative">
              <div className="relative flex items-center gap-4">
                <label className="flex-1 flex items-center justify-center w-full h-16 px-4 transition bg-slate-50 border-2 border-slate-300 border-dashed rounded-lg appearance-none cursor-pointer hover:border-brand-400 focus:outline-none">
                  <span className="flex items-center space-x-2">
                    <Upload className="w-5 h-5 text-slate-400" />
                    <span className="font-medium text-slate-600">
                      {file ? file.name : 'Drop .zip file or click to browse'}
                    </span>
                  </span>
                  <input type="file" name="file_upload" className="hidden" accept=".zip" onChange={(e) => setFile(e.target.files?.[0] || null)} disabled={isAnalyzing} />
                </label>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex items-center px-6 py-4 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-70 disabled:cursor-not-allowed h-16 transition-all"
                >
                  {isAnalyzing ? (
                    <><Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />Scanning</>
                  ) : 'Scan Code'}
                </button>
              </div>
              {error && <p className="absolute -bottom-6 left-0 text-sm text-red-600 font-medium">{error}</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
