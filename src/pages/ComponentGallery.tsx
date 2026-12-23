import { useState } from 'react';
import { App, Alert, Avatar, Badge, Button, Card, Checkbox, DatePicker, Descriptions, Divider, Drawer, Dropdown, Empty, Form, Input, InputNumber, Modal, Pagination, Popconfirm, Progress, Radio, Select, Segmented, Skeleton, Slider, Space, Steps, Switch, Table, Tabs, Tag, Tooltip, Typography } from 'antd';
import { BellOutlined, CheckOutlined, CopyOutlined, DeleteOutlined, DownloadOutlined, FileTextOutlined, MoreOutlined, PlusOutlined, SearchOutlined, SettingOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { PageHeader, SectionCard, StatusTag } from '../components';
import { colors } from '../theme/indigo';

const roles = ['空间管理员', '开发者', '普通成员'].map(value => ({ label: value, value }));
const tokenRows = [
  ['品牌主色', 'primary'], ['主色悬停', 'primaryHover'], ['蓝紫强调', 'accent'], ['蓝紫辅助', 'accentMuted'],
  ['浅紫底色', 'primarySoft'], ['导航选中', 'navSelected'], ['浅色导航', 'nav'], ['页面背景', 'page'],
  ['内容容器', 'surface'], ['中性浅底', 'muted'], ['分割边框', 'border'], ['一级文字', 'ink'],
  ['二级文字', 'secondary'], ['辅助文字', 'tertiary'], ['成功状态', 'success'], ['警告状态', 'warning'], ['错误状态', 'error'], ['信息状态', 'info'],
] as const;

function BasicComponents() {
  const { message } = App.useApp();
  return <div className="gallery-grid">
    <SectionCard title="按钮 Button" description="常见业务操作与交互状态">
      <div className="demo-stack"><Space wrap><Button type="primary" icon={<PlusOutlined />}>新建应用</Button><Button>次要操作</Button><Button type="dashed">虚线按钮</Button><Button type="link">文字链接</Button></Space><Space wrap><Button type="primary" loading>处理中</Button><Button disabled>禁用操作</Button><Button danger icon={<DeleteOutlined />}>删除</Button><Button icon={<DownloadOutlined />}>导出</Button></Space><Space wrap><Button size="small">小尺寸</Button><Button>标准尺寸</Button><Button size="large">大尺寸</Button><Tooltip title="更多设置"><Button icon={<SettingOutlined />} aria-label="更多设置" /></Tooltip></Space></div>
    </SectionCard>
    <SectionCard title="选项切换与导航" description="Tabs / Segmented / Dropdown">
      <div className="demo-stack"><Segmented options={['日视图', '周视图', '月视图']} defaultValue="周视图" /><Tabs defaultActiveKey="all" items={[{ key: 'all', label: '全部应用', children: <Typography.Text type="secondary">显示全部应用</Typography.Text> }, { key: 'active', label: '运行中', children: <Typography.Text type="secondary">显示运行中的应用</Typography.Text> }, { key: 'draft', label: '草稿', children: <Typography.Text type="secondary">显示草稿应用</Typography.Text> }]} /><Space wrap><Dropdown menu={{ items: [{ key: 'copy', label: '复制应用', icon: <CopyOutlined /> }, { key: 'export', label: '导出数据', icon: <DownloadOutlined /> }], onClick: ({ key }) => message.success(key === 'copy' ? '演示：已复制' : '演示：已导出') }}><Button icon={<MoreOutlined />}>更多操作</Button></Dropdown><Pagination total={50} defaultCurrent={1} defaultPageSize={10} size="small" /></Space></div>
    </SectionCard>
    <SectionCard title="状态标签与徽标" description="统一语义化颜色与状态文案">
      <div className="demo-stack"><Space wrap><StatusTag status="active" /><StatusTag status="review" /><StatusTag status="draft" /><StatusTag status="paused" /></Space><Space wrap><Tag color="processing">处理中</Tag><Tag color="success">已完成</Tag><Tag color="warning">需确认</Tag><Tag color="error">失败</Tag><Tag color="default">未启用</Tag></Space><Space size={20}><Badge count={3}><Avatar shape="square" icon={<BellOutlined />} /></Badge><Badge status="success" text="在线" /><Badge status="default" text="离线" /><Badge status="processing" text="同步中" /></Space></div>
    </SectionCard>
    <SectionCard title="头像与进度" description="人员、资源与步骤状态">
      <div className="demo-stack"><Space><Avatar style={{ background: colors.primarySoft, color: colors.primary }}>林</Avatar><Avatar shape="square" icon={<UserOutlined />} /><Avatar.Group max={{ count: 3 }}><Avatar>陈</Avatar><Avatar>王</Avatar><Avatar>赵</Avatar><Avatar>李</Avatar></Avatar.Group></Space><Progress percent={62} /><Progress percent={100} status="success" /><Steps size="small" current={1} items={[{ title: '基本信息' }, { title: '能力配置' }, { title: '发布' }]} /></div>
    </SectionCard>
  </div>;
}

function FormComponents() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  return <div className="gallery-grid">
    <SectionCard title="输入框 Input" description="文本、搜索、密码与多行输入">
      <div className="demo-stack"><Input placeholder="请输入应用名称" allowClear /><Input placeholder="搜索应用" prefix={<SearchOutlined />} allowClear /><Input.Password placeholder="请输入密码" /><Input defaultValue="不可编辑内容" disabled /><Input status="error" defaultValue="格式不正确" /><Input.TextArea rows={3} maxLength={150} showCount placeholder="请输入应用说明" /></div>
    </SectionCard>
    <SectionCard title="下拉框与日期选择" description="Select / DatePicker / InputNumber">
      <div className="demo-stack"><Select placeholder="请选择角色" options={roles} showSearch allowClear /><Select mode="multiple" defaultValue={['开发者', '普通成员']} options={roles} placeholder="多选角色" allowClear /><DatePicker style={{ width: '100%' }} defaultValue={dayjs('2026-12-23')} /><DatePicker.RangePicker style={{ width: '100%' }} defaultValue={[dayjs('2026-12-17'), dayjs('2026-12-23')]} /><InputNumber min={1} max={100} defaultValue={10} style={{ width: '100%' }} addonAfter="个" /></div>
    </SectionCard>
    <SectionCard title="单选、多选与开关" description="Radio / Checkbox / Switch / Slider">
      <div className="demo-stack"><Radio.Group defaultValue="team" options={[{ label: '团队内可见', value: 'team' }, { label: '仅自己可见', value: 'private' }]} /><Checkbox.Group defaultValue={['service']} options={[{ label: '服务通知', value: 'service' }, { label: '邮件报告', value: 'email' }, { label: '额度提醒', value: 'quota' }]} /><Space><Switch defaultChecked /><span>启用通知</span><Switch disabled /></Space><Slider defaultValue={65} tooltip={{ formatter: value => `${value}%` }} /></div>
    </SectionCard>
    <SectionCard title="表单验证 Form" description="输入校验、提交与重置">
      <Form form={form} layout="vertical" onFinish={() => message.success('演示表单已提交')}><Form.Item label="成员邮箱" name="email" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '邮箱格式不正确' }]}><Input placeholder="name@example.com" /></Form.Item><Form.Item label="分配角色" name="role" rules={[{ required: true, message: '请选择角色' }]}><Select placeholder="请选择" options={roles} /></Form.Item><Form.Item><Space><Button type="primary" htmlType="submit">提交</Button><Button onClick={() => form.resetFields()}>重置</Button></Space></Form.Item></Form>
    </SectionCard>
  </div>;
}

