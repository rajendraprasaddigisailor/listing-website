import { spawn } from 'child_process';

const p = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9230'
]);

setTimeout(async () => {
  try {
    const v = await (await fetch('http://127.0.0.1:9230/json/version')).json();
    const targetRes = await (await fetch('http://127.0.0.1:9230/json/new', { method: 'PUT' })).json();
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
      await send('Network.enable');
      await send('Network.setUserAgentOverride', {
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1'
      });
      await send('Emulation.setDeviceMetricsOverride', {
        width: 320,
        height: 640,
        deviceScaleFactor: 2,
        mobile: true
      });
      await send('Emulation.setTouchEmulationEnabled', {
        enabled: true
      });
      await send('Page.navigate', { url: 'http://localhost:5174/' });
      await new Promise(r => setTimeout(r, 1500));
      
      const evalRes = await send('Runtime.evaluate', {
        expression: 'JSON.stringify({ innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, mediaQuery320: window.matchMedia("(max-width: 320px)").matches, mediaQuery768: window.matchMedia("(max-width: 768px)").matches })',
        returnByValue: true
      });
      console.log('Mobile UA 320px result:', evalRes.result.value);
      p.kill();
      process.exit(0);
    };
  } catch(e) {
    console.error(e);
    p.kill();
    process.exit(1);
  }
}, 1000);
