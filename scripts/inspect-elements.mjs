import { spawn } from 'child_process';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const p = spawn(CHROME_PATH, [
  '--headless=new',
  '--remote-debugging-port=9227',
  '--window-size=500,800'
]);

setTimeout(async () => {
  try {
    const v = await (await fetch('http://127.0.0.1:9227/json/version')).json();
    const ws = new WebSocket(v.webSocketDebuggerUrl);
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, method: 'Target.createTarget', params: { url: 'http://localhost:5174/' } }));
    };
    ws.onmessage = async (m) => {
      const res = JSON.parse(m.data);
      if (res.id === 1) {
        const targetWs = new WebSocket('ws://127.0.0.1:9227/devtools/page/' + res.result.targetId);
        targetWs.onopen = () => {
          setTimeout(() => {
            targetWs.send(JSON.stringify({
              id: 2,
              method: 'Runtime.evaluate',
              params: {
                expression: `(function() {
                  return Array.from(document.querySelectorAll('*'))
                    .filter(el => {
                      var rect = el.getBoundingClientRect();
                      return rect.width >= 560;
                    })
                    .map(el => ({
                      tag: el.tagName.toLowerCase(),
                      id: el.id,
                      class: typeof el.className === 'string' ? el.className : '',
                      w: Math.round(el.getBoundingClientRect().width),
                      scrollW: el.scrollWidth,
                      text: (el.innerText || '').slice(0, 30).replace(/\\n/g, ' ')
                    }))
                    .filter(item => !['html', 'body', 'div#root', 'div.app-root', 'main'].includes(item.tag + (item.id ? '#' + item.id : item.class ? '.' + item.class.split(' ')[0] : '')));
                })()`,
                returnByValue: true
              }
            }));
          }, 1500);
        };
        targetWs.onmessage = (tm) => {
          const tr = JSON.parse(tm.data);
          if (tr.id === 2) {
            console.log('Offending Wide Elements:', JSON.stringify(tr.result.result.value, null, 2));
            p.kill();
            process.exit(0);
          }
        };
      }
    };
  } catch(e) {
    console.error(e);
    p.kill();
    process.exit(1);
  }
}, 1000);
