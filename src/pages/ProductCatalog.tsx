import { useState } from 'react';
import { SearchOutlined, SyncOutlined, MergeCellsOutlined, HistoryOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Input, Modal, Select, Space, Table, Tag, Tooltip, SectionCard } from '../components';
import { catalogState, getListings, getProducts, saveCatalog, type CatalogSource, type Listing, type Product } from '../mocks/catalog';
import './catalog.css';

type Props={source:CatalogSource; onReport:(shopId:string,id:string)=>void};
const options=(values:string[])=>[...new Set(values)].map(value=>({value,label:value}));
const price=(value:number)=>'¥'+value.toFixed(2);
function productPrice(items:Listing[]){
  const prices=items.map(item=>item.price);
  const low=Math.min(...prices),high=Math.max(...prices);
  return price(low)+(low===high?'':' – '+price(high));
}
function productStatus(p:Product){
  return p.pending?<Tag color="warning">待确认</Tag>:p.items.length>1?<Tag color="success">已合并</Tag>:<Tag>独立商品</Tag>;
}
function compatible(items:Listing[]){
  const first=items[0];
  return items.every(item=>item.model===first.model&&item.pack===first.pack&&item.category===first.category)
    &&new Set(items.map(item=>item.shop.id)).size===items.length;
}
export function ProductCatalog({source,onReport}:Props){
  const [state,setState]=useState(catalogState);
  const [channel,setChannel]=useState('');
  const [shop,setShop]=useState('');
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState('');
  const [selected,setSelected]=useState<string[]>([]);
  const [detail,setDetail]=useState('');
  const [merge,setMerge]=useState<string[]>([]);
  const [name,setName]=useState('');
  const [detach,setDetach]=useState<Listing>();
  const [sync,setSync]=useState(false);
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState('');
  const rows=getListings(source);
  const products=getProducts(rows);
  const shops=source.shops.filter(s=>!channel||s.channel===channel);
  const matches=(item:Listing)=>(!channel||item.shop.channel===channel)&&(!shop||item.shop.id===shop);
  const scoped=rows.filter(matches);
  const filtered=products.filter(p=>{
    const entries=p.items.filter(matches);
    const words=[p.name,p.id,...entries.flatMap(x=>[x.title,x.id,x.code,x.barcode,x.model,...x.sku])];
    return entries.length&&(!status||status==='pending'&&p.pending||status==='merged'&&p.items.length>1||status==='single'&&!p.pending&&p.items.length===1)
      && words.some(word=>word.toLowerCase().includes(query.trim().toLowerCase()));
  });
  const target=products.find(p=>p.id===detail);
  const merging=products.filter(p=>merge.includes(p.id));
  const picked=products.filter(p=>selected.includes(p.id));
  const mergeItems=merging.flatMap(p=>p.items);
  const pending=products.filter(p=>p.pending&&p.items.some(matches)).length;
  const clear=()=>{setSelected([]);setFeedback('')};
  const commit=(next:typeof state)=>{
    saveCatalog(next);
    setState(next);
    setSelected([]);
  };
  function startMerge(ids:string[]){
    const matches=products.filter(p=>ids.includes(p.id));
    if(matches.length<2||!compatible(matches.flatMap(p=>p.items))){
      setFeedback('仅可合并不同店铺、同型号和同包装的商品。');
      return;
    }
    const primary=matches.find(p=>p.items.length>1)??matches[0];
    setMerge([primary.id,...matches.filter(p=>p!==primary).map(p=>p.id)]);
    setName(primary.name);
    setFeedback('');
  }
  function confirmMerge(){
    const links={...state.links};
    for(const item of mergeItems)links[item.id]={group:merge[0],reason:'人工确认'};
    commit({...state,links,names:{...state.names,[merge[0]]:name.trim()}});
    setMerge([]);
    setDetail(merge[0]);
    setFeedback('已合并 '+mergeItems.length+' 个店铺商品');
  }
  function keepSeparate(){
    const links={...state.links};
    for(const item of mergeItems.filter(x=>x.reason==='待确认')){
      links[item.id]={group:item.group,reason:'保持独立'};
    }
    commit({...state,links});
    setMerge([]);
    setDetail('');
    setFeedback('已保留独立商品');
  }
  function confirmDetach(){
    if(!detach)return;
    const group='SPU-'+detach.id;
    commit({...state,links:{...state.links,[detach.id]:{group,reason:'人工拆分'}},
      names:{...state.names,[group]:detach.title}});
    setDetach(undefined);
    setFeedback('已拆分为独立商品');
  }
  function syncShop(s:typeof shops[number]){
    if(s.status==='已失效'||busy)return;
    setBusy(true);
    setFeedback('');
    setTimeout(()=>{
      const next={...catalogState(),synced:{...catalogState().synced,[s.id]:source.last+' 06:00'}};
      commit(next);
      setBusy(false);
      setFeedback(s.name+' · 已更新 '+rows.filter(row=>row.shop.id===s.id).length+' 个商品');
    },450);
  }
  const showCandidate=(p:Product)=>{
    const candidate=products.find(group=>group.id===p.items[0].candidate);
    if(candidate)startMerge([candidate.id,p.id]);
    else setDetail(p.id);
  };
  const syncTime=(s:typeof shops[number])=>state.synced[s.id]||source.last+' 03:30';
  return <div className="catalog">
    <Card className="catalog-filters">
      <Select aria-label="渠道" value={channel} options={[{value:'',label:'全部渠道'},...options(source.shops.map(s=>s.channel))]}
        onChange={value=>{setChannel(value);setShop('');clear()}}/>
      <Select aria-label="店铺" value={shop} options={[{value:'',label:'全部店铺'},...shops.map(s=>({value:s.id,label:s.name}))]}
        onChange={value=>{setShop(value);clear()}}/>
      <Select aria-label="合并状态" value={status} options={[{value:'',label:'全部状态'},{value:'pending',label:'待确认'},{value:'merged',label:'已合并'},{value:'single',label:'独立商品'}]}
        onChange={value=>{setStatus(value);clear()}}/>
      <Input prefix={<SearchOutlined/>} aria-label="搜索商品" placeholder="商品名称、编码、条码或 SKU" value={query} allowClear
        onChange={event=>{setQuery(event.target.value);clear()}}/>
      <Button onClick={()=>{setStatus('');setShop('');setChannel('');setQuery('');clear()}}>重置</Button>
      <Button icon={<HistoryOutlined/>} onClick={()=>{setFeedback('');setSync(true)}}>同步记录</Button>
    </Card>
    <SectionCard title={<div className="catalog-counts">
      <span>统一商品 <b>{new Set(scoped.map(i=>i.group)).size}</b></span>
      <span>店铺商品 <b>{scoped.length}</b></span>
      <Button type="link" onClick={()=>{setStatus('pending');clear()}}>待确认 {pending}</Button>
    </div>} extra={<Space>
      {selected.length>0&&<span>已选 {selected.length} 项</span>}
      {source.admin&&<Button type="primary" icon={<MergeCellsOutlined/>} disabled={picked.length<2}
        onClick={()=>startMerge(selected)}>合并商品</Button>}
    </Space>}>
      {feedback&&!sync&&!detail&&<div role="status" className="catalog-message">{feedback}</div>}
      <Table<Product> className='kit-data-table' rowKey="id" dataSource={filtered} scroll={{x:890}} pagination={{pageSize:10,showSizeChanger:false,showTotal:n=>'共 '+n+' 件商品'}}
        rowSelection={source.admin?{selectedRowKeys:selected,onChange:keys=>{setSelected(keys.map(String));setFeedback('')}}:undefined}
        columns={[
          {title:'统一商品',width:225,render:(_,p)=><div className="catalog-name">
            <Button type="link" onClick={()=>{setDetail(p.id);setFeedback('')}}>{p.name}</Button>
            <small>{p.id} · {p.items[0].category}</small></div>},
          {title:'商家编码',width:100,render:(_,p)=>p.items.find(x=>x.code)?.code||'—'},
          {title:'渠道',width:155,render:(_,p)=>[...new Set(p.items.filter(matches).map(x=>x.shop.channel))].join('、')},
          {title:'店铺数',width:78,align:'right',render:(_,p)=>new Set(p.items.filter(matches).map(x=>x.shop.id)).size},
          {title:'售价范围',width:140,align:'right',render:(_,p)=>productPrice(p.items.filter(matches))},
          {title:'状态',width:94,render:(_,p)=>productStatus(p)},
          {title:'操作',width:112,render:(_,p)=><Space size={6}>
            <Button type="link" onClick={()=>{setDetail(p.id);setFeedback('')}}>详情</Button>
            {source.admin&&p.pending&&<Button type="link" onClick={()=>showCandidate(p)}>核对</Button>}
          </Space>}
        ]}/>
    </SectionCard>
    <Drawer className='catalog-drawer' open={!!target} width={Math.min(780,window.innerWidth)} title={target?.name}
      onClose={()=>{setDetail('');setFeedback('')}}>
      {target&&<>
        <div className="catalog-meta">{target.id} · {target.items[0].model} · {target.items[0].pack} · {target.shops} 家店铺 {productStatus(target)}</div>
        {feedback&&<div role="status" className="catalog-message">{feedback}</div>}
        {target.pending&&source.admin&&<Button type="primary" onClick={()=>showCandidate(target)}>核对同款</Button>}
        <Table<Listing> className="kit-data-table" rowKey="id" dataSource={target.items} pagination={false} size="small" scroll={{x:640}}
          expandable={{expandedRowRender:item=><div className="catalog-specs">
            {item.sku.map((sku,i)=><div key={sku}><span>{source.specs[i]}</span><span>{sku}</span><span>统一规格 {target.id}-S{i+1}</span></div>)}
          </div>}}
          columns={[
            {title:'渠道 / 店铺',render:(_,x)=><div>{x.shop.channel} · {x.shop.name}<small>{x.id}</small></div>},
            {title:'售价',render:(_,x)=>price(x.price)},{title:'状态',dataIndex:'status'},
            {title:'关联方式',dataIndex:'reason'},
            {title:'操作',render:(_,x)=><Space size={4}>
              {x.hasSales&&<Button type="link" onClick={()=>onReport(x.shop.id,x.id)}>复购分析</Button>}
              {source.admin&&target.items.length>1&&<Button type="link" onClick={()=>setDetach(x)}>拆分</Button>}
            </Space>}
          ]}/>
      </>}
    </Drawer>
    <Modal open={merge.length>0} title="核对并合并商品" width={780}
      footer={(_,buttons)=><>{mergeItems.some(x=>x.reason==='待确认')&&<Button onClick={keepSeparate}>保持独立</Button>}<buttons.CancelBtn/><buttons.OkBtn/></>} okText="确认合并" okButtonProps={{disabled:!name.trim()}}
      onCancel={()=>setMerge([])} onOk={confirmMerge}>
      <label className="catalog-field">统一商品名称<Input value={name} maxLength={60} onChange={e=>setName(e.target.value)}/></label>
      <div className="catalog-meta">保留 {merge[0]} · {mergeItems[0]?.model} · {mergeItems[0]?.pack} · {mergeItems.length} 个店铺商品</div>
      <Table<Listing> className="kit-data-table" size="small" rowKey="id" dataSource={mergeItems} pagination={false} scroll={{x:630}}
        columns={[
          {title:'店铺',render:(_,x)=>x.shop.name},{title:'商品名称',dataIndex:'title'},
          {title:'商品编码',render:(_,x)=>x.code||'—'},{title:'条码',render:(_,x)=>x.barcode||'—'},
          {title:'规格数',render:(_,x)=>x.sku.length}
        ]}/>
    </Modal>
    <Modal open={!!detach} title="拆分店铺商品" okText="确认拆分" onCancel={()=>setDetach(undefined)} onOk={confirmDetach}>
      将「{detach?.shop.name}」的「{detach?.title}」拆为独立商品。后续同步保留此关联。
    </Modal>
    <Drawer className='catalog-drawer' title="商品同步记录" width={Math.min(640,window.innerWidth)} open={sync} onClose={()=>{setSync(false);setFeedback('')}}>
      <div className="catalog-meta">授权后自动拉取 · 每日增量更新</div>
      {feedback&&<div role="status" className="catalog-message">{feedback}</div>}
      <Table className="kit-data-table" rowKey="id" dataSource={shops.filter(s=>!shop||s.id===shop)} pagination={false} size="small" scroll={{x:520}}
        columns={[
          {title:'店铺',render:(_,s)=><div>{s.channel} · {s.name}<small>{rows.filter(x=>x.shop.id===s.id).length} 个商品</small></div>},
          {title:'最近同步',render:(_,s)=>syncTime(s)},
          {title:'状态',render:(_,s)=>s.status==='正常'||state.synced[s.id]?<Tag color="success">已同步</Tag>:<Tag color="warning">{s.status}</Tag>},
          {title:'操作',render:(_,s)=>s.status==='已失效'?<Tooltip title="请重新授权店铺"><span>待授权</span></Tooltip>:
            source.admin?<Button icon={<SyncOutlined/>} loading={busy} onClick={()=>syncShop(s)}>{s.status==='正常'||state.synced[s.id]?'同步':'重试'}</Button>:'—'}
        ]}/>
    </Drawer>
  </div>;
}
