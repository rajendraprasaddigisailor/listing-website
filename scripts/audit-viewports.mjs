import { spawn } from 'child_process';
import http from 'http';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const VIEWPORTS = [
  { name: 'small-mobile', width: 320, height: 640 },
  { name: 'standard-mobile', width: 375, height: 667 },
  { name: 'modern-mobile', width: 390, height: 844 },
  { name: 'large-mobile', width: 414, height: 896 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'small-desktop', width: 1024, height: 768 },
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'large-desktop', width: 1440, height: 900 }
];

async function getDebuggerUrl(port = 9222) {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) {
        const data = await res.json();
        return data.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Chrome remote debugging port not ready');
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
      this.ws.onmessage = (msg) => {
        const res = JSON.parse(msg.data);
        if (res.id && this.callbacks.has(res.id)) {
          const { resolve, reject } = this.callbacks.get(res.id);
          this.callbacks.delete(res.id);
          if (res.error) reject(res.error);
          else resolve(res.result);
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.id++;
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    return res.result?.value;
  }
}

async function runAudit() {
  console.log('🚀 Starting Headless Chrome for Responsive Audit...');
  const chromeProc = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--user-data-dir=' + process.env.TEMP + '\\chrome_test_profile_' + Date.now()
  ]);

  try {
    const wsUrl = await getDebuggerUrl(9222);
    console.log('Connected to Chrome DevTools Protocol at:', wsUrl);

    // Create a new target/page
    const newPageRes = await fetch('http://127.0.0.1:9222/json/new', { method: 'PUT' });
    const pageData = await newPageRes.json();
    const pageWsUrl = pageData.webSocketDebuggerUrl;

    const page = new CdpClient(pageWsUrl);
    await page.connect();
    await page.send('Page.enable');
    await page.send('Runtime.enable');
    await page.send('DOM.enable');

    console.log('\n================================================================');
    console.log(' AUDIT: Tiruvannamalai Portal Viewport Responsiveness');
    console.log('================================================================');

    for (const vp of VIEWPORTS) {
      console.log(`\n🔍 Checking Viewport: ${vp.width}px (${vp.name})`);

      // Set Device Metrics
      await page.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width < 1024,
        fitWindow: false
      });

      await page.send('Emulation.setVisibleSize', {
        width: vp.width,
        height: vp.height
      });

      // Navigate to homepage
      await page.send('Page.navigate', { url: 'http://localhost:5174/' });
      await new Promise(r => setTimeout(r, 1200));

      const scrollWidth = await page.eval('document.documentElement.scrollWidth');
      const clientWidth = await page.eval('document.documentElement.clientWidth');
      const innerWidth = await page.eval('window.innerWidth');
      const hasHorizontalScroll = scrollWidth > innerWidth;

      if (hasHorizontalScroll) {
        console.log(`  ❌ OVERFLOW DETECTED: scrollWidth=${scrollWidth}px > innerWidth=${innerWidth}px (overflow: +${scrollWidth - innerWidth}px)`);
        
        // Find offending elements
        const offending = await page.eval(`
          (function() {
            var docWidth = window.innerWidth;
            var elements = Array.from(document.querySelectorAll('*'));
            var culprits = [];
            for (var el of elements) {
              var rect = el.getBoundingClientRect();
              if (rect.right > docWidth + 1) {
                culprits.push({
                  tag: el.tagName.toLowerCase(),
                  id: el.id || '',
                  className: (typeof el.className === 'string' ? el.className : ''),
                  width: Math.round(rect.width),
                  right: Math.round(rect.right),
                  excess: Math.round(rect.right - docWidth),
                  text: (el.innerText || '').substring(0, 40).replace(/\\n/g, ' ')
                });
              }
            }
            return culprits.slice(0, 10);
          })()
        `);
        console.log('  Top overflowing elements:', JSON.stringify(offending, null, 2));
      } else {
        console.log(`  ✅ Clean Layout: scrollWidth=${scrollWidth}px == innerWidth=${innerWidth}px (No horizontal overflow)`);
      }

      // Check Mobile Nav Toggle at < 1024px
      if (vp.width < 1024) {
        const toggleVisible = await page.eval(`
          (function() {
            var btn = document.querySelector('.mobile-toggle');
            if (!btn) return false;
            var style = window.getComputedStyle(btn);
            return style.display !== 'none' && style.visibility !== 'hidden';
          })()
        `);
        console.log(`  Mobile Menu Toggle Visible: ${toggleVisible ? '✅ Yes' : '❌ No'}`);
      }

      // Check Dock Navigation position and overflow
      const dockInfo = await page.eval(`
        (function() {
          var dock = document.querySelector('.magic-dock-panel');
          if (!dock) return null;
          var rect = dock.getBoundingClientRect();
          return {
            width: Math.round(rect.width),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            fits: rect.right <= window.innerWidth
          };
        })()
      `);
      if (dockInfo) {
        console.log(`  Dock navigation width: ${dockInfo.width}px, fits in screen: ${dockInfo.fits ? '✅' : '❌'}`);
      }
    }

    // Now test Admin Login at 320px and 768px
    console.log('\n--- Checking Admin Login Page ---');
    for (const w of [320, 768]) {
      await page.send('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: 640,
        deviceScaleFactor: 1,
        mobile: w < 768
      });
      await page.send('Page.navigate', { url: 'http://localhost:5174/admin/login' });
      await new Promise(r => setTimeout(r, 1000));

      const adminScrollWidth = await page.eval('document.documentElement.scrollWidth');
      const adminInnerWidth = await page.eval('window.innerWidth');
      if (adminScrollWidth > adminInnerWidth) {
        console.log(`  ❌ Admin Login (${w}px): OVERFLOW scrollWidth=${adminScrollWidth}px > innerWidth=${adminInnerWidth}px`);
      } else {
        console.log(`  ✅ Admin Login (${w}px): Clean (scrollWidth=${adminScrollWidth}px)`);
      }
    }

  } catch (err) {
    console.error('Audit Error:', err);
  } finally {
    chromeProc.kill('SIGKILL');
  }
}

runAudit();
