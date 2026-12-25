# 星云有客 · 回公域一期交互原型

使用 React、TypeScript、Ant Design 5 和 ECharts 构建，采用本地模拟数据。可从「回公域」进入概览、销售分析、商品分析和数据设置。事件营销、店铺授权等菜单提供占位入口。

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
- `src/Navigation.tsx` 和 `src/navigation.css` 回公域导航与布局。
- `src/components/StoreInsight.tsx` 店铺洞察和触达转化。
- `src/pages/ProductCatalog.tsx` 和 `src/mocks/catalog.ts` 商品库、统一商品 ID 与店铺商品关联。
- `src/theme/` 蓝紫色主题及中文 Provider。
- `src/components/` 可复用业务组件与标准控件入口。
- `docs/index.html` 当前版本独立离线演示文件。

商品连带分析支持按商品 A 和商品 B 筛选。商品复购分析默认显示商品排行，勾选「展示 SKU」可查看规格明细。选择「查询指定商品」后可按商品或 SKU 查看复购指标和趋势。
