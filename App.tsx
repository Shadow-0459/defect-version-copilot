import React, { useState, useEffect, useCallback } from 'react';
import { Timeline } from './components/Timeline';
import { RiskChart } from './components/RiskChart';
import { RoleMatrix } from './components/RoleMatrix';
import { analyzeDefectWithAI } from './services/geminiService';
import { DefectContext, DecisionResult, DecisionType, ImpactArea } from './types';
import { CheckCircle2, CalendarClock, BrainCircuit, Activity, ShieldAlert, Zap } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [context, setContext] = useState<DefectContext>({
    source: '',
    severity: '',
    role: '',
    time: 'dev',
    risk: '',
    impactArea: '',
    foundVersion: ''
  });
  
  const [decision, setDecision] = useState<DecisionResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Decision Logic
  const calculateDecision = useCallback(() => {
    const { source, severity, role, time, risk, impactArea } = context;
    let newDecision: DecisionResult | null = null;

    if (!source || !severity) {
      setDecision(null);
      return;
    }

    // 1. 生产环境路径 (Production)
    if (source === 'prod') {
      if (severity === 'p0') {
        newDecision = { type: 'hotfix', title: '紧急热修 (Hotfix)', description: 'P0 级阻断 / 合规风险。必须立即上线修复。', reasoning: '生产环境 P0 意味着系统宕机或数据泄露风险。' };
      } else if (severity === 'p1') {
        if (role === 'msl') {
          newDecision = { type: 'hotfix', title: '紧急热修 (用户阻断)', description: 'P1 影响一线代表 (MSL)，导致无法工作。立即修复。', reasoning: '一线用户通常没有替代方案，且影响业务收入。' };
        } else {
          newDecision = { type: 'next_mr', title: '下个 MR (维护版本)', description: '功能受损但存在替代方案 (Workaround)。安排在最近的补丁版本。', reasoning: '管理员/内部用户可以等待有计划的补丁。' };
        }
      } else if (severity === 'p2') {
        // P2 Logic Refined: Check Role + Impact Area
        if (role === 'msl' && impactArea === 'response') {
          newDecision = { type: 'next_mr', title: '下个 MR (体验优化)', description: '虽是 P2，但影响一线问卷作答体验。建议在维护版本修复。', reasoning: '一线用户对填报界面的容忍度极低，以免影响作答率。' };
        } else if (role === 'admin' && impactArea === 'distribution') {
          newDecision = { type: 'next_mr', title: '下个 MR (投放保障)', description: '影响问卷分发配置效率。建议尽快修复。', reasoning: '投放周期通常紧迫，Workaround 可能很耗时。' };
        } else {
          newDecision = { type: 'next_release', title: '下个常规版本', description: '普通缺陷。放入下一个完整迭代版本中修复。', reasoning: '不值得冒热修复的风险，且不影响核心流程闭环。' };
        }
      } else if (severity === 'p3') {
        // P3 Logic Refined: Check Impact Area
        if (impactArea === 'response') {
           newDecision = { type: 'next_release', title: '下个常规版本', description: '作答端体验瑕疵，不应长期积压。', reasoning: '避免“破窗效应”影响产品口碑。' };
        } else {
           newDecision = { type: 'backlog', title: '放入需求池 (Backlog)', description: '微小瑕疵。记录在案，后续排期。', reasoning: '影响极低，资源优先给高价值需求。' };
        }
      }
    } 
    // 2. 测试环境路径 (QA/UAT)
    else {
      if (time === 'dev') {
        newDecision = { type: 'fix_now', title: '当前版本修复', description: '开发活跃期。发现的所有问题都应立即修复。', reasoning: '此时修复成本最低。' };
      } else if (time === 'freeze') {
        if (severity === 'p0' || severity === 'p1') {
          newDecision = { type: 'fix_risk', title: '修复 (需审批)', description: '代码冻结期违规。必须修复，但需进行回归测试。', reasoning: '阻断发布的问题，即使冻结也必须修。' };
        } else {
          newDecision = { type: 'defer', title: '延期 (Defer)', description: '代码冻结中。不要因为 P2/P3 破坏版本稳定性。', reasoning: '回归测试的风险大于缺陷本身的影响。' };
        }
      } else if (time === 'release') {
        if (severity === 'p0') {
          newDecision = { type: 'fix_risk', title: '停止发布 / 热修', description: 'P0 无法发布。立即回滚或准备紧急补丁。', reasoning: 'Go/No-Go 决策点失败。' };
        } else if (severity === 'p1' || severity === 'p2') {
          if (risk === 'high') {
             newDecision = { type: 'next_mr_plan', title: '带病上线 (计划 MR)', description: '修复风险太大。先上线，计划 T+3 天内发 MR 修复。', reasoning: '此时修复可能会破坏安装包或核心流程。' };
          } else {
             newDecision = { type: 'defer', title: '延期 (Defer)', description: '太晚了，无法安全修复。延期。', reasoning: '发布期间稳定性压倒一切。' };
          }
        } else {
          newDecision = { type: 'defer', title: '延期 (Defer)', description: '忽略，放入下个 Sprint。', reasoning: '噪音。' };
        }
      }
    }

    setDecision(newDecision);
    setAiAnalysis(null);
  }, [context]);

  useEffect(() => {
    calculateDecision();
  }, [calculateDecision]);

  const handleAiConsult = async () => {
    if (!decision) return;
    setIsAnalyzing(true);
    const analysis = await analyzeDefectWithAI(context, decision);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const getStatusStyle = (type?: DecisionType) => {
    switch (type) {
      case 'hotfix': return 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-200';
      case 'fix_now': return 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-200';
      case 'fix_risk': return 'bg-gradient-to-r from-orange-400 to-orange-500 text-white shadow-lg shadow-orange-200';
      case 'next_mr': return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-200';
      case 'next_mr_plan': return 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-200';
      default: return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-200';
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F5F5F7] font-sans selection:bg-blue-100">
      
      {/* Sidebar / Context Panel */}
      <aside className="w-full md:w-[360px] bg-white/70 backdrop-blur-2xl border-r border-gray-200/60 p-6 flex flex-col gap-8 overflow-y-auto h-auto md:h-screen sticky top-0 z-20">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-3 tracking-tight">
            <div className="w-9 h-9 bg-gradient-to-br from-[#007AFF] to-[#0055B3] rounded-xl shadow-lg shadow-blue-200 flex items-center justify-center text-white font-bold text-lg">
              D
            </div>
            缺陷决策助手
          </h1>
          <p className="text-xs text-gray-500 mt-2 font-medium ml-1">SaaS 产品经理智能参谋</p>
        </div>

        {/* PM Soul Questions */}
        <div className="bg-[#1C1C1E] text-white p-6 rounded-3xl shadow-xl">
          <h3 className="text-[#FFD60A] font-bold mb-4 text-xs uppercase tracking-widest flex items-center gap-2">
            <Zap size={14} className="fill-current" />
            PM 灵魂三问
          </h3>
          <ul className="space-y-5 text-sm">
            <li className="flex gap-4 items-start">
              <span className="text-xl mt-0.5">🚧</span>
              <div>
                <strong className="block text-white font-semibold">有替代方案吗? (Workaround)</strong>
                <span className="text-xs text-gray-400 leading-tight block mt-1">用户能不能绕过去把事办了？</span>
              </div>
            </li>
            <li className="flex gap-4 items-start">
              <span className="text-xl mt-0.5">🌍</span>
              <div>
                <strong className="block text-white font-semibold">影响范围多大? (Scale)</strong>
                <span className="text-xs text-gray-400 leading-tight block mt-1">是一个人还是一群人受影响？</span>
              </div>
            </li>
            <li className="flex gap-4 items-start">
              <span className="text-xl mt-0.5">💣</span>
              <div>
                <strong className="block text-white font-semibold">修复风险? (Risk)</strong>
                <span className="text-xs text-gray-400 leading-tight block mt-1">现在修这个会不会把登录搞挂了？</span>
              </div>
            </li>
          </ul>
        </div>

        <RoleMatrix />
        
        <div className="mt-auto">
          <div className="flex items-center gap-2 mb-3 px-1">
            <Activity className="w-5 h-5 text-[#007AFF]" />
            <h3 className="font-semibold text-gray-900 tracking-tight">风险决策模型</h3>
          </div>
          <RiskChart />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto">
        
        <header className="max-w-5xl mx-auto mb-10 pl-2">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">决策向导</h2>
          <p className="text-gray-500 font-medium">基于 SaaS 行业标准协议，快速制定缺陷修复计划。</p>
        </header>

        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Inputs */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* 1. Context */}
            <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100/50 space-y-6">
              <h3 className="text-xs font-bold uppercase text-gray-400 tracking-widest mb-4">1. 环境与影响</h3>
              
              <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700 ml-1">来源环境</label>
                  <div className="relative">
                    <select 
                      className="w-full appearance-none rounded-xl bg-gray-100/80 border-0 text-gray-900 py-3 px-4 pr-8 focus:ring-2 focus:ring-[#007AFF]/30 focus:bg-white transition-all font-medium text-sm"
                      value={context.source}
                      onChange={(e) => setContext({...context, source: e.target.value as any})}
                    >
                      <option value="">请选择...</option>
                      <option value="prod">生产环境 (线上)</option>
                      <option value="qa">测试环境 (QA/UAT)</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                   <label className="block text-sm font-semibold text-gray-700 ml-1">发现版本</label>
                   <input 
                      type="text"
                      placeholder="例如 v2.4.0"
                      className="w-full rounded-xl bg-gray-100/80 border-0 text-gray-900 py-3 px-4 focus:ring-2 focus:ring-[#007AFF]/30 focus:bg-white transition-all font-medium text-sm placeholder:text-gray-400"
                      value={context.foundVersion}
                      onChange={(e) => setContext({...context, foundVersion: e.target.value})}
                   />
                </div>
              </div>

              {context.source && (
                <div className="animate-fade-in space-y-6">
                  {/* Severity */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 ml-1">严重程度</label>
                    <div className="relative">
                      <select 
                        className="w-full appearance-none rounded-xl bg-gray-100/80 border-0 text-gray-900 py-3 px-4 pr-8 focus:ring-2 focus:ring-[#007AFF]/30 focus:bg-white transition-all font-medium text-sm"
                        value={context.severity}
                        onChange={(e) => setContext({...context, severity: e.target.value as any})}
                      >
                        <option value="">请选择严重级...</option>
                        <option value="p0">P0: 阻断 / 数据丢失 / 合规风险</option>
                        <option value="p1">P1: 核心功能受损 (有替代方案)</option>
                        <option value="p2">P2: 次要功能 / UI 问题</option>
                        <option value="p3">P3: 体验瑕疵 / 建议</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                        <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                      </div>
                    </div>
                  </div>

                  {/* Role & Impact Area - Show for all severities now, as logic depends on it */}
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 ml-1">受影响角色</label>
                        <div className="relative">
                            <select 
                            className="w-full appearance-none rounded-xl bg-gray-100/80 border-0 text-gray-900 py-3 px-4 pr-8 focus:ring-2 focus:ring-[#007AFF]/30 focus:bg-white transition-all font-medium text-sm"
                            value={context.role}
                            onChange={(e) => setContext({...context, role: e.target.value as any})}
                            >
                            <option value="">请选择角色...</option>
                            <option value="msl">一线代表 / MSL (移动端)</option>
                            <option value="admin">管理员 / HQ (桌面端)</option>
                            <option value="service">实施 / 运维人员</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 ml-1">功能场景</label>
                        <div className="relative">
                            <select 
                            className="w-full appearance-none rounded-xl bg-gray-100/80 border-0 text-gray-900 py-3 px-4 pr-8 focus:ring-2 focus:ring-[#007AFF]/30 focus:bg-white transition-all font-medium text-sm"
                            value={context.impactArea}
                            onChange={(e) => setContext({...context, impactArea: e.target.value as any})}
                            >
                            <option value="">请选择场景...</option>
                            <option value="distribution">问卷投放 (配置/发送)</option>
                            <option value="response">问卷作答 (填报/提交)</option>
                            <option value="analysis">问卷分析 (报表/数据)</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                            </div>
                        </div>
                    </div>
                  </div>
                </div>
              )}

               {(context.source === 'qa' && context.time === 'release') && (
                 <div className="animate-fade-in p-5 bg-[#FF9500]/10 border border-[#FF9500]/20 rounded-2xl">
                    <label className="block text-sm font-bold text-[#D47C00] mb-2 flex items-center gap-2">
                        <ShieldAlert size={16} /> 发布风险评估
                    </label>
                    <div className="relative">
                        <select 
                        className="w-full appearance-none rounded-xl bg-white border-0 text-gray-900 py-3 px-4 pr-8 focus:ring-2 focus:ring-[#FF9500]/30 transition-all font-medium text-sm"
                        value={context.risk}
                        onChange={(e) => setContext({...context, risk: e.target.value as any})}
                        >
                        <option value="">评估修复风险...</option>
                        <option value="low">低风险 (文案/配置修改)</option>
                        <option value="high">高风险 (核心逻辑/数据库变更)</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#D47C00]/80 mt-2 font-medium px-1">比起 Bug 本身，修复它是否更危险？</p>
                 </div>
              )}
            </section>

             {/* 2. Time Context (Only for QA) */}
             {context.source === 'qa' && (
              <section className="space-y-4 animate-fade-in">
                <Timeline 
                  selectedPhase={context.time} 
                  onSelect={(t) => setContext({...context, time: t})} 
                />
              </section>
             )}

          </div>

          {/* RIGHT COLUMN: Output - iOS Widget Style */}
          <div className="lg:col-span-5">
             <div className="sticky top-10">
                <h3 className="text-xs font-bold uppercase text-gray-400 tracking-widest mb-4 pl-1">决策建议</h3>
                
                <div className={`rounded-3xl p-8 transition-all duration-500 ${decision ? 'bg-white shadow-xl shadow-gray-200/50' : 'bg-gray-100/50 border-2 border-dashed border-gray-200'}`}>
                   {!decision ? (
                     <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                        <CalendarClock size={48} className="mb-4 opacity-30" strokeWidth={1.5} />
                        <p className="font-medium text-sm">请完成左侧表单以生成决策</p>
                     </div>
                   ) : (
                     <div className="animate-slide-up">
                        <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold mb-6 ${getStatusStyle(decision.type)}`}>
                           {decision.title}
                        </div>
                        
                        <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight leading-tight">{decision.type?.replace('_', ' ').toUpperCase()}</h2>
                        <p className="text-gray-600 text-lg leading-relaxed mb-8 font-medium">
                           {decision.description}
                        </p>

                        <div className="border-t border-gray-100 pt-6">
                           <div className="flex items-center gap-2 mb-2">
                              <CheckCircle2 className="text-green-500 w-5 h-5" />
                              <span className="font-semibold text-gray-800">标准协议逻辑</span>
                           </div>
                           <p className="text-sm text-gray-500 pl-7 leading-relaxed">{decision.reasoning}</p>
                        </div>

                        {/* AI Section */}
                        <div className="mt-8 pt-6 border-t border-gray-100">
                           {!aiAnalysis ? (
                              <button 
                                onClick={handleAiConsult}
                                disabled={isAnalyzing}
                                className="w-full py-4 bg-[#007AFF] hover:bg-[#0055B3] text-white rounded-2xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100"
                              >
                                 {isAnalyzing ? (
                                    <span className="animate-pulse">正在咨询高级 PM...</span>
                                 ) : (
                                    <>
                                       <BrainCircuit size={20} />
                                       咨询 AI 助手
                                    </>
                                 )}
                              </button>
                           ) : (
                              <div className="bg-indigo-50/80 rounded-2xl p-6 animate-fade-in border border-indigo-100">
                                 <div className="flex items-center gap-2 mb-3">
                                    <BrainCircuit className="text-indigo-600 w-5 h-5" />
                                    <h4 className="font-bold text-indigo-900">高级 PM 意见</h4>
                                 </div>
                                 <p className="text-sm text-indigo-800 leading-relaxed">
                                    {aiAnalysis}
                                 </p>
                                 <button onClick={() => setAiAnalysis(null)} className="text-xs text-indigo-500 mt-4 font-medium hover:text-indigo-700 transition-colors">重置分析</button>
                              </div>
                           )}
                        </div>
                     </div>
                   )}
                </div>
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;