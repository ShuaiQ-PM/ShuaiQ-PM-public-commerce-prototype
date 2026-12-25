export type Shop = {id:string; channel:string; name:string; status:string};
export type CatalogSource = {shops:Shop[]; goods:[string,number][]; specs:string[]; last:string; admin:boolean};
export type Listing = {
  id:string; shop:Shop; title:string; code:string; model:string; category:string;
  pack:string; price:number; status:string; barcode:string; sku:string[];
  group:string; reason:string; candidate:string; hasSales:boolean;
};
export type Product = {id:string; name:string; items:Listing[]; pending:boolean; shops:number};
export type Sales = {id:string; name:string; shop:string; units:number; amount:number};
type Mapping = {group:string; reason:string};
type State = {links:Record<string,Mapping>; names:Record<string,string>; synced:Record<string,string>};
const key='xingyun-public-product-links-v1';
let state:State={links:{},names:{},synced:{}};
try {
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved?.links && saved.names && saved.synced)state=saved;
} catch { /* Private browsing can disable storage. */ }

export function saveCatalog(next:State){
  state=next;
  try {localStorage.setItem(key,JSON.stringify(next))}catch{ /* Session only. */ }
}
export function catalogState(){return state}
export function getListings(source:CatalogSource):Listing[]{
  const listings=source.shops.flatMap((shop,index)=>{
    const products:[string,number][]=[...source.goods,['随行杯替换杯盖',19]];
    return products.map(([title,price],i)=>{
      const id=shop.id+'-P'+(1001+i);
      const code='XY-'+(1001+i);
      const pack=i===6?'四件套':i===5?'四件套':'单件';
      const model='X'+(1001+i);
      const category=['杯壶','杯壶','家纺','收纳','洗护','餐具','家纺','收纳','家纺','洗护','杯壶'][i];
      const missing=(shop.id==='TB201'&&i===0)||(shop.id==='DY102'&&i===2)||(shop.id==='PDD401'&&i===4);
      const barcodeOnly=shop.id==='JD301'&&i===1;
      const barcode=missing?'':'69010000'+String(1001+i);
      const priceChange=state.synced[shop.id]&&i===0?2:0;
      const sellerCode=missing||barcodeOnly?'':code;
      const defaultGroup='SPU-'+id;
      const mapping=state.links[id];
      const group=mapping?.group||defaultGroup;
      return {id,shop,title:shop.id==='TB201'&&i===0?'云感保温杯 · 轻便随行款':title,
        code:sellerCode,model,category,pack,price:price+index*2+priceChange,barcode,
        sku:source.specs.map((_,n)=>id+'-S'+(n+1)),
        status:i===10||((i+index)%9===0)?'已下架':'在售',
        group,reason:mapping?.reason||(missing?'待确认':barcodeOnly?'条码匹配':'商品编码匹配'),
        candidate:'',hasSales:i<source.goods.length};
    });
  });
  // Use verified merchant codes or barcodes with the same model and packaging.
  // Store listing IDs remain intact, including after a manual override.
  const verified=new Map<string,string>();
  const lookup=new Map<string,string>();
  for(const item of listings){
    if(!item.code)continue;
    const signature=[item.model,item.category,item.pack].join('|');
    const group='SPU-'+item.code.slice(3);
    verified.set(item.code+'|'+signature,group);
    if(item.barcode)lookup.set(item.barcode+'|'+signature,group);
  }
  for(const item of listings){
    if(state.links[item.id])continue;
    const signature=[item.model,item.category,item.pack].join('|');
    const byCode=verified.get(item.code+'|'+signature);
    const byBarcode=lookup.get(item.barcode+'|'+signature);
    if(byCode&&byBarcode&&byCode!==byBarcode){
      item.reason='待确认';
    }else if(byCode||byBarcode){
      item.group=byCode||byBarcode!;
    }else{
      item.reason='待确认';
    }
  }
  for(const item of listings){
    if(item.reason!=='待确认')continue;
    const candidate=listings.find(other=>other.shop.id!==item.shop.id&&other.reason!=='待确认'&&other.reason!=='人工拆分'&&other.reason!=='保持独立'
      &&other.model===item.model&&other.pack===item.pack&&other.category===item.category);
    item.candidate=candidate?.group||'';
  }
  return listings;
}
export function getProducts(list:Listing[]):Product[]{
  const groups=new Map<string,Product>();
  for(const item of list){
    const group=groups.get(item.group)??{id:item.group,name:state.names[item.group]||item.title,items:[],pending:false,shops:0};
    group.items.push(item);
    group.pending=group.pending||item.reason==='待确认';
    group.shops=new Set(group.items.map(x=>x.shop.id)).size;
    groups.set(item.group,group);
  }
  return [...groups.values()].sort((a,b)=>Number(b.pending)-Number(a.pending)||a.id.localeCompare(b.id));
}
export function aggregateProducts(sales:Sales[],shops:Shop[],goods:CatalogSource['goods'],specs:string[],last:string){
  const listings=new Map(getListings({shops,goods,specs,last,admin:false}).map(item=>[item.id,item]));
  const result=new Map<string,Sales & {shops:Set<string>}>();
  for(const sale of sales){
    const listing=listings.get(sale.id);
    const id=listing?.group||sale.id;
    const name=state.names[id]||listing?.title||sale.name;
    const value=result.get(id)??{id,name,amount:0,units:0,shop:'',shops:new Set<string>()};
    value.units+=sale.units;
    value.amount+=sale.amount;
    value.shops.add(sale.shop);
    value.shop=value.shops.size+' 家店铺';
    result.set(id,value);
  }
  return [...result.values()];
}
