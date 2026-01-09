import { GoogleGenAI } from "@google/genai";
import { DefectContext, DecisionResult } from "../types";

// Helper to get formatted date
const getToday = () => new Date().toISOString().split('T')[0];

export const analyzeDefectWithAI = async (
  context: DefectContext, 
  currentDecision: DecisionResult | null
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "未配置 API Key，无法获取 AI 分析。";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const impactMap: Record<string, string> = {
      'distribution': '问卷投放 (配置/发送)',
      'response': '问卷作答 (填报/提交)',
      'analysis': '问卷分析 (报表/数据)'
    };

    // Translated prompt to ensure Chinese response
    const prompt = `
      你是一位医药 CRM SaaS 领域的资深产品总监和发布经理。
      请分析以下缺陷场景并给出战略性建议。
      
      上下文信息:
      - 当前日期: ${getToday()}
      - 发现环境: ${context.source === 'prod' ? '生产环境 (线上)' : '测试环境 (QA/UAT)'}
      - 严重程度: ${context.severity.toUpperCase()}
      - 影响角色: ${context.role ? context.role.toUpperCase() : '通用'}
      - 功能场景: ${impactMap[context.impactArea] || '未指定'}
      - Sprint 阶段: ${context.time.toUpperCase()}
      - 技术风险: ${context.risk.toUpperCase()}
      - 问题版本: ${context.foundVersion || '未知'}

      自动化规则引擎建议: "${currentDecision?.title}" (${currentDecision?.description})。

      请提供一段 2-3 句的“资深 PM 建议” (请使用中文回答):
      1. 验证规则引擎的判断是否合理，是否存在盲点。
      2. 特别考虑“医药合规”因素 (MSL/销售代表是核心用户，合规风险零容忍)。
      3. 如果是 P2/P3 问题，结合功能场景（如作答端的体验优于后台分析）给出权衡建议。
      4. 语气专业、简洁、果断。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });

    return response.text || "暂无分析生成。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "暂时无法生成 AI 分析，请稍后再试。";
  }
};