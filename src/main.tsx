import 'antd/dist/reset.css';
import './styles.css';
import './report-theme.css';
import { bridge } from './adapter';
import reportEngine from './report-engine.js?raw';
import echartsSource from './echarts.min.js?raw';

declare global { interface Window { IndigoBridge: typeof bridge } }
window.IndigoBridge=bridge;
function installClassicScript(source:string){const script=document.createElement('script');script.textContent=source;document.body.appendChild(script)}
installClassicScript(echartsSource);
installClassicScript(reportEngine);
