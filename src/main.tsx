import 'antd/dist/reset.css';
import './styles.css';
import './report-theme.css';
import { colors } from './components';
import { bridge } from './adapter';
import reportEngine from './report-engine.js?raw';
import echartsSource from './echarts.min.js?raw';

declare global { interface Window { IndigoBridge: typeof bridge } }
window.IndigoBridge=bridge;
const rootStyle=document.documentElement.style;
for(const [key,value] of Object.entries({
  primary:colors.primary, 'primary-hover':colors.primaryHover, secondary:colors.primarySoft,
  background:colors.page, nav:colors.nav, selected:colors.navSelected, border:colors.border,
  foreground:colors.ink, 'foreground-muted':colors.secondary, 'foreground-subtle':colors.tertiary,
  surface:colors.surface, 'surface-muted':colors.muted
})) rootStyle.setProperty('--colors-'+key,value);
function installClassicScript(source:string){const script=document.createElement('script');script.textContent=source;document.body.appendChild(script)}
installClassicScript(echartsSource);
installClassicScript(reportEngine);
import './navigation.css';
