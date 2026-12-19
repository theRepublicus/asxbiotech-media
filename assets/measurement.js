(() => {
  'use strict';
  const id = document.currentScript.dataset.stream;
  if (location.origin !== 'https://asxbiotech.com.au' || id !== 'G-3JRJTSN2RE') return;
  const key = 'asxb:analytics:v1';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const settings = document.createElement('button');
  settings.className = 'link';
  settings.textContent = 'Analytics settings';
  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'Optional analytics');
  panel.style.cssText = 'position:fixed;z-index:10000;bottom:12px;left:12px;max-width:min(400px,calc(100vw - 24px));max-height:70vh;overflow:auto;padding:16px;background:white;color:#071d49;border:1px solid #cbd5ee;border-radius:12px;box-shadow:0 6px 30px #071d4922;font:14px/1.5 Inter,sans-serif;text-align:left';
  panel.innerHTML = '<b>Help improve ASXBiotech?</b><div style="margin:6px 0 12px">With your permission, Google Analytics uses cookies to measure visits, tool use and community clicks. Change your choice in Analytics settings. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></div>';
  const parts = location.pathname.split('/').filter(Boolean);
  const context = {page_type:parts[0] || 'home'};
  if (['companies','company-research'].includes(parts[0]) && /^[a-z0-9]{3,5}$/.test(parts[1])) context.ticker = parts[1].toUpperCase();
  let active = false;
  function tag(){ window.dataLayer.push(arguments); }
  function enable(){
    if (active || navigator.globalPrivacyControl === true) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    let referrer = '';
    try { referrer = new URL(document.referrer).origin + '/'; } catch {}
    tag('set',{...context,allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname,page_referrer:referrer});
    tag('js',new Date());
    // The container configures GA4 and owns the initial page view.
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WJW44PPW';
    document.head.append(script);
  }
  function disable(){
    if (active) {
      tag('consent','update',{analytics_storage:'denied'});
      window['ga-disable-'+id] = true;
    }
    for (const name of ['_ga','_ga_'+id.slice(2),'_ga_GJKV2P2SFF']) {
      for (const domain of ['', '; domain=asxbiotech.com.au']) document.cookie=name+'=; Max-Age=0; path=/'+domain;
    }
    if (active) location.reload();
  }
  for (const [label,choice] of [['Decline','no'],['Allow analytics','yes']]) {
    const button=document.createElement('button');
    button.textContent=label;
    button.style.cssText='display:inline-block;border:1px solid #1a5cff;border-radius:6px;background:white;color:#134adc;margin:2px 8px 2px 0;padding:8px 12px;font:inherit;cursor:pointer';
    button.onclick=()=>{
      try { localStorage.setItem(key,choice); } catch {}
      panel.hidden=true;
      if (choice==='yes') enable(); else disable();
    };
    panel.append(button);
  }
  settings.onclick=()=>{panel.hidden=false;panel.querySelector('button').focus();};
  (document.querySelector('footer .footlinks') || document.body).append(settings);
  document.body.append(panel);
  panel.hidden = !!read() || navigator.globalPrivacyControl===true;
  if (read()==='yes' && navigator.globalPrivacyControl!==true) enable();
  window.addEventListener('storage',e=>{if ((e.key===key || !e.key) && active && read()!=='yes') disable();});
  function event(name,action){
    if (active) tag('event',name,{...context,action,send_to:id});
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if (a && a.origin==='https://therepublicus.github.io' && a.pathname.startsWith('/asxbiotech/community/')) {
      event('community_click',a.closest('footer')?'footer':'content');
    }
    const period=e.target.closest('button[data-years],button[data-length]');
    if(period && period.getAttribute('aria-pressed')!=='true') event('tool_use',period.hasAttribute('data-years')?'dilution_period':'chart_period');
  },true);
  document.addEventListener('change',e=>{
    if (e.target.matches('#burn,#stake-size,#stake-start')) event('tool_use','scenario');
    else if(e.target.matches('select') && ['share-inflation','cash-runway','clinical-calendar','ma-tracker','guidance-tracker'].includes(parts[0])) event('tool_use','filter');
  });
})();
