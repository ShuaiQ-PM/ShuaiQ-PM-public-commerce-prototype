import { type PropsWithChildren } from 'react';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { indigoCssVariables, indigoTheme } from './indigo';

dayjs.locale('zh-cn');

export function SaasProvider({ children }: PropsWithChildren) {
  return (
    <ConfigProvider locale={zhCN} theme={indigoTheme}>
      <App style={indigoCssVariables}>{children}</App>
    </ConfigProvider>
  );
}
