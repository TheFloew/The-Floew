import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const styles=readFileSync(new URL("../css/styles.css",import.meta.url),"utf8");
const app=readFileSync(new URL("../js/app.js",import.meta.url),"utf8");
const start=app.indexOf("function hideCookieNotice(){");
const end=app.indexOf("const WEATHER_GEOCODING_API=",start);
assert.ok(start>=0&&end>start,"cookie consent handlers are required");
const cookieCode=app.slice(start,end);

function setup(initial={}){
  const values=new Map(Object.entries(initial));
  const elements=new Map();
  const consentChanges=[];
  let menuOpens=0;
  let tabClicks=0;
  function el(){
    const listeners=new Map();
    const classes=new Set();
    const state={textContent:""};
    return {
      hidden:true,dataset:{},state,
      classList:{toggle:(name,on)=>on?classes.add(name):classes.delete(name),contains:name=>classes.has(name)},
      setAttribute(name,value){this[name]=value},
      querySelector:()=>state,
      addEventListener(name,fn){listeners.set(name,fn)},
      click(){listeners.get("click")?.({stopPropagation(){}})}
    };
  }
  for(const id of [
    "cookie-notice","cookie-close","cookie-reject","cookie-accept","cookie-manage",
    "cookie-preferences-link","analytics-cookie-setting","advertising-cookie-setting",
    "cookie-preference-status"
  ])elements.set(id,el());
  const ctx={
    COOKIE_NOTICE_KEY:"thefloew.cookieNotice.v1",
    document:{
      getElementById:id=>elements.get(id)||null,
      querySelector:()=>({click(){tabClicks++}})
    },
    openMenu:()=>{menuOpens++},
    localStorage:{
      getItem:key=>values.has(key)?values.get(key):null,
      setItem:(key,value)=>values.set(key,value)
    },
    getGa4Consent:()=>values.get("thefloew.ga4Consent.v1")||"",
    setGa4Consent:v=>{
      values.set("thefloew.ga4Consent.v1",v);
      consentChanges.push(v);
    },
    updateGoogleConsentSignals:()=>{}
  };
  runInNewContext(cookieCode+"\n;globalThis.cookieApi={getSavedCookieChoice,updateAnalyticsConsentNotice,setCookieChoice,setCookieCategory};",ctx);
  return {api:ctx.cookieApi,values,consentChanges,element:id=>elements.get(id),
    get menuOpens(){return menuOpens},get tabClicks(){return tabClicks}};
}

