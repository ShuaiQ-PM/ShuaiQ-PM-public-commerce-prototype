import { useEffect } from 'react';
import { Form, Input, Modal, Select } from 'antd';
import type { AiApplication, AppType, Model } from '../mocks/apps';
import { typeOptions, modelOptions } from '../mocks/apps';

export interface ApplicationValues { name: string; type: AppType; model: Model; description: string }

export function ApplicationEditor({ open, app, onClose, onSave }: { open: boolean; app?: AiApplication; onClose: () => void; onSave: (values: ApplicationValues, id?: string) => void }) {
  const [form] = Form.useForm<ApplicationValues>();
  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue(app ? { name: app.name, type: app.type, model: app.model, description: app.description } : { type: '对话助手', model: '标准模型' });
    }
  }, [open, app, form]);
  return <Modal title={app ? '编辑应用' : '新建应用'} open={open} onCancel={onClose} onOk={() => form.submit()} okText={app ? '保存修改' : '创建应用'} width={480} forceRender>
    <Form form={form} layout="vertical" className="editor-form" onFinish={values => onSave(values, app?.id)}>
      <Form.Item label="应用名称" name="name" rules={[{ required: true, whitespace: true, message: '请输入应用名称' }, { max: 28, message: '最多 28 个字符' }]}><Input placeholder="例如：智能客服助手" maxLength={28} showCount /></Form.Item>
      <Form.Item label="应用类型" name="type" rules={[{ required: true, message: '请选择应用类型' }]}><Select options={typeOptions} /></Form.Item>
      <Form.Item label="使用模型" name="model" rules={[{ required: true, message: '请选择模型' }]}><Select options={modelOptions} /></Form.Item>
      <Form.Item label="应用介绍" name="description"><Input.TextArea placeholder="简要说明应用主要能力和使用场景" rows={3} maxLength={200} showCount /></Form.Item>
    </Form>
  </Modal>;
}
