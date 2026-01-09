import React from 'react';
import { Users, Stethoscope, Settings, PenTool } from 'lucide-react';

export const RoleMatrix: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2 px-1">
        <Users className="w-5 h-5 text-[#007AFF]" />
        <h3 className="font-semibold text-gray-900 tracking-tight">角色影响矩阵</h3>
      </div>
      
      <div className="grid grid-cols-1 gap-3">
        {/* MSL */}
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/40 shadow-sm hover:shadow-md transition-all group cursor-default">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-[#FF3B30]">
                <Stethoscope size={16} />
              </div>
              <h4 className="font-semibold text-gray-900">医药代表 / MSL</h4>
            </div>
            <span className="text-[10px] font-bold bg-[#FF3B30] text-white px-2 py-1 rounded-full shadow-sm shadow-red-200">极高危</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed pl-11">
            移动端用户，工作环境不稳定。对阻断性问题零容忍，无法要求他们“清缓存”。
          </p>
        </div>

        {/* Admin */}
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/40 shadow-sm hover:shadow-md transition-all cursor-default">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-[#007AFF]">
                <Settings size={16} />
              </div>
              <h4 className="font-semibold text-gray-900">问卷管理员</h4>
            </div>
            <span className="text-[10px] font-bold bg-[#007AFF] text-white px-2 py-1 rounded-full shadow-sm shadow-blue-200">高</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed pl-11">
            PC端用户。通常有替代方案 (Workaround)。比起 UI 瑕疵，更关注数据完整性。
          </p>
        </div>

        {/* Service */}
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/40 shadow-sm hover:shadow-md transition-all cursor-default">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                <PenTool size={16} />
              </div>
              <h4 className="font-semibold text-gray-900">内部实施 / Ops</h4>
            </div>
            <span className="text-[10px] font-bold bg-gray-400 text-white px-2 py-1 rounded-full shadow-sm">中</span>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed pl-11">
            技术人员。可通过数据库脚本自行修数据。对缺陷的容忍度最高。
          </p>
        </div>
      </div>
    </div>
  );
};