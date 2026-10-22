import { spawn } from 'child_process';

const p = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9235'
]);

setTimeout(async () => {
  try {
    const v = await (await fetch('http://127.0.0.1:9235/json/version')).json();
    const targetRes = await (await fetch('http://127.0.0.1:9235/json/new', { method: 'PUT' })).json();
    const ws = new WebSocket(targetRes.webSocketDebuggerUrl);

    let id = 1;
    const send = (method, params = {}) => new Promise((resolve) => {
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

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 667, deviceScaleFactor: 2, mobile: true });
    await send('Page.navigate', { url: 'http://localhost:5174/' });
    await new Promise(r => setTimeout(r, 1200));

    // Click toggle
    await send('Runtime.evaluate', { expression: 'document.querySelector(".mobile-toggle").click()' });
    await new Promise(r => setTimeout(r, 400));

    const afterOpen = await send('Runtime.evaluate', {
      expression: 'JSON.stringify({ hasOpenClass: document.querySelector(".mobile-nav-overlay").classList.contains("open"), drawerRight: Math.round(document.querySelector(".mobile-nav-drawer").getBoundingClientRect().right), drawerWidth: Math.round(document.querySelector(".mobile-nav-drawer").getBoundingClientRect().width), bodyOverflow: document.body.style.overflow })',
      returnByValue: true
    });
    console.log('After Click Toggle:', afterOpen.result.value);

    // Click close
    await send('Runtime.evaluate', { expression: 'document.querySelector(".mobile-close-btn").click()' });
    await new Promise(r => setTimeout(r, 400));

    const afterClose = await send('Runtime.evaluate', {
      expression: 'JSON.stringify({ hasOpenClass: document.querySelector(".mobile-nav-overlay").classList.contains("open"), bodyOverflow: document.body.style.overflow })',
      returnByValue: true
    });
    console.log('After Click Close:', afterClose.result.value);

    // Test Esc key closing
    await send('Runtime.evaluate', { expression: 'document.querySelector(".mobile-toggle").click()' });
    await new Promise(r => setTimeout(r, 300));
    await send('Runtime.evaluate', { expression: 'window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))' });
    await new Promise(r => setTimeout(r, 300));

    const afterEsc = await send('Runtime.evaluate', {
      expression: 'JSON.stringify({ hasOpenClass: document.querySelector(".mobile-nav-overlay").classList.contains("open"), bodyOverflow: document.body.style.overflow })',
      returnByValue: true
    });
    console.log('After Escape Key:', afterEsc.result.value);

    p.kill();
    process.exit(0);
  } catch (e) {
    console.error(e);
    p.kill();
    process.exit(1);
  }
}, 1000);
