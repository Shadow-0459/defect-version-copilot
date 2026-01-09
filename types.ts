export type SourceEnv = 'prod' | 'qa' | '';
export type Severity = 'p0' | 'p1' | 'p2' | 'p3' | '';
export type UserRole = 'msl' | 'admin' | 'service' | '';
export type TimePhase = 'dev' | 'freeze' | 'release' | '';
export type RiskLevel = 'low' | 'high' | '';
export type ImpactArea = 'distribution' | 'response' | 'analysis' | '';

export interface DefectContext {
  source: SourceEnv;
  severity: Severity;
  role: UserRole;
  time: TimePhase;
  risk: RiskLevel;
  impactArea: ImpactArea;
  foundVersion: string;
}

export type DecisionType = 
  | 'hotfix' 
  | 'fix_now' 
  | 'fix_risk' 
  | 'next_mr' 
  | 'next_mr_plan' 
  | 'next_release' 
  | 'defer' 
  | 'backlog' 
  | null;

export interface DecisionResult {
  type: DecisionType;
  title: string;
  description: string;
  reasoning: string;
}

export const TIMELINE_PHASES = [
  { id: 'dev', label: '开发阶段', range: 'Day 1-7', desc: '正常迭代' },
  { id: 'freeze', label: '代码冻结', range: 'Day 8-9', desc: '仅修回归' },
  { id: 'release', label: '发布窗口', range: 'Day 10', desc: '封板上线' },
] as const;