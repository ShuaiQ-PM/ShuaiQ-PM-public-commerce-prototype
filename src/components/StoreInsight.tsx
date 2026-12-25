import { useState } from 'react';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { Button, Tooltip } from './index';

type ShopRow = {
  id:string; name:string; channel:string; customerCount:string;
  deals:string; amount:string; average:string; returnRate:string;
  reached:number|null; buyers:number|null; rate:string;
};
type InsightProps = {
  rows: ShopRow[];
  initialShop: string;
  onSelect:(id:string)=>void;
};

function Label({name,rule}:{name:string;rule:string}) {
  return <span className="insight-label">{name}
    <Tooltip title={rule} trigger={['hover','focus']}>
      <Button type="text" size="small" className="insight-help" aria-label={name+'说明'} icon={<QuestionCircleOutlined/>}/>
    </Tooltip>
  </span>;
}
function Value({name,rule,value}:{name:string;rule:string;value:string|number|null}) {
  return <div className="insight-value">
    <Label name={name} rule={rule}/>
    <strong>{typeof value==='number'?value.toLocaleString('zh-CN'):value??'—'}</strong>
  </div>;
}
export function StoreInsight({rows,initialShop,onSelect}:InsightProps) {
  const [key,setKey]=useState(initialShop);
  const shop=rows.find(row=>row.id===key) ?? rows[0];
  if(!shop) return null;
  const countRule='截至所选周期末，在该店铺下过单的客户数，按店铺内客户去重。拼多多按下单订单数统计。';
  const ratio=shop.reached ? (shop.buyers??0)/shop.reached : 0;
  const edge=(1-ratio)*50;
  const mid=edge/2;
  return <div className="insight-layout">
    <div className="insight-list" role="group" aria-label="选择洞察店铺">
      <div className="insight-list-head"><span>店铺名称</span><Label name="累计下单客户数" rule={countRule}/></div>
      {rows.map(row=><Button key={row.id} type="text" aria-pressed={row.id===shop.id}
        onClick={()=>{setKey(row.id);onSelect(row.id)}}>
        <span className="insight-shop"><small>{row.channel}</small><span>{row.name}</span></span>
        <b>{row.customerCount}</b>
      </Button>)}
    </div>
    <div className="insight-detail" aria-live="polite">
      <div className="insight-trades">
        <Value name="成交客户数" rule="所选周期内支付成功的客户数，按店铺去重。拼多多按支付订单数统计。" value={shop.deals}/>
        <Value name="成交金额" rule="所选周期内支付成功的订单实付金额，含实付运费。" value={shop.amount}/>
        <Value name="客单价" rule="成交金额除以成交客户数。" value={shop.average}/>
        <Value name="退单率" rule="所选周期内支付且截至数据更新时已全额退款的订单数，占同期支付订单数的比例。" value={shop.returnRate}/>
      </div>
      <div className="insight-path">
        <div className="insight-stages">
          <Value name="触达人数" rule="所选周期内收到店铺营销消息的去重客户数。" value={shop.reached}/>
          <Value name="成交转化人数" rule="所选周期内收到营销消息后支付成功的去重客户数，同一客户只计一次。" value={shop.buyers}/>
        </div>
        <div className="insight-funnel" aria-hidden="true">
          {shop.reached ? <>
            <div style={{clipPath:`polygon(0 0, 100% 0, ${100-mid}% 100%, ${mid}% 100%)`}}>触达</div>
            <div style={{clipPath:`polygon(${mid}% 0, ${100-mid}% 0, ${100-edge}% 100%, ${edge}% 100%)`}}>
              {ratio>=0.22?'成交':null}
            </div>
          </> : <span>暂无触达记录</span>}
        </div>
        <Value name="成交转化率" rule="成交转化人数除以触达人数。无触达记录时显示 —。" value={shop.rate}/>
      </div>
    </div>
  </div>;
}
