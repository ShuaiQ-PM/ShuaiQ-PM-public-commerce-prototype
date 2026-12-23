import { Avatar, Button, Space, Table, Typography } from 'antd';
import type { TableProps } from 'antd';
import type { AiApplication } from '../mocks/apps';
import { number } from '../mocks/apps';
import { ApplicationIdentity, StatusTag } from './shared';

export function ApplicationTable({ data, onDetails, onEdit, compact = false }: { data: AiApplication[]; onDetails: (app: AiApplication) => void; onEdit?: (app: AiApplication) => void; compact?: boolean }) {
  const columns: TableProps<AiApplication>['columns'] = [
    { title: '应用名称', dataIndex: 'name', width: 220, render: (_, app) => <ApplicationIdentity app={app} /> },
    { title: '运行状态', dataIndex: 'status', width: 105, render: value => <StatusTag status={value} /> },
    { title: '使用模型', dataIndex: 'model', width: 110 },
    { title: '调用次数', dataIndex: 'calls', width: 111, align: 'right', sorter: (a, b) => a.calls - b.calls, render: value => <Typography.Text className="tabular">{value ? number(value) : '—'}</Typography.Text> },
    ...(!compact ? [{ title: '负责人', dataIndex: 'owner', width: 100, render: (value: string) => <Space size={6}><Avatar size="small" style={{ background: '#EFEEFC', color: '#5145CD' }}>{value.slice(0, 1)}</Avatar>{value}</Space> }] : []),
    { title: '最近更新', dataIndex: 'updated', width: 124 },
    { title: '操作', key: 'action', width: compact ? 90 : 136, render: (_, app) => <Space size={0}><Button type="link" size="small" onClick={() => onDetails(app)}>详情</Button>{onEdit && <Button type="link" size="small" onClick={() => onEdit(app)}>编辑</Button>}</Space> },
  ];
  return <Table rowKey="id" columns={columns} dataSource={data} scroll={{ x: compact ? 750 : 900 }} pagination={compact ? false : { defaultPageSize: 5, showSizeChanger: true, pageSizeOptions: [5, 10, 20], showTotal: total => `共 ${total} 项` }} />;
}
