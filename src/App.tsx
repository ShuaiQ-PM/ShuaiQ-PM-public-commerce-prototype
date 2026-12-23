import { useEffect, useState } from 'react';
import { App as AntApp, Avatar, Badge, Breadcrumb, Button, Descriptions, Drawer, Dropdown, Form, Layout, Menu, Progress, Space, Tag, Typography } from 'antd';
import { AppstoreOutlined, BellOutlined, CodeSandboxOutlined, DashboardOutlined, DownOutlined, EditOutlined, HomeOutlined, MenuFoldOutlined, MenuUnfoldOutlined, QuestionCircleOutlined, SettingOutlined, TeamOutlined } from '@ant-design/icons';
import { ApplicationEditor, SaasProvider, StatusTag } from './components';
import type { ApplicationValues } from './components/ApplicationEditor';
import type { AiApplication } from './mocks/apps';
import { initialApps, number } from './mocks/apps';
import { Dashboard } from './pages/Dashboard';
import { Applications } from './pages/Applications';
import { ComponentGallery } from './pages/ComponentGallery';
import { Settings } from './pages/Settings';
import { colors } from './theme/indigo';

const pageLabels = { dashboard: '工作台概览', apps: '智能应用', settings: '空间设置', components: '组件库' } as const;
type PageKey = keyof typeof pageLabels;
const isPage = (value: string): value is PageKey => Object.hasOwn(pageLabels, value);
const getPage = (): PageKey => { const value = window.location.hash.slice(1); return isPage(value) ? value : 'dashboard'; };

