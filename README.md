# 公域运营系统交互原型

基于 Indigo SaaS Kit、React、TypeScript、Ant Design 5 和 ECharts 的独立前端原型，使用本地模拟数据演示公域运营系统的 15 张经营分析报表、淘宝、京东、抖店独立事件营销场景与计划管理，以及店铺管理和数据设置。

## 快速预览

GitHub Pages 预览地址（仓库 Pages 发布完成后可访问）：https://shuaiq-pm.github.io/ShuaiQ-PM-public-commerce-prototype/

将 `docs/index.html` 下载到本地后直接用浏览器打开，支持离线演示。地址末尾添加 `?review=1` 可进入评审模式，体验角色模拟、需求标注及模拟 T+1 发布。

## 本地开发

需要 Node.js 20.19+ 或 22.12+。

```bash
npm ci
npm run dev
```

浏览器打开 Vite 输出的本地地址。通过以下命令进行类型检查及构建。

```bash
npm run typecheck
npm run build
```

构建产物为 `dist/index.html`，包含 React、Ant Design、ECharts、模拟数据和样式，可独立打开。`docs/index.html` 是当前版本的已构建演示快照。

## 源码结构

- `src/main.tsx` 应用启动和离线资源加载。
- `src/adapter.tsx` 连接 Ant Design 业务组件和模拟报表交互。
- `src/report-engine.js` 模拟订单数据、客户和商品指标、报表筛选、配置及 Excel 导出。
- `src/report-theme.css` 报表布局、统一导航和 Indigo 主题适配。
- `src/EventMarketing.tsx`、`src/mocks/events.ts` 和 `src/event-marketing.css` 事件营销模块的界面、模拟场景、计划和执行数据。
- `src/MarketingPlanEditor.tsx` 营销计划完整配置表单及短信模板预览。
- `src/theme/` 蓝紫色主题及中文 Provider。
- `src/components/` 可复用业务组件与标准控件入口。
- `docs/index.html` 当前版本独立离线演示文件。

配置发布、店铺授权、报表数据、营销计划草稿、执行记录与权限均为本地模拟逻辑。项目用于产品评审和前端交互演示。
