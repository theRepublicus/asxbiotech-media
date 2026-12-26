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
  panel.className = 'analytics-choice';
  panel.innerHTML = '<div>Allow Google Analytics cookies to measure visits, tool use and community clicks? <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></div>';
  const parts = location.pathname.split('/').filter(Boolean);
  const context = {page_type:parts[0] || 'home'};
  if (['companies','company-research'].includes(parts[0]) && /^[a-z0-9]{3,5}$/.test(parts[1])) context.ticker = parts[1].toUpperCase();
  let active = false;
  function tag(){ window.dataLayer.push(arguments); }
  const visitKey='asxb:last-visit';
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
    try {
      const last=Number(localStorage.getItem(visitKey));
      if(last && Date.now()-last>1800000)event('return_visit','after_30m');
      localStorage.setItem(visitKey,String(Date.now()));
    } catch {}
    const end=document.querySelector('article.story .next-reads');
    if(end && 'IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)&&active){
          event('article_complete','reached_end');
          observer.disconnect();
        }
      });
      observer.observe(end);
    }
  }
  function disable(){
    try{localStorage.removeItem(visitKey)}catch{}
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
    button.type='button';
    button.onclick=()=>{
      try { localStorage.setItem(key,choice); } catch {}
      panel.hidden=true;
      if (choice==='yes') enable(); else disable();
    };
    panel.append(button);
  }
  settings.onclick=()=>{settings.after(panel);panel.hidden=false;panel.querySelector('button').focus();};
  (document.querySelector('footer .footlinks') || document.body).append(settings);
  // Keep consent in the reading flow. Never cover a headline or form.
  const lead = document.querySelector('.front .lead');
  if (lead) lead.parentElement.after(panel);
  else document.querySelector('header').after(panel);
  panel.hidden = !!read() || navigator.globalPrivacyControl===true;
  if (read()==='yes' && navigator.globalPrivacyControl!==true) enable();
  window.addEventListener('storage',e=>{if ((e.key===key || !e.key) && active && read()!=='yes') disable();});
  function event(name,action){
    if (active) tag('event',name,{...context,action,send_to:id});
  }
  document.addEventListener('click',e=>{
    if(e.target.closest('.next-reads a'))event('research_click','article_end');
    if(e.target.closest('.profile .quick a,.chart-shortcut'))event('profile_metric','open');
    if(e.target.closest('.mobile-menu summary'))event('mobile_nav',e.target.closest('details').open?'close':'open');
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
