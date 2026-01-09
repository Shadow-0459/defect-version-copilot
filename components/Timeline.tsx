import React from 'react';
import { TIMELINE_PHASES, TimePhase } from '../types';
import { Clock } from 'lucide-react';

interface TimelineProps {
  selectedPhase: TimePhase;
  onSelect: (phase: TimePhase) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ selectedPhase, onSelect }) => {
  return (
    <div className="w-full bg-white/60 backdrop-blur-xl p-6 rounded-3xl border border-white/20 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-blue-500/10 rounded-full">
            <Clock className="w-4 h-4 text-[#007AFF]" />
        </div>
        <h3 className="font-semibold text-gray-900 tracking-tight">Sprint 时间轴上下文</h3>
      </div>
      
      <div className="relative px-2">
        {/* Progress Bar Background */}
        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 rounded-full z-0" />

        <div className="flex justify-between relative z-10">
          {TIMELINE_PHASES.map((phase) => {
            const isActive = selectedPhase === phase.id;
            
            // Apple style colors
            let activeColor = 'bg-[#007AFF] ring-4 ring-blue-100'; // Blue for Dev
            if (phase.id === 'freeze') activeColor = 'bg-[#FF9500] ring-4 ring-orange-100'; // Orange for Freeze
            if (phase.id === 'release') activeColor = 'bg-[#FF3B30] ring-4 ring-red-100'; // Red for Release

            const dotClass = isActive 
                ? `${activeColor} scale-110 border-white` 
                : 'bg-white border-gray-300 scale-100 hover:scale-105';

            return (
              <button
                key={phase.id}
                onClick={() => onSelect(phase.id as TimePhase)}
                className="flex flex-col items-center group focus:outline-none"
              >
                <div className={`w-5 h-5 rounded-full border-2 shadow-sm mb-3 transition-all duration-300 ease-out z-10 ${dotClass}`} />
                
                <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">{phase.range}</span>
                <span className={`text-xs font-semibold transition-colors ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>{phase.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Info Box - Apple Notification Style */}
      {selectedPhase && (
        <div className="mt-6 p-4 bg-gray-50/80 rounded-2xl text-sm text-gray-600 animate-fade-in border border-gray-100">
          {selectedPhase === 'dev' && <p><strong className="text-gray-900">开发阶段:</strong> 修复门槛低。如果是 Bug，直接在当前版本修复。</p>}
          {selectedPhase === 'freeze' && <p><strong className="text-gray-900">代码冻结:</strong> 门槛高。仅允许修复 P0/P1 阻断问题。回归测试是关键。</p>}
          {selectedPhase === 'release' && <p><strong className="text-gray-900">发布窗口:</strong> 极高门槛。仅考虑热修复 (Hotfix) 或回滚。其他一律延期。</p>}
        </div>
      )}
    </div>
  );
};