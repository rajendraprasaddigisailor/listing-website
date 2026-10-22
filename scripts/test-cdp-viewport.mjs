import { spawn } from 'child_process';

const p = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9228'
]);

setTimeout(async () => {
  try {
    const v = await (await fetch('http://127.0.0.1:9228/json/version')).json();
    const targetRes = await (await fetch('http://127.0.0.1:9228/json/new', { method: 'PUT' })).json();
    const ws = new WebSocket(targetRes.webSocketDebuggerUrl);
    
    let id = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const curId = id++;
        const handler = (msg) => {
          const res = JSON.parse(msg.data);
          if (res.id === curId) {
            ws.removeEventListener('message', handler);
            resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    }

    ws.onopen = async () => {
      await send('Page.enable');
      await send('Emulation.setDeviceMetricsOverride', {
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false
      });
      await send('Page.navigate', { url: 'http://localhost:5174/' });
      await new Promise(r => setTimeout(r, 1500));
      
      const evalRes = await send('Runtime.evaluate', {
        expression: `JSON.stringify((() => {
          const header = document.querySelector('.site-header');
          const container = document.querySelector('.header-container');
          const children = Array.from(container.children).map(c => ({
            tag: c.tagName,
            cls: c.className,
            rect: c.getBoundingClientRect(),
            scrollWidth: c.scrollWidth
          }));
          const navItems = Array.from(document.querySelectorAll('.nav-menu li')).map(li => ({
            text: li.innerText,
            width: li.getBoundingClientRect().width
          }));
          return {
            innerWidth: window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            containerRect: container ? container.getBoundingClientRect() : null,
            children,
            navItems
          };
        })())`,
        returnByValue: true
      });
      console.log('1440px viewport result:', evalRes.result.value);
      p.kill();
      process.exit(0);
    };
  } catch(e) {
    console.error(e);
    p.kill();
    process.exit(1);
  }
}, 1000);
