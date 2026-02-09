
import React, { useState, useCallback, useMemo } from 'react';
import { analyzeKeyword } from './services/geminiService';
import { AnalysisState, IntelligenceReport } from './types';
import IntelligenceDisplay from './components/IntelligenceDisplay';

// 延迟函数，用于避开 API 频率限制。免费层建议间隔更长。
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const App: React.FC = () => {
  const [keywordsInput, setKeywordsInput] = useState('');
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    analyzingKeywords: [],
    error: null,
    reports: [],
  });

  const handleSearch = useCallback(async () => {
    const keywordList = keywordsInput
      .split(/[,\n;，；]/)
      .map(k => k.trim())
      .filter(k => k.length > 0);

    if (keywordList.length === 0) return;

    setState(prev => ({ 
      ...prev, 
      isAnalyzing: true, 
      analyzingKeywords: keywordList,
      error: null 
    }));

    const successfulReports: IntelligenceReport[] = [];
    let quotaExceeded = false;
    let quotaErrorMessage = '';

    for (let i = 0; i < keywordList.length; i++) {
      const k = keywordList[i];
      
      setState(prev => ({
        ...prev,
        analyzingKeywords: keywordList.slice(i)
      }));

      try {
        const report = await analyzeKeyword(k);
        successfulReports.push(report);
        
        setState(prev => ({
          ...prev,
          reports: [report, ...prev.reports].slice(0, 20)
        }));
        
        if (!activeReportId || i === 0) {
          setActiveReportId(report.id);
        }

        // 关键词之间增加较长延迟（建议 8s 以上），因为免费层配额非常有限
        if (i < keywordList.length - 1) {
          await delay(8000);
        }
      } catch (e: any) {
        console.error(`分析 "${k}" 失败:`, e);
        const errStr = e.toString();
        const isQuotaError = 
          errStr.includes('quota') || 
          errStr.includes('429') || 
          errStr.includes('RESOURCE_EXHAUSTED') ||
          (e.message && (e.message.includes('429') || e.message.includes('quota')));

        if (isQuotaError) {
          quotaExceeded = true;
          quotaErrorMessage = '检测到 API 配额超限（429）。由于您可能正在使用免费层 API，请尝试一次只输入一个关键词，或每隔几分钟再运行。';
          break; 
        }
      }
    }

    setState(prev => ({
      ...prev,
      isAnalyzing: false,
      analyzingKeywords: [],
      error: quotaExceeded 
        ? quotaErrorMessage 
        : (successfulReports.length === 0 ? '任务执行失败，系统未能获取到情报。请稍后重试。' : null)
    }));
  }, [keywordsInput, activeReportId]);

  const onKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  const activeReport = useMemo(() => 
    state.reports.find(r => r.id === activeReportId) || state.reports[0], 
    [state.reports, activeReportId]
  );

  return (
    <div className="min-h-screen pb-20">
      <header className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">哨兵 OSINT</h1>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] mono">72H 实时批量引擎 v5.2.0</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <nav className="flex gap-4 text-sm font-medium text-slate-400">
            <a href="#" className="text-blue-400 border-b border-blue-400">研判中心</a>
            <a href="#" className="hover:text-slate-200 transition-colors">多维追踪</a>
            <a href="#" className="hover:text-slate-200 transition-colors">档案库</a>
          </nav>
          <div className="h-4 w-px bg-slate-800"></div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-slate-500 mono uppercase">系统就绪</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-12">
        {/* 批量搜索输入区 */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2">全球情报批量采集</h2>
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-3">
                <p className="text-slate-400 italic text-sm">系统将仅搜集发布于 72 小时内的情报</p>
                <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/20">实时监控模式</span>
              </div>
              <p className="text-xs text-slate-600">已自动切换至 Flash 模型以优化配额限制。每个关键词将间隔 8 秒处理。</p>
            </div>
          </div>
          
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur"></div>
            <div className="relative glass rounded-2xl p-4 shadow-2xl">
              <textarea 
                value={keywordsInput}
                onChange={(e) => setKeywordsInput(e.target.value)}
                onKeyDown={onKeyPress}
                placeholder="在此输入关键词，多个关键词请用逗号或换行分隔..."
                className="w-full h-32 bg-transparent border-none focus:ring-0 text-white px-2 py-2 text-lg resize-none placeholder:text-slate-600"
              />
              <div className="flex justify-between items-center mt-4 border-t border-slate-800 pt-4">
                <div className="text-xs text-slate-500 italic">
                  支持 X (Twitter), Telegram, Facebook, Global Web 72H 内数据
                </div>
                <button 
                  onClick={handleSearch}
                  disabled={state.isAnalyzing || !keywordsInput.trim()}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-bold px-10 py-3 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center gap-3"
                >
                  {state.isAnalyzing ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      正在按序采集...
                    </>
                  ) : '启动 72H 研判'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 错误提示 */}
        {state.error && (
          <div className="mb-12 bg-red-950/30 border border-red-500/50 p-4 rounded-xl text-red-400 text-sm flex items-center gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <div>
              <p className="font-bold">任务受阻</p>
              <p className="mt-1 opacity-80">{state.error}</p>
            </div>
          </div>
        )}

        {/* 分析状态 */}
        {state.isAnalyzing && (
          <div className="mb-12 glass p-6 rounded-2xl border-l-4 border-blue-500">
            <h3 className="text-sm font-bold text-blue-400 mb-4 flex items-center gap-2 uppercase tracking-widest">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
              任务队列处理中 (时效：72小时内)
            </h3>
            <div className="flex flex-wrap gap-3">
              {state.analyzingKeywords.map((k, i) => (
                <div key={i} className={`px-4 py-2 rounded-lg border flex items-center gap-3 transition-all ${i === 0 ? 'bg-blue-900/40 border-blue-500/50' : 'bg-slate-800/40 border-slate-700'}`}>
                  <span className={`${i === 0 ? 'text-white font-bold' : 'text-slate-500'}`}>{k}</span>
                  {i === 0 && <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded animate-pulse">处理中</span>}
                  {i > 0 && <span className="text-[10px] text-slate-600">等待中</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 报告展示区 */}
        {state.reports.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto pb-px custom-scrollbar">
              {state.reports.map((report) => (
                <button
                  key={report.id}
                  onClick={() => setActiveReportId(report.id)}
                  className={`px-6 py-4 text-sm font-medium transition-all whitespace-nowrap border-b-2 flex items-center gap-3 ${
                    activeReport?.id === report.id 
                      ? 'text-blue-400 border-blue-400 bg-blue-400/5' 
                      : 'text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800/30'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                  {report.keyword}
                  <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                    {report.overallSentiment}
                  </span>
                </button>
              ))}
            </div>

            {activeReport && (
              <div key={activeReport.id} className="animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-black text-white">研判结论: <span className="text-blue-400">"{activeReport.keyword}"</span></h2>
                    <p className="text-slate-500 mt-2">
                      锁定 {activeReport.sources.length} 个 72H 内高价值情报源 | 研判时间: {new Date(activeReport.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button className="glass px-4 py-2 rounded-lg text-sm hover:bg-slate-800 transition-colors flex items-center gap-2 text-slate-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                      打印报告
                    </button>
                    <button className="bg-blue-600/10 text-blue-400 border border-blue-400/20 px-4 py-2 rounded-lg text-sm hover:bg-blue-600/20 transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                      下载离线档案
                    </button>
                  </div>
                </div>
                <IntelligenceDisplay report={activeReport} />
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 w-full glass z-50 px-6 py-2 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="text-[10px] mono text-slate-400">
              <span className="text-blue-500 mr-2">API_OPTIMIZED</span> STATUS: {state.isAnalyzing ? 'FETCHING' : 'LISTENING'}
            </div>
            <div className="h-3 w-px bg-slate-800"></div>
            <div className="text-[10px] mono text-slate-500">
              RPM Control: ACTIVE | Target: Flash Model
            </div>
          </div>
          <div className="text-[10px] mono text-slate-500 uppercase tracking-widest">
            SENTINEL OSINT © 2024 | 引擎配额保护中
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
