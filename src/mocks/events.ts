export const platforms = ['淘宝', '京东', '抖店'] as const;
export type Platform = typeof platforms[number];
export type Shop = {id:string; platform:Platform; name:string};
export const groups = [
  {id:'payment', name:'订单催付'},
  {id:'order', name:'交易关怀'},
  {id:'logistics', name:'物流关怀'},
  {id:'afterSale', name:'售后关怀'},
  {id:'package', name:'个性化包裹'},
  {id:'member', name:'会员关怀'},
  {id:'retention', name:'复购与召回'},
] as const;
type GroupId = typeof groups[number]['id'];
export type Scene = {id:string; group:GroupId; name:string; trigger:string; description:string; platforms:readonly Platform[]};
const all = platforms;
const tb = ['淘宝'] as const;
const dy = ['抖店'] as const;
const tbdy = ['淘宝','抖店'] as const;
// Platform mapping is a review fixture based on the supplied competitor screens, with proposed member examples.
export const scenes: Scene[] = [
  {id:'unpaid',group:'payment', name:'普通催付',trigger:'下单未支付',description:'提醒客户完成支付，促进订单转化。',platforms:all},
  {id:'close',group:'payment',name:'预关闭催付',trigger:'订单即将关闭',description:'在订单即将关闭前提醒客户支付。',platforms:tb},
  {id:'groupbuy',group:'payment',name:'聚划算催付',trigger:'活动订单未支付',description:'提醒聚划算活动客户及时付款。',platforms:tb},
  {id:'deposit',group:'payment',name:'预售定金催付',trigger:'预售订单定金未支付',description:'提醒客户在定金期内完成支付。',platforms:tb},
  {id:'balance',group:'payment',name:'预售尾款催付',trigger:'尾款期内未支付',description:'提醒已付定金客户按时支付尾款。',platforms:tb},
  {id:'created',group:'order',name:'下单关怀',trigger:'订单创建成功',description:'发送下单提醒及服务信息。',platforms:all},
  {id:'deposit-paid',group:'order',name:'定金支付关怀',trigger:'定金支付成功',description:'告知客户预售安排及尾款时间。',platforms:tb},
  {id:'paid',group:'order',name:'支付关怀',trigger:'订单支付成功',description:'感谢购买并提供订单服务信息。',platforms:all},
  {id:'shipped',group:'logistics',name:'发货关怀',trigger:'订单全部发货',description:'通知客户商品已发出及物流信息。',platforms:all},
  {id:'partial',group:'logistics',name:'分批发货关怀',trigger:'部分商品发货',description:'告知分批发货安排。',platforms:tb},
  {id:'delay',group:'logistics',name:'延迟发货关怀',trigger:'超过预计发货时间',description:'向客户说明延迟原因及安排。',platforms:dy},
  {id:'city',group:'logistics',name:'同城关怀',trigger:'包裹到达收件城市',description:'提醒客户关注包裹投递进度。',platforms:tb},
  {id:'delivery',group:'logistics',name:'派件关怀',trigger:'物流开始派件',description:'提醒客户准备接收商品。',platforms:tb},
  {id:'signed',group:'logistics',name:'签收关怀',trigger:'包裹签收成功',description:'确认签收情况并提供售后服务入口。',platforms:tb},
  {id:'received',group:'logistics',name:'确认收货关怀',trigger:'订单确认收货',description:'进行使用关怀及满意度沟通。',platforms:all},
  {id:'refund-request',group:'afterSale',name:'退款申请关怀',trigger:'客户发起退款申请',description:'告知客户退款受理进度。',platforms:tb},
  {id:'return-shipping',group:'afterSale',name:'买家退货提醒',trigger:'退款退货申请已同意',description:'提醒客户按要求完成退货。',platforms:tb},
  {id:'return-receive',group:'afterSale',name:'退货收货关怀',trigger:'退货已寄出',description:'告知客户退货处理安排。',platforms:tb},
  {id:'refund-success',group:'afterSale',name:'退款成功关怀',trigger:'退款完成',description:'通知客户退款处理结果。',platforms:tb},
  {id:'aftercare',group:'afterSale',name:'售后关怀',trigger:'客户发起售后申请',description:'提供售后服务方案及进度信息。',platforms:dy},
  {id:'custom',group:'order',name:'自定义关怀',trigger:'指定订单事件',description:'按订单事件设置关怀规则。',platforms:tb},
  {id:'parcel',group:'package',name:'个性化包裹',trigger:'订单满足包裹规则',description:'按客户或商品条件生成订单备注。',platforms:all},
  {id:'join',group:'member',name:'入会关怀',trigger:'会员入会成功',description:'向新会员发送欢迎及权益信息。',platforms:all},
  {id:'birthday',group:'member',name:'生日关怀',trigger:'会员生日临近',description:'在会员生日时发送祝福及权益信息。',platforms:all},
  {id:'member-expiry',group:'member',name:'会员权益到期提醒',trigger:'会员权益即将到期',description:'提醒会员及时使用权益。',platforms:all},
  {id:'store-repeat',group:'retention',name:'店铺回购营销',trigger:'客户达到约定回购周期',description:'在店铺回购周期内触达客户。',platforms:tb},
  {id:'product-repeat',group:'retention',name:'商品回购营销',trigger:'商品达到预计复购周期',description:'提醒客户按需补货或再次购买。',platforms:tb},
  {id:'festival',group:'retention',name:'节日营销',trigger:'到达设定节日',description:'在节日期间向目标客户发送关怀。',platforms:tb},
];
export type Plan = {id:number; name:string; sceneId:string; shopId:string; status:'active'|'draft'|'paused'; date:string};
export const initialPlans:Plan[] = [
  {id:1,name:'旗舰店未支付订单提醒',sceneId:'unpaid',shopId:'DY101',status:'active',date:'2026-12-18'},
  {id:2,name:'天猫日常催付',sceneId:'unpaid',shopId:'TB201',status:'active',date:'2026-12-12'},
  {id:3,name:'天猫支付感谢',sceneId:'paid',shopId:'TB201',status:'active',date:'2026-12-16'},
  {id:4,name:'京东发货通知',sceneId:'shipped',shopId:'JD301',status:'active',date:'2026-12-15'},
  {id:5,name:'家居店会员欢迎',sceneId:'join',shopId:'DY102',status:'draft',date:'2026-12-21'},
  {id:6,name:'天猫新客个性化包裹',sceneId:'parcel',shopId:'TB201',status:'paused',date:'2026-12-17'},
  {id:7,name:'旗舰店售后服务提醒',sceneId:'aftercare',shopId:'DY101',status:'active',date:'2026-12-19'},
];
export const records = initialPlans.filter(p=>p.status!=='draft').flatMap(p => [0,1,2,3,4].map(i=>({id:`EV-${p.id}0${i+1}`,planId:p.id,date:`${['2026-12-21','2026-12-20','2026-12-19','2026-12-13','2026-11-29'][i]} 10:${20+p.id*3+i}:08`,result:i===2&&p.id%2===1?'失败':'成功'})));
