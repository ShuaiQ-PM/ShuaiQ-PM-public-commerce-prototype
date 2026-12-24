import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal, flushSync } from 'react-dom';
import { Button, Select, Input, Menu, Card, PageHeader, SectionCard, MetricCard, Table, Tabs, Tag, Tooltip, Segmented, Modal, Drawer, SaasProvider, colors } from './components';
import { Breadcrumb } from 'antd';
import { EventMarketing, takeEventNavigation, resetEventMarketing, type EventPage } from './EventMarketing';
import type { Platform } from './mocks/events';
import type { MenuProps } from 'antd';

const host = document.getElementById('indigo-root')!;
const root = createRoot(host);
const portals = new Map<string,{target:HTMLElement,content:ReactNode,revision:number}>();
let revision=0;
let pageEnhanced=false;
function commit(){flushSync(()=>root.render(<SaasProvider>{[...portals].map(([key,p])=>createPortal(p.content,p.target,`${key}-${p.revision}`))}</SaasProvider>));}
function replaceView(key:string,target:HTMLElement,content:ReactNode){portals.set(key,{target,content,revision:++revision});commit();}
function clearViews(...keys:string[]){let changed=false;for(const key of keys)changed=portals.delete(key)||changed;if(changed)commit();}
function invoke(code:string|null|undefined,element:unknown=null,event:unknown=null){if(code)new Function('event',code).call(element,event);}
function invokeGlobal(code:string){invoke(code);}

// The report engine emits semantic HTML and owns statistics, state, and export.
// Reuse its page compositions and bind the same actions to Indigo React controls.
const attrNames:Record<string,string>={class:'className',for:'htmlFor',tabindex:'tabIndex',colspan:'colSpan',rowspan:'rowSpan',readonly:'readOnly',maxlength:'maxLength',minlength:'minLength',autocomplete:'autoComplete',inputmode:'inputMode',cellpadding:'cellPadding',cellspacing:'cellSpacing',draggable:'draggable'};
const booleanAttrs=new Set(['disabled','readonly','required','multiple','hidden','checked','selected','autofocus','download']);
const eventNames:Record<string,string>={onclick:'onClick',onchange:'onChange',oninput:'onInput',onkeydown:'onKeyDown',onkeyup:'onKeyUp',onfocus:'onFocus',onblur:'onBlur',onmouseover:'onMouseOver',onmouseout:'onMouseOut'};
function styleOf(el:HTMLElement){const styles:Record<string,string>={};for(const name of Array.from(el.style))styles[name.startsWith('--')?name:name.replace(/-([a-z])/g,(_,c:string)=>c.toUpperCase())]=el.style.getPropertyValue(name);return styles as CSSProperties;}
function propsOf(el:HTMLElement){const result:Record<string,any>={};for(const attr of Array.from(el.attributes)){const {name,value}=attr;if(name==='style'){result.style=styleOf(el);continue;}if(eventNames[name]){result[eventNames[name]]=(event:React.SyntheticEvent<HTMLElement>)=>invoke(value,event.currentTarget,event);continue;}if(name.startsWith('on'))continue;if(name==='value'&&el.tagName==='INPUT'){result.defaultValue=value;continue;}if(name==='checked'){result.defaultChecked=true;continue;}if(name==='selected')continue;const prop=attrNames[name]||name;result[prop]=booleanAttrs.has(name)?true:value;}return result;}
function childrenOf(el:Node){return Array.from(el.childNodes).map((node,i)=>convert(node,i));}
function plainText(el:Element|null){return el?.textContent?.trim()||'';}
function buttonNode(el:HTMLButtonElement,key:number|string){const p=propsOf(el);const classes=el.className;const tip=el.getAttribute('data-tip');const custom=el.classList.contains('rfm-cell')||el.classList.contains('tree-toggle')||el.classList.contains('ann')||el.classList.contains('mark');if(custom)return <button {...p} key={key}>{childrenOf(el)}</button>;
 const isLink=el.classList.contains('link')||el.classList.contains('status-action')||el.classList.contains('help')||el.classList.contains('icon-button')||el.classList.contains('close');const type=el.classList.contains('primary')?'primary':isLink?'text':'default';delete p.type;delete p['data-tip'];delete p['data-tip-title'];const btn=<Button {...p} key={key} className={`${classes} kit-button`.trim()} type={type} danger={el.classList.contains('danger')||el.classList.contains('delete-action')} htmlType="button">{childrenOf(el)}</Button>;
 return tip?<Tooltip key={key} title={tip} trigger={['hover','focus']}>{btn}</Tooltip>:btn;}
