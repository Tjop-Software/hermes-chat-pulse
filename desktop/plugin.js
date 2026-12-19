/* Chat Pulse desktop bundle: built from desktop/src with esbuild (npm run build). */
import{Codicon as je,PALETTE_AREA as ze,PANES_AREA as Ge,host as Ke,queryClient as _e}from"@hermes/plugin-sdk";import{atom as Ie,host as N,useQuery as ue,useValue as R}from"@hermes/plugin-sdk";function A(t,e,a){return Math.min(a,Math.max(e,t))}function w(t){return typeof t=="number"&&Number.isFinite(t)&&t>0?t:null}function y(t){return typeof t=="number"&&Number.isFinite(t)?t:null}function D(t){let e=y(t);return e===null?"\u2014":Math.round(e).toLocaleString("en-US")}function O(t){let e=w(t);return e===null?"\u2014":e>=100?e.toFixed(0):e>=10?e.toFixed(1):e.toFixed(2)}function j(t){let e=y(t);return e===null||e<0?"\u2014":e===0?"0.0s":e<.1?"<0.1s":e<10?`${e.toFixed(1)}s`:`${Math.round(e)}s`}function X(t){let e=y(t)&&t>0?t:0,a=Math.floor(e/100);if(a<600){let f=Math.floor(a/600),d=(a%600/10).toFixed(1);return`${f}:${d.padStart(4,"0")}`}let n=Math.floor(e/1e3),o=Math.floor(n/3600),l=Math.floor(n%3600/60),p=n%60,c=f=>String(f).padStart(2,"0");return o>0?`${o}:${c(l)}:${c(p)}`:`${l}:${c(p)}`}function Z(t){let e=y(t);if(e===null||e<0)return"\u2014";let a=e/1e3;if(a<10)return`${a.toFixed(1)}s`;if(a<60)return`${Math.round(a)}s`;let n=Math.floor(a/60);return n<60?`${n}m ${String(Math.floor(a%60)).padStart(2,"0")}s`:`${Math.floor(n/60)}h ${String(n%60).padStart(2,"0")}m`}function z(t){let e=y(t);if(e===null||e<0)return"\u2014";let a=e>0&&e<1?4:2;return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:a,maximumFractionDigits:a}).format(e)}function G(t){let e=y(t);return e===null?"\u2014":e>=10?`${Math.round(e)}%`:e>=.1?`${e.toFixed(1)}%`:e>0?"<0.1%":"0%"}function Ae(t){return!t||typeof t!="object"?!0:!(t.calls>0)&&!(t.input>0)&&!(t.output>0)&&!(t.total>0)&&!(t.context_used>0)&&!(t.cost_usd>0)}function Y(t,e){let a=Ae(t)?e??{}:t,n=a===t?e??{}:{},o={...a};for(let l of Object.keys(n))(o[l]===void 0||o[l]===null)&&(o[l]=n[l]);return a===t&&t.calls!==void 0&&(t.plan_gauge==null&&delete o.plan_gauge,t.cache_warm_until==null&&delete o.cache_warm_until),o}var Me=new Set(["local_estimate","provider_usage_plus_estimate"]);function ee(t,e){let a=w(t?.context_max)??w(e?.context_max)??0,n=w(t?.context_used)??w(e?.context_used)??0,o=a>0?Math.min(n,a):n,l=y(t?.context_percent)??y(e?.context_percent),p=a>0?A(Math.round(o/a*100),0,100):l===null?null:A(Math.round(l),0,100),c=typeof t?.context_source=="string"&&t.context_source||typeof e?.context_source=="string"&&e.context_source||null,f=t?.context_estimated??e?.context_estimated,d=typeof f=="boolean"?f:c?Me.has(c):!1;return{used:o,max:a,free:Math.max(0,a-o),percent:p,source:c,estimated:d,has:a>0}}var J=["var(--ui-cyan)","var(--ui-purple)","var(--ui-green)","var(--ui-yellow)","var(--ui-orange)","var(--ui-red)","var(--cp-brand-ink)"];function te(t,e,a=5){let o=(Array.isArray(t?.categories)?t.categories:[]).filter(i=>i&&w(i.tokens)!==null).map((i,u)=>({id:String(i.id??`cat-${u}`),label:String(i.label??i.id??"Other"),color:typeof i.color=="string"&&i.color.trim()?i.color:J[u%J.length],tokens:i.tokens})),l=o.reduce((i,u)=>i+u.tokens,0);if(l<=0)return{segments:[],rows:[],rest:null,total:0};let p=A(y(e)??0,0,100),c=o.map(i=>({...i,share:i.tokens/l,points:i.tokens/l*p})),f=[...c].sort((i,u)=>u.tokens-i.tokens),d=f.slice(0,a),b=f.slice(a),s=b.length?{count:b.length,tokens:b.reduce((i,u)=>i+u.tokens,0),points:b.reduce((i,u)=>i+u.points,0),rows:b}:null;return{segments:c,rows:d,rest:s,total:l}}function ae(t){switch(t){case"provider_usage":return"provider usage";case"local_estimate":return"local estimate";case"provider_usage_plus_estimate":return"provider + estimate";default:return typeof t=="string"?t:""}}function ne(t,e){let a=w(t);if(a===null)return null;let n=a-e/1e3;if(n<=0)return{warm:!1,label:"cold"};let o=Math.floor(n/60);if(o<1)return{warm:!0,label:"warm \xB7 <1m left"};let l=Math.floor(o/60),p=o%60;return{warm:!0,label:`warm \xB7 ${l?`${l}h ${String(p).padStart(2,"0")}m left`:`${o}m left`}`}}function re(t,e){if(!t||typeof t!="object"||y(t.used_bp)===null)return null;let a=y(t.resets_at_ms);return a!==null&&a>0&&a<=e?null:{id:String(t.id??"plan"),label:typeof t.label=="string"&&t.label?t.label:"Allowance",percent:A(t.used_bp/100,0,100),resetsAtMs:a}}function oe(t,e){let a=w(t);if(a===null)return null;let n=a-e;if(n<=0)return"resets now";let o=Math.round(n/6e4);if(o<1)return"in <1m";if(o<60)return`in ${o}m`;let l=Math.floor(o/60),p=o%60;return p?`in ${l}h ${String(p).padStart(2,"0")}m`:`in ${l}h`}function se(t,e,a){return w(t?.output)??Math.round(e/a)}var ie=4,E=250,U=64,le=2e3,Ce=400,Te=1200,Pe=new Set(["message.start","message.delta","reasoning.delta","thinking.delta","message.complete","tool.start","tool.generating","tool.complete","status.update","session.usage","session.info","session.reclaimed"]);function pe(t){return{sessionId:t??null,turn:0,generation:0,startedAt:null,firstTokenAt:null,lastDeltaAt:null,streamedChars:0,reasoningChars:0,chunks:[],tools:new Map,generating:null,toolCalls:0,note:null,lastTurn:null,samples:[],turnPeak:0,rate:0,meta:{model:null,provider:null,effort:null}}}function S(t){return typeof t=="string"&&t.trim()?t.trim():null}function ce({now:t=()=>Date.now()}={}){let e=pe(null),a=new Set;function n(){return{sessionId:e.sessionId,turn:e.turn,generation:e.generation,startedAt:e.startedAt,firstTokenAt:e.firstTokenAt,lastDeltaAt:e.lastDeltaAt,streamedChars:e.streamedChars,reasoningChars:e.reasoningChars,tools:[...e.tools.values()].map(s=>({...s})),generating:e.generating?{...e.generating}:null,toolCalls:e.toolCalls,note:e.note?{...e.note}:null,lastTurn:e.lastTurn?{...e.lastTurn}:null,samples:e.samples.map(s=>({...s})),turnPeak:e.turnPeak,rate:e.rate,meta:{...e.meta}}}function o(){let s=n();for(let i of[...a])i(s)}function l(s){e=pe(s)}function p(s,i,u){s>0&&(e.chunks.push({t:u,n:s}),e.lastDeltaAt=u,e.firstTokenAt===null&&(e.firstTokenAt=u),e.startedAt===null&&(e.startedAt=u),i&&(e.reasoningChars+=s),e.streamedChars+=s,c(u))}function c(s){let i=s-le;for(;e.chunks.length&&e.chunks[0].t<i;)e.chunks.shift()}function f(s){let i=S(s.model),u=S(s.provider),v=S(s.reasoning_effort),h=!1;return i&&i!==e.meta.model&&(e.meta.model=i,h=!0),u&&u!==e.meta.provider&&(e.meta.provider=u,h=!0),v&&v!==e.meta.effort&&(e.meta.effort=v,h=!0),h}function d(s,i={}){if(!s||typeof s.type!="string"||!Pe.has(s.type))return!1;let u=i.target??null,v=typeof s.session_id=="string"?s.session_id:"";if(v){if(v!==u)return!1}else if(!i.primary)return!1;let h=t();e.sessionId!==u&&l(u);let g=s.payload&&typeof s.payload=="object"?s.payload:{},k=!1;switch(s.type){case"message.start":{e.startedAt=h,e.firstTokenAt=null,e.lastDeltaAt=null,e.streamedChars=0,e.reasoningChars=0,e.chunks=[],e.tools.clear(),e.generating=null,e.toolCalls=0,e.turnPeak=0,e.note=null,k=!0;break}case"message.delta":{let x=typeof g.text=="string"?g.text:"";x.length>0&&(p(x.length,!1,h),k=!0);break}case"reasoning.delta":case"thinking.delta":{let x=typeof g.text=="string"?g.text:"";x.length>0&&(p(x.length,!0,h),k=!0);break}case"tool.generating":{let x=S(g.name);x&&(e.generating={name:x,at:h},k=!0);break}case"tool.start":{let x=S(g.tool_id)??S(g.id)??`tool-${e.toolCalls+1}`,$=S(g.name)??"tool";e.tools.set(x,{id:x,name:$,startedAt:h}),e.generating=null,e.toolCalls+=1,k=!0;break}case"tool.complete":{let x=S(g.tool_id)??S(g.id);if(x)k=e.tools.delete(x);else if(e.tools.size){let $=e.tools.keys().next().value;e.tools.delete($),k=!0}break}case"status.update":{let x=S(g.kind)??"",$=S(g.text)??"";(x||$)&&(e.note={kind:x,text:$,at:h},k=!0);break}case"message.complete":{let x=g.usage&&typeof g.usage=="object"?g.usage:{},$=se(x,e.streamedChars,ie),Se=e.startedAt!==null?Math.max(0,h-e.startedAt):null,$e=e.startedAt!==null&&e.firstTokenAt!==null?Math.max(0,e.firstTokenAt-e.startedAt):null;e.lastTurn={tokens:$,ms:Se,ttftMs:$e,toolCalls:e.toolCalls,at:h},e.turn+=1,e.startedAt=null,e.firstTokenAt=null,e.lastDeltaAt=null,e.streamedChars=0,e.reasoningChars=0,e.chunks=[],e.tools.clear(),e.generating=null,e.note=null,e.rate=0,k=!0;break}case"session.usage":{k=f(g);break}case"session.info":{k=f(g);break}case"session.reclaimed":{e.generation+=1,k=!0;break}default:break}return k&&o(),k}function b({active:s=!1}={}){let i=t();c(i);let u=0;for(let x of e.chunks)u+=x.n;let v=0;if(u>0){let x=e.chunks[0].t,$=Math.max(Ce,Math.min(le,i-x+E));v=u/ie/($/1e3)}v>0&&v>e.turnPeak&&(e.turnPeak=v);let g=e.rate;if(e.rate=v,s||v>0){for(e.samples.push({t:i,tps:v});e.samples.length>U;)e.samples.shift();return o(),!0}return g!==0?(o(),!0):!1}return{snapshot:n,handle:d,sample:b,select(s){let i=s??null;return e.sessionId===i?!1:(l(i),o(),!0)},subscribe(s){return a.add(s),()=>a.delete(s)}}}function de(t,{busy:e=!1,awaiting:a=!1}={},n=Date.now()){return e?a?"waiting":t.tools.length>0?"tool":t.lastDeltaAt!==null&&n-t.lastDeltaAt<Te?"streaming":"thinking":"idle"}function K(t,e){switch(t){case"waiting":return"Waiting for model";case"thinking":return"Thinking";case"streaming":return"Streaming";case"tool":{let[a,...n]=e.tools;return a?n.length?`Running ${a.name} +${n.length}`:`Running ${a.name}`:"Running a tool"}default:return"Idle"}}var T="chat-pulse",me=`${T}:pulse`,F=ce(),V=Ie(F.snapshot());F.subscribe(t=>V.set(t));function fe(t){t.onEvent("*",e=>{let a=N.state.focusedSessionId.get(),n=N.state.activeSessionId.get();F.handle(e,{target:a,primary:!a||a===n})}),t.setInterval(()=>{F.sample({active:N.state.busy.get()})},E)}function he(){return{sessionId:R(N.state.focusedSessionId),activeSessionId:R(N.state.activeSessionId),usage:R(N.state.focusedUsage),busy:R(N.state.busy),awaiting:R(N.state.awaitingResponse),model:R(N.state.model),profile:R(N.state.profile)}}function ge(t,e){return ue({queryKey:[T,"usage",e,t],queryFn:()=>N.request("session.usage",{session_id:t}),enabled:!!t,staleTime:6e4,refetchInterval:!1,refetchOnWindowFocus:!1,retry:!1})}function xe({sessionId:t,profile:e,turn:a,generation:n,compressions:o,busy:l}){return ue({queryKey:[T,"breakdown",e,t,a,n,o??0],queryFn:()=>N.request("session.context_breakdown",{session_id:t}),enabled:!!t,staleTime:5e3,refetchInterval:l?!1:3e4,refetchOnWindowFocus:!1,retry:!1})}import{compactNumber as M,useValue as Re}from"@hermes/plugin-sdk";import{useEffect as H,useState as Fe}from"react";import{jsx as _,jsxs as W}from"react/jsx-runtime";function B({channel:t,title:e,right:a}){return W("header",{className:"cp-sec-head",children:[_("span",{className:"cp-ch",children:t}),_("h2",{className:"cp-sec-title",children:e}),_("span",{className:"cp-sec-rule","aria-hidden":"true"}),a!=null?_("span",{className:"cp-sec-right",children:a}):null]})}var Le={idle:"Idle",waiting:"Waiting",thinking:"Thinking",streaming:"Live",tool:"Tool"};function be({phase:t,label:e}){return W("span",{className:`cp-phase is-${t}`,title:e,children:[_("i",{className:"cp-dot","aria-hidden":"true"}),_("span",{children:Le[t]??"Idle"})]})}function C({label:t,value:e,hint:a,meter:n}){return W("div",{className:"cp-fact",children:[_("dt",{children:t}),W("dd",{title:a,children:[_("span",{className:"cp-fact-val",children:e}),n!=null?_("span",{className:"cp-mini","aria-hidden":"true",children:_("i",{style:{width:`${A(n,0,100)}%`}})}):null]})]})}function ve({label:t,value:e,hint:a}){return W("div",{className:"cp-row",title:a,children:[_("dt",{children:t}),_("dd",{children:e})]})}import{useId as De}from"react";import{jsx as L,jsxs as we}from"react/jsx-runtime";var P=320,Ee=92,I=68,q=10;function ye({samples:t,peak:e,now:a,live:n,label:o}){let p=`cp-wave-${De().replace(/[^a-zA-Z0-9_-]/g,"")}`,c=Math.max(e||0,8),f=a-(U-1)*E,d=[];for(let h of t){if(h.t<f-E/2)continue;let g=(h.t-f)/E;d.push({x:A(g/(U-1)*P,0,P),tps:h.tps})}let b=d.length?d[d.length-1]:null;(!d.length||d[0].x>.5)&&d.unshift({x:0,tps:0}),d[d.length-1].x<P-.5&&d.push({x:P,tps:0});let i=h=>I-A(h/c,0,1)*(I-q),u=d.map((h,g)=>`${g===0?"M":"L"}${h.x.toFixed(1)} ${i(h.tps).toFixed(1)}`).join(" "),v=`${u} L${P} ${I} L0 ${I} Z`;return we("svg",{className:"cp-wave",viewBox:`0 0 ${P} ${Ee}`,preserveAspectRatio:"none",role:"img","aria-label":o,"data-live":n?"true":"false",children:[L("defs",{children:we("linearGradient",{id:p,x1:"0",x2:"0",y1:"0",y2:"1",children:[L("stop",{offset:"0%",stopColor:"var(--cp-brand)",stopOpacity:"0.32"}),L("stop",{offset:"100%",stopColor:"var(--cp-brand)",stopOpacity:"0.02"})]})}),L("line",{className:"cp-wave-grid",x1:"0",x2:P,y1:q+(I-q)/2,y2:q+(I-q)/2}),L("line",{className:"cp-wave-axis",x1:"0",x2:P,y1:I,y2:I}),L("path",{className:"cp-wave-area",d:v,fill:`url(#${p})`}),L("path",{className:"cp-wave-line",d:u,vectorEffect:"non-scaling-stroke"}),b&&n?L("circle",{className:"cp-wave-head",cx:b.x,cy:i(b.tps),r:"2.6"}):null]})}import{jsx as r,jsxs as m}from"react/jsx-runtime";function Oe(t){let[e,a]=Fe(()=>Date.now());return H(()=>{a(Date.now());let n=setInterval(()=>a(Date.now()),t?250:2500);return()=>clearInterval(n)},[t]),e}function ke(){let t=he(),e=Re(V),a=Oe(t.busy),{sessionId:n,profile:o,busy:l,awaiting:p}=t;H(()=>{F.select(n)},[n]);let c=ge(n,o),f=xe({sessionId:n,profile:o,turn:e.turn,generation:e.generation,compressions:t.usage?.compressions,busy:l});H(()=>{c.error&&console.warn("[chat-pulse] session.usage failed",c.error)},[c.error]),H(()=>{f.error&&console.warn("[chat-pulse] session.context_breakdown failed",f.error)},[f.error]);let d=Y(t.usage,c.data),b=ee(d,f.data),s=de(e,{busy:l,awaiting:p},a),i=l&&e.rate>0,u=e.meta.model||d.model||t.model||"",v=!!(c.error&&f.error);return m("div",{className:"cp","data-phase":s,children:[m("header",{className:"cp-top",children:[m("div",{className:"cp-brandrow",children:[r("span",{className:"cp-logo","aria-hidden":"true",children:r("svg",{viewBox:"0 0 24 14",width:"24",height:"14",focusable:"false",children:r("path",{d:"M1 7h4l2.1-5 3.3 10 2.6-7.5L15.5 7H23",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round"})})}),r("h1",{className:"cp-title",children:"Chat Pulse"}),r(be,{phase:s,label:K(s,e)})]}),m("div",{className:"cp-ident",children:[r("span",{className:"cp-model",title:u,children:u||"no model"}),e.meta.provider?r("span",{className:"cp-tag",title:"Provider",children:e.meta.provider}):null,o?m("span",{className:"cp-tag",title:"Agent (profile)",children:["@",o]}):null,e.meta.effort?r("span",{className:"cp-tag",title:"Reasoning effort",children:e.meta.effort}):null]})]}),m("div",{className:"cp-body",children:[n?null:r("p",{className:"cp-hint",children:"Start or open a chat. The pulse follows the chat you are in."}),r(We,{live:e,usage:d,now:a,showLive:i}),r(qe,{view:b,breakdown:f.data,compressions:d.compressions}),r(Ue,{usage:d}),r(Be,{live:e,usage:d,phase:s,now:a,busy:l})]}),m("footer",{className:"cp-foot",children:[r("span",{children:"gateway live feed"}),r("span",{children:v?"some figures unavailable":"read-only"})]})]})}function We({live:t,usage:e,now:a,showLive:n}){let o=w(e.avg_tps),l=n?t.rate:o,p=t.lastTurn;return m("section",{className:"cp-sec cp-signal",children:[r(ye,{samples:t.samples,peak:t.turnPeak,now:a,live:n,label:`Generation speed ${O(l)} tokens per second ${n?"right now":"on average"}`}),m("div",{className:"cp-speed",children:[r("span",{className:"cp-speed-val",children:O(l)}),r("span",{className:"cp-speed-unit",children:n?"tok/s live":"tok/s avg"})]}),m("dl",{className:"cp-signal-facts",children:[m("div",{children:[r("dt",{children:"peak"}),r("dd",{children:O(t.turnPeak)})]}),m("div",{children:[r("dt",{children:"avg"}),r("dd",{children:O(o)})]}),m("div",{children:[r("dt",{children:"last turn"}),r("dd",{children:p?`${M(p.tokens)} tok`:"\u2014"})]}),m("div",{children:[r("dt",{children:"took"}),r("dd",{children:p&&p.ms!==null?Z(p.ms):"\u2014"})]}),m("div",{children:[r("dt",{children:"first token"}),r("dd",{children:p&&p.ttftMs!==null?j(p.ttftMs/1e3):"\u2014"})]})]})]})}function qe({view:t,breakdown:e,compressions:a}){let n=te(e,t.percent??0),o=t.percent===null?"none":t.percent>=92?"danger":t.percent>=80?"warn":"ok",l=n.segments.length?n.segments:t.percent?[{id:"fill",color:"var(--cp-brand-ink)",points:t.percent}]:[],p=y(a);return m("section",{className:"cp-sec cp-context","data-tone":o,children:[r(B,{channel:"CH 01",title:"Context",right:r("span",{className:"cp-pct",children:t.percent!==null?`${t.percent}%`:"\u2014"})}),r("div",{className:`cp-gauge${t.estimated?" is-estimated":""}`,role:"img","aria-label":t.has?`Context window ${t.percent}% full, ${M(t.used)} of ${M(t.max)} tokens`:"Context window not reported yet",children:r("div",{className:"cp-gauge-track",children:l.map((c,f)=>r("i",{className:"cp-gauge-seg",style:{width:`${c.points}%`,background:c.color}},`${c.id}-${f}`))})}),t.has?m("div",{className:"cp-gauge-meta",children:[m("span",{title:`${D(t.used)} of ${D(t.max)} tokens`,children:[r("b",{children:M(t.used)})," / ",M(t.max)," tokens"]}),m("span",{children:[M(t.free)," free"]})]}):r("div",{className:"cp-gauge-meta",children:r("span",{children:"window not reported yet"})}),n.rows.length?m("ul",{className:"cp-legend",children:[n.rows.map(c=>m("li",{children:[r("i",{className:"cp-legend-dot",style:{background:c.color},"aria-hidden":"true"}),r("span",{className:"cp-legend-name",title:c.label,children:c.label}),r("b",{children:M(c.tokens)}),r("em",{children:G(c.points)})]},c.id)),n.rest?m("li",{className:"cp-legend-rest",title:n.rest.rows.map(c=>`${c.label} ${M(c.tokens)}`).join(" \xB7 "),children:[r("i",{className:"cp-legend-dot is-rest","aria-hidden":"true"}),m("span",{className:"cp-legend-name",children:["+",n.rest.count," more"]}),r("b",{children:M(n.rest.tokens)}),r("em",{children:G(n.rest.points)})]}):null]}):null,m("div",{className:"cp-chips",children:[t.has?r("span",{className:"cp-chip",children:t.estimated?"~ estimated":"measured"}):null,t.source?r("span",{className:"cp-chip",children:ae(t.source)}):null,p!==null&&a>=0?m("span",{className:"cp-chip",title:"Context compressions in this chat",children:[a," compaction",a===1?"":"s"]}):null]})]})}function Ue({usage:t}){let e=y(t.cache_hit_pct),a=y(t.calls)??0,n=w(t.cost_usd),o=n!==null&&a>0?n/a:null,l=p=>w(p)!==null?M(p):"\u2014";return m("section",{className:"cp-sec cp-flow",children:[r(B,{channel:"CH 02",title:"Throughput",right:a>0?m("span",{className:"cp-calls",children:[a," call",a===1?"":"s"]}):null}),m("dl",{className:"cp-facts",children:[r(C,{label:"Input",value:l(t.input),hint:`${D(t.input)} input tokens this chat`}),r(C,{label:"Output",value:l(t.output),hint:`${D(t.output)} output tokens this chat`}),r(C,{label:"Reasoning",value:l(t.reasoning),hint:w(t.reasoning)!==null?`${D(t.reasoning)} reasoning tokens`:"No reasoning tokens reported"}),r(C,{label:"Cache hit",value:e!==null?`${Math.round(e)}%`:"\u2014",meter:e,hint:e!==null?`${Math.round(e)}% of prompt tokens were served from the prompt cache`:"The provider reports no cache reads for this chat"}),r(C,{label:"Total",value:l(t.total),hint:`${D(t.total)} tokens this chat`}),r(C,{label:"Calls",value:a>0?String(a):"\u2014",hint:"API calls this chat"}),r(C,{label:"Latency",value:j(t.avg_latency_s),hint:"Average API call latency"}),r(C,{label:"Cost",value:z(t.cost_usd),hint:o!==null?`${z(o)} per call`:"Reported cost for this chat"})]})]})}function Be({live:t,usage:e,phase:a,now:n,busy:o}){let l=ne(e.cache_warm_until,n),p=re(e.plan_gauge,n),c=w(e.active_subagents),f=o&&t.startedAt!==null?X(n-t.startedAt):null,d=[{label:"State",value:K(a,t)}];if(t.tools.length){let b=t.tools.map(s=>s.name);d.push({label:"Tool",value:b.join(", "),hint:b.join(", ")})}else t.generating&&d.push({label:"Preparing",value:t.generating.name,hint:"The model is writing a tool call"});return t.note&&t.note.text&&(o||n-t.note.at<2e4)&&d.push({label:t.note.kind||"Status",value:t.note.text,hint:t.note.text}),d.push({label:"Tool calls",value:o?String(t.toolCalls):t.lastTurn&&t.lastTurn.toolCalls!==void 0?String(t.lastTurn.toolCalls):"\u2014",hint:o?"This turn":"Last turn"}),c!==null&&d.push({label:"Subagents",value:String(c),hint:"Running delegated agents"}),l&&d.push({label:"Prompt cache",value:l.label,hint:"When the cached prompt prefix goes cold"}),m("section",{className:"cp-sec cp-now",children:[r(B,{channel:"CH 03",title:"Now",right:f?r("span",{className:"cp-timer",title:"Elapsed on this turn",children:f}):null}),r("dl",{className:"cp-rows",children:d.map((b,s)=>r(ve,{label:b.label,value:b.value,hint:b.hint},`${b.label}-${s}`))}),p?m("div",{className:"cp-plan",children:[m("div",{className:"cp-plan-head",children:[r("span",{className:"cp-plan-label",title:p.id,children:p.label}),m("span",{className:"cp-plan-val",children:[Math.round(p.percent),"%"]})]}),r("span",{className:"cp-plan-bar","aria-hidden":"true",children:r("i",{style:{width:`${p.percent}%`}})}),r("span",{className:"cp-plan-foot",children:p.resetsAtMs!==null?oe(p.resetsAtMs,n):"plan allowance"})]}):null]})}var Ne=`/*
 * Chat Pulse's own look: a bench instrument. A graph-paper ground, monospaced figures in a channel
 * strip (CH 01/02/03), hairline separators with a calibrated tick, and one brand colour \u2014 a magenta
 * signal \u2014 mixed with the theme's text colour so it keeps its contrast on dark and light themes.
 * Theme variables only; classes are prefixed cp-.
 */

.cp {
  --cp-brand: #ff3d8b;
  --cp-brand-ink: color-mix(in oklch, var(--cp-brand) 74%, var(--ui-text-primary));
  --cp-brand-soft: color-mix(in srgb, var(--cp-brand) 13%, transparent);
  --cp-brand-line: color-mix(in srgb, var(--cp-brand) 48%, transparent);
  --cp-mono: var(--font-mono, ui-monospace, 'Cascadia Mono', Consolas, monospace);
  --cp-line: var(--portal-stroke-hairline, color-mix(in srgb, var(--ui-text-primary) 11%, transparent));
  --cp-line-soft: color-mix(in srgb, var(--ui-text-primary) 7%, transparent);
  --cp-tick: color-mix(in srgb, var(--ui-text-primary) 16%, transparent);
  --cp-sunk: color-mix(in srgb, var(--ui-text-primary) 4.5%, transparent);
  --ui-accent: var(--cp-brand-ink);

  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  color: var(--ui-text-primary);
  font-family: inherit;
  font-size: 12px;
  line-height: 1.4;
  background-color: var(--portal-surface-stage-veil, transparent);
  background-image:
    linear-gradient(to right, color-mix(in srgb, var(--ui-text-primary) 3%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in srgb, var(--ui-text-primary) 3%, transparent) 1px, transparent 1px);
  background-size: 24px 24px;
  container-type: inline-size;
}

.cp *,
.cp *::before,
.cp *::after {
  box-sizing: border-box;
}

:where(.cp) :is(h1, h2, p, ul, dl, dd, dt) {
  margin: 0;
  padding: 0;
}
:where(.cp) ul {
  list-style: none;
}
.cp :focus-visible {
  outline: 2px solid var(--cp-brand-ink);
  outline-offset: 1px;
}

/* \u2500\u2500 header \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-top {
  position: relative;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 13px 14px 10px;
  border-bottom: 1px solid var(--cp-line);
}
.cp-top::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 2px;
  background: linear-gradient(90deg, var(--cp-brand) 0 38%, transparent 100%);
}
.cp-brandrow {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.cp-logo {
  display: inline-flex;
  flex: none;
  color: var(--cp-brand-ink);
}
.cp-title {
  font: 700 11.5px/1 var(--cp-mono);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--ui-text-primary);
  white-space: nowrap;
}
.cp-phase {
  margin-inline-start: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 7px;
  border: 1px solid var(--cp-line);
  border-radius: 999px;
  background: var(--cp-sunk);
  font: 600 9px/1 var(--cp-mono);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}
.cp-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ui-text-quaternary);
}
.cp[data-phase='waiting'] .cp-phase,
.cp[data-phase='thinking'] .cp-phase,
.cp[data-phase='streaming'] .cp-phase {
  color: var(--cp-brand-ink);
  border-color: var(--cp-brand-line);
  background: var(--cp-brand-soft);
}
.cp[data-phase='waiting'] .cp-dot,
.cp[data-phase='thinking'] .cp-dot,
.cp[data-phase='streaming'] .cp-dot {
  background: var(--cp-brand);
  animation: cp-pulse 1.1s ease-in-out infinite;
}
.cp[data-phase='tool'] .cp-phase {
  color: color-mix(in oklch, var(--ui-yellow) 72%, var(--ui-text-primary));
  border-color: color-mix(in srgb, var(--ui-yellow) 45%, transparent);
  background: color-mix(in srgb, var(--ui-yellow) 12%, transparent);
}
.cp[data-phase='tool'] .cp-dot {
  background: var(--ui-yellow);
  animation: cp-pulse 1.1s ease-in-out infinite;
}
@keyframes cp-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, currentColor 55%, transparent);
  }
  50% {
    box-shadow: 0 0 0 4px transparent;
  }
}

.cp-ident {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  min-width: 0;
}
.cp-model {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 600 13px/1.3 var(--cp-mono);
  letter-spacing: -0.01em;
  color: var(--ui-text-primary);
}
.cp-tag {
  font: 500 9px/1 var(--cp-mono);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
  padding: 3px 5px;
  border: 1px solid var(--cp-line);
  border-radius: 2px;
  white-space: nowrap;
}

/* \u2500\u2500 body and sections \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
}
.cp-body::-webkit-scrollbar {
  width: 10px;
}
.cp-body::-webkit-scrollbar-thumb {
  border: 3px solid transparent;
  border-radius: 6px;
  background: color-mix(in srgb, var(--ui-text-primary) 18%, transparent);
  background-clip: content-box;
}

.cp-hint {
  padding: 9px 14px;
  border-bottom: 1px solid var(--cp-line);
  background: var(--cp-brand-soft);
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--ui-text-secondary);
}

.cp-sec {
  position: relative;
  padding: 12px 14px 13px;
  border-bottom: 1px solid var(--cp-line);
}
.cp-sec:last-child {
  border-bottom: 0;
}
.cp-sec::before {
  content: '';
  position: absolute;
  left: 14px;
  bottom: -1px;
  width: 10px;
  height: 1px;
  background: var(--cp-brand);
  opacity: 0.85;
}

.cp-sec-head {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 9px;
  min-width: 0;
}
.cp-ch {
  flex: none;
  padding: 2px 4px;
  border: 1px solid var(--cp-brand-line);
  border-radius: 2px;
  font: 600 8.5px/1 var(--cp-mono);
  letter-spacing: 0.1em;
  color: var(--cp-brand-ink);
  white-space: nowrap;
}
.cp-sec-title {
  flex: none;
  font: 600 10px/1 var(--cp-mono);
  letter-spacing: 0.17em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}
.cp-sec-rule {
  flex: 1 1 auto;
  min-width: 10px;
  height: 1px;
  background: var(--cp-line);
}
.cp-sec-right {
  flex: none;
  font: 600 11px/1 var(--cp-mono);
  color: var(--ui-text-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* \u2500\u2500 signal: the speed trace \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-signal {
  padding-top: 9px;
}
.cp-scope {
  position: relative;
  margin: 0 -2px;
}
.cp-wave {
  display: block;
  width: 100%;
  height: 96px;
}
.cp-wave-axis {
  stroke: var(--cp-line);
  stroke-width: 1;
}
.cp-wave-grid {
  stroke: color-mix(in srgb, var(--ui-text-primary) 7%, transparent);
  stroke-width: 1;
  stroke-dasharray: 2 4;
}
.cp-wave-area {
  transition: opacity 0.4s ease;
}
.cp-wave-line {
  fill: none;
  stroke: var(--cp-brand-ink);
  stroke-width: 1.7;
  stroke-linejoin: round;
  stroke-linecap: round;
  filter: drop-shadow(0 0 4px color-mix(in srgb, var(--cp-brand) 42%, transparent));
}
.cp-wave-head {
  fill: var(--cp-brand);
  animation: cp-pulse 1.1s ease-in-out infinite;
}
.cp-wave[data-live='false'] .cp-wave-line {
  stroke: var(--ui-text-quaternary);
  filter: none;
}
.cp-wave[data-live='false'] .cp-wave-area {
  opacity: 0.3;
}

.cp-speed {
  position: absolute;
  left: 2px;
  top: 0;
  display: flex;
  align-items: baseline;
  gap: 6px;
  pointer-events: none;
}
.cp-speed-val {
  font: 600 30px/1 var(--cp-mono);
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}
.cp[data-phase='idle'] .cp-speed-val {
  color: var(--ui-text-secondary);
}
.cp-speed-unit {
  font: 500 9px/1.25 var(--cp-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
}

.cp-signal-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin-top: 4px;
}
.cp-signal-facts > div {
  display: flex;
  align-items: baseline;
  gap: 5px;
  min-width: 0;
}
.cp-signal-facts dt {
  font: 500 8.5px/1 var(--cp-mono);
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--ui-text-quaternary);
  white-space: nowrap;
}
.cp-signal-facts dd {
  font: 600 11px/1 var(--cp-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-secondary);
  white-space: nowrap;
}

/* \u2500\u2500 context \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-pct {
  font: 600 26px/0.85 var(--cp-mono);
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
  color: var(--cp-brand-ink);
}
.cp-context[data-tone='warn'] .cp-pct {
  color: color-mix(in oklch, var(--ui-yellow) 76%, var(--ui-text-primary));
}
.cp-context[data-tone='danger'] .cp-pct {
  color: var(--ui-red);
}

.cp-gauge {
  position: relative;
  height: 13px;
  margin: 1px 0 7px;
  padding: 2px;
  border: 1px solid var(--cp-line);
  border-radius: 1px;
  background: var(--cp-sunk);
}
.cp-gauge-track {
  display: flex;
  gap: 1px;
  height: 100%;
  background-image: repeating-linear-gradient(to right, var(--cp-tick) 0 1px, transparent 1px 25%);
}
.cp-gauge-seg {
  display: block;
  height: 100%;
  min-width: 1px;
}
.cp-gauge.is-estimated::after {
  content: '';
  position: absolute;
  inset: 2px;
  pointer-events: none;
  background: repeating-linear-gradient(
    135deg,
    transparent 0 3px,
    color-mix(in srgb, var(--ui-bg-editor) 60%, transparent) 3px 4px
  );
}

.cp-gauge-meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font: 500 10.5px/1.35 var(--cp-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-tertiary);
}
.cp-gauge-meta b {
  font-weight: 600;
  color: var(--ui-text-primary);
}

.cp-legend {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 9px;
}
.cp-legend li {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto 42px;
  align-items: center;
  gap: 6px;
  font: 500 11px/1.35 var(--cp-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-secondary);
}
.cp-legend-dot {
  display: block;
  width: 7px;
  height: 7px;
  border-radius: 1px;
}
.cp-legend-dot.is-rest {
  background: color-mix(in srgb, var(--ui-text-primary) 22%, transparent);
}
.cp-legend-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cp-legend b {
  font-weight: 600;
  color: var(--ui-text-primary);
  text-align: right;
  white-space: nowrap;
}
.cp-legend em {
  font-style: normal;
  color: var(--ui-text-tertiary);
  text-align: right;
  white-space: nowrap;
}
.cp-legend-rest .cp-legend-name,
.cp-legend-rest b {
  color: var(--ui-text-tertiary);
}

.cp-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 9px;
}
.cp-chip {
  padding: 3px 5px;
  border: 1px solid var(--cp-line);
  border-radius: 2px;
  font: 500 9px/1 var(--cp-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}

/* \u2500\u2500 throughput \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-calls {
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-size: 9.5px;
  color: var(--ui-text-tertiary);
}
.cp-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
}
.cp-fact {
  min-width: 0;
}
.cp-fact dt {
  margin-bottom: 4px;
  font: 500 8.5px/1 var(--cp-mono);
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--ui-text-quaternary);
  white-space: nowrap;
}
.cp-fact dd {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.cp-fact-val {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 600 15px/1 var(--cp-mono);
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}
.cp-mini {
  display: block;
  height: 3px;
  border-radius: 1px;
  background: color-mix(in srgb, var(--ui-text-primary) 8%, transparent);
  overflow: hidden;
}
.cp-mini i {
  display: block;
  height: 100%;
  background: var(--cp-brand);
}

/* \u2500\u2500 now \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-timer {
  font: 600 13px/1 var(--cp-mono);
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
  color: var(--cp-brand-ink);
}
.cp-rows {
  display: flex;
  flex-direction: column;
}
.cp-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 4px 0;
  border-bottom: 1px dashed var(--cp-line-soft);
}
.cp-row:last-child {
  border-bottom: 0;
}
.cp-row dt {
  flex: none;
  font: 500 9px/1.25 var(--cp-mono);
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--ui-text-quaternary);
  white-space: nowrap;
}
.cp-row dd {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
  font: 500 11.5px/1.3 var(--cp-mono);
  color: var(--ui-text-primary);
}

.cp-plan {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed var(--cp-line-soft);
}
.cp-plan-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.cp-plan-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 500 9px/1.25 var(--cp-mono);
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
}
.cp-plan-val {
  font: 600 12px/1 var(--cp-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}
.cp-plan-bar {
  display: block;
  height: 4px;
  border-radius: 1px;
  background: color-mix(in srgb, var(--ui-text-primary) 8%, transparent);
  overflow: hidden;
}
.cp-plan-bar i {
  display: block;
  height: 100%;
  background: var(--cp-brand);
}
.cp-plan-foot {
  font: 500 9.5px/1.2 var(--cp-mono);
  letter-spacing: 0.04em;
  color: var(--ui-text-quaternary);
}

/* \u2500\u2500 footer \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cp-foot {
  flex: none;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 14px;
  border-top: 1px solid var(--cp-line);
  background: color-mix(in srgb, var(--ui-text-primary) 2.5%, transparent);
  font: 500 8.5px/1 var(--cp-mono);
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--ui-text-quaternary);
}

/* \u2500\u2500 narrow \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

@container (max-width: 250px) {
  .cp-facts {
    grid-template-columns: minmax(0, 1fr);
  }
  .cp-legend li {
    grid-template-columns: 8px minmax(0, 1fr) auto;
  }
  .cp-legend em {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cp-dot,
  .cp-wave-head {
    animation: none;
  }
}
`;import{Fragment as Ve,jsx as Q,jsxs as Qe}from"react/jsx-runtime";var At={id:T,name:"Chat Pulse",description:"Live telemetry for the chat you are in: context window, model, speed, tokens, cache, latency and cost.",register(t){fe(t),t.registerMany([{id:"pulse",area:Ge,title:"Pulse",data:{placement:"right",collapsible:!0,hideOnly:!0,dock:{pane:"workspace",pos:"right"},width:"21rem",minWidth:"17rem",maxWidth:"26rem",tabLead:()=>Q(je,{name:"pulse",size:"0.8125rem"}),tabTitle:()=>"Pulse",tabTitleText:()=>"Pulse"},render:()=>Qe(Ve,{children:[Q("style",{children:Ne}),Q(ke,{})]})},{id:"open",area:ze,data:{id:`${T}.open`,label:"Chat Pulse: Show the pulse panel",keywords:["chat","pulse","metrics","context","speed","tokens","model","telemetry"],run:()=>Ke.revealPane(me)}}]),t.onEvent("gateway.ready",()=>_e.invalidateQueries({queryKey:[T]})),t.onDispose(()=>_e.removeQueries({queryKey:[T]}))}};export{At as default};
