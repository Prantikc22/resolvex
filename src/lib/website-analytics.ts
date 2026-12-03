const PRIVATE_PREFIXES = ["/app", "/api", "/auth", "/login", "/signup", "/forgot-password", "/reset-password", "/onboarding", "/link", "/_next"];

export function isPublicWebsitePath(pathname: string) {
  return !PRIVATE_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

declare global {
  interface Window {
    rxInitWebsiteAnalytics?: () => void;
    rxWebsiteAnalytics?: {
      active: boolean;
      updateConsent: (allowed: boolean) => void;
      stop: () => void;
    };
  }
}

// Runs before hydration: both services measure public-page traffic immediately.
// Analytics/ad storage defaults to denied unless analytics cookies were allowed.
export const WEBSITE_ANALYTICS_BOOTSTRAP = String.raw`
(function(w,d){
  var privatePrefixes=${JSON.stringify(PRIVATE_PREFIXES)};
  var gaDisable='ga-disable-G-FWSW3PGLG0';
  function isPublic(path){
    return !privatePrefixes.some(function(p){return path===p||path.indexOf(p+'/')===0;});
  }
  function clearCookies(){
    var raw='';
    try{raw=d.cookie;}catch(e){return;}
    var host=w.location.hostname;
    var domains=[null,host];
    if(host==='getresolvex.com'||host.endsWith('.getresolvex.com'))domains.push('getresolvex.com');
    raw.split(';').forEach(function(part){
      var name=part.trim().split('=')[0];
      if(!/^(_ga($|_)|_gid$|_gat($|_)|_clck$|_clsk$|_gcl_)/.test(name))return;
      domains.forEach(function(domain){
        try{d.cookie=name+'=; Path=/; Max-Age=0; SameSite=Lax'+(domain?'; Domain='+domain:'');}catch(e){}
      });
    });
  }
  function addScript(id,src){
    if(d.getElementById(id))return;
    var script=d.createElement('script');
    script.id=id;script.async=true;script.src=src;
    d.head.appendChild(script);
  }
  w.rxInitWebsiteAnalytics=function(){
    if(!isPublic(w.location.pathname)||w.rxWebsiteAnalytics)return;
    var allowed=false;
    try{
      var values=d.cookie.split(';').map(function(p){return p.trim();}).filter(function(p){return p.indexOf('rx_privacy=')===0;});
      allowed=values.length===1&&values[0]==='rx_privacy=v1.analytics';
    }catch(e){}
    w.dataLayer=w.dataLayer||[];
    w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
    w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};
    w[gaDisable]=false;
    function googleConsent(allow){return {
      analytics_storage:allow?'granted':'denied',
      ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',
      functionality_storage:'granted',security_storage:'granted'
    };}
    function clarityConsent(allow){return {analytics_Storage:allow?'granted':'denied',ad_Storage:'denied'};}
    w.gtag('consent','default',googleConsent(allowed));
    w.gtag('set','ads_data_redaction',true);
    w.gtag('set','allow_google_signals',false);
    w.gtag('set','allow_ad_personalization_signals',false);
    w.clarity('consentv2',clarityConsent(allowed));
    if(!allowed)clearCookies();
    w.rxWebsiteAnalytics={
      active:true,
      updateConsent:function(next){
        if(!this.active||next===allowed)return;
        allowed=next;
        w.gtag('consent','update',googleConsent(next));
        w.clarity('consentv2',clarityConsent(next));
        if(!next)clearCookies();
      },
      stop:function(){
        if(!this.active)return;
        this.active=false;
        w[gaDisable]=true;
        w.gtag('consent','update',googleConsent(false));
        w.clarity('stop');
      }
    };
    w.gtag('js',new Date());
    w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    addScript('rx-google-tag-manager','https://www.googletagmanager.com/gtm.js?id=GTM-K78HH5FR');
    addScript('rx-microsoft-clarity','https://www.clarity.ms/tag/zn9365snka');
  };
  // Cross the public/private boundary with a new document so public-site tags
  // cannot keep observing the signed-in workspace through client navigation.
  d.addEventListener('click',function(event){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    var anchor=event.target&&event.target.closest?event.target.closest('a[href]'):null;
    if(!anchor||anchor.target||anchor.hasAttribute('download'))return;
    var url=new URL(anchor.href,w.location.href);
    if(url.origin!==w.location.origin||isPublic(url.pathname)===isPublic(w.location.pathname))return;
    if(w.rxWebsiteAnalytics)w.rxWebsiteAnalytics.stop();
    event.preventDefault();event.stopPropagation();
    w.location.assign(url.href);
  },true);
  if(w.history){
    ['pushState','replaceState'].forEach(function(method){
      var original=w.history[method];
      w.history[method]=function(state,title,value){
        if(value!=null){
          var url=new URL(String(value),w.location.href);
          if(url.origin===w.location.origin&&isPublic(url.pathname)!==isPublic(w.location.pathname)){
            if(w.rxWebsiteAnalytics)w.rxWebsiteAnalytics.stop();
            if(method==='replaceState')w.location.replace(url.href);else w.location.assign(url.href);
            return;
          }
        }
        return original.apply(this,arguments);
      };
    });
  }
  var publicDocument=isPublic(w.location.pathname);
  w.addEventListener('popstate',function(event){
    if(isPublic(w.location.pathname)!==publicDocument){
      if(w.rxWebsiteAnalytics)w.rxWebsiteAnalytics.stop();
      event.stopImmediatePropagation();w.location.reload();
    }
  },true);
  w.rxInitWebsiteAnalytics();
})(window,document);
`;
