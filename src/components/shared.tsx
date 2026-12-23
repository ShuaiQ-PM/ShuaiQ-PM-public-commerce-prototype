import type { ReactNode } from 'react';
import { Avatar, Card, Space, Statistic, Tag, Typography } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, MessageOutlined, BookOutlined, FileTextOutlined, DeploymentUnitOutlined } from '@ant-design/icons';
import type { AiApplication, AppStatus } from '../mocks/apps';
import { colors } from '../theme/indigo';

export function PageHeader({ title, description, actions, titleLevel = 3 }: { title: string; description?: string; actions?: ReactNode; titleLevel?: 1 | 3 }) {
  return <div className="page-heading"><div><Typography.Title level={titleLevel}>{title}</Typography.Title>{description && <Typography.Text type="secondary">{description}</Typography.Text>}</div>{actions && <Space wrap>{actions}</Space>}</div>;
}

export function SectionCard({ title, description, extra, children, className }: { title: ReactNode; description?: string; extra?: ReactNode; children: ReactNode; className?: string }) {
  return <Card className={className} title={<div className="section-title"><span>{title}</span>{description && <small>{description}</small>}</div>} extra={extra}>{children}</Card>;
}

const statusMeta = {
  active: { label: '运行中', color: '#047857', bg: '#ECFDF5', border: '#A7F3D0' },
  review: { label: '待审核', color: '#C2410C', bg: '#FFF7ED', border: '#FED7AA' },
  draft: { label: '草稿', color: '#475569', bg: '#F1F5F9', border: '#CBD5E1' },
  paused: { label: '已暂停', color: '#62677F', bg: '#F1F2F7', border: '#D9DBE6' },
};

export function StatusTag({ status }: { status: AppStatus }) {
  const meta = statusMeta[status];
  return <Tag style={{ color: meta.color, background: meta.bg, borderColor: meta.border, borderRadius: 999, marginInlineEnd: 0, paddingInline: 8 }}><span className="status-dot" />{meta.label}</Tag>;
}

export function ApplicationIdentity({ app }: { app: Pick<AiApplication, 'name' | 'type'> }) {
  const icons = { '对话助手': <MessageOutlined />, '知识库问答': <BookOutlined />, '内容创作': <FileTextOutlined />, '自动化工作流': <DeploymentUnitOutlined /> };
  return <Space size={10}><Avatar shape="square" size={36} icon={icons[app.type]} style={{ background: colors.primarySoft, color: colors.primary }} /><div className="app-identity"><Typography.Text strong>{app.name}</Typography.Text><Typography.Text type="secondary" className="small-text">{app.type}</Typography.Text></div></Space>;
}

export function MetricCard({ title, value, icon, suffix, trend, direction = 'up', caption = '较上周期', className }: { title: ReactNode; value: number | string; icon?: ReactNode; suffix?: string; trend?: string; direction?: 'up' | 'down'; caption?: ReactNode; className?: string }) {
  return <Card className={`metric-card ${className || ''}`}><div className="metric-label"><Typography.Text type="secondary">{title}</Typography.Text>{icon && <span className="metric-icon">{icon}</span>}</div><Statistic value={value} suffix={suffix} valueStyle={{ fontWeight: 600, letterSpacing: '-0.04em' }} />{caption !== null && <div className="metric-caption">{trend && <span className="positive">{direction === 'up' ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {trend}</span>}<Typography.Text type="secondary">{caption}</Typography.Text></div>}</Card>;
}
