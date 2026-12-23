export type AppStatus = 'active' | 'review' | 'draft' | 'paused';
export type AppType = '对话助手' | '知识库问答' | '内容创作' | '自动化工作流';
export type Model = '高级模型' | '标准模型' | '轻量模型';
export interface AiApplication {
  id: string;
  name: string;
  type: AppType;
  model: Model;
  status: AppStatus;
  calls: number;
  updated: string;
  owner: string;
  description: string;
}

export const typeOptions = ['对话助手', '知识库问答', '内容创作', '自动化工作流'].map(value => ({ value, label: value }));
export const modelOptions = ['高级模型', '标准模型', '轻量模型'].map(value => ({ value, label: value }));
export const statusOptions = [
  { value: 'active', label: '运行中' }, { value: 'review', label: '待审核' },
  { value: 'draft', label: '草稿' }, { value: 'paused', label: '已暂停' },
];

export const initialApps: AiApplication[] = [
  { id: 'app-01', name: '智能客服助手', type: '对话助手', model: '高级模型', status: 'active', calls: 8426, updated: '2026-12-23', owner: '林宇', description: '面向网站咨询用户，自动回答常见问题并收集服务诉求。' },
  { id: 'app-02', name: '企业知识问答', type: '知识库问答', model: '标准模型', status: 'active', calls: 6215, updated: '2026-12-22', owner: '陈敏', description: '基于企业内部文档提供知识检索和问答服务。' },
  { id: 'app-03', name: '营销文案生成', type: '内容创作', model: '标准模型', status: 'active', calls: 3087, updated: '2026-12-21', owner: '王欣', description: '生成产品介绍、活动文案与社交媒体内容。' },
  { id: 'app-04', name: '销售跟进助手', type: '自动化工作流', model: '高级模型', status: 'review', calls: 1259, updated: '2026-12-20', owner: '林宇', description: '分析销售线索并生成跟进建议。' },
  { id: 'app-05', name: '内部培训助手', type: '对话助手', model: '轻量模型', status: 'draft', calls: 0, updated: '2026-12-19', owner: '陈敏', description: '帮助新员工了解组织制度与入职流程。' },
  { id: 'app-06', name: '合同审核助手', type: '知识库问答', model: '高级模型', status: 'paused', calls: 482, updated: '2026-12-18', owner: '赵宁', description: '协助识别合同中的关键条款与潜在风险。' },
  { id: 'app-07', name: '运营分析助手', type: '自动化工作流', model: '标准模型', status: 'active', calls: 2981, updated: '2026-12-17', owner: '王欣', description: '汇总运营数据，生成日常业务洞察。' },
];

export const number = (value: number) => value.toLocaleString('zh-CN');
