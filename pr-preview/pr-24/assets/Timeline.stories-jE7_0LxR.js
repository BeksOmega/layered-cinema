import{j as r}from"./jsx-runtime-DFAAy_2V.js";import{r as l}from"./index-Bc2G9s8g.js";import{a as B}from"./utils-BEhiKRD9.js";function ve(t){if(t.length===0)return[];const v=t.map((f,i)=>i).sort((f,i)=>t[f].start-t[i].start),a=[],d=new Array(t.length);for(const f of v){const i=t[f];let o=a.findIndex(W=>W<=i.start);o===-1&&(o=a.length,a.push(0)),a[o]=i.end,d[f]=o}return d}const D=12,K=4,ee=8;function ge({expanded:t}){const v=a=>({transform:`translateY(${t?a*1.5:0}px)`,transition:"transform 350ms cubic-bezier(0.4, 0, 0.2, 1)"});return r.jsxs("svg",{width:"10",height:"10",viewBox:"0 0 10 10",fill:"none",children:[r.jsx("line",{x1:"1",y1:"3.5",x2:"9",y2:"3.5",stroke:"currentColor",strokeWidth:"1.25",strokeLinecap:"round",style:v(-1)}),r.jsx("line",{x1:"1",y1:"5.5",x2:"9",y2:"5.5",stroke:"currentColor",strokeWidth:"1.25",strokeLinecap:"round"}),r.jsx("line",{x1:"1",y1:"7.5",x2:"9",y2:"7.5",stroke:"currentColor",strokeWidth:"1.25",strokeLinecap:"round",style:v(1)})]})}function H({duration:t,currentTime:v,events:a=[],onChange:d,onEventClick:f,onEventsChange:i,editable:o=!1,className:W}){var C;const V=l.useRef(null),Y=l.useRef(null),_=l.useRef(void 0),[b,pe]=l.useState(!1),[q,Z]=l.useState(!1),[T,G]=l.useState(null),[L,$]=l.useState(null),[M,F]=l.useState(null),h=l.useRef(null),k=Math.min(Math.max(v,0),t),j=t>0?k/t*100:0,E=ve(a),I=E.length>0?Math.max(...E)+1:1,fe=I*D+(I-1)*K,S=l.useCallback(e=>{clearTimeout(_.current),G(e)},[]),P=l.useCallback(()=>{_.current=setTimeout(()=>G(null),120)},[]);l.useEffect(()=>()=>clearTimeout(_.current),[]),l.useLayoutEffect(()=>{const e=Y.current;if(!e)return;const s=e.offsetParent.getBoundingClientRect().left-e.getBoundingClientRect().left;e.style.transform=s>0?`translateX(calc(-50% + ${s}px))`:"translateX(-50%)"},[T]);const w=l.useCallback(e=>{var s;const n=(s=V.current)==null?void 0:s.getBoundingClientRect();return!n||n.width===0?0:Math.min(Math.max((e-n.left)/n.width*t,0),t)},[t]),he=l.useCallback(e=>{o||(e.preventDefault(),Z(!0),d==null||d(w(e.clientX)))},[w,d,o]);l.useEffect(()=>{if(!q)return;const e=s=>d==null?void 0:d(w(s.clientX)),n=()=>Z(!1);return window.addEventListener("mousemove",e),window.addEventListener("mouseup",n),()=>{window.removeEventListener("mousemove",e),window.removeEventListener("mouseup",n)}},[q,w,d]);const xe=l.useCallback(e=>{if(o&&(e.key==="Delete"||e.key==="Backspace")&&L!==null){e.preventDefault();const s=a.filter((c,u)=>u!==L);$(null),i==null||i(s);return}const n=e.shiftKey?10:1;e.key==="ArrowLeft"?(e.preventDefault(),d==null||d(Math.max(0,k-n))):e.key==="ArrowRight"&&(e.preventDefault(),d==null||d(Math.min(t,k+n)))},[k,t,d,o,L,a,i]);l.useEffect(()=>{if(!o)return;const e=s=>{if(!h.current)return;const c=w(s.clientX);if(h.current.type==="create")F({anchor:h.current.anchorTime,cursor:c});else if(h.current.type==="move"){const{index:u,offsetTime:x,duration:p}=h.current,y=Math.min(Math.max(c-x,0),t-p),m=a.map((g,N)=>N===u?{...g,start:y,end:y+p}:g);i==null||i(m)}else if(h.current.type==="resize"){const{index:u,edge:x}=h.current,p=a[u];if(x==="left"){const y=Math.min(c,p.end-1),m=a.map((g,N)=>N===u?{...g,start:y}:g);i==null||i(m)}else{const y=Math.max(c,p.start+1),m=a.map((g,N)=>N===u?{...g,end:y}:g);i==null||i(m)}}},n=s=>{if(h.current){if(h.current.type==="create"){const c=h.current.anchorTime,u=w(s.clientX),x=Math.min(c,u),p=Math.max(c,u),y=x,m=x===p?p+1:p,g=[...a,{start:y,end:m}];i==null||i(g),F(null)}h.current=null}};return window.addEventListener("mousemove",e),window.addEventListener("mouseup",n),()=>{window.removeEventListener("mousemove",e),window.removeEventListener("mouseup",n)}},[o,w,a,i,t]);const ye=l.useCallback(e=>{if(!o)return;e.preventDefault();const n=w(e.clientX);h.current={type:"create",anchorTime:n},F({anchor:n,cursor:n}),$(null)},[o,w]),O=l.useCallback((e,n,s)=>{if(o)if(e.preventDefault(),e.stopPropagation(),$(n),s==="body"){const c=a[n],u=w(e.clientX);h.current={type:"move",index:n,offsetTime:u-c.start,duration:c.end-c.start}}else h.current={type:"resize",index:n,edge:s}},[o,a,w]);function J(){if(!M)return null;const e=Math.min(M.anchor,M.cursor),n=Math.max(M.anchor,M.cursor),s=e/t*100,c=(n-e)/t*100;return r.jsx("div",{className:"pointer-events-none absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-brick-red-700 opacity-70 ring-1 ring-brick-red-500",style:{left:`${s}%`,width:`${Math.max(c,.3)}%`}})}function Q(e){return a.map((n,s)=>{const c=n.start/t*100,u=n.end/t*100,x=u-c,p=o&&L===s;if(!o)return null;const y=e?{top:`${E[s]*(D+K)}px`,height:D}:{top:"50%",transform:"translateY(-50%)",height:8};return r.jsxs(l.Fragment,{children:[r.jsx("div",{className:B("absolute rounded-sm",p?"ring-1 ring-brick-red-400":"hover:ring-1 hover:ring-brick-red-600"),style:{left:`${c}%`,width:`${x}%`,cursor:"grab",...y},onMouseDown:m=>O(m,s,"body"),onMouseEnter:()=>S(s),onMouseLeave:P,onClick:m=>{m.stopPropagation(),$(s),f==null||f(n,s)}}),r.jsx("div",{className:"absolute z-10",style:{left:`${c}%`,width:ee,transform:"translateX(-50%)",cursor:"ew-resize",...y},onMouseDown:m=>O(m,s,"left")}),r.jsx("div",{className:"absolute z-10",style:{left:`${u}%`,width:ee,transform:"translateX(-50%)",cursor:"ew-resize",...y},onMouseDown:m=>O(m,s,"right")})]},s)})}function be(){return Array.from({length:I},(e,n)=>r.jsxs("div",{className:"absolute inset-x-0",style:{top:n*(D+K),height:D},children:[r.jsx("div",{className:"absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-zinc-800"}),r.jsx("div",{className:"absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-brick-red-900",style:{width:`${j}%`}}),a.map((s,c)=>{if(E[c]!==n)return null;const u=s.start/t*100,x=s.end/t*100,p=Math.max(0,Math.min(j,x)-u),y=Math.max(u,j),m=Math.max(0,x-y);return r.jsxs(l.Fragment,{children:[p>0&&r.jsx("div",{className:"absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-brick-red-700",style:{left:`${u}%`,width:`${p}%`}}),m>0&&r.jsx("div",{className:"absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-zinc-600",style:{left:`${y}%`,width:`${m}%`}}),!o&&r.jsx("div",{className:"absolute top-0 h-full",style:{left:`${u}%`,width:`${x-u}%`},onMouseEnter:()=>S(c),onMouseLeave:P})]},c)})]},n))}const we=o&&(M!==null||h.current!==null);return r.jsx("div",{className:B("relative w-full select-none",W),children:r.jsxs("div",{className:"flex items-start gap-1.5",children:[r.jsx("button",{className:"mt-0.5 flex-none text-zinc-600 transition-colors hover:text-zinc-400 focus:outline-none",onClick:()=>pe(e=>!e),onMouseDown:e=>e.preventDefault(),"aria-label":b?"Collapse lanes":"Expand lanes",children:r.jsx(ge,{expanded:b})}),r.jsxs("div",{className:"relative flex-1",children:[T!==null&&((C=a[T])==null?void 0:C.label)&&r.jsx("div",{ref:Y,className:"absolute bottom-full z-10 mb-0.5 cursor-pointer whitespace-nowrap rounded border border-brick-red-900 bg-zinc-950/95 px-2 py-0.5 font-[Cinzel] text-[10px] tracking-widest text-brick-red-400 hover:border-brick-red-700 hover:text-brick-red-300",style:{left:`${(a[T].start+a[T].end)/2/t*100}%`,transform:"translateX(-50%)"},onMouseEnter:()=>S(T),onMouseLeave:P,onMouseDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation(),f==null||f(a[T],T)},children:a[T].label}),r.jsxs("div",{ref:V,role:"slider","aria-valuemin":0,"aria-valuemax":t,"aria-valuenow":Math.round(k),"aria-label":"Playback timeline",tabIndex:0,className:B("relative w-full overflow-hidden focus:outline-none",we||o?"cursor-crosshair":q?"cursor-grabbing":"cursor-pointer"),style:{height:b?fe:12,transition:"height 350ms cubic-bezier(0.4, 0, 0.2, 1)"},onMouseDown:o?ye:he,onKeyDown:xe,children:[r.jsxs("div",{className:"absolute inset-0",style:{opacity:b?0:1,transition:b?"opacity 150ms":"opacity 200ms 120ms",pointerEvents:b?"none":"auto"},children:[r.jsx("div",{className:"absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-zinc-800"}),r.jsx("div",{className:"absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-brick-red-900",style:{width:`${j}%`}}),a.map((e,n)=>{const s=e.start/t*100,c=e.end/t*100,u=Math.max(0,Math.min(j,c)-s),x=Math.max(s,j),p=Math.max(0,c-x);return r.jsxs(l.Fragment,{children:[u>0&&r.jsx("div",{className:"absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-brick-red-700 opacity-60",style:{left:`${s}%`,width:`${u}%`}}),p>0&&r.jsx("div",{className:"absolute top-1/2 h-2 -translate-y-1/2 rounded-sm bg-zinc-600 opacity-60",style:{left:`${x}%`,width:`${p}%`}}),!o&&r.jsx("div",{className:"absolute top-0 h-full",style:{left:`${s}%`,width:`${c-s}%`},onMouseEnter:()=>S(n),onMouseLeave:P})]},n)}),o&&M&&!b&&J(),o&&!b&&Q(!1)]}),r.jsxs("div",{className:"absolute inset-0",style:{opacity:b?1:0,transition:b?"opacity 200ms 120ms":"opacity 150ms",pointerEvents:b?"auto":"none"},children:[be(),o&&M&&b&&J(),o&&b&&Q(!0)]}),r.jsx("div",{className:"pointer-events-none absolute top-0 h-full w-px -translate-x-1/2 bg-white",style:{left:`${j}%`}})]})]})]})})}H.__docgenInfo={description:"",methods:[],displayName:"Timeline",props:{duration:{required:!0,tsType:{name:"number"},description:""},currentTime:{required:!0,tsType:{name:"number"},description:""},events:{required:!1,tsType:{name:"Array",elements:[{name:"TimelineEvent"}],raw:"TimelineEvent[]"},description:"",defaultValue:{value:"[]",computed:!1}},onChange:{required:!1,tsType:{name:"signature",type:"function",raw:"(time: number) => void",signature:{arguments:[{type:{name:"number"},name:"time"}],return:{name:"void"}}},description:""},onEventClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(event: TimelineEvent, index: number) => void",signature:{arguments:[{type:{name:"TimelineEvent"},name:"event"},{type:{name:"number"},name:"index"}],return:{name:"void"}}},description:""},onEventsChange:{required:!1,tsType:{name:"signature",type:"function",raw:"(events: TimelineEvent[]) => void",signature:{arguments:[{type:{name:"Array",elements:[{name:"TimelineEvent"}],raw:"TimelineEvent[]"},name:"events"}],return:{name:"void"}}},description:""},editable:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},className:{required:!1,tsType:{name:"string"},description:""}}};function Te(t){const[v,a]=l.useState(t.currentTime),[d,f]=l.useState(t.initialEvents??t.events??[]);return l.useEffect(()=>{a(t.currentTime)},[t.currentTime]),r.jsxs("div",{className:"w-full max-w-2xl space-y-3 p-8",children:[r.jsx(H,{...t,events:d,currentTime:v,onChange:a,onEventsChange:f,onEventClick:(i,o)=>console.log("event clicked",o,i),editable:!0}),r.jsx("pre",{className:"rounded bg-zinc-900 p-2 text-[10px] text-zinc-400",children:JSON.stringify(d,null,2)})]})}const Ne={title:"Components/Timeline",component:H,parameters:{layout:"padded",backgrounds:{default:"dark"}}};function U(t){const[v,a]=l.useState(t.currentTime);return l.useEffect(()=>{a(t.currentTime)},[t.currentTime]),r.jsx("div",{className:"w-full max-w-2xl p-8",children:r.jsx(H,{...t,currentTime:v,onChange:a,onEventClick:(d,f)=>console.log("event clicked",f,d)})})}const z={render:t=>r.jsx(U,{...t}),args:{duration:5580,currentTime:200,events:[{start:42,end:255,label:"The Harry Lime Theme"},{start:255,end:900,label:"Dutch angle compositions"},{start:483,end:750,label:"Shadow as moral indicator"}]}},R={render:t=>r.jsx(U,{...t}),args:{duration:5580,currentTime:1800,events:[{start:42,end:420,label:"The Harry Lime Theme"},{start:255,end:900,label:"Dutch angle compositions"},{start:483,end:750,label:"Shadow as moral indicator"},{start:717,end:1200,label:"Holly's moral compromise"},{start:980,end:1400,label:"Wet cobblestone motif"},{start:1200,end:1800,label:"Lime's cat"},{start:1550,end:2100,label:"Zither leitmotif"},{start:1900,end:2400,label:"The Ferris wheel"},{start:2200,end:2800,label:"Post-war moral ambiguity"},{start:2600,end:3100,label:"The sewer geography"}]}},A={render:t=>r.jsx(U,{...t}),args:{duration:90,currentTime:15,events:[]}},X={render:t=>r.jsx(Te,{...t,initialEvents:[{start:120,end:480,label:"Opening credits"},{start:600,end:1200,label:"The Third Man theme"},{start:1400,end:1900,label:"Ferris wheel scene"}]}),args:{duration:5580,currentTime:300}};var te,re,se;z.parameters={...z.parameters,docs:{...(te=z.parameters)==null?void 0:te.docs,source:{originalSource:`{
  render: args => <Controlled {...args} />,
  args: {
    duration: 5580,
    currentTime: 200,
    events: [{
      start: 42,
      end: 255,
      label: 'The Harry Lime Theme'
    }, {
      start: 255,
      end: 900,
      label: 'Dutch angle compositions'
    }, {
      start: 483,
      end: 750,
      label: 'Shadow as moral indicator'
    }] satisfies TimelineEvent[]
  }
}`,...(se=(re=z.parameters)==null?void 0:re.docs)==null?void 0:se.source}}};var ne,ae,oe;R.parameters={...R.parameters,docs:{...(ne=R.parameters)==null?void 0:ne.docs,source:{originalSource:`{
  render: args => <Controlled {...args} />,
  args: {
    duration: 5580,
    currentTime: 1800,
    events: [{
      start: 42,
      end: 420,
      label: 'The Harry Lime Theme'
    }, {
      start: 255,
      end: 900,
      label: 'Dutch angle compositions'
    }, {
      start: 483,
      end: 750,
      label: 'Shadow as moral indicator'
    }, {
      start: 717,
      end: 1200,
      label: "Holly's moral compromise"
    }, {
      start: 980,
      end: 1400,
      label: 'Wet cobblestone motif'
    }, {
      start: 1200,
      end: 1800,
      label: "Lime's cat"
    }, {
      start: 1550,
      end: 2100,
      label: 'Zither leitmotif'
    }, {
      start: 1900,
      end: 2400,
      label: 'The Ferris wheel'
    }, {
      start: 2200,
      end: 2800,
      label: 'Post-war moral ambiguity'
    }, {
      start: 2600,
      end: 3100,
      label: 'The sewer geography'
    }] satisfies TimelineEvent[]
  }
}`,...(oe=(ae=R.parameters)==null?void 0:ae.docs)==null?void 0:oe.source}}};var le,ie,ce;A.parameters={...A.parameters,docs:{...(le=A.parameters)==null?void 0:le.docs,source:{originalSource:`{
  render: args => <Controlled {...args} />,
  args: {
    duration: 90,
    currentTime: 15,
    events: []
  }
}`,...(ce=(ie=A.parameters)==null?void 0:ie.docs)==null?void 0:ce.source}}};var ue,de,me;X.parameters={...X.parameters,docs:{...(ue=X.parameters)==null?void 0:ue.docs,source:{originalSource:`{
  render: args => <EditableControlled {...args} initialEvents={[{
    start: 120,
    end: 480,
    label: 'Opening credits'
  }, {
    start: 600,
    end: 1200,
    label: 'The Third Man theme'
  }, {
    start: 1400,
    end: 1900,
    label: 'Ferris wheel scene'
  }]} />,
  args: {
    duration: 5580,
    currentTime: 300
  }
}`,...(me=(de=X.parameters)==null?void 0:de.docs)==null?void 0:me.source}}};const De=["Default","Dense","NoEvents","Editable"];export{z as Default,R as Dense,X as Editable,A as NoEvents,De as __namedExportsOrder,Ne as default};
