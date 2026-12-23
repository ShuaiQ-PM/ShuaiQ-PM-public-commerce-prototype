import { useState } from 'react';
import { Alert, Button, Card, Progress, Segmented, Space, Typography } from 'antd';
import { ApiOutlined, AppstoreOutlined, CheckCircleOutlined, ClockCircleOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons';
import { ApplicationTable, MetricCard, PageHeader, SectionCard } from '../components';
import type { AiApplication } from '../mocks/apps';
import { colors } from '../theme/indigo';

const trendData = {
  week: [510, 715, 690, 982, 856, 1238, 1491],
  month: [3102, 5287, 6428, 9863],
};
const chartLabels = {
  week: ['12/17', '12/18', '12/19', '12/20', '12/21', '12/22', '12/23'],
  month: ['第 1 周', '第 2 周', '第 3 周', '第 4 周'],
};

/** A lightweight dashboard data visualization built from official Ant Design Progress controls. */
function UsageTrend({ period }: { period: 'week' | 'month' }) {
  const values = trendData[period];
  const max = period === 'week' ? 1500 : 10000;
  return <div className="usage-trend">{values.map((value, i) => <div className="trend-row" key={chartLabels[period][i]}><Typography.Text type="secondary" className="trend-date">{chartLabels[period][i]}</Typography.Text><Progress percent={value / max * 100} showInfo={false} size={{ height: 11 }} strokeColor={i === values.length - 1 ? colors.primary : colors.accentMuted} trailColor="#F1F2F7" /><Typography.Text className="trend-number">{value.toLocaleString('zh-CN')}</Typography.Text></div>)}</div>;
}

export function Dashboard({ apps, onCreate, onDetails, onManage, onSettings }: { apps: AiApplication[]; onCreate: () => void; onDetails: (app: AiApplication) => void; onManage: () => void; onSettings: () => void }) {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const weeks = period === 'week';
  return <>
    <PageHeader title="工作台概览" description="欢迎回来，林宇。查看 AI 应用与服务运行情况。" actions={<><Segmented value={period} options={[{ label: '最近 7 天', value: 'week' }, { label: '最近 30 天', value: 'month' }]} onChange={setPeriod} /><Button icon={<PlusOutlined />} type="primary" onClick={onCreate}>新建应用</Button></>} />
    <div className="metric-grid">
      <MetricCard title="运行中的应用" value={apps.filter(app => app.status === 'active').length} suffix="个" icon={<AppstoreOutlined />} trend="2" caption="本周新增" />
      <MetricCard title="模型调用量" value={weeks ? '6,482' : '24,680'} icon={<ApiOutlined />} trend="12.6%" />
      <MetricCard title="平均响应时间" value={weeks ? '1.24' : '1.36'} suffix="秒" icon={<ClockCircleOutlined />} trend="0.18s" direction="down" />
      <MetricCard title="请求成功率" value={weeks ? '99.8' : '99.7'} suffix="%" icon={<CheckCircleOutlined />} caption="服务运行正常" />
    </div>
    <div className="dashboard-grid">
      <SectionCard title="模型调用趋势" description="AI 服务请求量" extra={<Typography.Text type="secondary" className="small-text">{weeks ? '12 月 17 日 – 23 日' : '最近 30 天'}</Typography.Text>}>
        <UsageTrend period={period} />
      </SectionCard>
      <SectionCard title="服务运行状态" description="资源使用与套餐额度" extra={<Button type="link" onClick={onSettings}>管理 <RightOutlined /></Button>}>
        <Alert type="success" showIcon message="全部服务正常运行" />
        <div className="quota-panel">
          <div><div className="quota-label"><Typography.Text>模型调用额度</Typography.Text><Typography.Text strong>24,680 / 40,000 次</Typography.Text></div><Progress percent={62} strokeColor={colors.primary} /></div>
          <div><div className="quota-label"><Typography.Text>知识库存储</Typography.Text><Typography.Text strong>3.6 / 10 GB</Typography.Text></div><Progress percent={36} strokeColor={colors.accentMuted} /></div>
        </div>
        <Typography.Text type="secondary" className="small-text">本月调用额度将在 1 月 1 日重置</Typography.Text>
      </SectionCard>
    </div>
    <Card className="table-card" title={<div className="section-title">最近更新的应用<small>查看应用运行状态及使用情况</small></div>} extra={<Button onClick={onManage}>管理应用 <RightOutlined /></Button>}>
      <ApplicationTable data={apps.slice(0, 5)} compact onDetails={onDetails} />
    </Card>
  </>;
}