function SelectControl({el}:{el:HTMLSelectElement}){const opts=Array.from(el.options).map(o=>({label:o.textContent||o.value,value:o.value,disabled:o.disabled}));const initial=el.value;const [value,setValue]=useState(initial);const ref=useRef<HTMLSelectElement>(null);const p=propsOf(el),label=el.getAttribute('aria-label')||el.closest('label')?.childNodes[0]?.textContent?.trim()||undefined;const onChange=(next:string)=>{setValue(next);if(ref.current){ref.current.value=next;invoke(el.getAttribute('onchange'),ref.current,new Event('change'));}};const longest=Math.max(...opts.map(o=>o.label.length),8);const preferred=el.style.width||el.style.maxWidth||`${Math.max(130,Math.min(250,longest*12+42))}px`;
 return <span className="kit-select-wrap" style={{width:preferred,maxWidth:'100%'}}><select id={el.id||undefined} aria-hidden="true" tabIndex={-1} style={{display:'none'}} ref={ref} defaultValue={initial} onChange={e=>onChange(e.currentTarget.value)}>{opts.map((o,i)=><option key={`${o.value}-${i}`} value={o.value} disabled={o.disabled}>{o.label}</option>)}</select><Select aria-label={label} value={value} options={opts} disabled={el.disabled} onChange={onChange} popupMatchSelectWidth={false} size={el.closest('.pagination')?'small':'middle'} className={`kit-select ${p.className||''}`} style={{width:'100%'}}/></span>;
}
function MenuView({nav}:{nav:HTMLElement}){
 const [compact,setCompact]=useState(document.body.classList.contains('sidebar-collapsed'));
 useEffect(()=>{const update=()=>setCompact(document.body.classList.contains('sidebar-collapsed'));const observer=new MutationObserver(update);observer.observe(document.body,{attributes:true,attributeFilter:['class']});return()=>observer.disconnect()},[]);
 const groups=Array.from(nav.querySelectorAll(':scope > .nav-group'));
 const actions:Record<string,string>={};
 let selected='',selectedGroup='';
 const menuItems:MenuProps['items']=groups.map((group,i)=>{
  const key=`group-${i}`,label=plainText(group.querySelector('.nav-title'));
  const children=Array.from(group.querySelectorAll('button')).map((btn,j)=>{
   const name=btn.dataset.navLabel||plainText(btn),itemKey=`${i}-${j}`,icon=btn.querySelector('.nav-icon')?.innerHTML||'';
   actions[itemKey]=btn.getAttribute('onclick')||'';
   if(btn.classList.contains('active')){selected=itemKey;selectedGroup=key}
   return {key:itemKey,label:name,title:name,icon:<span className="kit-menu-icon" dangerouslySetInnerHTML={{__html:icon}}/>};
  });
  if((group as HTMLElement).dataset.collapsible==='true')return {key,label,children,icon:<span className="platform-menu-icon">{label.slice(0,1)}</span>};
  return {type:'group',key,label,children};
 });
 const hasSubmenus=groups.some(group=>(group as HTMLElement).dataset.collapsible==='true');
 const [openGroups,setOpenGroups]=useState<string[]>(selectedGroup?[selectedGroup]:[]);
 const foot=nav.querySelector('.nav-foot');
 return <><Menu className={'kit-menu sidebar-menu'+(hasSubmenus?' platform-sidebar-menu':'')} mode="inline" inlineCollapsed={compact} items={menuItems} selectedKeys={selected?[selected]:[]} openKeys={hasSubmenus?openGroups:undefined} onOpenChange={setOpenGroups} onClick={({key})=>invoke(actions[key])}/>{foot?convert(foot,999):null}</>;
}
function headerNode(el:HTMLElement,key:number|string){const original=el.querySelector('h1');if(!original)return <div {...propsOf(el)} key={key}>{childrenOf(el)}</div>;const breadcrumb=el.querySelector('.breadcrumb');const desc=el.querySelector('p');const actions=el.querySelector('.heading-actions')||Array.from(el.children).find(n=>n.tagName==='BUTTON');return <div key={key} className="kit-page-header">{breadcrumb?<Breadcrumb items={plainText(breadcrumb).split('/').map(v=>({title:v.trim()}))}/>:null}<PageHeader title={plainText(original)} description={desc?plainText(desc):undefined} actions={actions?convert(actions,0):null} titleLevel={1}/></div>;}
function metricNode(el:HTMLElement,key:number|string){const title=el.querySelector(':scope > .card-title');const value=el.querySelector(':scope > .value');if(!title||!value)return null;const unit=value.querySelector('.unit');const copy=value.cloneNode(true) as HTMLElement;copy.querySelector('.unit')?.remove();const foot=el.querySelector(':scope > .card-foot');return <div key={key} className={`${el.className} kit-metric-wrapper`}><MetricCard title={<span className="kit-metric-title">{childrenOf(title)}</span>} value={plainText(copy)} suffix={unit?plainText(unit):undefined} caption={foot?<span className="kit-metric-compare">{childrenOf(foot)}</span>:null} className={el.classList.contains('highlight')?'kit-metric-highlight':''}/></div>;}
function panelNode(el:HTMLElement,key:number|string){const header=el.querySelector(':scope > .panel-head');if(!header)return null;const title=header.querySelector('h2');const description=header.querySelector('.sub');const extra=header.querySelector('.panel-actions');const body=Array.from(el.childNodes).filter(n=>n!==header);return <section key={key} {...propsOf(el)} className={`${el.className} kit-section`}><SectionCard className="kit-panel-card" title={title?<span className="kit-section-heading">{childrenOf(title)}</span>:''} description={description?plainText(description):undefined} extra={extra?<div className="panel-actions">{childrenOf(extra)}</div>:undefined}>{body.map((n,i)=>convert(n,i))}</SectionCard></section>;}
function regularTable(el:HTMLElement,key:number|string){const table=el.querySelector(':scope > table');if(!table||table.querySelector('tfoot, colgroup, [rowspan], [colspan]')||el.classList.contains('sales-matrix')||el.classList.contains('sales-hierarchy')||el.classList.contains('rfm-matrix-wrap'))return null;const th=Array.from(table.querySelectorAll('thead > tr:first-child > th'));const trs=Array.from(table.querySelectorAll('tbody > tr'));if(!th.length||trs.some(tr=>tr.children.length!==th.length))return null;
 const columns=th.map((h,i)=>({title:<span className="kit-table-title">{childrenOf(h)}</span>,dataIndex:`c${i}`,key:`c${i}`,align:h.classList.contains('num')?'right' as const:'left' as const,render:(value:ReactNode)=>value}));const data=trs.map((tr,i)=>{const row:Record<string,any>={key:i};Array.from(tr.children).forEach((td,j)=>row[`c${j}`]=<>{childrenOf(td)}</>);return row});return <div key={key} {...propsOf(el)} className={`${el.className} kit-table-wrap`}><Table className="kit-data-table" columns={columns} dataSource={data} pagination={false} size="middle" scroll={{x:'max-content'}} locale={{emptyText:'暂无数据'}}/></div>;
}
function convert(node:Node,key:number|string):ReactNode{if(node.nodeType===Node.TEXT_NODE)return node.textContent;if(node.nodeType!==Node.ELEMENT_NODE)return null;const el=node as HTMLElement;const tag=el.tagName.toLowerCase();if(el.namespaceURI==='http://www.w3.org/2000/svg')return <span key={key} className="kit-svg" dangerouslySetInnerHTML={{__html:el.outerHTML}}/>;if(tag==='button')return buttonNode(el as HTMLButtonElement,key);if(tag==='select')return <SelectControl key={key} el={el as HTMLSelectElement}/>;
 if(tag==='input'){const input=el as HTMLInputElement,p=propsOf(el);if(['checkbox','radio','hidden'].includes(input.type))return <input {...p} key={key}/>;const inputProps={...p};delete inputProps.className;return <Input {...inputProps} key={key} className={`kit-input ${p.className||''}`}/>;}
 if(el.classList.contains('page-heading'))return headerNode(el,key);
 if(el.classList.contains('card')){const card=metricNode(el,key);if(card)return card;}
 if(el.classList.contains('panel')&&el.querySelector(':scope > .panel-head')){const card=panelNode(el,key);if(card)return card;}
 if(el.classList.contains('table-wrap')){const table=regularTable(el,key);if(table)return table;}
 if(el.classList.contains('tag')&&tag==='span'){const color=el.classList.contains('green')?'success':el.classList.contains('red')?'error':el.classList.contains('orange')?'warning':'default';return <Tag key={key} color={color} className="kit-status-tag">{plainText(el)}</Tag>;}
 if(el.classList.contains('seg')||el.classList.contains('tabs')||el.classList.contains('config-tabs')){const buttons=Array.from(el.children).filter((b):b is HTMLButtonElement=>b.tagName==='BUTTON');if(buttons.length&&buttons.length===el.children.length){const active=Math.max(0,buttons.findIndex(b=>b.classList.contains('active')));const change=(i:string|number)=>{const b=buttons[Number(i)];if(b)invoke(b.getAttribute('onclick'),b);};if(el.classList.contains('seg'))return <Segmented key={key} className="kit-segmented" size="middle" value={String(active)} options={buttons.map((b,i)=>({label:plainText(b),value:String(i),disabled:b.disabled}))} onChange={change}/>;return <div key={key} className="kit-tabs"><Tabs size="small" activeKey={String(active)} onChange={change} items={buttons.map((b,i)=>({label:plainText(b),key:String(i),disabled:b.disabled}))}/></div>;}}
 const props=propsOf(el);if(['img','br','hr','wbr','area','col','meta','link'].includes(tag))return React.createElement(tag,{...props,key});return React.createElement(tag,{...props,key},childrenOf(el));}
