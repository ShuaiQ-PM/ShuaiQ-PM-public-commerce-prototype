import { useMemo, useState } from 'react';
import { App as AntApp, Breadcrumb, Button, Card, Checkbox, DatePicker, Dropdown, Empty, Input, Modal, Pagination, Select, Table, Tabs, Tag, Typography } from 'antd';
import { BellOutlined, CalendarOutlined, CreditCardOutlined, GiftOutlined, PlusOutlined, SearchOutlined, TeamOutlined, TruckOutlined, UndoOutlined, EllipsisOutlined, SendOutlined, UserOutlined, MessageOutlined, RightOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';
import { PageHeader } from './components/shared';
import { groups, scenes, initialPlans, records } from './mocks/events';
import type { Plan, PlanStatus, Scene, Platform, Shop } from './mocks/events';
import './event-marketing.css';
import { MarketingPlanEditor, type PlanValues } from './MarketingPlanEditor';
import type { Dayjs } from 'dayjs';
import type { MenuProps } from 'antd';

export type EventPage = 'scenes'|'plans'|'records'|'stats';
type Page = EventPage;
type NavigationOptions = {sceneId?:string;planId?:number;status?:string;create?:boolean;createSceneId?:string};
type EditorState={mode:'create'|'edit'|'view'|'copy';sceneId?:string;plan?:Plan};
let session:{shops:Partial<Record<Platform,string>>;plans:Plan[]} = {shops:{},plans:initialPlans.slice()};
let pendingNavigation:NavigationOptions = {};
export function resetEventMarketing(){session={shops:{},plans:initialPlans.slice()};pendingNavigation={}}
export function takeEventNavigation(){const options=pendingNavigation;pendingNavigation={};return options}
const pageNames:Record<Page,string> = {scenes:'营销场景',plans:'营销计划',records:'执行记录',stats:'效果分析'};
const groupIcons:Record<string,ReactNode> = {payment:<CreditCardOutlined/>,order:<BellOutlined/>,logistics:<TruckOutlined/>,afterSale:<UndoOutlined/>,package:<GiftOutlined/>,member:<TeamOutlined/>,retention:<CalendarOutlined/>};
const sceneById = Object.fromEntries(scenes.map(s=>[s.id,s]));
const statusMeta:Record<PlanStatus,{label:string;color?:string}>={active:{label:'运行中',color:'success'},draft:{label:'未开启'},paused:{label:'已暂停',color:'warning'},ended:{label:'已结束'}};
const statusOptions = [{label:'全部状态',value:'all'},...Object.entries(statusMeta).map(([value,item])=>({label:item.label,value}))];
const dateOptions = [{label:'近 7 日',value:'7'},{label:'近 30 日',value:'30'},{label:'本月',value:'month'}];

function SceneCard({scene,activeCount,canCreate,onCreate,onPlans}:{scene:Scene;activeCount:number;canCreate:boolean;onCreate:()=>void;onPlans:()=>void}){
  return <Card className="scene-card" hoverable>
    <div className="scene-top"><span className={'scene-icon '+scene.group}>{groupIcons[scene.group]}</span><div className="scene-heading"><h3>{scene.name}</h3><span className="muted">{scene.trigger}</span></div></div>
    <p className="scene-description">{scene.description}</p>
    <div className="scene-footer"><button className="plan-link" disabled={!activeCount} onClick={onPlans}>{activeCount>0?<><span className="running-dot"/>{activeCount} 个计划运行中</>:'暂无运行计划'}</button><Button type="link" disabled={!canCreate} onClick={onCreate}>创建计划</Button></div>
  </Card>
}

function PlanCard({plan,shopName,onAction}:{plan:Plan;shopName:string;onAction:(action:string)=>void}){
 const attempts=records.filter(r=>r.planId===plan.id);
 const reached=new Set(attempts.map(r=>r.customerId)).size;
 const succeeded=new Set(attempts.filter(r=>r.result==='成功').map(r=>r.customerId)).size;
 const status=statusMeta[plan.status];
 const actions:MenuProps['items']=[{key:'view',label:'查看详情'},...(plan.status==='draft'||plan.status==='paused'?[{key:'edit',label:'编辑计划'},{key:'enable',label:'开启任务'}]:[]),...(plan.status==='active'?[{key:'pause',label:'暂停任务'}]:[]),...(plan.status==='active'||plan.status==='paused'?[{key:'end',label:'结束任务'}]:[]),{key:'copy',label:'复制计划'},{type:'divider' as const},{key:'records',label:'执行记录'},{key:'stats',label:'效果分析'},...(plan.status==='draft'?[{type:'divider' as const},{key:'delete',label:'删除计划',danger:true}]:[])];
 return <Card className="marketing-plan-card">
  <div className="plan-card-header"><div className="plan-card-identity"><button className="plan-name" onClick={()=>onAction('view')}>{plan.name}</button><div className="plan-card-time">起止时间　{plan.startAt} — {plan.endAt}</div><div className="plan-card-shop">{shopName}</div></div><Dropdown menu={{items:actions,onClick:({key})=>onAction(key)}} trigger={['click']} placement="bottomRight"><Button shape="circle" icon={<EllipsisOutlined/>} aria-label={plan.name+' 更多操作'}/></Dropdown></div>
  <div className="plan-card-metrics">
   <div className="plan-metric"><span className="plan-metric-label"><span className="plan-metric-icon trigger"><SendOutlined/></span>触发场景</span><strong className="plan-scene-value">{sceneById[plan.sceneId]?.name||'—'}</strong></div>
   <div className="plan-metric"><span className="plan-metric-label"><span className="plan-metric-icon customers"><UserOutlined/></span>触达人数</span><strong>{reached.toLocaleString('zh-CN')}</strong></div>
   <div className="plan-metric"><span className="plan-metric-label"><span className="plan-metric-icon success"><MessageOutlined/></span>触达成功人数</span><button className="plan-success-value" onClick={()=>onAction('records')}>{succeeded.toLocaleString('zh-CN')}<RightOutlined/></button></div>
   <div className="plan-card-status"><Tag color={status.color}>{status.label}</Tag></div>
  </div>
 </Card>
}

export function EventMarketing({page,platform,shops,onPlatform,onNavigate,initialSelection}:{page:Page;platform:Platform;shops:Shop[];onPlatform:(platform:Platform)=>void;onNavigate:(page:Page)=>void;initialSelection:NavigationOptions}){
  const {message,modal}=AntApp.useApp();
  const shopById=Object.fromEntries(shops.map(s=>[s.id,s]));
  const savedShop=session.shops[platform];
  const [shop,setShop]=useState(savedShop&&shopById[savedShop]?savedShop:'all');
  const [group,setGroup]=useState('all');
  const [sceneFilter,setSceneFilter]=useState(initialSelection.sceneId??'all');
  const [planFilter,setPlanFilter]=useState(initialSelection.planId?String(initialSelection.planId):'all');
  const [search,setSearch]=useState('');
  const [activeOnly,setActiveOnly]=useState(false);
  const [status,setStatus]=useState(initialSelection.status??'all');
  const [dateRange,setDateRange]=useState('7');
  const [plans,setPlans]=useState(session.plans);
  const [editor,setEditor]=useState<EditorState|null>(initialSelection.create?{mode:'create',sceneId:initialSelection.createSceneId}:null);
  const [querySearch,setQuerySearch]=useState('');
  const [queryStatus,setQueryStatus]=useState(initialSelection.status??'all');
  const [queryShop,setQueryShop]=useState(savedShop&&shopById[savedShop]?savedShop:'all');
  const [queryScene,setQueryScene]=useState(initialSelection.sceneId??'all');
  const [queryRange,setQueryRange]=useState<[Dayjs|null,Dayjs|null]|null>(null);
  const [appliedRange,setAppliedRange]=useState<[string,string]|null>(null);
  const [listPage,setListPage]=useState(1);
  const availableShops=shops;
  const scopedPlans=useMemo(()=>plans.filter(p=>shopById[p.shopId]&&(shop==='all'||p.shopId===shop)),[plans,shop,shops]);
  const visibleScenes=scenes.filter(s=>s.platforms.includes(platform));
  const availableGroups=groups.filter(g=>visibleScenes.some(s=>s.group===g.id));
  const activeCount=(id:string)=>scopedPlans.filter(p=>p.sceneId===id&&p.status==='active').length;
  const sceneResults=visibleScenes.filter(s=>(group==='all'||s.group===group)&&(!search||[s.name,s.description,s.trigger].some(t=>t.includes(search.trim())))&&(!activeOnly||activeCount(s.id)>0));
  function go(next:Page, opts?:NavigationOptions){
    pendingNavigation=opts??{};session.shops[platform]=shop;onNavigate(next);
  }
  function changeShop(value:string){session.shops[platform]=value;setShop(value);setSceneFilter('all');setPlanFilter('all')}
  function resetFilters(){session.shops[platform]='all';setShop('all');setSearch('');setGroup('all');setActiveOnly(false);setSceneFilter('all');setPlanFilter('all');setStatus('all');setDateRange('7');setQuerySearch('');setQueryStatus('all');setQueryShop('all');setQueryScene('all');setQueryRange(null);setAppliedRange(null);setListPage(1)}
  const filteredPlans=scopedPlans.filter(p=>(sceneFilter==='all'||p.sceneId===sceneFilter)&&(planFilter==='all'||String(p.id)===planFilter)&&(status==='all'||p.status===status)&&(!search||p.name.includes(search.trim()))&&(!appliedRange||(p.startAt.slice(0,10)>=appliedRange[0]&&p.startAt.slice(0,10)<=appliedRange[1])));
  const planIds=new Set(filteredPlans.map(p=>p.id));
  const startDate=dateRange==='7'?'2026-12-15':dateRange==='30'?'2026-11-22':'2026-12-01';
  const visibleRecords=records.filter(r=>planIds.has(r.planId)&&r.date.slice(0,10)>=startDate);
  const planOptions=[{label:'全部计划',value:'all'},...scopedPlans.map(p=>({label:p.name,value:String(p.id)}))];
  const sceneOptions=[{label:'全部场景',value:'all'},...visibleScenes.map(s=>({label:s.name,value:s.id}))];
  function openCreate(scene?:Scene){
    if(page==='scenes'){go('plans',{create:true,createSceneId:scene?.id});return}
    setEditor({mode:'create',sceneId:scene?.id});window.scrollTo({top:0});
  }
  function savePlan(values:PlanValues){
    if(!editor)return;
    const existing=editor.mode==='edit'?editor.plan:undefined;
    const next:Plan={...values,id:existing?.id??Math.max(...plans.map(p=>p.id),0)+1,status:existing?.status??'draft',date:'2026-12-24'};
    session.plans=existing?plans.map(p=>p.id===existing.id?next:p):[next,...plans];
    setPlans(session.plans);setEditor(null);resetFilters();message.success(existing?'已保存修改':'创建成功，请手动开启任务');window.scrollTo({top:0});
  }
  function applyPlanFilters(){setSearch(querySearch);setStatus(queryStatus);setSceneFilter(queryScene);setShop(queryShop);session.shops[platform]=queryShop;setAppliedRange(queryRange?.[0]&&queryRange?.[1]?[queryRange[0].format('YYYY-MM-DD'),queryRange[1].format('YYYY-MM-DD')]:null);setListPage(1)}
  function updatePlan(plan:Plan,status:PlanStatus){session.plans=plans.map(p=>p.id===plan.id?{...p,status}:p);setPlans(session.plans);message.success('任务状态已更新')}
  function handlePlanAction(plan:Plan,action:string){
    if(action==='view'||action==='edit'||action==='copy'){setEditor({mode:action,plan});window.scrollTo({top:0});return}
    if(action==='records'||action==='stats'){go(action,{planId:plan.id});return}
    if(action==='enable'){if(plan.endAt<'2026-12-24 00:00:00'){message.warning('任务执行周期已结束，请先编辑任务执行周期');return}if(!plan.config&&plan.status==='draft'){setEditor({mode:'edit',plan});message.info('请完善营销计划配置后开启');return}updatePlan(plan,'active');return}
    if(action==='pause'||action==='end'){modal.confirm({title:action==='pause'?'暂停营销任务？':'结束营销任务？',content:plan.name,okText:'确认',cancelText:'取消',onOk:()=>updatePlan(plan,action==='pause'?'paused':'ended')});return}
    if(action==='delete'){modal.confirm({title:'删除该营销计划？',content:plan.name,okText:'删除',okButtonProps:{danger:true},cancelText:'取消',onOk:()=>{session.plans=plans.filter(p=>p.id!==plan.id);setPlans(session.plans);setListPage(1);message.success('已删除')}})}
  }
  const planColumns=[
    {title:'计划名称',dataIndex:'name',key:'name',width:240,render:(v:string)=><Typography.Text strong>{v}</Typography.Text>},
    {title:'营销场景',dataIndex:'sceneId',key:'sceneId',render:(v:string)=>sceneById[v].name},
    {title:'店铺',dataIndex:'shopId',key:'shop',render:(v:string)=>shopById[v].name},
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
    ...planColumns.slice(0,3),
    {title:'执行次数',dataIndex:'count',key:'count',align:'right' as const},
    {title:'执行成功次数',dataIndex:'succeeded',key:'succeeded',align:'right' as const},
    {title:'执行失败次数',dataIndex:'failed',key:'failed',align:'right' as const},
    {title:'执行成功率',key:'rate',align:'right' as const,render:(_:unknown,p:typeof stats[number])=>p.count?(p.succeeded/p.count*100).toFixed(2)+'%':'—'},
  ];
  if(editor)return <div className="event-marketing"><Breadcrumb items={[{title:'回公域'},{title:'事件营销'},{title:platform},{title:'营销计划'},{title:editor.mode==='view'?'计划详情':editor.mode==='edit'?'编辑计划':'新建计划'}]} className="crumb"/><MarketingPlanEditor key={editor.mode+'-'+(editor.plan?.id??editor.sceneId??'new')} platform={platform} shops={availableShops} scenes={visibleScenes} initialScene={editor.sceneId} initialShop={shop==='all'?undefined:shop} plan={editor.plan} mode={editor.mode} onCancel={()=>{setEditor(null);window.scrollTo({top:0})}} onSubmit={savePlan}/></div>;
  return <div className="event-marketing">
        <Breadcrumb items={[{title:'回公域'},{title:'事件营销'},{title:platform},{title:pageNames[page]}]} className="crumb"/>
        <PageHeader title={platform+' · '+pageNames[page]} titleLevel={1} actions={page==='plans'?<Button type="primary" icon={<PlusOutlined/>} disabled={!availableShops.length} onClick={()=>openCreate()}>新建任务</Button>:undefined}/>
        <div className="event-switches">
          <Select aria-label="平台" value={platform} onChange={onPlatform}
            options={['淘宝','京东','抖店'].map(value=>({value,label:value}))}/>
          <Tabs activeKey={page} onChange={value=>onNavigate(value as Page)}
            items={Object.entries(pageNames).map(([key,label])=>({key,label}))}/>
        </div>
        {page==='plans'?<Card className="plan-query-card"><div className="plan-query-row">
          <label>计划名称<Input aria-label="计划名称" placeholder="请输入计划名称" allowClear prefix={<SearchOutlined/>} value={querySearch} onChange={e=>setQuerySearch(e.target.value)} onPressEnter={applyPlanFilters}/></label>
          <label>任务状态<Select aria-label="任务状态" options={statusOptions} value={queryStatus} onChange={setQueryStatus}/></label>
          <label>店铺<Select aria-label="店铺" options={[{label:'全部店铺',value:'all'},...availableShops.map(s=>({label:s.name,value:s.id}))]} value={queryShop} onChange={setQueryShop}/></label>
          <label>营销场景<Select aria-label="营销场景" options={sceneOptions} value={queryScene} onChange={setQueryScene}/></label>
        </div><div className="plan-query-row plan-query-second"><label>开始时间<DatePicker.RangePicker placeholder={['开始日期','结束日期']} value={queryRange} onChange={setQueryRange} style={{width:350}}/></label><Button type="primary" onClick={applyPlanFilters}>查询</Button><Button onClick={resetFilters}>重置</Button><span className="query-count">共 {filteredPlans.length} 条计划</span></div></Card>:<Card className="filters">
          <div className="filter-line">
            <label>店铺<Select aria-label="店铺" value={shop} options={[{label:'全部店铺',value:'all'},...availableShops.map(s=>({label:s.name,value:s.id}))]} onChange={changeShop} style={{width:206}}/></label>
            {page!=='scenes'&&<label>营销场景<Select aria-label="营销场景" value={sceneFilter} onChange={setSceneFilter} options={sceneOptions} style={{width:156}}/></label>}
            {(page==='records'||page==='stats')&&<><label>营销计划<Select aria-label="营销计划" value={planFilter} onChange={setPlanFilter} options={planOptions} style={{width:195}}/></label><label>统计周期<Select aria-label="统计周期" value={dateRange} onChange={setDateRange} options={dateOptions} style={{width:124}}/></label></>}
            <div className="filter-end"><Button onClick={resetFilters}>重置</Button></div>
          </div>
        </Card>}
        {page==='scenes'?<>
          <Card className="scene-toolbar">
            <Tabs activeKey={group} onChange={setGroup} items={[{key:'all',label:'全部场景'},...availableGroups.map(g=>({key:g.id,label:g.name}))]}/>
            <div className="scene-tools"><Input placeholder="搜索营销场景" aria-label="搜索营销场景" allowClear prefix={<SearchOutlined/>} value={search} onChange={e=>setSearch(e.target.value)} style={{width:220}}/><Checkbox checked={activeOnly} onChange={e=>setActiveOnly(e.target.checked)}>仅显示运行中的场景</Checkbox><span className="scene-total">共 {sceneResults.length} 个场景</span></div>
          </Card>
          {sceneResults.length?availableGroups.map(g=>{const items=sceneResults.filter(s=>s.group===g.id);return items.length>0&&<section key={g.id} className="scene-section"><h2>{g.name}<span>{items.length}</span></h2><div className="scene-grid">{items.map(s=><SceneCard key={s.id} scene={s} activeCount={activeCount(s.id)} canCreate={availableShops.length>0} onCreate={()=>openCreate(s)} onPlans={()=>go('plans',{sceneId:s.id,status:'active'})}/>)}</div></section>}):<Card><Empty description="暂无匹配的营销场景"><Button onClick={resetFilters}>重置筛选</Button></Empty></Card>}
        </>:page==='plans'?<>{filteredPlans.length?<><div className="marketing-plan-grid">{filteredPlans.slice((listPage-1)*8,listPage*8).map(p=><PlanCard key={p.id} plan={p} shopName={shopById[p.shopId].name} onAction={action=>handlePlanAction(p,action)}/>)}</div>{filteredPlans.length>8&&<div className="plan-pagination"><Pagination current={listPage} pageSize={8} total={filteredPlans.length} showSizeChanger={false} onChange={setListPage}/></div>}</>:<Card><Empty description="暂无符合条件的营销计划"><Button onClick={resetFilters}>重置筛选</Button></Empty></Card>}</>:page==='records'?<Card className="list-panel"><Table rowKey="id" columns={recordColumns} dataSource={visibleRecords} scroll={{x:850}} pagination={{pageSize:10,hideOnSinglePage:true}} locale={{emptyText:'暂无执行记录'}}/></Card>:<Card className="list-panel"><Table rowKey="id" columns={statsColumns} dataSource={stats} scroll={{x:930}} pagination={{pageSize:10,hideOnSinglePage:true}} locale={{emptyText:'暂无效果数据'}}/></Card>}
  </div>
}

