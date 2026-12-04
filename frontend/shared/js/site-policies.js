// Shared policy links and essential-cookie notice
(function () {
  const policyLinks = [
    ['Terms and Conditions', '/pages/legal/legal.html#terms'],
    ['Privacy Notice', '/pages/legal/legal.html#privacy'],
    ['Cookie Policy', '/pages/legal/legal.html#cookies']
  ];

  function makeLink(label, href) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    return link;
  }

  function addPrototypeNotice() {
    const existing = document.querySelector('.site-data-notice');
    const notice = document.createElement('aside');
    notice.className = 'site-data-notice';
    notice.setAttribute('role', 'note');
    notice.textContent = 'Prototype only: listings, seller details, prices, locations, and activity may be sample or unverified. Orders are records only—AniMo does not process payments or arrange delivery.';
    if (existing) existing.replaceWith(notice);
    const main = document.querySelector('.auth-main') || document.querySelector('main');
    if (main?.parentNode) main.parentNode.insertBefore(notice, main);
    else document.body.insertBefore(notice, document.body.firstChild);
  }

  function addPolicyLinks() {
    addPrototypeNotice();
    const footer = document.querySelector('.site-footer');
    if (footer) {
      const grid = footer.querySelector('.footer-grid');
      if (grid && !grid.querySelector('.footer-legal')) {
        const column = document.createElement('div');
        column.className = 'footer-column footer-legal';
        const heading = document.createElement('h4');
        heading.textContent = 'Legal';
        column.appendChild(heading);
        policyLinks.forEach(([label, href]) => column.appendChild(makeLink(label, href)));
        const settings = document.createElement('a');
        settings.href = '#cookie-settings';
        settings.dataset.cookieSettings = '';
        settings.textContent = 'Cookie settings';
        column.appendChild(settings);
        grid.appendChild(column);
      }
      return;
    }

    if (document.querySelector('.site-policy-links')) return;
    const nav = document.createElement('nav');
    nav.className = 'site-policy-links';
    nav.setAttribute('aria-label', 'Legal information');
    policyLinks.forEach(([label, href]) => nav.appendChild(makeLink(label, href)));
    const settings = document.createElement('a');
    settings.href = '#cookie-settings';
    settings.dataset.cookieSettings = '';
    settings.textContent = 'Cookie settings';
    nav.appendChild(settings);
    document.body.appendChild(nav);
  }

  function addCookieNotice() {
    const consentKey = 'animo-essential-cookie-notice-v1';
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(consentKey) === 'dismissed';
    } catch {
      dismissed = false;
    }

    const banner = document.createElement('aside');
    banner.className = 'cookie-consent-banner';
    banner.setAttribute('aria-label', 'Cookie notice');
    banner.innerHTML = `
      <div>
        <strong>Essential cookies only</strong>
        <p>AniMo uses a necessary sign-in cookie. No analytics or advertising cookies are enabled. <a href="/pages/legal/legal.html#cookies">Read the Cookie Policy</a>.</p>
      </div>
      <button class="btn btn-primary" type="button" data-cookie-dismiss>Continue with essential cookies</button>`;
    banner.hidden = dismissed;
    document.body.appendChild(banner);
    banner.querySelector('[data-cookie-dismiss]').addEventListener('click', () => {
      try {
        localStorage.setItem(consentKey, 'dismissed');
      } catch {
        // The notice can still be dismissed for this page when browser storage is disabled.
      }
      banner.hidden = true;
    });

    document.querySelectorAll('[data-cookie-settings]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        try {
          localStorage.removeItem(consentKey);
        } catch {
          // Keep the notice available even when browser storage is disabled.
        }
        banner.hidden = false;
        banner.querySelector('[data-cookie-dismiss]').focus();
      });
    });
  }

  function initialize() {
    addPolicyLinks();
    addCookieNotice();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