import React from 'react';

function preparePage(){clearViews('main','nav');pageEnhanced=false;}
function enhancePage(){if(pageEnhanced)return;pageEnhanced=true;const nav=document.getElementById('nav')!,main=document.getElementById('main')!;const navCopy=nav.cloneNode(true) as HTMLElement;const mainCopy=main.cloneNode(true) as HTMLElement;nav.replaceChildren();main.replaceChildren();portals.set('nav',{target:nav,content:<MenuView nav={navCopy}/>,revision:++revision});const eventPage=mainCopy.querySelector<HTMLElement>('[data-event-page]');const content=eventPage?<EventMarketing page={eventPage.dataset.eventPage as EventPage} platform={eventPage.dataset.eventPlatform as Platform} shops={JSON.parse(eventPage.dataset.eventShops||'[]')} initialSelection={takeEventNavigation()} onNavigate={page=>invokeGlobal('goEventPage('+JSON.stringify(eventPage.dataset.eventPlatform)+','+JSON.stringify(page)+')')}/>:<>{childrenOf(mainCopy)}</>;portals.set('main',{target:main,content,revision:++revision});commit();}
function clearLayer(){clearViews('layer');}
function enhanceLayer(){const target=document.getElementById('layer')!;const modal=target.querySelector('.modal');const drawer=target.querySelector('.drawer');const el=(modal||drawer) as HTMLElement|null;if(!el)return;const title=plainText(el.querySelector('.modal-header h2'));const body=el.querySelector('.modal-body')!,footer=el.querySelector('.modal-footer')!;const bodyContent=<div className="kit-overlay-body">{childrenOf(body)}</div>;const footerContent=<div className="kit-overlay-footer">{childrenOf(footer)}</div>;const close=()=>invokeGlobal('closeLayer()');target.replaceChildren();const content=modal?<Modal open getContainer={false} title={title} width={el.classList.contains('wide')?720:560} onCancel={close} footer={footerContent} className="kit-modal" destroyOnClose keyboard>{bodyContent}</Modal>:<Drawer open getContainer={false} title={title} width={Math.min(480,window.innerWidth-16)} onClose={close} footer={footerContent} className="kit-drawer" keyboard>{bodyContent}</Drawer>;replaceView('layer',target,content);}
function showToast(text:string){const target=document.getElementById('toasts')!;clearViews('toast');target.replaceChildren();replaceView('toast',target,<div className="kit-toast"><span className="kit-toast-dot"/>{text}</div>);window.setTimeout(()=>clearViews('toast'),3400);}
export const bridge={preparePage,enhancePage,clearLayer,enhanceLayer,showToast,resetEventMarketing};