function Workspace() {
  const [page, setPage] = useState<PageKey>(getPage);
  const [collapsed, setCollapsed] = useState(false);
  const [apps, setApps] = useState<AiApplication[]>(initialApps);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AiApplication>();
  const [detailId, setDetailId] = useState<string>();
  const [settingsForm] = Form.useForm();
  const { message } = AntApp.useApp();
  const detailApp = apps.find(app => app.id === detailId);

  useEffect(() => {
    const handleRoute = () => { setPage(getPage()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', handleRoute);
    return () => window.removeEventListener('hashchange', handleRoute);
  }, []);
  const navigate = (key: PageKey) => { window.location.hash = key; setPage(key); window.scrollTo(0, 0); };
  const create = () => { setEditingApp(undefined); setEditorOpen(true); };
  const edit = (app: AiApplication) => { setDetailId(undefined); setEditingApp(app); setEditorOpen(true); };
  const details = (app: AiApplication) => setDetailId(app.id);
  const save = (values: ApplicationValues, id?: string) => {
    const appValues = { ...values, name: values.name.trim(), description: values.description || '' };
    if (id) {
      setApps(previous => previous.map(app => app.id === id ? { ...app, ...appValues, updated: '刚刚' } : app));
      message.success('应用已更新');
    } else {
      setApps(previous => [{ ...appValues, id: `demo-${Date.now()}`, status: 'draft', calls: 0, owner: '林宇', updated: '刚刚' }, ...previous]);
      message.success('应用已创建为草稿');
    }
    setEditorOpen(false);
  };

  const menuItems = [
    { type: 'group' as const, label: '工作空间', children: [
      { key: 'dashboard', label: '工作台概览', icon: <DashboardOutlined /> },
      { key: 'apps', label: '智能应用', icon: <AppstoreOutlined /> },
      { key: 'settings', label: '空间设置', icon: <SettingOutlined /> },
    ] },
    { type: 'group' as const, label: '设计系统', children: [
      { key: 'components', label: '组件库', icon: <CodeSandboxOutlined /> },
    ] },
  ];
  return <Layout className="saas-layout">
    <Layout.Sider theme="light" width={224} collapsedWidth={72} collapsed={collapsed} breakpoint="lg" onBreakpoint={setCollapsed} className="saas-sidebar">
      <div className="sidebar-inner">
        <div className="brand"><span className="brand-logo"><CodeSandboxOutlined /></span>{!collapsed && <span>知序 AI<small>企业工作空间</small></span>}</div>
        {!collapsed && <Dropdown menu={{ items: [{ key: 'current', label: '知序科技 · 当前空间', icon: <TeamOutlined /> }, { key: 'settings', label: '空间设置', icon: <SettingOutlined /> }], onClick: ({ key }) => key === 'settings' && navigate('settings') }} trigger={['click']}><Button className="workspace-selector"><Avatar size={27} shape="square" style={{ background: colors.primarySoft, color: colors.primary }}>知</Avatar><span>知序科技<small>企业版</small></span><DownOutlined /></Button></Dropdown>}
        <Menu theme="light" mode="inline" selectedKeys={[page]} items={menuItems} onClick={({ key }) => { if (isPage(key)) navigate(key); }} className="sidebar-menu" />
        <div className="sidebar-bottom">
          {!collapsed && <div className="sidebar-quota"><div className="quota-label"><Typography.Text type="secondary">本月额度</Typography.Text><Typography.Text strong>62%</Typography.Text></div><Progress percent={62} showInfo={false} size="small" strokeColor={colors.accent} /><Typography.Text type="secondary" className="small-text">24,680 / 40,000 次</Typography.Text></div>}
          <Button type="text" icon={<QuestionCircleOutlined />} onClick={() => { navigate('components'); message.info('在组件库中查看组件示例'); }} className="sidebar-help">{!collapsed && '组件使用帮助'}</Button>
        </div>
      </div>
    </Layout.Sider>
    <Layout className="workspace-layout">
      <Layout.Header className="saas-topbar"><Space size={12}><Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setCollapsed(previous => !previous)} aria-label={collapsed ? '展开导航' : '收起导航'} /><Breadcrumb items={[{ title: <HomeOutlined /> }, { title: page === 'components' ? '设计系统' : '工作空间' }, { title: pageLabels[page] }]} /></Space><Space size={14}><Tag className="demo-tag">演示环境</Tag><Badge dot><Button type="text" icon={<BellOutlined />} onClick={() => message.info('暂无未读通知')} aria-label="通知" /></Badge><Dropdown trigger={['click']} menu={{ items: [{ key: 'settings', label: '空间设置', icon: <SettingOutlined /> }], onClick: () => navigate('settings') }}><Button type="text" className="profile-button"><Avatar size={28} style={{ background: colors.primarySoft, color: colors.primary }}>林</Avatar><span className="profile-name">林宇</span><DownOutlined className="profile-chevron" /></Button></Dropdown></Space></Layout.Header>
      <Layout.Content className="main-content">
        {page === 'dashboard' && <Dashboard apps={apps} onCreate={create} onDetails={details} onManage={() => navigate('apps')} onSettings={() => navigate('settings')} />}
        {page === 'apps' && <Applications apps={apps} onCreate={create} onDetails={details} onEdit={edit} />}
        {page === 'settings' && <Settings form={settingsForm} />}
        {page === 'components' && <ComponentGallery />}
        <Typography.Text className="page-footer" type="secondary">靛序设计体系 · Ant Design 组件 · 演示数据</Typography.Text>
      </Layout.Content>
    </Layout>
    <ApplicationEditor open={editorOpen} app={editingApp} onClose={() => setEditorOpen(false)} onSave={save} />
    <Drawer width={440} title="应用详情" open={!!detailApp} onClose={() => setDetailId(undefined)} extra={detailApp && <Button icon={<EditOutlined />} type="primary" onClick={() => edit(detailApp)}>编辑应用</Button>}>
      {detailApp && <><div className="drawer-heading"><Typography.Title level={4}>{detailApp.name}</Typography.Title><StatusTag status={detailApp.status} /></div><Typography.Paragraph type="secondary">{detailApp.description || '暂无应用介绍'}</Typography.Paragraph><Descriptions column={1} bordered size="small" items={[{ key: 'type', label: '应用类型', children: detailApp.type }, { key: 'model', label: '模型', children: detailApp.model }, { key: 'owner', label: '负责人', children: detailApp.owner }, { key: 'calls', label: '累计调用', children: number(detailApp.calls) }, { key: 'updated', label: '最近更新', children: detailApp.updated }]} /></>}
    </Drawer>
  </Layout>;
}

export default function SaasApp() {
  return <SaasProvider><Workspace /></SaasProvider>;
}
