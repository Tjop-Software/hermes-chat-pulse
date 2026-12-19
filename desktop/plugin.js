/* Chat Pulse desktop bundle: built from desktop/src with esbuild (npm run build). */
import{COMPOSER_AREAS as Ze,PALETTE_AREA as Ye,queryClient as Pe}from"@hermes/plugin-sdk";import{atom as ye,host as _,useQuery as ke,useValue as W}from"@hermes/plugin-sdk";function T(t,e,n){return Math.min(n,Math.max(e,t))}function N(t){return typeof t=="number"&&Number.isFinite(t)&&t>0?t:null}function $(t){return typeof t=="number"&&Number.isFinite(t)?t:null}function K(t){let e=$(t);return e===null?"\u2014":Math.round(e).toLocaleString("en-US")}function I(t){let e=N(t);return e===null?"\u2014":e>=100?e.toFixed(0):e>=10?e.toFixed(1):e.toFixed(2)}function Y(t){let e=$(t);return e===null||e<0?"\u2014":e===0?"0.0s":e<.1?"<0.1s":e<10?`${e.toFixed(1)}s`:`${Math.round(e)}s`}function oe(t){let e=$(t)&&t>0?t:0,n=Math.floor(e/100);if(n<600){let g=Math.floor(n/600),v=(n%600/10).toFixed(1);return`${g}:${v.padStart(4,"0")}`}let i=Math.floor(e/1e3),o=Math.floor(i/3600),p=Math.floor(i%3600/60),m=i%60,x=g=>String(g).padStart(2,"0");return o>0?`${o}:${x(p)}:${x(m)}`:`${p}:${x(m)}`}function se(t){let e=$(t);if(e===null||e<0)return"\u2014";let n=e/1e3;if(n<10)return`${n.toFixed(1)}s`;if(n<60)return`${Math.round(n)}s`;let i=Math.floor(n/60);return i<60?`${i}m ${String(Math.floor(n%60)).padStart(2,"0")}s`:`${Math.floor(i/60)}h ${String(i%60).padStart(2,"0")}m`}function J(t){let e=$(t);if(e===null||e<0)return"\u2014";let n=e>0&&e<1?4:2;return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:n,maximumFractionDigits:n}).format(e)}function ee(t){let e=$(t);return e===null?"\u2014":e>=10?`${Math.round(e)}%`:e>=.1?`${e.toFixed(1)}%`:e>0?"<0.1%":"0%"}function Oe(t){return!t||typeof t!="object"?!0:!(t.calls>0)&&!(t.input>0)&&!(t.output>0)&&!(t.total>0)&&!(t.context_used>0)&&!(t.cost_usd>0)}function le(t,e){let n=Oe(t)?e??{}:t,i=n===t?e??{}:{},o={...n};for(let p of Object.keys(i))(o[p]===void 0||o[p]===null)&&(o[p]=i[p]);return n===t&&t.calls!==void 0&&(t.plan_gauge==null&&delete o.plan_gauge,t.cache_warm_until==null&&delete o.cache_warm_until),o}var Fe=new Set(["local_estimate","provider_usage_plus_estimate"]);function ce(t,e){let n=N(t?.context_max)??N(e?.context_max)??0,i=N(t?.context_used)??N(e?.context_used)??0,o=n>0?Math.min(i,n):i,p=$(t?.context_percent)??$(e?.context_percent),m=n>0?T(Math.round(o/n*100),0,100):o>0&&p!==null?T(Math.round(p),0,100):null,x=typeof t?.context_source=="string"&&t.context_source||typeof e?.context_source=="string"&&e.context_source||null,g=t?.context_estimated??e?.context_estimated,v=typeof g=="boolean"?g:x?Fe.has(x):!1;return{used:o,max:n,free:Math.max(0,n-o),percent:m,source:x,estimated:v,has:n>0}}var ie=["var(--ui-cyan)","var(--ui-purple)","var(--ui-green)","var(--ui-yellow)","var(--ui-orange)","var(--ui-red)","var(--cp-brand-ink)"];function pe(t,e,n=5){let o=(Array.isArray(t?.categories)?t.categories:[]).filter(r=>r&&N(r.tokens)!==null).map((r,c)=>({id:String(r.id??`cat-${c}`),label:String(r.label??r.id??"Other"),color:typeof r.color=="string"&&r.color.trim()?r.color:ie[c%ie.length],tokens:r.tokens})),p=o.reduce((r,c)=>r+c.tokens,0);if(p<=0)return{segments:[],rows:[],rest:null,total:0};let m=T($(e)??0,0,100),x=o.map(r=>({...r,share:r.tokens/p,points:r.tokens/p*m})),g=[...x].sort((r,c)=>c.tokens-r.tokens),v=g.slice(0,n),h=g.slice(n),s=h.length?{count:h.length,tokens:h.reduce((r,c)=>r+c.tokens,0),points:h.reduce((r,c)=>r+c.points,0),rows:h}:null;return{segments:x,rows:v,rest:s,total:p}}function de(t){switch(t){case"provider_usage":return"provider usage";case"local_estimate":return"local estimate";case"provider_usage_plus_estimate":return"provider + estimate";default:return typeof t=="string"?t:""}}function ue(t,e){let n=N(t);if(n===null)return null;let i=n-e/1e3;if(i<=0)return{warm:!1,label:"cold"};let o=Math.floor(i/60);if(o<1)return{warm:!0,label:"warm \xB7 <1m left"};let p=Math.floor(o/60),m=o%60;return{warm:!0,label:`warm \xB7 ${p?`${p}h ${String(m).padStart(2,"0")}m left`:`${o}m left`}`}}function me(t,e){if(!t||typeof t!="object"||$(t.used_bp)===null)return null;let n=$(t.resets_at_ms);return n!==null&&n>0&&n<=e?null:{id:String(t.id??"plan"),label:typeof t.label=="string"&&t.label?t.label:"Allowance",percent:T(t.used_bp/100,0,100),resetsAtMs:n}}function fe(t,e){let n=N(t);if(n===null)return null;let i=n-e;if(i<=0)return"resets now";let o=Math.round(i/6e4);if(o<1)return"in <1m";if(o<60)return`in ${o}m`;let p=Math.floor(o/60),m=o%60;return m?`in ${p}h ${String(m).padStart(2,"0")}m`:`in ${p}h`}function we(t,e,n){return N(t?.output)??Math.round(e/n)}var he=4,F=250,H=64,xe=2e3,We=400,je=1200,Ue=new Set(["message.start","message.delta","reasoning.delta","thinking.delta","message.complete","tool.start","tool.generating","tool.complete","status.update","session.usage","session.info","session.reclaimed"]);function ge(t){return{sessionId:t??null,turn:0,generation:0,startedAt:null,firstTokenAt:null,lastDeltaAt:null,streamedChars:0,reasoningChars:0,chunks:[],tools:new Map,generating:null,toolCalls:0,note:null,lastTurn:null,samples:[],turnPeak:0,rate:0,meta:{model:null,provider:null,effort:null}}}function M(t){return typeof t=="string"&&t.trim()?t.trim():null}function ve({now:t=()=>Date.now()}={}){let e=ge(null),n=new Set;function i(){return{sessionId:e.sessionId,turn:e.turn,generation:e.generation,startedAt:e.startedAt,firstTokenAt:e.firstTokenAt,lastDeltaAt:e.lastDeltaAt,streamedChars:e.streamedChars,reasoningChars:e.reasoningChars,tools:[...e.tools.values()].map(s=>({...s})),generating:e.generating?{...e.generating}:null,toolCalls:e.toolCalls,note:e.note?{...e.note}:null,lastTurn:e.lastTurn?{...e.lastTurn}:null,samples:e.samples.map(s=>({...s})),turnPeak:e.turnPeak,rate:e.rate,meta:{...e.meta}}}function o(){let s=i();for(let r of[...n])r(s)}function p(s){e=ge(s)}function m(s,r,c){s>0&&(e.chunks.push({t:c,n:s}),e.lastDeltaAt=c,e.firstTokenAt===null&&(e.firstTokenAt=c),e.startedAt===null&&(e.startedAt=c),r&&(e.reasoningChars+=s),e.streamedChars+=s,x(c))}function x(s){let r=s-xe;for(;e.chunks.length&&e.chunks[0].t<r;)e.chunks.shift()}function g(s){let r=M(s.model),c=M(s.provider),b=M(s.reasoning_effort),d=!1;return r&&r!==e.meta.model&&(e.meta.model=r,d=!0),c&&c!==e.meta.provider&&(e.meta.provider=c,d=!0),b&&b!==e.meta.effort&&(e.meta.effort=b,d=!0),d}function v(s,r={}){if(!s||typeof s.type!="string"||!Ue.has(s.type))return!1;let c=r.target??null,b=typeof s.session_id=="string"?s.session_id:"";if(b){if(b!==c)return!1}else if(!r.primary)return!1;let d=t();e.sessionId!==c&&p(c);let f=s.payload&&typeof s.payload=="object"?s.payload:{},w=!1;switch(s.type){case"message.start":{e.startedAt=d,e.firstTokenAt=null,e.lastDeltaAt=null,e.streamedChars=0,e.reasoningChars=0,e.chunks=[],e.tools.clear(),e.generating=null,e.toolCalls=0,e.turnPeak=0,e.note=null,w=!0;break}case"message.delta":{let u=typeof f.text=="string"?f.text:"";u.length>0&&(m(u.length,!1,d),w=!0);break}case"reasoning.delta":case"thinking.delta":{let u=typeof f.text=="string"?f.text:"";u.length>0&&(m(u.length,!0,d),w=!0);break}case"tool.generating":{let u=M(f.name);u&&(e.generating={name:u,at:d},w=!0);break}case"tool.start":{let u=M(f.tool_id)??M(f.id)??`tool-${e.toolCalls+1}`,k=M(f.name)??"tool";e.tools.set(u,{id:u,name:k,startedAt:d}),e.generating=null,e.toolCalls+=1,w=!0;break}case"tool.complete":{let u=M(f.tool_id)??M(f.id);if(u)w=e.tools.delete(u);else if(e.tools.size){let k=e.tools.keys().next().value;e.tools.delete(k),w=!0}break}case"status.update":{let u=M(f.kind)??"",k=M(f.text)??"";(u||k)&&(e.note={kind:u,text:k,at:d},w=!0);break}case"message.complete":{let u=f.usage&&typeof f.usage=="object"?f.usage:{},k=we(u,e.streamedChars,he),U=e.startedAt!==null?Math.max(0,d-e.startedAt):null,R=e.startedAt!==null&&e.firstTokenAt!==null?Math.max(0,e.firstTokenAt-e.startedAt):null;e.lastTurn={tokens:k,ms:U,ttftMs:R,toolCalls:e.toolCalls,at:d},e.turn+=1,e.startedAt=null,e.firstTokenAt=null,e.lastDeltaAt=null,e.streamedChars=0,e.reasoningChars=0,e.chunks=[],e.tools.clear(),e.generating=null,e.note=null,e.rate=0,w=!0;break}case"session.usage":{w=g(f);break}case"session.info":{w=g(f);break}case"session.reclaimed":{e.generation+=1,w=!0;break}default:break}return w&&o(),w}function h({active:s=!1}={}){let r=t();x(r);let c=0;for(let u of e.chunks)c+=u.n;let b=0;if(c>0){let u=e.chunks[0].t,k=Math.max(We,Math.min(xe,r-u+F));b=c/he/(k/1e3)}b>0&&b>e.turnPeak&&(e.turnPeak=b);let f=e.rate;if(e.rate=b,s||b>0){for(e.samples.push({t:r,tps:b});e.samples.length>H;)e.samples.shift();return o(),!0}return f!==0?(o(),!0):!1}return{snapshot:i,handle:v,sample:h,select(s){let r=s??null;return e.sessionId===r?!1:(p(r),o(),!0)},subscribe(s){return n.add(s),()=>n.delete(s)}}}function be(t,{busy:e=!1,awaiting:n=!1}={},i=Date.now()){return e?n?"waiting":t.tools.length>0?"tool":t.lastDeltaAt!==null&&i-t.lastDeltaAt<je?"streaming":"thinking":"idle"}function te(t,e){switch(t){case"waiting":return"Waiting for model";case"thinking":return"Thinking";case"streaming":return"Streaming";case"tool":{let[n,...i]=e.tools;return n?i.length?`Running ${n.name} +${i.length}`:`Running ${n.name}`:"Running a tool"}default:return"Idle"}}var j="chat-pulse",q=ve(),ne=ye(q.snapshot()),A=ye(!1);q.subscribe(t=>ne.set(t));function Ne(t){t.onEvent("*",e=>{let n=_.state.focusedSessionId.get(),i=_.state.activeSessionId.get();q.handle(e,{target:n,primary:!n||n===i})}),t.setInterval(()=>{q.sample({active:_.state.busy.get()})},F)}function $e(){return{sessionId:W(_.state.focusedSessionId),activeSessionId:W(_.state.activeSessionId),usage:W(_.state.focusedUsage),busy:W(_.state.busy),awaiting:W(_.state.awaitingResponse),model:W(_.state.model),profile:W(_.state.profile)}}function _e(t,e){return ke({queryKey:[j,"usage",e,t],queryFn:()=>_.request("session.usage",{session_id:t}),enabled:!!t,staleTime:6e4,refetchInterval:!1,refetchOnWindowFocus:!1,retry:!1})}function Me({sessionId:t,profile:e,turn:n,generation:i,compressions:o,busy:p}){return ke({queryKey:[j,"breakdown",e,t,n,i,o??0],queryFn:()=>_.request("session.context_breakdown",{session_id:t}),enabled:!!t,staleTime:5e3,refetchInterval:p?!1:3e4,refetchOnWindowFocus:!1,retry:!1})}import{useValue as Ie}from"@hermes/plugin-sdk";import{useEffect as V,useId as Ve,useRef as He,useState as Qe}from"react";import{compactNumber as S}from"@hermes/plugin-sdk";import{useId as ze}from"react";import{jsx as E,jsxs as Se}from"react/jsx-runtime";var L=320,qe=92,P=68,G=10;function Ae({samples:t,peak:e,now:n,live:i,label:o}){let m=`cpw-wave-${ze().replace(/[^a-zA-Z0-9_-]/g,"")}`,x=Math.max(e||0,8),g=n-(H-1)*F,v=[];for(let d of t){if(d.t<g-F/2)continue;let f=(d.t-g)/F;v.push({x:T(f/(H-1)*L,0,L),tps:d.tps})}let h=v.length?v[v.length-1]:null;(!v.length||v[0].x>.5)&&v.unshift({x:0,tps:0}),v[v.length-1].x<L-.5&&v.push({x:L,tps:0});let r=d=>P-T(d/x,0,1)*(P-G),c=v.map((d,f)=>`${f===0?"M":"L"}${d.x.toFixed(1)} ${r(d.tps).toFixed(1)}`).join(" "),b=`${c} L${L} ${P} L0 ${P} Z`;return Se("svg",{className:"cpw-wave",viewBox:`0 0 ${L} ${qe}`,preserveAspectRatio:"none",role:"img","aria-label":o,"data-live":i?"true":"false",children:[E("defs",{children:Se("linearGradient",{id:m,x1:"0",x2:"0",y1:"0",y2:"1",children:[E("stop",{offset:"0%",stopColor:"var(--cpw-brand)",stopOpacity:"0.34"}),E("stop",{offset:"100%",stopColor:"var(--cpw-brand)",stopOpacity:"0.02"})]})}),E("line",{className:"cpw-wave-grid",x1:"0",x2:L,y1:G+(P-G)/2,y2:G+(P-G)/2}),E("line",{className:"cpw-wave-axis",x1:"0",x2:L,y1:P,y2:P}),E("path",{className:"cpw-wave-area",d:b,fill:`url(#${m})`}),E("path",{className:"cpw-wave-line",d:c,vectorEffect:"non-scaling-stroke"}),h&&i?E("circle",{className:"cpw-wave-head",cx:h.x,cy:r(h.tps),r:"2.6"}):null]})}import{Fragment as Ke,jsx as a,jsxs as l}from"react/jsx-runtime";var Be={idle:"Idle",waiting:"Waiting",thinking:"Thinking",streaming:"Live",tool:"Tool"};function Ce({live:t,usage:e,view:n,breakdown:i,phase:o,now:p,busy:m,model:x,profile:g,failed:v}){let h=pe(i,n.percent??0,6),s=n.percent===null?"none":n.percent>=92?"danger":n.percent>=80?"warn":"ok",r=h.segments.length?h.segments:n.percent?[{id:"fill",color:"var(--cpw-brand)",points:n.percent}]:[],c=$(e.compressions),b=N(e.avg_tps),d=m&&t.rate>0,f=d?t.rate:b,w=t.lastTurn,u=$(e.cache_hit_pct),k=$(e.calls)??0,U=N(e.cost_usd),R=U!==null&&k>0?U/k:null,z=y=>N(y)!==null?S(y):"\u2014",O=ue(e.cache_warm_until,p),C=me(e.plan_gauge,p),Q=N(e.active_subagents),X=m&&t.startedAt!==null?oe(p-t.startedAt):null,re=t.tools.map(y=>y.name),B=t.note&&t.note.text&&(m||p-t.note.at<2e4)?t.note:null,Ee=X?`${te(o,t)} \xB7 ${X}`:te(o,t),Z=!m&&w&&w.toolCalls>0?w.toolCalls:null,De=!!(m||t.tools.length||t.generating||B||Z!==null||Q!==null||O||C);return l("div",{className:"cpw-surface",children:[l("header",{className:"cpw-head",children:[a("h2",{className:"cpw-h",children:"Context"}),l("span",{className:"cpw-phase","data-phase":o,children:[a("i",{className:"cpw-live-dot","aria-hidden":"true"}),Be[o]??"Idle"]})]}),l("div",{className:"cpw-used",children:[a("span",{className:"cpw-used-pct","data-tone":s,children:n.percent!==null?l(Ke,{children:[l("b",{children:[n.percent,"%"]})," used"]}):"Context window"}),a("span",{className:"cpw-used-of",children:n.has?`${S(n.used)} / ${S(n.max)}`:"not reported yet"})]}),a("div",{className:`cpw-bar${n.estimated?" is-estimated":""}`,role:"img","aria-label":n.has?`Context window ${n.percent}% full, ${S(n.used)} of ${S(n.max)} tokens`:"Context window not reported yet",children:a("div",{className:"cpw-bar-track",children:r.map((y,Re)=>a("i",{style:{width:`${y.points}%`,background:y.color}},`${y.id}-${Re}`))})}),h.rows.length?l("ul",{className:"cpw-cats",children:[h.rows.map(y=>l("li",{children:[a("i",{className:"cpw-pip",style:{background:y.color},"aria-hidden":"true"}),a("span",{className:"cpw-cat-name",title:y.label,children:y.label}),a("span",{className:"cpw-cat-tok",title:`${K(y.tokens)} tokens`,children:S(y.tokens)}),a("span",{className:"cpw-cat-pct",children:ee(y.points)})]},y.id)),h.rest?l("li",{className:"cpw-cats-more",title:h.rest.rows.map(y=>`${y.label} ${S(y.tokens)}`).join(" \xB7 "),children:[a("i",{className:"cpw-pip is-rest","aria-hidden":"true"}),l("span",{className:"cpw-cat-name",children:["+",h.rest.count," more"]}),a("span",{className:"cpw-cat-tok",children:S(h.rest.tokens)}),a("span",{className:"cpw-cat-pct",children:ee(h.rest.points)})]}):null]}):null,l("div",{className:"cpw-meta",children:[a("span",{children:n.has?`${S(n.free)} free`:""}),l("span",{className:"cpw-meta-tags",children:[n.has?a("span",{children:n.estimated?"~ estimated":"measured"}):null,n.source?a("span",{children:de(n.source)}):null,c!==null&&e.compressions>=0?l("span",{children:[e.compressions," compaction",e.compressions===1?"":"s"]}):null]})]}),a("hr",{className:"cpw-rule"}),l("div",{className:"cpw-ident",children:[a("span",{className:"cpw-model",title:x,children:x||"no model"}),t.meta.provider?a("span",{className:"cpw-tag",children:t.meta.provider}):null,g?l("span",{className:"cpw-tag",children:["@",g]}):null,t.meta.effort?a("span",{className:"cpw-tag",children:t.meta.effort}):null]}),l("section",{className:"cpw-block",children:[l("header",{className:"cpw-head",children:[a("h2",{className:"cpw-h",children:"Speed"}),l("span",{className:"cpw-note",children:["avg ",I(b)," \xB7 peak ",I(t.turnPeak)]})]}),l("div",{className:"cpw-speed",children:[a("span",{className:"cpw-speed-val","data-live":d?"true":"false",children:I(f)}),a("span",{className:"cpw-speed-unit",children:d?"tok/s live":"tok/s avg"})]}),a(Ae,{samples:t.samples,peak:t.turnPeak,now:p,live:d,label:`Generation speed ${I(f)} tokens per second ${d?"right now":"on average"}`}),l("div",{className:"cpw-speed-foot",children:[a("span",{children:w&&w.ms!==null?`Last turn ${S(w.tokens)} tok in ${se(w.ms)}`:"No completed turn yet"}),w&&w.ttftMs!==null?l("span",{children:["first token ",Y(w.ttftMs/1e3)]}):null]})]}),l("section",{className:"cpw-block",children:[l("header",{className:"cpw-head",children:[a("h2",{className:"cpw-h",children:"Tokens"}),a("span",{className:"cpw-note",children:k>0?`${k} call${k===1?"":"s"}${N(e.total)!==null?` \xB7 ${S(e.total)} total`:""}`:""})]}),l("dl",{className:"cpw-facts",children:[l("div",{children:[a("dt",{children:"Input"}),a("dd",{title:`${K(e.input)} input tokens this chat`,children:z(e.input)})]}),l("div",{children:[a("dt",{children:"Output"}),a("dd",{title:`${K(e.output)} output tokens this chat`,children:z(e.output)})]}),l("div",{children:[a("dt",{children:"Reasoning"}),a("dd",{title:N(e.reasoning)!==null?`${K(e.reasoning)} reasoning tokens`:"No reasoning tokens reported",children:z(e.reasoning)})]}),l("div",{children:[a("dt",{children:"Cache hit"}),l("dd",{title:u!==null?`${Math.round(u)}% of prompt tokens came from the prompt cache`:"The provider reports no cache reads for this chat",children:[u!==null?`${Math.round(u)}%`:"\u2014",u!==null?a("span",{className:"cpw-mini","aria-hidden":"true",children:a("i",{style:{width:`${Math.min(100,Math.max(0,u))}%`}})}):null]})]}),l("div",{children:[a("dt",{children:"Latency"}),a("dd",{title:"Average API call latency",children:Y(e.avg_latency_s)})]}),l("div",{children:[a("dt",{children:"Cost"}),a("dd",{title:R!==null?`${J(R)} per call`:"Reported cost for this chat",children:J(e.cost_usd)})]})]})]}),De?l("section",{className:"cpw-block",children:[l("header",{className:"cpw-head",children:[a("h2",{className:"cpw-h",children:"Now"}),a("span",{className:X?"cpw-timer":"cpw-note",children:Ee})]}),l("dl",{className:"cpw-rows",children:[t.tools.length?l("div",{children:[a("dt",{children:"Tool"}),a("dd",{title:re.join(", "),children:re.join(", ")})]}):t.generating?l("div",{children:[a("dt",{children:"Preparing"}),a("dd",{title:"The model is writing a tool call",children:t.generating.name})]}):null,B?l("div",{children:[a("dt",{children:B.kind||"Status"}),a("dd",{title:B.text,children:B.text})]}):null,m||Z!==null?l("div",{children:[a("dt",{children:"Tool calls"}),a("dd",{title:m?"This turn":"Last turn",children:m?t.toolCalls:Z})]}):null,Q!==null?l("div",{children:[a("dt",{children:"Subagents"}),a("dd",{title:"Running delegated agents",children:Q})]}):null,O?l("div",{children:[a("dt",{children:"Prompt cache"}),a("dd",{title:"When the cached prompt prefix goes cold",children:O.label})]}):null]}),C?l("div",{className:"cpw-plan",children:[l("div",{className:"cpw-plan-head",children:[a("span",{className:"cpw-plan-label",title:C.id,children:C.label}),l("span",{className:"cpw-plan-val",children:[Math.round(C.percent),"%"]})]}),a("span",{className:"cpw-plan-bar","aria-hidden":"true",children:a("i",{style:{width:`${C.percent}%`}})}),a("span",{className:"cpw-plan-foot",children:C.resetsAtMs!==null?fe(C.resetsAtMs,p):"plan allowance"})]}):null]}):null,l("footer",{className:"cpw-foot",children:[a("span",{children:"gateway live feed"}),a("span",{children:v?"some figures unavailable":"read-only"})]})]})}var Te=`/*
 * Chat Pulse: a slim context chip in the composer's underside strip that opens a hover card.
 *
 * The card is the app's floating surface (the same solid fill as menus), led by the context window
 * like Claude Code's usage panel: percent used, the segmented bar, the category rows. Below it the
 * model line, the speed trace, the token counters and what the agent is doing now. One brand colour
 * (a magenta signal), mixed with the theme's text colour so it holds on dark and light themes.
 * Theme variables only; classes are prefixed cpw-.
 */

.cpw {
  --cpw-brand: #ff3d8b;
  --cpw-brand-ink: color-mix(in oklch, var(--cpw-brand) 74%, var(--ui-text-primary));
  --cpw-mono: var(--font-mono, ui-monospace, 'Cascadia Mono', Consolas, monospace);
  --cpw-line: var(--portal-stroke-hairline, color-mix(in srgb, var(--ui-text-primary) 11%, transparent));
  --cpw-soft: color-mix(in srgb, var(--ui-text-primary) 6%, transparent);

  position: relative;
  display: inline-flex;
  align-items: center;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.4;
  color: var(--ui-text-primary);
  text-align: left;
}

.cpw *,
.cpw *::before,
.cpw *::after {
  box-sizing: border-box;
}
:where(.cpw) :is(h2, p, ul, dl, dd, dt) {
  margin: 0;
  padding: 0;
}
:where(.cpw) ul {
  list-style: none;
}

/* \u2500\u2500 the chip \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cpw-trigger {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 24px;
  margin: 0;
  padding: 0 9px 0 8px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--ui-text-tertiary);
  font: inherit;
  font-size: 11.5px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  -webkit-app-region: no-drag;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}
.cpw:hover .cpw-trigger,
.cpw[data-pinned='true'] .cpw-trigger {
  background: var(--cpw-soft);
  border-color: var(--cpw-line);
  color: var(--ui-text-secondary);
}
.cpw-trigger:focus-visible {
  outline: 2px solid var(--cpw-brand-ink);
  outline-offset: 1px;
}

.cpw-mini {
  display: block;
  flex: none;
  width: 30px;
  height: 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ui-text-primary) 12%, transparent);
  overflow: hidden;
}
.cpw-mini i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--cpw-brand-ink);
  transition: width 0.3s ease;
}
.cpw-trigger-pct {
  font: 600 11.5px/1 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}
.cpw[data-tone='warn'] .cpw-trigger-pct {
  color: color-mix(in oklch, var(--ui-status-warning, var(--ui-yellow)) 78%, var(--ui-text-primary));
}
.cpw[data-tone='danger'] .cpw-trigger-pct {
  color: var(--ui-red);
}
.cpw[data-tone='warn'] .cpw-mini i {
  background: var(--ui-status-warning, var(--ui-yellow));
}
.cpw[data-tone='danger'] .cpw-mini i {
  background: var(--ui-red);
}
.cpw-trigger-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: 1px;
  padding-left: 8px;
  border-left: 1px solid var(--cpw-line);
  font: 600 10.5px/1 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  color: var(--cpw-brand-ink);
}
.cpw-pulse {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--cpw-brand);
  animation: cpw-pulse 1.1s ease-in-out infinite;
}
@keyframes cpw-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--cpw-brand) 55%, transparent);
  }
  50% {
    box-shadow: 0 0 0 3px transparent;
  }
}

/* \u2500\u2500 the hover card \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.cpw-card {
  position: absolute;
  left: -5px;
  bottom: 100%;
  /* The gap to the chip is padding, so the card's box touches the chip: no dead zone to cross. */
  padding-bottom: 10px;
  z-index: 60;
  width: min(352px, calc(100vw - 24px));
  opacity: 0;
  visibility: hidden;
  transform: translateY(6px);
  pointer-events: none;
  transition:
    opacity 0.12s ease,
    transform 0.12s ease,
    visibility 0s linear 0.2s;
}
.cpw:hover .cpw-card,
.cpw[data-pinned='true'] .cpw-card,
.cpw:has(:focus-visible) .cpw-card {
  opacity: 1;
  visibility: visible;
  transform: none;
  pointer-events: auto;
  transition:
    opacity 0.16s ease 0.04s,
    transform 0.16s ease 0.04s,
    visibility 0s linear 0s;
}

.cpw-surface {
  display: flex;
  flex-direction: column;
  max-height: min(84vh, 740px);
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 14px 8px;
  border: 1px solid var(--cpw-line);
  border-radius: 12px;
  background: var(--portal-surface-elevated, var(--ui-bg-elevated, var(--ui-bg-card, #1d1d22)));
  box-shadow:
    0 16px 40px -12px color-mix(in srgb, #000 55%, transparent),
    0 4px 12px -4px color-mix(in srgb, #000 32%, transparent);
}
.cpw-surface::-webkit-scrollbar {
  width: 8px;
}
.cpw-surface::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 6px;
  background: color-mix(in srgb, var(--ui-text-primary) 16%, transparent);
  background-clip: content-box;
}

/* section heads */

.cpw-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 6px;
  min-width: 0;
}
.cpw-h {
  margin: 0;
  flex: none;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ui-text-primary);
}
.cpw-phase {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font: 600 9.5px/1 var(--cpw-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}
.cpw-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ui-text-quaternary);
}
.cpw-phase[data-phase='waiting'],
.cpw-phase[data-phase='thinking'],
.cpw-phase[data-phase='streaming'] {
  color: var(--cpw-brand-ink);
}
.cpw-phase[data-phase='waiting'] .cpw-live-dot,
.cpw-phase[data-phase='thinking'] .cpw-live-dot,
.cpw-phase[data-phase='streaming'] .cpw-live-dot {
  background: var(--cpw-brand);
  animation: cpw-pulse 1.1s ease-in-out infinite;
}
.cpw-phase[data-phase='tool'] {
  color: color-mix(in oklch, var(--ui-yellow) 72%, var(--ui-text-primary));
}
.cpw-phase[data-phase='tool'] .cpw-live-dot {
  background: var(--ui-yellow);
  animation: cpw-pulse 1.1s ease-in-out infinite;
}
.cpw-note {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 500 10.5px/1.2 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-tertiary);
}
.cpw-timer {
  flex: none;
  font: 600 11.5px/1 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--cpw-brand-ink);
  white-space: nowrap;
}

/* context: per cent used, bar, categories */

.cpw-used {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 7px;
}
.cpw-used-pct {
  font-size: 12.5px;
  color: var(--ui-text-secondary);
  white-space: nowrap;
}
.cpw-used-pct b {
  margin-right: 2px;
  font: 600 15px/1 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  color: var(--ui-text-primary);
}
.cpw-used-pct[data-tone='warn'] b {
  color: color-mix(in oklch, var(--ui-status-warning, var(--ui-yellow)) 76%, var(--ui-text-primary));
}
.cpw-used-pct[data-tone='danger'] b {
  color: var(--ui-red);
}
.cpw-used-of {
  font: 500 11.5px/1.2 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-secondary);
  white-space: nowrap;
}

.cpw-bar {
  margin-bottom: 9px;
}
.cpw-bar-track {
  position: relative;
  display: flex;
  gap: 1px;
  height: 6px;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, var(--ui-text-primary) 10%, transparent);
}
.cpw-bar-track i {
  display: block;
  height: 100%;
  min-width: 1px;
}
.cpw-bar.is-estimated .cpw-bar-track::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: repeating-linear-gradient(
    135deg,
    transparent 0 3px,
    color-mix(in srgb, var(--portal-surface-elevated, var(--ui-bg-editor, #111)) 62%, transparent) 3px 4.5px
  );
}

.cpw-cats {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.cpw-cats li {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto 46px;
  align-items: center;
  gap: 8px;
  padding: 2px 0;
  font-size: 12px;
  color: var(--ui-text-secondary);
}
.cpw-pip {
  display: block;
  width: 10px;
  height: 10px;
  border-radius: 2.5px;
}
.cpw-pip.is-rest {
  background: color-mix(in srgb, var(--ui-text-primary) 22%, transparent);
}
.cpw-cat-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ui-text-primary);
}
.cpw-cat-tok {
  font: 500 12px/1.3 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-secondary);
  text-align: right;
  white-space: nowrap;
}
.cpw-cat-pct {
  font: 500 12px/1.3 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-tertiary);
  text-align: right;
  white-space: nowrap;
}
.cpw-cats-more .cpw-cat-name,
.cpw-cats-more .cpw-cat-tok {
  color: var(--ui-text-tertiary);
}

.cpw-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: 8px;
  font: 500 10.5px/1.3 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-tertiary);
}
.cpw-meta-tags {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px 9px;
}
.cpw-meta-tags > span {
  font-size: 9.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  white-space: nowrap;
}

.cpw-rule {
  margin: 11px 0 10px;
  border: 0;
  border-top: 1px solid var(--cpw-line);
}

/* model line */

.cpw-ident {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  min-width: 0;
}
.cpw-model {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 600 12.5px/1.3 var(--cpw-mono);
  letter-spacing: -0.01em;
  color: var(--ui-text-primary);
}
.cpw-tag {
  padding: 2.5px 5px;
  border: 1px solid var(--cpw-line);
  border-radius: 4px;
  font: 500 9px/1 var(--cpw-mono);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}

/* blocks below the model line */

.cpw-block {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--cpw-line);
}

.cpw-speed {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 2px;
}
.cpw-speed-val {
  font: 600 26px/1 var(--cpw-mono);
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-secondary);
}
.cpw-speed-val[data-live='true'] {
  color: var(--ui-text-primary);
}
.cpw-speed-unit {
  font: 500 9.5px/1.2 var(--cpw-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ui-text-tertiary);
}

.cpw-wave {
  display: block;
  width: 100%;
  height: 54px;
  margin: 2px 0 4px;
  overflow: visible;
}
.cpw-wave-axis {
  stroke: var(--cpw-line);
  stroke-width: 1;
}
.cpw-wave-grid {
  stroke: color-mix(in srgb, var(--ui-text-primary) 7%, transparent);
  stroke-width: 1;
  stroke-dasharray: 2 4;
}
.cpw-wave-line {
  fill: none;
  stroke: var(--cpw-brand-ink);
  stroke-width: 1.6;
  stroke-linejoin: round;
  stroke-linecap: round;
  filter: drop-shadow(0 0 3px color-mix(in srgb, var(--cpw-brand) 40%, transparent));
}
.cpw-wave-head {
  fill: var(--cpw-brand);
  animation: cpw-pulse 1.1s ease-in-out infinite;
}
.cpw-wave[data-live='false'] .cpw-wave-line {
  stroke: var(--ui-text-quaternary);
  filter: none;
}
.cpw-wave[data-live='false'] .cpw-wave-area {
  opacity: 0.28;
}
.cpw-speed-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 10px;
  font: 500 10.5px/1.3 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-tertiary);
}

.cpw-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px 18px;
}
.cpw-facts > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.cpw-facts dt {
  flex: none;
  font-size: 11.5px;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}
.cpw-facts dd {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 600 12px/1.3 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}
.cpw-mini {
  display: inline-block;
  flex: none;
  width: 28px;
  height: 3px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ui-text-primary) 10%, transparent);
  overflow: hidden;
}
.cpw-mini i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--cpw-brand);
}

.cpw-rows {
  display: flex;
  flex-direction: column;
}
.cpw-rows > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 2.5px 0;
}
.cpw-rows dt {
  flex: none;
  font-size: 11.5px;
  color: var(--ui-text-tertiary);
  white-space: nowrap;
}
.cpw-rows dd {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: right;
  font: 500 11.5px/1.3 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}

.cpw-plan {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}
.cpw-plan-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.cpw-plan-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  color: var(--ui-text-tertiary);
}
.cpw-plan-val {
  font: 600 11.5px/1 var(--cpw-mono);
  font-variant-numeric: tabular-nums;
  color: var(--ui-text-primary);
}
.cpw-plan-bar {
  display: block;
  height: 4px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ui-text-primary) 10%, transparent);
  overflow: hidden;
}
.cpw-plan-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--cpw-brand-ink);
}
.cpw-plan-foot {
  font: 500 10px/1.2 var(--cpw-mono);
  color: var(--ui-text-quaternary);
}

.cpw-foot {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--cpw-line);
  font: 500 9px/1 var(--cpw-mono);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ui-text-quaternary);
}

@media (prefers-reduced-motion: reduce) {
  .cpw-card,
  .cpw-mini i {
    transition: none;
  }
  .cpw-live-dot,
  .cpw-pulse,
  .cpw-wave-head {
    animation: none;
  }
}
`;import{jsx as D,jsxs as ae}from"react/jsx-runtime";function Xe(t){let[e,n]=Qe(()=>Date.now());return V(()=>{n(Date.now());let i=setInterval(()=>n(Date.now()),t?250:2500);return()=>clearInterval(i)},[t]),e}function Le(){let t=$e(),e=Ie(ne),n=Ie(A),i=Xe(t.busy||n),o=He(null),p=Ve(),{sessionId:m,profile:x,busy:g,awaiting:v}=t;V(()=>{q.select(m)},[m]);let h=_e(m,x),s=Me({sessionId:m,profile:x,turn:e.turn,generation:e.generation,compressions:t.usage?.compressions,busy:g});V(()=>{h.error&&console.warn("[chat-pulse] session.usage failed",h.error)},[h.error]),V(()=>{s.error&&console.warn("[chat-pulse] session.context_breakdown failed",s.error)},[s.error]),V(()=>{if(!n)return;let R=O=>{o.current&&!o.current.contains(O.target)&&A.set(!1)},z=O=>{O.key==="Escape"&&A.set(!1)};return document.addEventListener("pointerdown",R,!0),document.addEventListener("keydown",z),()=>{document.removeEventListener("pointerdown",R,!0),document.removeEventListener("keydown",z)}},[n]);let r=le(t.usage,h.data),c=ce(r,s.data),b=be(e,{busy:g,awaiting:v},i),d=g&&e.rate>0,f=e.meta.model||r.model||t.model||"",w=!!(h.error&&s.error),u=c.percent===null?"none":c.percent>=92?"danger":c.percent>=80?"warn":"ok",k=c.percent!==null?`${c.percent}%`:"\u2014",U=c.percent!==null?`Context ${c.percent}% used${d?`, ${I(e.rate)} tokens per second`:""}`:"Chat context not reported yet";return ae("div",{className:"cpw",ref:o,"data-phase":b,"data-tone":u,"data-pinned":n?"true":"false",children:[D("style",{children:Te}),ae("button",{type:"button",className:"cpw-trigger","aria-controls":p,"aria-expanded":n,"aria-label":`${U}. Open the Chat Pulse card`,onClick:()=>A.set(!n),children:[D("span",{className:"cpw-mini","aria-hidden":"true",children:D("i",{style:{width:`${c.percent??0}%`}})}),D("span",{className:"cpw-trigger-label",children:"Context"}),D("span",{className:"cpw-trigger-pct",children:k}),d?ae("span",{className:"cpw-trigger-live",children:[D("i",{className:"cpw-pulse","aria-hidden":"true"}),I(e.rate)," tok/s"]}):null]}),D("div",{className:"cpw-card",id:p,role:"region","aria-label":"Chat Pulse details",children:D(Ce,{live:e,usage:r,view:c,breakdown:s.data,phase:b,now:i,busy:g,model:f,profile:x,failed:w})})]})}import{jsx as Je}from"react/jsx-runtime";var Et={id:j,name:"Chat Pulse",description:"Live chat telemetry as a widget under the composer: context window on hover, plus model, speed, tokens and cost.",register(t){Ne(t),t.registerMany([{id:"widget",area:Ze.underside,render:()=>Je(Le,{})},{id:"open",area:Ye,data:{id:`${j}.open`,label:"Chat Pulse: Toggle the pulse card",keywords:["chat","pulse","metrics","context","speed","tokens","model","telemetry"],run:()=>A.set(!A.get())}}]),t.onEvent("gateway.ready",()=>Pe.invalidateQueries({queryKey:[j]})),t.onDispose(()=>{A.set(!1),Pe.removeQueries({queryKey:[j]})})}};export{Et as default};