function DataComponents() {
  const rows = [{ key: '1', name: '智能客服助手', type: '对话助手', count: 8426, status: 'active' as const }, { key: '2', name: '销售跟进助手', type: '自动化工作流', count: 1259, status: 'review' as const }, { key: '3', name: '内部培训助手', type: '对话助手', count: 0, status: 'draft' as const }];
  return <div className="gallery-grid">
    <SectionCard title="数据表格 Table" description="原生列排序、行选择和分页" className="gallery-wide"><Table dataSource={rows} rowSelection={{}} pagination={{ pageSize: 2 }} size="middle" scroll={{ x: 540 }} columns={[{ title: '应用名称', dataIndex: 'name' }, { title: '应用类型', dataIndex: 'type' }, { title: '调用次数', dataIndex: 'count', sorter: (a, b) => a.count - b.count }, { title: '状态', dataIndex: 'status', render: value => <StatusTag status={value} /> }]} /></SectionCard>
    <SectionCard title="描述列表 Descriptions" description="信息详情与属性字段"><Descriptions layout="vertical" size="small" column={2} items={[{ key: '1', label: '应用名称', children: '智能客服助手' }, { key: '2', label: '负责人', children: '林宇' }, { key: '3', label: '模型', children: '高级模型' }, { key: '4', label: '状态', children: <StatusTag status="active" /> }]} /></SectionCard>
    <SectionCard title="空状态与加载状态" description="Empty / Skeleton"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无相关记录" /><Divider /><Skeleton active avatar paragraph={{ rows: 2 }} /></SectionCard>
  </div>;
}

