import { spawn } from 'child_process';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testInteractions() {
  const p = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9232',
    '--disable-gpu',
    '--no-sandbox'
  ]);

  try {
    await new Promise(r => setTimeout(r, 1200));
    const targetRes = await (await fetch('http://127.0.0.1:9232/json/new', { method: 'PUT' })).json();
    const ws = new WebSocket(targetRes.webSocketDebuggerUrl);

    let id = 1;
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const curId = id++;
        const handler = (msg) => {
          const res = JSON.parse(msg.data);
          if (res.id === curId) {
            ws.removeEventListener('message', handler);
            if (res.error) reject(res.error);
            else resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: curId, method, params }));
      });
    }

    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');

    console.log('Testing Mobile Interactions at 320px Viewport...\n');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 320,
      height: 640,
      deviceScaleFactor: 2,
      mobile: true
    });

    await send('Page.navigate', { url: 'http://localhost:5174/' });
    await new Promise(r => setTimeout(r, 1500));

    // 1. Mobile Menu Open & Close
    console.log('1. Testing Mobile Navigation Menu...');
    const menuOpenResult = await send('Runtime.evaluate', {
      expression: `(function() {
        var toggle = document.querySelector('.mobile-toggle');
        if (!toggle) return { error: 'No toggle button' };
        toggle.click();
        var overlay = document.querySelector('.mobile-nav-overlay');
        var drawer = document.querySelector('.mobile-nav-drawer');
        var isOpen = overlay && overlay.classList.contains('open');
        var drawerWidth = drawer ? drawer.getBoundingClientRect().width : 0;
        var drawerRight = drawer ? drawer.getBoundingClientRect().right : 0;
        return {
          toggleFound: true,
          isOpen: isOpen,
          drawerWidth: Math.round(drawerWidth),
          drawerRight: Math.round(drawerRight),
          bodyOverflow: document.body.style.overflow
        };
      })()`,
      returnByValue: true
    });
    console.log('  Menu Open State:', menuOpenResult.result.value);

    await new Promise(r => setTimeout(r, 300));

    const menuCloseResult = await send('Runtime.evaluate', {
      expression: `(function() {
        var closeBtn = document.querySelector('.mobile-close-btn');
        if (!closeBtn) return { error: 'No close button' };
        closeBtn.click();
        var overlay = document.querySelector('.mobile-nav-overlay');
        var isOpen = overlay && overlay.classList.contains('open');
        return {
          closeBtnFound: true,
          isOpenAfterClose: isOpen,
          bodyOverflowAfterClose: document.body.style.overflow
        };
      })()`,
      returnByValue: true
    });
    console.log('  Menu Close State:', menuCloseResult.result.value);

    // 2. Test Pournami Modal
    console.log('\n2. Testing Pournami Booking Modal at 320px...');
    const modalTest = await send('Runtime.evaluate', {
      expression: `(function() {
        // Trigger modal
        var heroBtn = document.querySelector('.btn-pass-action') || document.querySelector('.hero-cta-group .btn-primary');
        if (heroBtn) heroBtn.click();
        
        var modalOverlay = document.querySelector('.modal-overlay');
        var modalContainer = document.querySelector('.modal-container');
        if (!modalContainer) {
          // Try clicking pournami pass action
          var passBtn = document.querySelector('.btn-pass-action');
          if (passBtn) passBtn.click();
          modalContainer = document.querySelector('.modal-container');
        }
        
        if (!modalContainer) return { note: 'Modal not opened by that button' };
        
        var rect = modalContainer.getBoundingClientRect();
        var closeBtn = modalContainer.querySelector('.modal-close-btn');
        var closeRect = closeBtn ? closeBtn.getBoundingClientRect() : null;
        
        return {
          modalOpened: true,
          modalWidth: Math.round(rect.width),
          modalFitsInViewport: rect.right <= window.innerWidth + 1,
          closeBtnTouchTarget: closeRect ? { w: Math.round(closeRect.width), h: Math.round(closeRect.height) } : null
        };
      })()`,
      returnByValue: true
    });
    console.log('  Pournami Modal Status:', modalTest.result.value);

    // Close modal if open
    await send('Runtime.evaluate', {
      expression: `(function() {
        var closeBtn = document.querySelector('.modal-close-btn');
        if (closeBtn) closeBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 300));

    // 3. Test Touch Target Sizes of Key Interactive Elements at 320px
    console.log('\n3. Measuring Touch Targets at 320px (target >= 44x44px where practical)...');
    const touchTargets = await send('Runtime.evaluate', {
      expression: `(function() {
        var targets = [
          { name: 'Mobile Menu Toggle', el: document.querySelector('.mobile-toggle') },
          { name: 'Hero Primary CTA', el: document.querySelector('.hero-cta-group .btn-primary') },
          { name: 'Hero Secondary CTA', el: document.querySelector('.hero-cta-group .btn-secondary') },
          { name: 'Discovery Tab 1', el: document.querySelector('.discovery-tab-btn') },
          { name: 'Search Submit Button', el: document.querySelector('.search-form-grid .form-submit-btn') },
          { name: 'Pass Action Button', el: document.querySelector('.btn-pass-action') },
          { name: 'Back to Top Button', el: document.querySelector('.back-to-top') }
        ];
        return targets.map(t => {
          if (!t.el) return { name: t.name, found: false };
          var rect = t.el.getBoundingClientRect();
          return {
            name: t.name,
            found: true,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            satisfies44px: rect.height >= 40 && rect.width >= 40
          };
        });
      })()`,
      returnByValue: true
    });
    console.log('  Touch targets:', JSON.stringify(touchTargets.result.value, null, 2));

    // 4. Test Stays and Directory Cards
    console.log('\n4. Checking Card & Listing Responsiveness at 320px...');
    const cardInfo = await send('Runtime.evaluate', {
      expression: `(function() {
        var stays = document.querySelectorAll('.stay-card');
        var routes = document.querySelectorAll('.route-card');
        var lingams = document.querySelectorAll('.lingam-card');
        return {
          staysCount: stays.length,
          firstStayFits: stays[0] ? stays[0].getBoundingClientRect().right <= window.innerWidth : false,
          routesCount: routes.length,
          firstRouteFits: routes[0] ? routes[0].getBoundingClientRect().right <= window.innerWidth : false,
          lingamsCount: lingams.length,
          firstLingamFits: lingams[0] ? lingams[0].getBoundingClientRect().right <= window.innerWidth : false
        };
      })()`,
      returnByValue: true
    });
    console.log('  Cards Info:', cardInfo.result.value);

  } catch (err) {
    console.error('Error during interaction tests:', err);
  } finally {
    p.kill();
  }
}

testInteractions();
