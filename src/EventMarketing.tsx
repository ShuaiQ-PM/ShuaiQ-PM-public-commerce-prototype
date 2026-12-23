import { useMemo, useState } from 'react';
import { App as AntApp, Breadcrumb, Button, Card, Checkbox, Empty, Form, Input, Modal, Select, Space, Table, Tabs, Tag, Typography } from 'antd';
import { BellOutlined, CalendarOutlined, CreditCardOutlined, GiftOutlined, PlusOutlined, SearchOutlined, TeamOutlined, TruckOutlined, UndoOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { PageHeader, StatusTag } from './components/shared';
import { groups, platforms, scenes, initialPlans, records } from './mocks/events';
import type { Plan, Scene, Platform, Shop } from './mocks/events';
import './event-marketing.css';

export type EventPage = 'scenes'|'plans'|'records'|'stats';
type Page = EventPage;
type NavigationOptions = {sceneId?:string;planId?:number;status?:string};
let session = { platform:'all', shop:'all', plans:initialPlans.slice() };
let pendingNavigation:NavigationOptions = {};
export function resetEventMarketing(){session={platform:'all',shop:'all',plans:initialPlans.slice()};pendingNavigation={}}
export function takeEventNavigation(){const options=pendingNavigation;pendingNavigation={};return options}
const pageNames:Record<Page,string> = {scenes:'营销场景',plans:'营销计划',records:'执行记录',stats:'效果分析'};
const groupIcons:Record<string,ReactNode> = {payment:<CreditCardOutlined/>,order:<BellOutlined/>,logistics:<TruckOutlined/>,afterSale:<UndoOutlined/>,package:<GiftOutlined/>,member:<TeamOutlined/>,retention:<CalendarOutlined/>};
const sceneById = Object.fromEntries(scenes.map(s=>[s.id,s]));
const statusOptions = [{label:'全部状态',value:'all'},{label:'运行中',value:'active'},{label:'草稿',value:'draft'},{label:'已暂停',value:'paused'}];
const dateOptions = [{label:'近 7 日',value:'7'},{label:'近 30 日',value:'30'},{label:'本月',value:'month'}];

function PlatformTag({platform}:{platform:Platform}){return <Tag className="platform-tag">{platform}</Tag>}
function SceneCard({scene,activeCount,onCreate,onPlans}:{scene:Scene;activeCount:number;onCreate:()=>void;onPlans:()=>void}){
  return <Card className="scene-card" hoverable>
    <div className="scene-top"><span className={'scene-icon '+scene.group}>{groupIcons[scene.group]}</span><div className="scene-heading"><h3>{scene.name}</h3><span className="muted">{scene.trigger}</span></div></div>
    <p className="scene-description">{scene.description}</p>
    <div className="platform-list">{scene.platforms.map(p=><PlatformTag key={p} platform={p}/>)}</div>
    <div className="scene-footer"><button className="plan-link" disabled={!activeCount} onClick={onPlans}>{activeCount>0?<><span className="running-dot"/>{activeCount} 个计划运行中</>:'暂无运行计划'}</button><Button type="link" onClick={onCreate}>创建计划</Button></div>
  </Card>
}

export function EventMarketing({page,shops,onNavigate,initialSelection}:{page:Page;shops:Shop[];onNavigate:(page:Page)=>void;initialSelection:NavigationOptions}){
  const {message}=AntApp.useApp();
  const shopById=Object.fromEntries(shops.map(s=>[s.id,s]));
  const scopedPlatforms=platforms.filter(p=>shops.some(s=>s.platform===p));
  const platformOptions=[{label:'全部渠道',value:'all'},...scopedPlatforms.map(p=>({label:p,value:p}))];
  const [platform,setPlatform]=useState(scopedPlatforms.includes(session.platform as Platform)?session.platform:'all');
  const [shop,setShop]=useState(shopById[session.shop]?session.shop:'all');
  const [group,setGroup]=useState('all');
  const [sceneFilter,setSceneFilter]=useState(initialSelection.sceneId??'all');
  const [planFilter,setPlanFilter]=useState(initialSelection.planId?String(initialSelection.planId):'all');
  const [search,setSearch]=useState('');
  const [activeOnly,setActiveOnly]=useState(false);
  const [status,setStatus]=useState(initialSelection.status??'all');
  const [dateRange,setDateRange]=useState('7');
  const [plans,setPlans]=useState(session.plans);
  const [creating,setCreating]=useState(false);
  const [draftScene,setDraftScene]=useState<string>();
  const [form]=Form.useForm<{name:string;sceneId:string;shopId:string}>();
  const availableShops=shops.filter(s=>platform==='all'||s.platform===platform);
  const scopedPlans=useMemo(()=>plans.filter(p=>shopById[p.shopId]&&(platform==='all'||shopById[p.shopId].platform===platform)&&(shop==='all'||p.shopId===shop)),[plans,platform,shop,shops]);
  const visibleScenes=scenes.filter(s=>s.platforms.some(p=>scopedPlatforms.includes(p))).filter(s=>platform==='all'||s.platforms.includes(platform as Platform)).filter(s=>shop==='all'||s.platforms.includes(shopById[shop].platform));
  const activeCount=(id:string)=>scopedPlans.filter(p=>p.sceneId===id&&p.status==='active').length;
  const sceneResults=visibleScenes.filter(s=>(group==='all'||s.group===group)&&(!search||[s.name,s.description,s.trigger].some(t=>t.includes(search.trim())))&&(!activeOnly||activeCount(s.id)>0));
  function go(next:Page, opts?:NavigationOptions){
    pendingNavigation=opts??{};session.platform=platform;session.shop=shop;onNavigate(next);
  }
  function changePlatform(value:string){session.platform=value;session.shop='all';setPlatform(value);setShop('all');setSceneFilter('all');setPlanFilter('all')}
  function changeShop(value:string){session.shop=value;setShop(value);setSceneFilter('all');setPlanFilter('all')}
  function resetFilters(){session.platform='all';session.shop='all';setPlatform('all');setShop('all');setSearch('');setGroup('all');setActiveOnly(false);setSceneFilter('all');setPlanFilter('all');setStatus('all');setDateRange('7')}
  const filteredPlans=scopedPlans.filter(p=>(sceneFilter==='all'||p.sceneId===sceneFilter)&&(planFilter==='all'||String(p.id)===planFilter)&&(status==='all'||p.status===status)&&(!search||p.name.includes(search.trim())));
  const planIds=new Set(filteredPlans.map(p=>p.id));
  const startDate=dateRange==='7'?'2026-12-15':dateRange==='30'?'2026-11-22':'2026-12-01';
  const visibleRecords=records.filter(r=>planIds.has(r.planId)&&r.date.slice(0,10)>=startDate);
  const planOptions=[{label:'全部计划',value:'all'},...scopedPlans.map(p=>({label:p.name,value:String(p.id)}))];
  const sceneOptions=[{label:'全部场景',value:'all'},...visibleScenes.map(s=>({label:s.name,value:s.id}))];
  function openCreate(scene?:Scene){
    form.resetFields();setDraftScene(scene?.id);form.setFieldsValue({sceneId:scene?.id,shopId:shop==='all'?undefined:shop});setCreating(true)
  }
  async function saveDraft(){
    const draft=await form.validateFields();
    const id=Math.max(...plans.map(p=>p.id),0)+1;
    session.plans=[{id,name:draft.name.trim(),sceneId:draft.sceneId,shopId:draft.shopId,status:'draft',date:'2026-12-22'},...plans];setPlans(session.plans);
    setCreating(false);go('plans',{sceneId:draft.sceneId});message.success('已保存计划草稿');
  }
  const planColumns=[
    {title:'计划名称',dataIndex:'name',key:'name',width:240,render:(v:string)=><Typography.Text strong>{v}</Typography.Text>},
    {title:'营销场景',dataIndex:'sceneId',key:'sceneId',render:(v:string)=>sceneById[v].name},
    {title:'渠道',dataIndex:'shopId',key:'platform',render:(v:string)=><PlatformTag platform={shopById[v].platform}/>},
    {title:'店铺',dataIndex:'shopId',key:'shop',render:(v:string)=>shopById[v].name},
    {title:'计划状态',dataIndex:'status',key:'status',render:(v:Plan['status'])=><StatusTag status={v}/>},
    {title:'更新时间',dataIndex:'date',key:'date'},
    {title:'操作',key:'action',render:(_:unknown,p:Plan)=><Space size={8}><Button type="link" size="small" onClick={()=>go('records',{planId:p.id})}>执行记录</Button><Button type="link" size="small" onClick={()=>go('stats',{planId:p.id})}>效果分析</Button></Space>},
  ];
  const recordColumns=[
    {title:'执行编号',dataIndex:'id',key:'id'},
    {title:'营销计划',dataIndex:'planId',key:'plan',render:(id:number)=>plans.find(p=>p.id===id)?.name},
    {title:'营销场景',dataIndex:'planId',key:'scene',render:(id:number)=>sceneById[plans.find(p=>p.id===id)!.sceneId].name},
    {title:'店铺',dataIndex:'planId',key:'shop',render:(id:number)=>shopById[plans.find(p=>p.id===id)!.shopId].name},
    {title:'执行时间',dataIndex:'date',key:'date'},
    {title:'执行结果',dataIndex:'result',key:'result',render:(v:string)=><Tag color={v==='成功'?'success':'error'}>{v}</Tag>},
  ];
  const stats=filteredPlans.map(p=>{const items=visibleRecords.filter(r=>r.planId===p.id);const succeeded=items.filter(r=>r.result==='成功').length;return {...p,count:items.length,succeeded,failed:items.length-succeeded}});
  const statsColumns=[
    ...planColumns.slice(0,4),
    {title:'执行次数',dataIndex:'count',key:'count',align:'right' as const},
    {title:'执行成功次数',dataIndex:'succeeded',key:'succeeded',align:'right' as const},
    {title:'执行失败次数',dataIndex:'failed',key:'failed',align:'right' as const},
    {title:'执行成功率',key:'rate',align:'right' as const,render:(_:unknown,p:typeof stats[number])=>p.count?(p.succeeded/p.count*100).toFixed(2)+'%':'—'},
  ];
  const candidateShops=availableShops.filter(s=>(shop==='all'||shop===s.id)&&(!draftScene||sceneById[draftScene].platforms.includes(s.platform)));
  return <div className="event-marketing">
        <Breadcrumb items={[{title:'公域运营'},{title:'事件营销'},{title:pageNames[page]}]} className="crumb"/>
        <PageHeader title={pageNames[page]} titleLevel={1} actions={page==='plans'?<Button type="primary" icon={<PlusOutlined/>} onClick={()=>openCreate()}>创建计划</Button>:undefined}/>
        <Card className="filters">
          <div className="filter-line">
            <label>渠道<Select aria-label="渠道" value={platform} options={platformOptions} onChange={changePlatform} style={{width:138}}/></label>
            <label>店铺<Select aria-label="店铺" value={shop} options={[{label:'全部店铺',value:'all'},...availableShops.map(s=>({label:s.name,value:s.id}))]} onChange={changeShop} style={{width:206}}/></label>
            {page!=='scenes'&&<label>营销场景<Select aria-label="营销场景" value={sceneFilter} onChange={setSceneFilter} options={sceneOptions} style={{width:156}}/></label>}
            {page==='plans'&&<label>计划状态<Select aria-label="计划状态" value={status} onChange={setStatus} options={statusOptions} style={{width:128}}/></label>}
            {(page==='records'||page==='stats')&&<><label>营销计划<Select aria-label="营销计划" value={planFilter} onChange={setPlanFilter} options={planOptions} style={{width:195}}/></label><label>统计周期<Select aria-label="统计周期" value={dateRange} onChange={setDateRange} options={dateOptions} style={{width:124}}/></label></>}
            <div className="filter-end"><Button onClick={resetFilters}>重置</Button></div>
          </div>
        </Card>
        {page==='scenes'?<>
          <Card className="scene-toolbar">
            <Tabs activeKey={group} onChange={setGroup} items={[{key:'all',label:'全部场景'},...groups.map(g=>({key:g.id,label:g.name}))]}/>
            <div className="scene-tools"><Input placeholder="搜索营销场景" aria-label="搜索营销场景" allowClear prefix={<SearchOutlined/>} value={search} onChange={e=>setSearch(e.target.value)} style={{width:220}}/><Checkbox checked={activeOnly} onChange={e=>setActiveOnly(e.target.checked)}>仅显示运行中的场景</Checkbox><span className="scene-total">共 {sceneResults.length} 个场景</span></div>
          </Card>
          {sceneResults.length?groups.map(g=>{const items=sceneResults.filter(s=>s.group===g.id);return items.length>0&&<section key={g.id} className="scene-section"><h2>{g.name}<span>{items.length}</span></h2><div className="scene-grid">{items.map(s=><SceneCard key={s.id} scene={s} activeCount={activeCount(s.id)} onCreate={()=>openCreate(s)} onPlans={()=>go('plans',{sceneId:s.id,status:'active'})}/>)}</div></section>}):<Card><Empty description="暂无匹配的营销场景"><Button onClick={resetFilters}>重置筛选</Button></Empty></Card>}
        </>:page==='plans'?<Card className="list-panel"><div className="table-toolbar"><Input aria-label="搜索营销计划" placeholder="搜索营销计划" allowClear prefix={<SearchOutlined/>} value={search} onChange={e=>setSearch(e.target.value)} style={{width:240}}/><span>共 {filteredPlans.length} 条计划</span></div><Table rowKey="id" columns={planColumns} dataSource={filteredPlans} scroll={{x:940}} pagination={{pageSize:10,hideOnSinglePage:true}} locale={{emptyText:'暂无营销计划'}}/></Card>:page==='records'?<Card className="list-panel"><Table rowKey="id" columns={recordColumns} dataSource={visibleRecords} scroll={{x:850}} pagination={{pageSize:10,hideOnSinglePage:true}} locale={{emptyText:'暂无执行记录'}}/></Card>:<Card className="list-panel"><Table rowKey="id" columns={statsColumns} dataSource={stats} scroll={{x:930}} pagination={{pageSize:10,hideOnSinglePage:true}} locale={{emptyText:'暂无效果数据'}}/></Card>}
    <Modal open={creating} title="创建营销计划" okText="保存草稿" cancelText="取消" width={500} onCancel={()=>setCreating(false)} onOk={()=>saveDraft().catch(()=>{})} forceRender>
      <Form form={form} layout="vertical" className="event-draft-form" initialValues={{}}>
        <Form.Item label="营销场景" name="sceneId" rules={[{required:true,message:'请选择营销场景'}]}><Select placeholder="请选择营销场景" options={visibleScenes.map(s=>({label:s.name,value:s.id}))} onChange={v=>{setDraftScene(v);form.setFieldValue('shopId',undefined)}}/></Form.Item>
        <Form.Item label="店铺" name="shopId" rules={[{required:true,message:'请选择店铺'}]}><Select placeholder="请选择店铺" options={candidateShops.map(s=>({label:s.platform+' · '+s.name,value:s.id}))}/></Form.Item>
        <Form.Item label="计划名称" name="name" rules={[{required:true,whitespace:true,message:'请输入计划名称'}]}><Input maxLength={40} showCount placeholder="请输入计划名称"/></Form.Item>
      </Form>
    </Modal>
  </div>
}

