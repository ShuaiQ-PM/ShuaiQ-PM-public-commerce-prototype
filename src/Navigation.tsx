import { useLayoutEffect, useRef, useState } from 'react';
import {
  HomeOutlined, UserAddOutlined, SendOutlined, UserOutlined, ShopOutlined, BulbOutlined,
  ThunderboltOutlined, FolderOutlined, CrownFilled, VideoCameraOutlined, PieChartOutlined,
  AppstoreOutlined, SearchOutlined, RobotOutlined, CodeSandboxOutlined, QuestionCircleOutlined,
  BellOutlined, CustomerServiceOutlined, DownOutlined, AppstoreFilled
} from '@ant-design/icons';
import { Avatar, Button, Dropdown, Input, Menu, Tooltip } from './components';

const sections = [
  ['首页',HomeOutlined],['获客',UserAddOutlined],['触达',SendOutlined],['用户',UserOutlined],
  ['小店',ShopOutlined],['营销',BulbOutlined],['AI',ThunderboltOutlined],['内容',FolderOutlined],
  ['回公域',CrownFilled],['视频号',VideoCameraOutlined],['数据',PieChartOutlined],['管理',AppstoreOutlined]
] as const;

export type Groups = [string, [string,string][]][];
type Navigate = (page:string)=>void;
function openSection(label:string, go:Navigate) {
  if (label==='回公域') go('overview');
  else window.IndigoBridge.showToast(label+'暂未开放');
}

export function Rail({go}:{go:Navigate}) {
  return <>{sections.map(([label,Icon]) => (
    <Button type="text" key={label} aria-current={label==='回公域'?'true':undefined}
      onClick={()=>openSection(label,go)}>
      <Icon/><span>{label}</span>
    </Button>
  ))}</>;
}

export function PublicMenu({groups,page,go}:{groups:Groups;page:string;go:Navigate}) {
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(groups.slice(1).map(([group])=>group));
  const items = groups.map(([group,entries])=>group==='概览'
    ? {key:'overview',label:group}
    : {key:group,label:group,children:entries.map(([key,label])=>({key,label}))});
  useLayoutEffect(()=>{
    const group = groups.find(([,entries])=>entries.some(([key])=>key===page))?.[0];
    if (group && group!=='概览') setOpen(keys=>keys.includes(group)?keys:[...keys,group]);
    const frame = requestAnimationFrame(()=>{
      list.current?.querySelector('.ant-menu-item-selected')?.scrollIntoView({block:'nearest'});
    });
    return ()=>cancelAnimationFrame(frame);
  },[groups,page]);
  return <div ref={list}>
    <Menu mode="inline" className="public-menu" items={items} inlineIndent={12}
      openKeys={open} onOpenChange={setOpen} selectedKeys={[page]} onClick={({key})=>go(key)}/>
  </div>;
}

export function Toolbar({groups,go}:{groups:Groups;go:Navigate}) {
  const [query,setQuery] = useState('');
  const [open,setOpen] = useState(false);
  const results = groups.flatMap(([group,items])=>items.filter(([,label])=>
    (group+label).includes(query.trim())));
  const select = (key:string) => {
    setQuery('');
    setOpen(false);
    go(key);
  };
  const tools = [
    ['AI 助手',RobotOutlined],['应用中心',CodeSandboxOutlined],['帮助',QuestionCircleOutlined],
    ['通知',BellOutlined],['在线客服',CustomerServiceOutlined]
  ] as const;
  return <>
    <Button type="text" className="xy-brand" onClick={()=>go('overview')}>
      <span className="xy-symbol"><i/><i/></span>星云有客
    </Button>
    <Dropdown trigger={['click']} menu={{
      items:sections.map(([key,Icon])=>({key,label:key,icon:<Icon/>})),
      onClick:({key})=>openSection(key,go)
    }}>
      <Button type="text" className="xy-grid" aria-label="应用菜单" icon={<AppstoreFilled/>}/>
    </Dropdown>
    <div className="xy-search" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
      <Input aria-label="智能搜索" placeholder="智能搜索" prefix={<SearchOutlined/>} allowClear
        value={query} onFocus={()=>setOpen(true)} onChange={e=>{setQuery(e.target.value);setOpen(true)}}
        onKeyDown={e=>{
          if(e.key==='Escape') setOpen(false);
          if(e.key==='Enter' && results.length && !e.nativeEvent.isComposing) select(results[0][0]);
        }}/>
      {open && <div className="xy-results">{results.length ? results.map(([key,label])=>
        <Button type="text" key={key} onClick={()=>select(key)}>{label}</Button>
      ) : <span>未找到菜单</span>}</div>}
    </div>
    <div className="xy-tools">
      {tools.map(([label,Icon])=><Tooltip key={label} title={label}>
        <Button type="text" aria-label={label} icon={<Icon/>} onClick={()=>window.IndigoBridge.showToast(label+'暂未开放')}/>
      </Tooltip>)}
    </div>
    <Dropdown trigger={['click']} menu={{items:[{key:'role',label:'企业管理员',disabled:true},{key:'settings',label:'数据设置'}],onClick:({key})=>go(key)}}>
      <Button type="text" className="xy-user">
        <Avatar shape="square">林</Avatar>
        <span>林晓<small>星云生活 · 企业版</small></span>
        <DownOutlined/>
      </Button>
    </Dropdown>
  </>;
}
