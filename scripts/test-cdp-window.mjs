import { spawn } from 'child_process';

const p = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9229'
]);

setTimeout(async () => {
  try {
    const v = await (await fetch('http://127.0.0.1:9229/json/version')).json();
    const browserWs = new WebSocket(v.webSocketDebuggerUrl);

    let bId = 1;
    function bSend(method, params = {}) {
      return new Promise((resolve) => {
        const curId = bId++;
        const handler = (msg) => {
          const res = JSON.parse(msg.data);
          if (res.id === curId) {
            browserWs.removeEventListener('message', handler);
            resolve(res.result);
          }
        };
        browserWs.addEventListener('message', handler);
        browserWs.send(JSON.stringify({ id: curId, method, params }));
      });
    }

    browserWs.onopen = async () => {
      const targetRes = await (await fetch('http://127.0.0.1:9229/json/new', { method: 'PUT' })).json();
      const targetId = targetRes.id;
      
      const win = await bSend('Browser.getWindowForTarget', { targetId });
      console.log('Window for target:', win);
      if (win && win.windowId) {
        await bSend('Browser.setWindowBounds', {
          windowId: win.windowId,
          bounds: { width: 320, height: 640 }
        });
      }

      const ws = new WebSocket(targetRes.webSocketDebuggerUrl);
      let pId = 1;
      function pSend(method, params = {}) {
        return new Promise((resolve) => {
          const curId = pId++;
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
        await pSend('Page.enable');
        await pSend('Page.navigate', { url: 'http://localhost:5174/' });
        await new Promise(r => setTimeout(r, 1500));
        const res = await pSend('Runtime.evaluate', {
          expression: 'JSON.stringify({ innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth })',
          returnByValue: true
        });
        console.log('Result with setWindowBounds:', res.result.value);
        p.kill();
        process.exit(0);
      };
    };
  } catch(e) {
    console.error(e);
    p.kill();
    process.exit(1);
  }
}, 1000);
