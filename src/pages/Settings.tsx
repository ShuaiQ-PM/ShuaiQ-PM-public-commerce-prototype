import { App, Alert, Avatar, Button, Card, Divider, Form, Input, Radio, Select, Space, Switch, Typography } from 'antd';
import { CheckCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { PageHeader, SectionCard } from '../components';
import type { FormInstance } from 'antd';

interface SettingsValues { workspace: string; description: string; timezone: string; language: string; email: string; visibility: string; notifications: boolean; weeklyReport: boolean; }
const initial: SettingsValues = { workspace: '知序科技', description: '企业 AI 服务与智能应用管理工作空间', timezone: 'Asia/Shanghai', language: 'zh-CN', email: 'admin@example.com', visibility: 'team', notifications: true, weeklyReport: false };

export function Settings({ form }: { form: FormInstance<SettingsValues> }) {
  const { message } = App.useApp();
  return <>
    <PageHeader title="空间设置" description="管理工作空间资料、使用偏好与通知配置。" actions={<><Button onClick={() => { form.resetFields(); message.info('已恢复初始设置'); }}>恢复默认</Button><Button type="primary" onClick={() => form.submit()}>保存设置</Button></>} />
    <div className="settings-layout">
      <Form layout="vertical" form={form} initialValues={initial} onFinish={() => message.success('演示设置已保存')} requiredMark={false}>
        <SectionCard title="基本资料" description="适用于整个企业工作空间">
          <Space align="center" size={14} className="settings-avatar"><Avatar size={48} shape="square" icon={<TeamOutlined />} style={{ background: '#EFEEFC', color: '#5145CD' }} /><div><Typography.Text strong>工作空间头像</Typography.Text><br/><Typography.Text type="secondary">由企业名称生成的默认头像</Typography.Text></div></Space>
          <Form.Item label="空间名称" name="workspace" rules={[{ required: true, whitespace: true, message: '请输入空间名称' }]}><Input placeholder="请输入空间名称" maxLength={32} showCount /></Form.Item>
          <Form.Item label="空间简介" name="description"><Input.TextArea rows={3} maxLength={160} showCount /></Form.Item>
          <Form.Item label="联系邮箱" name="email" rules={[{ type: 'email', message: '请输入有效邮箱地址' }]}><Input placeholder="name@example.com" /></Form.Item>
          <div className="form-two-col"><Form.Item label="时区" name="timezone"><Select options={[{ label: '中国标准时间（UTC+8）', value: 'Asia/Shanghai' }, { label: '协调世界时（UTC）', value: 'UTC' }, { label: '美国太平洋时间', value: 'America/Los_Angeles' }]} /></Form.Item><Form.Item label="界面语言" name="language"><Select options={[{ label: '简体中文', value: 'zh-CN' }, { label: 'English', value: 'en-US' }]} /></Form.Item></div>
          <Form.Item label="默认应用可见范围" name="visibility"><Radio.Group options={[{ label: '团队内可见', value: 'team' }, { label: '创建人可见', value: 'private' }]} /></Form.Item>
        </SectionCard>
        <SectionCard title="通知偏好" description="配置服务状态与报告通知" className="section-spacing">
          <div className="switch-row"><div><Typography.Text strong>服务状态通知</Typography.Text><br/><Typography.Text type="secondary">服务状态变化或额度不足时提醒管理员。</Typography.Text></div><Form.Item name="notifications" valuePropName="checked" noStyle><Switch /></Form.Item></div>
          <Divider />
          <div className="switch-row"><div><Typography.Text strong>每周使用报告</Typography.Text><br/><Typography.Text type="secondary">定期汇总模型调用量与资源使用情况。</Typography.Text></div><Form.Item name="weeklyReport" valuePropName="checked" noStyle><Switch /></Form.Item></div>
        </SectionCard>
      </Form>
      <div><Card title="当前工作空间"><Space direction="vertical" size={12}><Alert type="success" showIcon message="企业版 · 正常使用中" /><Typography.Text type="secondary">工作空间 ID</Typography.Text><Typography.Text code copyable>ws_demo_2026</Typography.Text><Typography.Text type="secondary">当前角色</Typography.Text><Space><CheckCircleOutlined style={{ color: '#047857' }} />空间管理员</Space></Space></Card></div>
    </div>
  </>;
}
