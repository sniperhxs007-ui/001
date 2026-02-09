
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { IntelligenceReport, Sentiment } from '../types';

interface Props {
  report: IntelligenceReport;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const IntelligenceDisplay: React.FC<Props> = ({ report }) => {
  const sentimentColor = 
    report.overallSentiment.includes('风险') ? 'text-red-500' :
    report.overallSentiment.includes('负面') ? 'text-orange-500' :
    report.overallSentiment.includes('正面') ? 'text-green-500' : 'text-blue-400';

  const sourceData = report.sources.map(s => ({ name: s.platform, value: s.count }));
  
  const trendData = Array.from({ length: 7 }, (_, i) => ({
    name: `${7-i}天前`,
    mentions: Math.floor(report.mentionsCount * (0.3 + Math.random())),
    risk: Math.floor(Math.random() * 100)
  }));

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* 顶部统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass p-4 rounded-xl border-l-4 border-blue-500">
          <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">总提及量</p>
          <p className="text-3xl font-bold mono">{report.mentionsCount.toLocaleString()}</p>
        </div>
        <div className="glass p-4 rounded-xl border-l-4 border-emerald-500">
          <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">情感指数</p>
          <p className={`text-3xl font-bold mono ${sentimentColor}`}>{report.sentimentScore}%</p>
        </div>
        <div className="glass p-4 rounded-xl border-l-4 border-purple-500">
          <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">涉及语种</p>
          <div className="flex flex-wrap gap-1 mt-1">
            {report.languages.slice(0, 3).map(lang => (
              <span key={lang} className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">{lang}</span>
            ))}
          </div>
        </div>
        <div className={`glass p-4 rounded-xl border-l-4 ${report.overallSentiment.includes('风险') ? 'border-red-500 bg-red-950/20' : 'border-slate-500'}`}>
          <p className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-1">风险等级</p>
          <p className={`text-xl font-bold uppercase tracking-tighter ${report.overallSentiment.includes('风险') ? 'text-red-500' : 'text-slate-300'}`}>
            {report.overallSentiment}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 图表区域 */}
        <div className="glass p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
            演变趋势分析
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Line name="提及量" type="monotone" dataKey="mentions" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6' }} activeDot={{ r: 8 }} />
                <Line name="风险系数" type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>
            平台分布比例
          </h3>
          <div className="h-64 flex items-center justify-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {sourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-2 ml-4">
              {sourceData.map((s, i) => (
                <div key={s.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                  <span className="text-sm text-slate-300">{s.name} ({s.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 情报详细信息 */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4 text-blue-400">关键叙事与信息流</h3>
            <ul className="space-y-3">
              {report.keyNarratives.map((narrative, idx) => (
                <li key={idx} className="flex items-start gap-3 text-slate-300">
                  <span className="bg-blue-500/20 text-blue-400 w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full text-xs font-bold">{idx + 1}</span>
                  {narrative}
                </li>
              ))}
            </ul>
          </div>

          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4 text-emerald-400">溯源与传播路径追踪</h3>
            <div className="relative flex flex-col gap-4">
               {report.propagationPath.map((step, idx) => (
                 <div key={idx} className="flex items-center gap-4">
                   <div className="relative flex flex-col items-center">
                     <div className={`w-4 h-4 rounded-full border-2 ${idx === 0 ? 'bg-emerald-500 border-emerald-400' : 'bg-slate-800 border-slate-600'}`}></div>
                     {idx < report.propagationPath.length - 1 && <div className="w-0.5 h-10 bg-slate-700"></div>}
                   </div>
                   <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 flex-1">
                     <p className="text-sm text-slate-300">{step}</p>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* 风险评估与来源侧边栏 */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl border-t-4 border-red-500/50">
            <h3 className="text-lg font-semibold mb-4 text-red-400 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              深度风险评估
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {report.riskAssessment}
            </p>
          </div>

          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4 text-slate-400 flex items-center justify-between">
              <span>原始情报来源</span>
              <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded">点击可跳转原文</span>
            </h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {report.sources.map((s, idx) => (
                <a 
                  key={idx} 
                  href={s.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block group text-sm border-b border-slate-800 pb-3 last:border-0 hover:bg-slate-800/30 p-2 rounded transition-all"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-blue-400 flex items-center gap-1 group-hover:underline">
                      {s.platform}
                      <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </span>
                    <span className="text-[10px] text-slate-500 mono uppercase">{s.origin || '未知来源'}</span>
                  </div>
                  <p className="italic text-slate-400 text-xs line-clamp-2">"{s.sampleContent}"</p>
                  <p className="text-[9px] text-slate-600 truncate mt-1 mono">{s.url}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceDisplay;