function FeedbackComponents() {
  const { message, notification } = App.useApp();
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  return <div className="gallery-grid">
    <SectionCard title="反馈提示 Alert" description="业务状态和异常反馈"><Space direction="vertical" size={10} style={{ width: '100%' }}><Alert type="success" showIcon message="操作成功" description="应用配置已保存。" /><Alert type="info" showIcon message="信息提示" description="本月剩余额度 38%。" /><Alert type="warning" showIcon message="需要确认" description="发布前请完成权限审核。" /><Alert type="error" showIcon message="请求失败" description="请检查配置后重试。" /></Space></SectionCard>
    <SectionCard title="弹窗与抽屉" description="Modal / Drawer / Popconfirm"><Space direction="vertical" size={16}><Button type="primary" onClick={() => setModal(true)}>打开弹窗</Button><Button onClick={() => setDrawer(true)}>打开右侧抽屉</Button><Popconfirm title="确认暂停应用？" description="演示中的应用不会对真实数据产生影响。" onConfirm={() => message.success('已确认暂停')}><Button danger>确认操作</Button></Popconfirm><Space wrap><Button onClick={() => message.success('操作成功')}>消息提示</Button><Button onClick={() => notification.info({ message: '系统消息', description: '新一期使用报告已生成。' })}>通知</Button><Tooltip title="悬停可查看说明"><Button>悬停说明</Button></Tooltip></Space></Space></SectionCard>
    <Modal title="新建确认" open={modal} onCancel={() => setModal(false)} onOk={() => { setModal(false); message.success('已确认'); }}><Typography.Paragraph>确认创建新的演示应用？</Typography.Paragraph><Alert type="info" showIcon message="示例操作仅影响当前页面。" /></Modal>
    <Drawer title="应用详情示例" open={drawer} onClose={() => setDrawer(false)} width={440} extra={<Button type="primary" onClick={() => setDrawer(false)}>完成</Button>}><Descriptions column={1} items={[{ key: '1', label: '应用名称', children: '智能客服助手' }, { key: '2', label: '运行状态', children: <StatusTag status="active" /> }, { key: '3', label: '调用次数', children: '8,426' }]} /><Divider /><Typography.Text type="secondary">在实际应用中，抽屉可承载详情浏览与轻量编辑。</Typography.Text></Drawer>
  </div>;
}

function DesignTokens() {
  return <>
    <Card title="主题色与语义色" className="token-card"><div className="token-grid">{tokenRows.map(([label, key]) => <div key={key} className="token-swatch"><div className="swatch-color" style={{ background: colors[key] }} /><div><Typography.Text strong>{label}</Typography.Text><Typography.Text className="swatch-hex" copyable={{ text: colors[key], tooltips: ['复制色值', '已复制'] }}>{colors[key]}</Typography.Text></div></div>)}</div></Card>
    <div className="gallery-grid section-spacing"><SectionCard title="排版与尺度"><div className="type-demo"><Typography.Title level={3}>页面标题 20px</Typography.Title><Typography.Title level={4}>模块标题 16px</Typography.Title><Typography.Text>正文 / 表单 / 表格 14px</Typography.Text><Typography.Text type="secondary" className="small-text">辅助说明与标签 12px</Typography.Text></div><Divider /><Space wrap><Tag>4px</Tag><Tag>8px</Tag><Tag>12px</Tag><Tag>16px</Tag><Tag>24px</Tag><Tag>32px</Tag></Space></SectionCard><SectionCard title="复用方式"><Typography.Paragraph>在应用根节点使用 SaasProvider。页面中的 Ant Design 组件将继承同一套颜色、圆角、间距与交互主题。</Typography.Paragraph><Typography.Paragraph code copyable={{ text: '<SaasProvider><Button type="primary">新建应用</Button></SaasProvider>' }}>{'<SaasProvider>…</SaasProvider>'}</Typography.Paragraph><Typography.Text type="secondary">主题文件：src/theme/indigo.ts</Typography.Text></SectionCard></div>
  </>;
}

export function ComponentGallery() {
  return <><PageHeader title="组件库" description="基于 Ant Design 5 的可复用控件与靛序主题。" actions={<Tag color="purple">Ant Design 5.29.3</Tag>} /><Card className="gallery-nav-card" bordered={false}><Tabs defaultActiveKey="basic" items={[{ key: 'basic', label: '基础组件', children: <BasicComponents /> }, { key: 'forms', label: '表单组件', children: <FormComponents /> }, { key: 'data', label: '数据展示', children: <DataComponents /> }, { key: 'feedback', label: '反馈组件', children: <FeedbackComponents /> }, { key: 'tokens', label: '设计变量', children: <DesignTokens /> }]} /></Card></>;
}