test("banner offers three choices and preferences have independent categories",()=>{
  assert.match(html,/id="cookie-reject"/);
  assert.match(html,/id="cookie-accept"/);
  assert.match(html,/id="cookie-manage"/);
  assert.match(html,/id="cookie-preferences-link"/);
  assert.match(html,/id="analytics-cookie-setting"[^>]*aria-pressed="false"/);
  assert.match(html,/id="advertising-cookie-setting"[^>]*aria-pressed="false"/);
  assert.match(styles,/#cookie-preferences-link/);
});

test("new visitor has no optional consent; reject persists across reload",()=>{
  let x=setup();
  x.api.updateAnalyticsConsentNotice();
  assert.equal(x.element("cookie-notice").hidden,false);
  assert.equal(x.element("analytics-cookie-setting").state.textContent,"Kapalı");
  assert.equal(x.element("advertising-cookie-setting").state.textContent,"Kapalı");
  x.element("cookie-reject").click();
  assert.equal(x.values.get("thefloew.cookieNotice.v1"),"rejected");
  assert.equal(x.values.get("thefloew.ga4Consent.v1"),"denied");
  assert.equal(x.values.get("thefloew.adsConsent.v1"),"denied");
  x=setup(Object.fromEntries(x.values));
  x.api.updateAnalyticsConsentNotice();
  assert.equal(x.element("cookie-notice").hidden,true);
});

test("accept all persists both analytics and advertising",()=>{
  const x=setup();
  x.element("cookie-accept").click();
  assert.equal(x.values.get("thefloew.ga4Consent.v1"),"granted");
  assert.equal(x.values.get("thefloew.adsConsent.v1"),"granted");
  assert.equal(x.element("cookie-notice").hidden,true);
});

test("granular consent keeps advertising denied when analytics is enabled",()=>{
  const x=setup();
  x.element("analytics-cookie-setting").click();
  assert.equal(x.values.get("thefloew.cookieNotice.v1"),"custom");
  assert.equal(x.values.get("thefloew.ga4Consent.v1"),"granted");
  assert.equal(x.values.get("thefloew.adsConsent.v1"),undefined);
  x.element("analytics-cookie-setting").click();
  assert.equal(x.values.get("thefloew.ga4Consent.v1"),"denied");
  x.element("advertising-cookie-setting").click();
  assert.equal(x.values.get("thefloew.adsConsent.v1"),"granted");
  assert.equal(x.values.get("thefloew.ga4Consent.v1"),"denied");
});

test("manage action opens Cookies settings without accepting",()=>{
  const x=setup();
  x.element("cookie-manage").click();
  assert.equal(x.menuOpens,1);
  assert.equal(x.tabClicks,1);
  assert.equal(x.values.get("thefloew.ga4Consent.v1"),undefined);
  x.element("cookie-preferences-link").click();
  assert.equal(x.menuOpens,2);
});

test("legacy acceptance preserves analytics but never silently grants advertising",()=>{
  const x=setup({"thefloew.ga4Consent.v1":"granted"});
  x.api.updateAnalyticsConsentNotice();
  assert.equal(x.element("cookie-notice").hidden,true);
  assert.equal(x.element("analytics-cookie-setting").state.textContent,"Açık");
  assert.equal(x.element("advertising-cookie-setting").state.textContent,"Kapalı");
});

test("Flüsh telemetry cannot create identifiers or send events before opt-in",()=>{
  assert.match(app,/let telemetryVisitorId=null;/);
  assert.match(app,/function ensureTelemetryIdentity\(\)\{\s*if\(getGa4Consent\(\)!=="granted"\)return false;/);
  assert.match(app,/function telemetryQueueEvent\(eventType,data=\{\}\)\{[\s\S]*?if\(!ensureTelemetryIdentity\(\)\)return;/);
  assert.match(app,/function telemetryFlush\(useBeacon=false\)\{\s*if\(getGa4Consent\(\)!=="granted"\)/);
  assert.match(app,/sessionStorage\.removeItem\(FLOEW_SESSION_KEY\)/);
  assert.match(app,/localStorage\.removeItem\(FLOEW_VISITOR_KEY\)/);
});

test("consent record keeps a dated history of independent categories",()=>{
  const x=setup();
  x.element("cookie-reject").click();
  const first=JSON.parse(x.values.get("thefloew.cookieConsentAudit.v1"));
  assert.equal(first.length,1);
  assert.equal(first[0].analytics,"denied");
  assert.equal(first[0].advertising,"denied");
  assert.match(first[0].at,/^\d{4}-\d{2}-\d{2}T/);
  x.element("analytics-cookie-setting").click();
  const next=JSON.parse(x.values.get("thefloew.cookieConsentAudit.v1"));
  assert.equal(next.length,2);
  assert.equal(next[1].analytics,"granted");
  assert.equal(next[1].advertising,"denied");
});

test("advertising analytics events require separate advertising permission",()=>{
  assert.match(app,/function ga4TrackAdEvent\(eventType,data=\{\}\)\{[\s\S]*?getAdsConsent\(\)!=="granted"/);
  assert.match(app,/function telemetryStartStory\(story,origin="initial"\)\{[\s\S]*?if\(getGa4Consent\(\)!=="granted"\)return;/);
  assert.match(app,/window\["ga-disable-"\+ga4MeasurementId\]/);
});
