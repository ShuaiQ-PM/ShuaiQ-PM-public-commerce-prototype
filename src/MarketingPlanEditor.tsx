import { useState, type ReactNode } from 'react';
import { App, Button, Card, Checkbox, DatePicker, Form, Input, InputNumber, Modal, Radio, Select, Space, Tag, Typography } from 'antd';
import { ArrowLeftOutlined, CheckCircleFilled, DownOutlined, InfoCircleOutlined, PlusOutlined, UpOutlined, UserOutlined } from '@ant-design/icons';
import dayjs, { type Dayjs } from 'dayjs';
import { PageHeader } from './components/shared';
import { defaultPlanConfig, smsSignatures, smsTemplates, type AudienceMode, type ConditionField, type Plan, type PlanConfig, type Platform, type Scene, type Shop } from './mocks/events';

export type PlanValues = Pick<Plan,'name'|'sceneId'|'shopId'|'startAt'|'endAt'|'config'>;
type FormValues = PlanConfig & {name:string;sceneId:string;shopId:string;period:[Dayjs,Dayjs]};
type Props = {platform:Platform;shops:Shop[];scenes:Scene[];initialScene?:string;initialShop?:string;plan?:Plan;mode:'create'|'edit'|'view'|'copy';onCancel:()=>void;onSubmit:(values:PlanValues)=>void};
const audienceOptions:{value:AudienceMode;name:string;description:string}[]=[
  {value:'all',name:'全部',description:'店铺中有过下单记录的客户'},
  {value:'recommended',name:'推荐人群',description:'优先触达与场景匹配的客户'},
  {value:'custom',name:'自定义人群',description:'选择已保存的店铺客群'},
  {value:'rfm',name:'按 RFM 模型筛选',description:'根据客户价值分层选择客群'},
];
const customGroups=['近期新客','近30日高价值客户','沉睡待唤醒客户','历史复购客户'];
const recommendGroups=['高意向客户','近期新客','活跃老客','潜在复购客户'];
const rfmGroups=['重要价值客户','重要发展客户','重要保持客户','潜力客户','一般活跃客户','沉睡客户'];
const delayOptions=[['immediate','立即'],['5m','5 分钟后'],['15m','15 分钟后'],['30m','30 分钟后'],['1h','1 小时后'],['2h','2 小时后'],['1d','1 天后']].map(([value,label])=>({value,label}));
const dateFormat='YYYY-MM-DD HH:mm:ss';
const numericOptions=[{label:'等于',value:'eq'},{label:'大于',value:'gt'},{label:'大于等于',value:'gte'},{label:'小于',value:'lt'},{label:'小于等于',value:'lte'}];
const conditionFields:ConditionField[]=['订单金额','子订单数量','商品名称'];
const conditionOptions=conditionFields.map(field=>({label:field,value:field}));
const nameOptions=[{label:'包含',value:'contains'},{label:'不包含',value:'notContains'},{label:'等于',value:'eq'}];
function Section({title,children}:{title:string;children:ReactNode}){return <section className="plan-form-section"><h2>{title}</h2><div className="plan-form-content">{children}</div></section>}
function AudienceCards({value='all',onChange,estimate,disabled}:{value?:AudienceMode;onChange?:(value:AudienceMode)=>void;estimate:number|null;disabled?:boolean}){
 return <div className="audience-grid" role="radiogroup" aria-label="选择受众用户">{audienceOptions.map(item=><button type="button" key={item.value} role="radio" aria-checked={value===item.value} disabled={disabled} className={'audience-card'+(value===item.value?' selected':'')} onClick={()=>onChange?.(item.value)}><div className="audience-card-head"><strong>{item.name}</strong>{value===item.value&&<span>预估人数 {estimate===null?'—':estimate.toLocaleString('zh-CN')} <CheckCircleFilled/></span>}</div><div className="audience-card-desc">{item.description}</div></button>)}</div>
}
function PhonePreview({signature,template,shopName}:{signature?:string;template?:typeof smsTemplates[number];shopName?:string}){
 return <div className="phone-preview"><div className="phone-status"><span>9:41</span><span className="phone-status-icons">▮▮▮ ▰</span></div><div className="phone-contact"><span><UserOutlined/></span><small>短信预览</small></div><div className="phone-screen">{signature&&template?<div className="phone-message">【{signature}】{template.text.replaceAll('{店铺名称}',shopName||'星云生活')}</div>:<span className="phone-empty">选择签名与模板后预览</span>}</div><div className="phone-home"/></div>
}
export function MarketingPlanEditor({platform,shops,scenes,initialScene,initialShop,plan,mode,onCancel,onSubmit}:Props){
 const {message}=App.useApp();
 const [form]=Form.useForm<FormValues>();
 const readOnly=mode==='view';
 const initial={...defaultPlanConfig,...plan?.config,sceneId:plan?.sceneId??initialScene,shopId:plan?.shopId??initialShop,name:mode==='copy'?(plan?.name.slice(0,17)||'')+'（副本）':plan?.name??'',period:plan&&mode!=='copy'?[dayjs(plan.startAt),dayjs(plan.endAt)]:undefined};
 const sceneId=Form.useWatch('sceneId',form)??initial.sceneId;
 const shopId=Form.useWatch('shopId',form)??initial.shopId;
 const conditionEnabled=Form.useWatch('conditionEnabled',form)??initial.conditionEnabled;
 const conditionField=Form.useWatch('conditionField',form)??initial.conditionField;
 const nameCondition=conditionField==='商品名称';
 const quantityCondition=conditionField==='子订单数量';
 const conditionDisabled=!conditionEnabled||readOnly;
 const frequency=Form.useWatch('frequency',form)??initial.frequency;
 const audience=Form.useWatch('audience',form)??initial.audience;
 const audienceGroups=Form.useWatch('audienceGroups',form)??initial.audienceGroups;
 const includeUnpaid=Form.useWatch('includeUnpaid',form)??initial.includeUnpaid;
 const excludeRepeated=Form.useWatch('excludeRepeated',form)??initial.excludeRepeated;
 const excludeWechat=Form.useWatch('excludeWechat',form)??initial.excludeWechat;
 const smsEnabled=Form.useWatch('smsEnabled',form)??initial.smsEnabled;
 const signature=Form.useWatch('signature',form)??initial.signature;
 const templateId=Form.useWatch('templateId',form)??initial.templateId;
 const scene=scenes.find(s=>s.id===sceneId);
 const packageScene=scene?.group==='package';
 const shopName=shops.find(s=>s.id===shopId)?.name;
 const selectedTemplate=smsTemplates.find(t=>t.id===templateId);
 const templates=smsTemplates.filter(t=>!scene||t.groups.some(g=>g===scene.group));
 const [collapsed,setCollapsed]=useState(false);
 const [templateOpen,setTemplateOpen]=useState(false);
 const [signatureOpen,setSignatureOpen]=useState(false);
 const [selectedTemplateId,setSelectedTemplateId]=useState<string|undefined>();
 const [templateSearch,setTemplateSearch]=useState('');
 const [templateKind,setTemplateKind]=useState('all');
 const [submitting,setSubmitting]=useState(false);
 const availableTemplates=templates.filter(t=>(templateKind==='all'||t.kind===templateKind)&&(!templateSearch||t.name.includes(templateSearch)));
 const base=shopId?1800+Array.from(shopId).reduce((sum,v)=>sum+v.charCodeAt(0),0)*17:0;
 const ratio=audience==='all'?1:audienceGroups.length?(audience==='recommended'?0.34:audience==='custom'?0.19:0.24)*Math.min(audienceGroups.length,3):0;
 const estimate=shopId?Math.max(0,Math.round(base*ratio*(includeUnpaid?1:.86)*(excludeWechat?.9:1)*(excludeRepeated?.93:1))):null;
 function changeScene(){form.setFieldValue('templateId',undefined)}
 function changeConditionField(field:ConditionField){
  form.setFields([
   {name:'conditionOp',value:field==='商品名称'?'contains':'eq',errors:[]},
   {name:'conditionValue',value:undefined,errors:[]},
  ]);
 }
 function openTemplates(){setSelectedTemplateId(templateId);setTemplateSearch('');setTemplateKind('all');setTemplateOpen(true)}
 function saveTemplate(){if(!selectedTemplateId){message.warning('请选择短信模板');return}form.setFieldValue('templateId',selectedTemplateId);setTemplateOpen(false)}
 function submit(values:FormValues){
  if(readOnly||submitting)return;
  if(!packageScene&&!values.smsEnabled){message.warning('请至少选择一种推送方式');return}
  if(!packageScene&&(!values.signature||!values.templateId)){setCollapsed(false);message.warning('请选择短信签名和模板');return}
  if(!packageScene&&selectedTemplate?.kind==='推广短信'&&values.period.some(d=>d.hour()<9||d.hour()>20||(d.hour()===20&&(d.minute()>0||d.second()>0)))){form.setFields([{name:'period',errors:['推广短信的开始及结束时间需在 09:00–20:00 之间']}]);return}
  const {name,sceneId,shopId,period,...config}=values;
  if(typeof config.conditionValue==='string')config.conditionValue=config.conditionValue.trim();
  setSubmitting(true);onSubmit({name:name.trim(),sceneId,shopId,startAt:period[0].format(dateFormat),endAt:period[1].format(dateFormat),config:{...defaultPlanConfig,...config}});
 }
 const formTitle=readOnly?'计划详情':mode==='edit'?'编辑营销计划':'新建营销计划';
 const customerGroupValues=audience==='recommended'?recommendGroups:audience==='custom'?customGroups:rfmGroups;
 return <div className="plan-editor">
  <PageHeader title={formTitle} titleLevel={1} actions={<Button icon={<ArrowLeftOutlined/>} onClick={onCancel}>返回营销计划</Button>}/>
  <Card className="plan-editor-card">
   <Form<FormValues> form={form} initialValues={initial} disabled={readOnly} className="plan-form" layout="horizontal" labelAlign="left" colon={false} labelCol={{flex:'140px'}} wrapperCol={{flex:'auto'}} onFinish={submit} onValuesChange={changed=>{if('audience' in changed)form.setFieldValue('audienceGroups',[])}} scrollToFirstError>
    <Section title="营销事件">
     <Form.Item label="触发场景" name="sceneId" rules={[{required:true,message:'请选择触发场景'}]}><Select aria-label="触发场景" placeholder="请选择营销场景" style={{maxWidth:340}} options={scenes.map(s=>({value:s.id,label:s.name}))} onChange={changeScene}/></Form.Item>
     {scene&&<div className="event-trigger-copy">触发条件　{scene.trigger}</div>}
     <Form.Item label=" " className="condition-item">
      <div className="plan-rule-box">
       <Form.Item name="conditionEnabled" valuePropName="checked" noStyle><Checkbox>筛选条件</Checkbox></Form.Item>
       <Form.Item name="conditionField" noStyle><Select aria-label="条件字段" style={{width:152}} disabled={conditionDisabled} options={conditionOptions} onChange={changeConditionField}/></Form.Item>
       <Form.Item name="conditionOp" noStyle><Select aria-label="条件运算符" style={{width:128}} disabled={conditionDisabled} options={nameCondition?nameOptions:numericOptions}/></Form.Item>
       <Form.Item key={conditionField} name="conditionValue" noStyle rules={conditionEnabled?(nameCondition?[{required:true,whitespace:true,message:'请输入商品名称'}]:[{required:true,type:quantityCondition?'integer':'number',min:0,message:quantityCondition?'请输入非负整数':'请输入有效金额'}]):[]}>
        {nameCondition?<Input aria-label="商品名称" disabled={conditionDisabled} placeholder="请输入商品名称" style={{width:240}}/>:<InputNumber aria-label={conditionField} min={0} precision={quantityCondition?0:2} disabled={conditionDisabled} placeholder={quantityCondition?'请输入整数':'请输入金额'} style={{width:184}}/>}
       </Form.Item>
      </div>
     </Form.Item>
     <Form.Item label="关怀时效" required><Space wrap><span>任务条件触发后</span><Form.Item name="delay" noStyle rules={[{required:true,message:'请选择关怀时效'}]}><Select aria-label="关怀时效" style={{width:160}} options={delayOptions}/></Form.Item></Space></Form.Item>
     <Form.Item label="关怀频率"><div className="frequency-options"><Form.Item name="frequency" noStyle><Radio.Group className="frequency-radio"><Radio value="limited">每个客户</Radio><Radio value="unlimited">不限</Radio></Radio.Group></Form.Item>{frequency==='limited'&&<div className="frequency-controls"><Form.Item name="frequencyDays" noStyle rules={[{required:true,message:'请输入天数'}]}><InputNumber aria-label="频控天数" min={1} max={365} precision={0} style={{width:82}}/></Form.Item><span>天内最多触发</span><Form.Item name="frequencyTimes" noStyle rules={[{required:true,message:'请输入次数'}]}><InputNumber aria-label="频控次数" min={1} max={99} precision={0} style={{width:82}}/></Form.Item><span>次当前关怀任务</span></div>}</div></Form.Item>
    </Section>
    <Section title="选择客户">
     <Form.Item label="当前渠道"><Input value={platform} disabled style={{width:176}}/></Form.Item>
     <Form.Item label="选择店铺" name="shopId" rules={[{required:true,message:'请选择店铺'}]}><Select aria-label="选择店铺" placeholder="请选择店铺" style={{maxWidth:340}} options={shops.map(s=>({value:s.id,label:s.name}))}/></Form.Item>
     <Form.Item label="选择受众用户" name="audience" rules={[{required:true,message:'请选择受众用户'}]}><AudienceCards estimate={estimate} disabled={readOnly}/></Form.Item>
     {audience!=='all'&&<Form.Item label=" " name="audienceGroups" rules={[{required:true,message:'请至少选择一个人群'}]}><Select aria-label="选择客群" mode="multiple" placeholder="请选择人群" style={{maxWidth:585}} options={customerGroupValues.map(name=>({label:name,value:name}))}/></Form.Item>}
     <Form.Item label=" "><div className="audience-settings"><Form.Item name="includeUnpaid" noStyle><Radio.Group><Radio value={true}>包含下单未付款客户</Radio><Radio value={false}>不含下单未付款客户</Radio></Radio.Group></Form.Item></div></Form.Item>
     <Form.Item label="过滤设置"><div className="filter-settings"><Form.Item name="excludeWechat" valuePropName="checked" noStyle><Checkbox>过滤在任务执行时成为企微好友且绑定订单的客户</Checkbox></Form.Item><div className="repeat-filter"><Form.Item name="excludeRepeated" valuePropName="checked" noStyle><Checkbox>过滤</Checkbox></Form.Item><Form.Item name="repeatDays" noStyle><Select aria-label="重复触达过滤周期" disabled={!excludeRepeated||readOnly} style={{width:132}} options={[1,3,7,15,30].map(n=>({label:'近 '+n+' 天',value:n}))}/></Form.Item><span>被其他同类型任务已发送过的客户</span></div></div></Form.Item>
    </Section>
    <Section title="推送内容">
     {packageScene?<div className="push-panel"><div className="push-heading">订单备注</div><div className="push-body package-content"><Form.Item label="备注内容" name="remark" rules={[{required:true,whitespace:true,message:'请输入备注内容'}]}><Input.TextArea rows={4} maxLength={100} showCount placeholder="请输入需要写入订单的包裹备注" style={{maxWidth:540}}/></Form.Item></div></div>:<div className="push-panel">
       <div className="push-heading"><Form.Item name="smsEnabled" valuePropName="checked" noStyle><Checkbox>短信</Checkbox></Form.Item><Button type="text" icon={collapsed?<DownOutlined/>:<UpOutlined/>} onClick={()=>setCollapsed(v=>!v)} aria-label={collapsed?'展开短信':'收起短信'}/></div>
       {smsEnabled&&!collapsed&&<div className="push-body"><div className="sms-config">
        <div className="sms-tip"><InfoCircleOutlined/><span>请选择已通过审核的短信签名及模板。<Button type="link" size="small" onClick={()=>setSignatureOpen(true)}>短信触达管理</Button></span></div>
        <Form.Item label="短信签名" required><Space wrap><Form.Item name="signature" noStyle rules={[{required:smsEnabled,message:'请选择短信签名'}]}><Select aria-label="短信签名" placeholder="请选择短信签名" options={smsSignatures.map(s=>({label:s.name,value:s.id}))} style={{width:236}}/></Form.Item><Button type="link" onClick={()=>setSignatureOpen(true)}>签名管理</Button></Space></Form.Item>
        <Form.Item label="短信模板" name="templateId" rules={[{required:smsEnabled,message:'请选择短信模板'}]}><div className="selected-template">{selectedTemplate?<><div><Tag color="processing">{selectedTemplate.kind}</Tag><strong>{selectedTemplate.name}</strong><p>{selectedTemplate.text}</p></div><Button onClick={openTemplates}>更换模板</Button></>:<Button icon={<PlusOutlined/>} onClick={openTemplates}>选择模板</Button>}</div></Form.Item>
       </div><PhonePreview signature={smsSignatures.find(s=>s.id===signature)?.name} template={selectedTemplate} shopName={shopName}/></div>}
      </div>}
    </Section>
    <Section title="推送规则">
     <Form.Item label="任务名称" name="name" rules={[{required:true,whitespace:true,message:'请输入任务名称'},{max:20,message:'任务名称不超过20个字符'}]}><Input aria-label="任务名称" placeholder="请输入任务名称，不超过20个字符" maxLength={20} showCount style={{maxWidth:430}}/></Form.Item>
     <Form.Item label="任务执行周期" name="period" rules={[{required:true,message:'请选择任务执行周期'}]}><DatePicker.RangePicker showTime={{format:'HH:mm:ss'}} format={dateFormat} placeholder={['开始时间','结束时间']} style={{width:'100%',maxWidth:482}}/></Form.Item>
     <div className="plan-rule-note">通知消息支持全天发送，推广短信的执行时段为 09:00–20:00。</div>
     <Form.Item label="当日滞留订单" name="residual" rules={[{required:true,message:'请选择处理方式'}]}><Radio.Group><Radio value="next">延至次日触达</Radio><Radio value="drop">放弃</Radio></Radio.Group></Form.Item>
     <Form.Item label="效果跟踪" name="tracking"><Radio.Group><Radio value={false}>不开启</Radio><Radio value={true}>开启</Radio></Radio.Group></Form.Item>
    </Section>
    <div className="plan-form-footer">{!readOnly&&<Button type="primary" htmlType="submit" loading={submitting}>{mode==='edit'?'保存修改':'完成创建'}</Button>}<Button htmlType="button" onClick={onCancel}>{readOnly?'返回':'取消'}</Button>{!readOnly&&mode!=='edit'&&<span>创建成功后手动开启生效</span>}</div>
   </Form>
  </Card>
  <Modal open={templateOpen} title="选择短信模板" width={640} onCancel={()=>setTemplateOpen(false)} onOk={saveTemplate} okText="确认选择" cancelText="取消">
   <div className="template-modal-filters"><Input.Search allowClear placeholder="搜索模板名称" value={templateSearch} onChange={e=>setTemplateSearch(e.target.value)} style={{width:260}}/><Select value={templateKind} onChange={setTemplateKind} options={[{value:'all',label:'全部类型'},{value:'通知消息',label:'通知消息'},{value:'推广短信',label:'推广短信'}]} style={{width:138}}/></div>
   <Radio.Group className="template-radio-list" value={selectedTemplateId} onChange={e=>setSelectedTemplateId(e.target.value)}>{availableTemplates.map(t=><Radio value={t.id} key={t.id}><div className="template-option"><div><strong>{t.name}</strong><Tag color="processing">{t.kind}</Tag></div><p>{t.text}</p></div></Radio>)}</Radio.Group>
   {!availableTemplates.length&&<Typography.Text type="secondary">暂无匹配模板</Typography.Text>}
  </Modal>
  <Modal open={signatureOpen} title="短信签名管理" footer={<Button onClick={()=>setSignatureOpen(false)}>关闭</Button>} onCancel={()=>setSignatureOpen(false)}><div className="signature-list">{smsSignatures.map(s=><div key={s.id}><span>【{s.name}】</span><Tag color="success">审核通过</Tag></div>)}</div></Modal>
 </div>
}
