import { useMemo, useState } from 'react';
import { Button, Card, Input, Select, Space, Tabs, Typography } from 'antd';
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { AiApplication, AppStatus } from '../mocks/apps';
import { statusOptions, typeOptions } from '../mocks/apps';
import { ApplicationTable, PageHeader } from '../components';

export function Applications({ apps, onCreate, onDetails, onEdit }: { apps: AiApplication[]; onCreate: () => void; onDetails: (app: AiApplication) => void; onEdit: (app: AiApplication) => void }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AppStatus | 'all'>('all');
  const [type, setType] = useState<string>();
  const filtered = useMemo(() => apps.filter(app => (status === 'all' || app.status === status) && (!type || app.type === type) && (!search.trim() || (app.name + app.owner + app.description).toLowerCase().includes(search.trim().toLowerCase()))), [apps, search, status, type]);
  const tabs = [{ key: 'all', label: `全部应用 ${apps.length}` }, ...statusOptions.map(option => ({ key: option.value, label: `${option.label} ${apps.filter(app => app.status === option.value).length}` }))];
  return <>
    <PageHeader title="智能应用" description="创建、配置与维护企业空间中的 AI 应用。" actions={<Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>新建应用</Button>} />
    <Card className="list-card">
      <Tabs activeKey={status} items={tabs} onChange={key => setStatus(key as AppStatus | 'all')} />
      <div className="filter-row"><Space wrap><Input prefix={<SearchOutlined />} allowClear placeholder="搜索应用名称、负责人" value={search} onChange={event => setSearch(event.target.value)} className="search-input" /><Select allowClear placeholder="全部应用类型" options={typeOptions} value={type} onChange={setType} style={{ width: 160 }} /><Button icon={<ReloadOutlined />} onClick={() => { setSearch(''); setType(undefined); setStatus('all'); }}>重置</Button></Space><Typography.Text type="secondary">{filtered.length} 个应用</Typography.Text></div>
      <ApplicationTable data={filtered} onDetails={onDetails} onEdit={onEdit} />
    </Card>
  </>;
}
