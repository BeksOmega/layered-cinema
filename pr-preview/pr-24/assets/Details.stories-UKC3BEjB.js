import{j as e}from"./jsx-runtime-DFAAy_2V.js";import{r as d,o as ut}from"./index-Bc2G9s8g.js";import{c as mt,a as m}from"./utils-BEhiKRD9.js";import{Y as ht}from"./YouTubeEmbed-Dc5NnS9w.js";function de(t,a){if(typeof t=="function")return t(a);t!=null&&(t.current=a)}function gt(...t){return a=>{let i=!1;const o=t.map(s=>{const l=de(s,a);return!i&&typeof l=="function"&&(i=!0),l});if(i)return()=>{for(let s=0;s<o.length;s++){const l=o[s];typeof l=="function"?l():de(t[s],null)}}}}var ft=Symbol.for("react.lazy"),J=ut[" use ".trim().toString()];function xt(t){return typeof t=="object"&&t!==null&&"then"in t}function Je(t){return t!=null&&typeof t=="object"&&"$$typeof"in t&&t.$$typeof===ft&&"_payload"in t&&xt(t._payload)}function vt(t){const a=bt(t),i=d.forwardRef((o,s)=>{let{children:l,...g}=o;Je(l)&&typeof J=="function"&&(l=J(l._payload));const x=d.Children.toArray(l),c=x.find(wt);if(c){const p=c.props.children,j=x.map(f=>f===c?d.Children.count(p)>1?d.Children.only(null):d.isValidElement(p)?p.props.children:null:f);return e.jsx(a,{...g,ref:s,children:d.isValidElement(p)?d.cloneElement(p,void 0,j):null})}return e.jsx(a,{...g,ref:s,children:l})});return i.displayName=`${t}.Slot`,i}var yt=vt("Slot");function bt(t){const a=d.forwardRef((i,o)=>{let{children:s,...l}=i;if(Je(s)&&typeof J=="function"&&(s=J(s._payload)),d.isValidElement(s)){const g=Nt(s),x=kt(l,s.props);return s.type!==d.Fragment&&(x.ref=o?gt(o,g):g),d.cloneElement(s,x)}return d.Children.count(s)>1?d.Children.only(null):null});return a.displayName=`${t}.SlotClone`,a}var jt=Symbol("radix.slottable");function wt(t){return d.isValidElement(t)&&typeof t.type=="function"&&"__radixId"in t.type&&t.type.__radixId===jt}function kt(t,a){const i={...a};for(const o in a){const s=t[o],l=a[o];/^on[A-Z]/.test(o)?s&&l?i[o]=(...x)=>{const c=l(...x);return s(...x),c}:s&&(i[o]=s):o==="style"?i[o]={...s,...l}:o==="className"&&(i[o]=[s,l].filter(Boolean).join(" "))}return{...t,...i}}function Nt(t){var o,s;let a=(o=Object.getOwnPropertyDescriptor(t.props,"ref"))==null?void 0:o.get,i=a&&"isReactWarning"in a&&a.isReactWarning;return i?t.ref:(a=(s=Object.getOwnPropertyDescriptor(t,"ref"))==null?void 0:s.get,i=a&&"isReactWarning"in a&&a.isReactWarning,i?t.props.ref:t.props.ref||t.ref)}const ce=t=>typeof t=="boolean"?`${t}`:t===0?"0":t,pe=mt,Tt=(t,a)=>i=>{var o;if((a==null?void 0:a.variants)==null)return pe(t,i==null?void 0:i.class,i==null?void 0:i.className);const{variants:s,defaultVariants:l}=a,g=Object.keys(s).map(p=>{const j=i==null?void 0:i[p],f=l==null?void 0:l[p];if(j===null)return null;const w=ce(j)||ce(f);return s[p][w]}),x=i&&Object.entries(i).reduce((p,j)=>{let[f,w]=j;return w===void 0||(p[f]=w),p},{}),c=a==null||(o=a.compoundVariants)===null||o===void 0?void 0:o.reduce((p,j)=>{let{class:f,className:w,...D}=j;return Object.entries(D).every(X=>{let[E,R]=X;return Array.isArray(R)?R.includes({...l,...x}[E]):{...l,...x}[E]===R})?[...p,f,w]:p},[]);return pe(t,g,c,i==null?void 0:i.class,i==null?void 0:i.className)},It=Tt("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0",{variants:{variant:{default:"bg-primary text-primary-foreground shadow hover:bg-primary/90",outline:"border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground",ghost:"hover:bg-accent hover:text-accent-foreground"},size:{default:"h-9 px-4 py-2",sm:"h-8 px-3 text-xs",icon:"h-9 w-9"}},defaultVariants:{variant:"default",size:"default"}}),b=d.forwardRef(({className:t,variant:a,size:i,asChild:o=!1,...s},l)=>{const g=o?yt:"button";return e.jsx(g,{className:m(It({variant:a,size:i,className:t})),ref:l,...s})});b.displayName="Button";b.__docgenInfo={description:"",methods:[],displayName:"Button",props:{asChild:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}}},composes:["VariantProps"]};function St(){return e.jsx("div",{"aria-hidden":!0,className:"pointer-events-none absolute inset-0 z-50 rounded-[inherit]",style:{opacity:.045,backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='256' height='256' filter='url(%23n)'/%3E%3C/svg%3E")`,backgroundSize:"170px"}})}function Ct(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M10 3L5 8L10 13",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}function Et(){return e.jsx("svg",{width:"16",height:"16",viewBox:"0 0 16 16",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M6 3L11 8L6 13",stroke:"currentColor",strokeWidth:"1.75",strokeLinecap:"round",strokeLinejoin:"round"})})}const h=m("font-instrument-sans bg-transparent text-[#bdb5a2] text-[13px] leading-[1.78]","border border-[#2a2418] rounded-[2px] px-2.5 py-1.5","placeholder:text-[#4a4438]","focus:outline-none focus:border-[#4a3a2a] focus:ring-0","transition-colors duration-150 w-full"),A="font-cinzel text-brick-red-500 text-[10.5px] font-normal whitespace-nowrap tracking-[0.22em] uppercase mb-2";function Rt({video:t,onChange:a,onRemove:i}){return e.jsxs("div",{className:"flex flex-col gap-1.5 p-2 rounded-[2px]",style:{background:"#13110e",border:"1px solid #1c1a14"},children:[e.jsx("input",{className:h,placeholder:"youtu.be link",value:t.youtubeLink??"",onChange:o=>a({...t,youtubeLink:o.target.value}),style:{fontSize:"12px"}}),e.jsxs("div",{className:"flex gap-1.5",children:[e.jsx("input",{className:h,placeholder:"duration (s)",type:"number",min:1,value:t.duration??"",onChange:o=>{const s=o.target.value===""?void 0:parseInt(o.target.value,10);a({...t,duration:s})},style:{fontSize:"12px"}}),e.jsxs("select",{className:m(h,"appearance-none cursor-pointer"),value:t.type??"",onChange:o=>{const s=o.target.value;a({...t,type:s||void 0})},style:{fontSize:"12px",background:"#0d0b09"},children:[e.jsx("option",{value:"",children:"type…"}),e.jsx("option",{value:"interview",children:"interview"}),e.jsx("option",{value:"bts",children:"bts"}),e.jsx("option",{value:"featurette",children:"featurette"}),e.jsx("option",{value:"press",children:"press"})]}),e.jsx(b,{variant:"ghost",onClick:i,"aria-label":"Remove video",className:"flex-none h-auto px-2 py-1 text-[#4a4438] hover:text-brick-red-500 hover:bg-transparent transition-colors duration-150 text-[13px]",children:"×"})]})]})}function Bt({link:t,onChange:a,onRemove:i}){return e.jsxs("div",{className:"flex flex-col gap-1.5 p-2 rounded-[2px]",style:{background:"#13110e",border:"1px solid #1c1a14"},children:[e.jsx("input",{className:h,placeholder:"URL",value:t.url??"",onChange:o=>a({...t,url:o.target.value}),style:{fontSize:"12px"}}),e.jsxs("div",{className:"flex gap-1.5",children:[e.jsx("input",{className:m(h,"flex-1"),placeholder:"title",value:t.title??"",onChange:o=>a({...t,title:o.target.value}),style:{fontSize:"12px"}}),e.jsxs("select",{className:m(h,"appearance-none cursor-pointer"),value:t.type??"",onChange:o=>{const s=o.target.value;a({...t,type:s||void 0})},style:{fontSize:"12px",background:"#0d0b09"},children:[e.jsx("option",{value:"",children:"type…"}),e.jsx("option",{value:"press",children:"press"}),e.jsx("option",{value:"article",children:"article"}),e.jsx("option",{value:"social",children:"social"}),e.jsx("option",{value:"other",children:"other"})]}),e.jsx(b,{variant:"ghost",onClick:i,"aria-label":"Remove link",className:"flex-none h-auto px-2 py-1 text-[#4a4438] hover:text-brick-red-500 hover:bg-transparent transition-colors duration-150 text-[13px]",children:"×"})]})]})}const Vt=/^[a-z0-9-]+$/;function ne({title:t,description:a,media:i=[],timestamps:o=[],tags:s=[],onTimestampClick:l,onTagClick:g,editable:x=!1,artifact:c,onArtifactChange:p,inline:j=!1}){const[f,w]=d.useState(0),[D,X]=d.useState((c==null?void 0:c.title)??t??""),[E,R]=d.useState((c==null?void 0:c.description)??a),[C,ie]=d.useState((c==null?void 0:c.tags)??s),[B,Z]=d.useState((c==null?void 0:c.videos)??[]),[V,ee]=d.useState((c==null?void 0:c.links)??[]),[re,ae]=d.useState(""),[se,L]=d.useState(""),[T,z]=d.useState({}),[y,P]=d.useState({}),Xe=d.useRef(null);function k(n){p&&p({...c??{},title:n.title??D,description:n.description??E,tags:n.tags??C,videos:n.videos??B,links:n.links??V})}function Ze(n){X(n),k({title:n})}function et(n){R(n),k({description:n})}function tt(n){if(n.key!=="Enter")return;n.preventDefault();const r=re.trim();if(!r)return;if(!Vt.test(r)){L("Lowercase letters, numbers and hyphens only");return}if(C.includes(r)){L("Tag already added");return}const u=[...C,r];ie(u),ae(""),L(""),k({tags:u})}function nt(n){const r=C.filter(u=>u!==n);ie(r),k({tags:r})}function it(n,r){const u=B.map((S,te)=>te===n?r:S);Z(u),k({videos:u})}function rt(n){const r=B.filter((u,S)=>S!==n);Z(r),k({videos:r})}function at(){if(!T.youtubeLink)return;const n=[...B,T];Z(n),z({}),k({videos:n})}function st(n,r){const u=V.map((S,te)=>te===n?r:S);ee(u),k({links:u})}function ot(n){const r=V.filter((u,S)=>S!==n);ee(r),k({links:r})}function lt(){if(!y.url||!y.title)return;const n=[...V,y];ee(n),P({}),k({links:n})}const oe=i.length>0,le=i.length>1,I=oe?i[f]:null,dt=a.split(`

`).filter(Boolean);function ct(n){n.stopPropagation(),w(r=>(r-1+i.length)%i.length)}function pt(n){n.stopPropagation(),w(r=>(r+1)%i.length)}return e.jsxs("div",{className:m(j?"w-full overflow-y-auto":"fixed bottom-6 right-6 z-[9999999] w-[400px] max-h-[78vh] overflow-hidden","flex flex-col","rounded-[2px]"),style:{background:"#0d0b09",border:"1px solid #222018",boxShadow:"0 8px 48px rgba(0,0,0,0.88), 0 2px 10px rgba(0,0,0,0.55)"},children:[e.jsx(St,{}),e.jsx("div",{className:"h-px w-full flex-none",style:{background:"linear-gradient(90deg, transparent 5%, var(--color-brick-red-700) 30%, var(--color-brick-red-700) 70%, transparent 95%)",opacity:.6}}),I&&e.jsxs("div",{className:"relative w-full flex-none overflow-hidden group",style:{aspectRatio:"16/9",background:"#000"},children:[I.type==="image"?e.jsx("img",{src:I.url,alt:I.alt??"",className:"w-full h-full object-contain"},f):e.jsx(ht,{videoId:I.videoId,start:I.start,end:I.end,title:I.title},f),e.jsx("div",{className:"absolute inset-0 pointer-events-none",style:{background:"radial-gradient(ellipse at center, transparent 55%, rgba(13,11,9,0.4) 100%)"}}),le&&e.jsxs(e.Fragment,{children:[e.jsx(b,{variant:"ghost",size:"icon",onClick:ct,"aria-label":"Previous",className:m("absolute left-2.5 top-1/2 -translate-y-1/2 z-10","w-8 h-8 rounded-full","text-white/75 hover:text-white hover:bg-transparent","opacity-0 group-hover:opacity-100","transition-all duration-150"),style:{background:"rgba(0,0,0,0.52)",backdropFilter:"blur(4px)"},children:e.jsx(Ct,{})}),e.jsx(b,{variant:"ghost",size:"icon",onClick:pt,"aria-label":"Next",className:m("absolute right-2.5 top-1/2 -translate-y-1/2 z-10","w-8 h-8 rounded-full","text-white/75 hover:text-white hover:bg-transparent","opacity-0 group-hover:opacity-100","transition-all duration-150"),style:{background:"rgba(0,0,0,0.52)",backdropFilter:"blur(4px)"},children:e.jsx(Et,{})})]}),le&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"absolute bottom-0 left-0 right-0 h-10 pointer-events-none z-[5]",style:{background:"linear-gradient(to top, rgba(0,0,0,0.55), transparent)"}}),e.jsx("div",{className:"absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex gap-1.5 items-center",children:i.map((n,r)=>e.jsx(b,{variant:"ghost",onClick:u=>{u.stopPropagation(),w(r)},"aria-label":`Go to item ${r+1}`,className:"p-0 rounded-full hover:bg-transparent transition-all duration-200",style:{width:r===f?"20px":"6px",height:"6px",minWidth:0,background:r===f?"var(--color-brick-red-700)":"rgba(255,255,255,0.35)"}},r))})]})]}),oe&&e.jsx("div",{className:"mx-0 flex-none h-px",style:{background:"#1c1a14"}}),e.jsx("div",{className:"flex-1 overflow-y-auto px-4 py-4 min-h-0",style:{scrollbarWidth:"thin",scrollbarColor:"#2a2720 transparent"},children:x?e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{children:[e.jsx("div",{className:A,children:"Title"}),e.jsx("input",{className:h,value:D,onChange:n=>Ze(n.target.value),placeholder:"Artifact title"})]}),e.jsxs("div",{children:[e.jsx("div",{className:A,children:"Description"}),e.jsx("textarea",{className:m(h,"resize-none leading-[1.78]"),rows:4,value:E,onChange:n=>et(n.target.value),placeholder:"Description…"})]}),e.jsxs("div",{children:[e.jsx("div",{className:A,children:"Tags"}),C.length>0&&e.jsx("div",{className:"flex flex-wrap gap-1.5 mb-2",children:C.map(n=>e.jsxs("span",{className:m("inline-flex items-center gap-1","font-instrument-sans","h-auto px-2.5 py-0.5 rounded-[2px]","text-[10.5px] uppercase tracking-[0.07em] font-normal","text-[#6b6254] border border-[#2a2418] bg-transparent"),children:[n,e.jsx("button",{onClick:()=>nt(n),"aria-label":`Remove tag ${n}`,className:"text-[#4a4438] hover:text-brick-red-500 transition-colors duration-150 leading-none ml-0.5",children:"×"})]},n))}),e.jsx("input",{ref:Xe,className:h,value:re,onChange:n=>{ae(n.target.value),L("")},onKeyDown:tt,placeholder:"add-tag (Enter to add)",style:{fontSize:"12px"}}),se&&e.jsx("p",{className:"mt-1 text-[11px] text-brick-red-500 font-instrument-sans",children:se})]}),e.jsxs("div",{children:[e.jsx("div",{className:A,children:"Videos"}),e.jsx("div",{className:"space-y-1.5",children:B.map((n,r)=>e.jsx(Rt,{video:n,onChange:u=>it(r,u),onRemove:()=>rt(r)},r))}),e.jsxs("div",{className:"mt-1.5 flex flex-col gap-1.5 p-2 rounded-[2px]",style:{background:"#13110e",border:"1px dashed #2a2418"},children:[e.jsx("p",{className:"font-cinzel text-[9px] tracking-[0.18em] uppercase text-[#4a4438]",children:"Add video"}),e.jsx("input",{className:h,placeholder:"youtu.be link",value:T.youtubeLink??"",onChange:n=>z({...T,youtubeLink:n.target.value}),style:{fontSize:"12px"}}),e.jsxs("div",{className:"flex gap-1.5",children:[e.jsx("input",{className:h,placeholder:"duration (s)",type:"number",min:1,value:T.duration??"",onChange:n=>{const r=n.target.value===""?void 0:parseInt(n.target.value,10);z({...T,duration:r})},style:{fontSize:"12px"}}),e.jsxs("select",{className:m(h,"appearance-none cursor-pointer"),value:T.type??"",onChange:n=>{const r=n.target.value;z({...T,type:r||void 0})},style:{fontSize:"12px",background:"#0d0b09"},children:[e.jsx("option",{value:"",children:"type…"}),e.jsx("option",{value:"interview",children:"interview"}),e.jsx("option",{value:"bts",children:"bts"}),e.jsx("option",{value:"featurette",children:"featurette"}),e.jsx("option",{value:"press",children:"press"})]}),e.jsx(b,{variant:"outline",onClick:at,disabled:!T.youtubeLink,className:m("flex-none h-auto px-3 py-1 rounded-[2px]","text-[10.5px] font-normal tracking-[0.06em]","text-[#6b6254] border-[#2a2418] bg-transparent","hover:text-brick-red-500 hover:border-brick-red-900 hover:bg-[rgba(214,16,69,0.06)]","disabled:opacity-30 disabled:cursor-not-allowed","transition-all duration-150"),children:"Add"})]})]})]}),e.jsxs("div",{children:[e.jsx("div",{className:A,children:"Links"}),e.jsx("div",{className:"space-y-1.5",children:V.map((n,r)=>e.jsx(Bt,{link:n,onChange:u=>st(r,u),onRemove:()=>ot(r)},r))}),e.jsxs("div",{className:"mt-1.5 flex flex-col gap-1.5 p-2 rounded-[2px]",style:{background:"#13110e",border:"1px dashed #2a2418"},children:[e.jsx("p",{className:"font-cinzel text-[9px] tracking-[0.18em] uppercase text-[#4a4438]",children:"Add link"}),e.jsx("input",{className:h,placeholder:"URL",value:y.url??"",onChange:n=>P({...y,url:n.target.value}),style:{fontSize:"12px"}}),e.jsxs("div",{className:"flex gap-1.5",children:[e.jsx("input",{className:m(h,"flex-1"),placeholder:"title",value:y.title??"",onChange:n=>P({...y,title:n.target.value}),style:{fontSize:"12px"}}),e.jsxs("select",{className:m(h,"appearance-none cursor-pointer"),value:y.type??"",onChange:n=>{const r=n.target.value;P({...y,type:r||void 0})},style:{fontSize:"12px",background:"#0d0b09"},children:[e.jsx("option",{value:"",children:"type…"}),e.jsx("option",{value:"press",children:"press"}),e.jsx("option",{value:"article",children:"article"}),e.jsx("option",{value:"social",children:"social"}),e.jsx("option",{value:"other",children:"other"})]}),e.jsx(b,{variant:"outline",onClick:lt,disabled:!y.url||!y.title,className:m("flex-none h-auto px-3 py-1 rounded-[2px]","text-[10.5px] font-normal tracking-[0.06em]","text-[#6b6254] border-[#2a2418] bg-transparent","hover:text-brick-red-500 hover:border-brick-red-900 hover:bg-[rgba(214,16,69,0.06)]","disabled:opacity-30 disabled:cursor-not-allowed","transition-all duration-150"),children:"Add"})]})]})]})]}):e.jsxs(e.Fragment,{children:[t&&e.jsxs("div",{className:"flex items-center gap-2.5 mb-3.5",children:[e.jsx("span",{className:"font-cinzel text-brick-red-500 text-[10.5px] font-normal whitespace-nowrap tracking-[0.22em] uppercase",children:t}),e.jsx("div",{className:"flex-1 h-px bg-brick-red-700"})]}),e.jsx("div",{className:"space-y-3",children:dt.map((n,r)=>e.jsx("p",{className:"font-instrument-sans text-[#bdb5a2] text-[13px] leading-[1.78] font-normal",children:n},r))}),o.length>0&&e.jsx("div",{className:"mt-3.5 pt-3.5 flex flex-wrap gap-1.5",style:{borderTop:"1px solid #1c1a14"},children:o.map((n,r)=>e.jsx(b,{variant:"outline",onClick:()=>l==null?void 0:l(n),className:m("h-auto px-2.5 py-0.5 rounded-[2px]","text-[10.5px] font-normal tabular-nums","text-brick-red-600 border-[#2a2418] bg-transparent","hover:text-brick-red-400 hover:border-brick-red-900 hover:bg-[rgba(214,16,69,0.06)]","transition-all duration-150"),style:{fontFamily:"ui-monospace, monospace",letterSpacing:"0.04em"},children:n.time},r))}),s.length>0&&e.jsx("div",{className:"mt-3.5 pt-3.5 flex flex-wrap gap-1.5",style:{borderTop:"1px solid #1c1a14"},children:s.map((n,r)=>e.jsx(b,{variant:"outline",onClick:()=>g==null?void 0:g(n),className:m("font-instrument-sans","h-auto px-2.5 py-0.5 rounded-[2px]","text-[10.5px] uppercase tracking-[0.07em] font-normal","text-[#6b6254] border-[#2a2418] bg-transparent","hover:text-brick-red-500 hover:border-brick-red-900 hover:bg-[rgba(214,16,69,0.06)]","transition-all duration-150"),children:n},r))})]})})]})}ne.__docgenInfo={description:"",methods:[],displayName:"Details",props:{title:{required:!1,tsType:{name:"string"},description:""},description:{required:!0,tsType:{name:"string"},description:""},media:{required:!1,tsType:{name:"Array",elements:[{name:"union",raw:`| { type: 'image'; url: string; alt?: string }
| { type: 'youtube'; videoId: string; start?: number; end?: number; title?: string }`,elements:[{name:"signature",type:"object",raw:"{ type: 'image'; url: string; alt?: string }",signature:{properties:[{key:"type",value:{name:"literal",value:"'image'",required:!0}},{key:"url",value:{name:"string",required:!0}},{key:"alt",value:{name:"string",required:!1}}]}},{name:"signature",type:"object",raw:"{ type: 'youtube'; videoId: string; start?: number; end?: number; title?: string }",signature:{properties:[{key:"type",value:{name:"literal",value:"'youtube'",required:!0}},{key:"videoId",value:{name:"string",required:!0}},{key:"start",value:{name:"number",required:!1}},{key:"end",value:{name:"number",required:!1}},{key:"title",value:{name:"string",required:!1}}]}}]}],raw:"MediaItem[]"},description:"",defaultValue:{value:"[]",computed:!1}},timestamps:{required:!1,tsType:{name:"Array",elements:[{name:"TimestampItem"}],raw:"TimestampItem[]"},description:"",defaultValue:{value:"[]",computed:!1}},tags:{required:!1,tsType:{name:"Array",elements:[{name:"string"}],raw:"string[]"},description:"",defaultValue:{value:"[]",computed:!1}},onTimestampClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(timestamp: TimestampItem) => void",signature:{arguments:[{type:{name:"TimestampItem"},name:"timestamp"}],return:{name:"void"}}},description:""},onTagClick:{required:!1,tsType:{name:"signature",type:"function",raw:"(tag: string) => void",signature:{arguments:[{type:{name:"string"},name:"tag"}],return:{name:"void"}}},description:""},editable:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},artifact:{required:!1,tsType:{name:"Partial",elements:[{name:"z.infer",elements:[{name:"ArtifactSchema"}],raw:"z.infer<typeof ArtifactSchema>"}],raw:"Partial<Artifact>"},description:""},onArtifactChange:{required:!1,tsType:{name:"signature",type:"function",raw:"(artifact: Partial<Artifact>) => void",signature:{arguments:[{type:{name:"Partial",elements:[{name:"z.infer",elements:[{name:"ArtifactSchema"}],raw:"z.infer<typeof ArtifactSchema>"}],raw:"Partial<Artifact>"},name:"artifact"}],return:{name:"void"}}},description:""},inline:{required:!1,tsType:{name:"boolean"},description:"Render inline in normal document flow instead of as a fixed overlay.",defaultValue:{value:"false",computed:!1}}}};const Ot={title:"Components/Details",component:ne,parameters:{layout:"fullscreen",backgrounds:{default:"youtube-dark",values:[{name:"youtube-dark",value:"#0f0f0f"}]}},decorators:[t=>e.jsx("div",{style:{minHeight:"100vh",background:"#0f0f0f"},children:e.jsx(t,{})})],tags:["autodocs"]},N="aqz-KE-bpKQ",v="Carol Reed's masterwork unfolds in the shadowy ruins of post-war Vienna. The expressionistic cinematography of Robert Krasker, with its deliberately canted angles and stark chiaroscuro contrasts, earned him the Academy Award for Best Cinematography.",At=`Carol Reed's masterwork unfolds in the shadowy ruins of post-war Vienna. The expressionistic cinematography of Robert Krasker, with its deliberately canted angles and stark chiaroscuro contrasts, would later earn him the Academy Award for Best Cinematography.

The film's iconic score — a solo zither composition by Anton Karas — was discovered entirely by accident when Reed heard the musician playing in a Vienna café. Its insistent, deceptively cheerful melody became one of cinema's most instantly recognizable musical signatures, standing in ironic counterpoint to the moral ambiguity of the story.

Orson Welles, who had initially resisted the role of Harry Lime, reportedly delivered the majority of his screen time in just a few days of shooting. His magnetic performance — confined largely to the film's final act — created one of cinema's most indelible characters despite minimal screen presence.`,O={args:{title:"The Third Man",description:v}},_={args:{title:"Film Stills",description:v,media:[{type:"image",url:"https://picsum.photos/seed/cinema1/640/360",alt:"Vienna street scene"},{type:"image",url:"https://picsum.photos/seed/cinema2/640/360",alt:"Night pursuit sequence"},{type:"image",url:"https://picsum.photos/seed/cinema3/640/360",alt:"Harry Lime in shadows"},{type:"image",url:"https://picsum.photos/seed/cinema4/640/360",alt:"The Ferris wheel scene"}]}},q={args:{title:"Archive Footage",description:v,media:[{type:"youtube",videoId:N,start:30,end:90,title:"Original Trailer"},{type:"youtube",videoId:N,start:120,end:180,title:"Director Interview"}]}},F={args:{title:"Production Archive",description:v,media:[{type:"image",url:"https://picsum.photos/seed/cinema1/640/360",alt:"Vienna 1949"},{type:"youtube",videoId:N,start:30,end:90,title:"Theatrical Trailer"},{type:"image",url:"https://picsum.photos/seed/cinema3/640/360",alt:"Film noir lighting"},{type:"youtube",videoId:N,start:200,end:260,title:"Score Recording"},{type:"image",url:"https://picsum.photos/seed/cinema5/640/360",alt:"Behind the scenes"}]}},M={args:{title:"Production Notes",description:At,media:[{type:"image",url:"https://picsum.photos/seed/cinema1/640/360",alt:"Vienna 1949"}]}},W={args:{description:v,media:[{type:"image",url:"https://picsum.photos/seed/cinema1/640/360",alt:"Film still"},{type:"image",url:"https://picsum.photos/seed/cinema2/640/360",alt:"Film still"}]}},H={args:{title:"The Third Man",description:v,media:[{type:"image",url:"https://picsum.photos/seed/cinema1/640/360",alt:"Vienna street scene"}],timestamps:[{time:"0:42"},{time:"4:15"},{time:"8:03"},{time:"11:57"}],tags:["film noir","post-war","orson welles","vienna","1949","criterion"]}},K={args:{title:"Related Moments",description:v,timestamps:[{time:"0:42"},{time:"4:15"},{time:"8:03"}]}},Y={args:{title:"The Third Man",description:v,tags:["film noir","post-war","orson welles","vienna","1949","criterion","british cinema","expressionism"]}},$={args:{title:"Scene Excerpt",description:v,media:[{type:"youtube",videoId:N,start:90,end:150,title:"The chase sequence (1:30 – 2:30)"}],timestamps:[{time:"1:30"},{time:"2:00"}],tags:["excerpt","action"]}},Q={args:{title:"Production Archive",description:v,media:[{type:"image",url:"https://picsum.photos/seed/cinema1/640/360",alt:"Vienna 1949"},{type:"youtube",videoId:N,start:60,end:120,title:"Opening sequence (1:00 – 2:00)"},{type:"image",url:"https://picsum.photos/seed/cinema3/640/360",alt:"Film noir lighting"},{type:"youtube",videoId:N,start:200,end:240,title:"Forest scene (3:20 – 4:00)"}],tags:["film noir","archive"]}},G={args:{title:"Key Scenes",description:v,media:[{type:"youtube",videoId:N,start:30,end:60,title:"Introduction (0:30 – 1:00)"},{type:"youtube",videoId:N,start:90,end:150,title:"The chase (1:30 – 2:30)"},{type:"youtube",videoId:N,start:300,end:360,title:"Climax (5:00 – 6:00)"}],timestamps:[{time:"0:30"},{time:"1:30"},{time:"5:00"}],tags:["scenes","highlights"]}},U={args:{description:""},render:()=>{const[t,a]=d.useState({title:"The Third Man",description:v,tags:["film-noir","post-war","vienna"],videos:[{youtubeLink:"https://youtu.be/dQw4w9WgXcQ",duration:182,type:"interview"}],links:[{url:"https://www.criterion.com/films/27560-the-third-man",title:"Criterion Collection",type:"article"}]});return e.jsxs("div",{style:{minHeight:"100vh",background:"#0f0f0f",position:"relative"},children:[e.jsx(ne,{title:t.title,description:t.description??"",tags:t.tags,editable:!0,artifact:t,onArtifactChange:a}),e.jsxs("div",{style:{position:"fixed",bottom:6,left:6,width:320,maxHeight:"78vh",overflow:"auto",background:"#0d0b09",border:"1px solid #222018",borderRadius:2,padding:"12px 14px",fontFamily:"ui-monospace, monospace",fontSize:11,color:"#6b6254",lineHeight:1.6},children:[e.jsx("div",{style:{color:"#4a3a2a",marginBottom:6,letterSpacing:"0.15em",textTransform:"uppercase",fontSize:9},children:"Live artifact state"}),e.jsx("pre",{style:{margin:0,whiteSpace:"pre-wrap",wordBreak:"break-all"},children:JSON.stringify(t,null,2)})]})]})}};var ue,me,he;O.parameters={...O.parameters,docs:{...(ue=O.parameters)==null?void 0:ue.docs,source:{originalSource:`{
  args: {
    title: 'The Third Man',
    description: DESCRIPTION
  }
}`,...(he=(me=O.parameters)==null?void 0:me.docs)==null?void 0:he.source}}};var ge,fe,xe;_.parameters={..._.parameters,docs:{...(ge=_.parameters)==null?void 0:ge.docs,source:{originalSource:`{
  args: {
    title: 'Film Stills',
    description: DESCRIPTION,
    media: [{
      type: 'image',
      url: 'https://picsum.photos/seed/cinema1/640/360',
      alt: 'Vienna street scene'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema2/640/360',
      alt: 'Night pursuit sequence'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema3/640/360',
      alt: 'Harry Lime in shadows'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema4/640/360',
      alt: 'The Ferris wheel scene'
    }]
  }
}`,...(xe=(fe=_.parameters)==null?void 0:fe.docs)==null?void 0:xe.source}}};var ve,ye,be;q.parameters={...q.parameters,docs:{...(ve=q.parameters)==null?void 0:ve.docs,source:{originalSource:`{
  args: {
    title: 'Archive Footage',
    description: DESCRIPTION,
    media: [{
      type: 'youtube',
      videoId: BBB_ID,
      start: 30,
      end: 90,
      title: 'Original Trailer'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 120,
      end: 180,
      title: 'Director Interview'
    }]
  }
}`,...(be=(ye=q.parameters)==null?void 0:ye.docs)==null?void 0:be.source}}};var je,we,ke;F.parameters={...F.parameters,docs:{...(je=F.parameters)==null?void 0:je.docs,source:{originalSource:`{
  args: {
    title: 'Production Archive',
    description: DESCRIPTION,
    media: [{
      type: 'image',
      url: 'https://picsum.photos/seed/cinema1/640/360',
      alt: 'Vienna 1949'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 30,
      end: 90,
      title: 'Theatrical Trailer'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema3/640/360',
      alt: 'Film noir lighting'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 200,
      end: 260,
      title: 'Score Recording'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema5/640/360',
      alt: 'Behind the scenes'
    }]
  }
}`,...(ke=(we=F.parameters)==null?void 0:we.docs)==null?void 0:ke.source}}};var Ne,Te,Ie;M.parameters={...M.parameters,docs:{...(Ne=M.parameters)==null?void 0:Ne.docs,source:{originalSource:`{
  args: {
    title: 'Production Notes',
    description: LONG_DESCRIPTION,
    media: [{
      type: 'image',
      url: 'https://picsum.photos/seed/cinema1/640/360',
      alt: 'Vienna 1949'
    }]
  }
}`,...(Ie=(Te=M.parameters)==null?void 0:Te.docs)==null?void 0:Ie.source}}};var Se,Ce,Ee;W.parameters={...W.parameters,docs:{...(Se=W.parameters)==null?void 0:Se.docs,source:{originalSource:`{
  args: {
    description: DESCRIPTION,
    media: [{
      type: 'image',
      url: 'https://picsum.photos/seed/cinema1/640/360',
      alt: 'Film still'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema2/640/360',
      alt: 'Film still'
    }]
  }
}`,...(Ee=(Ce=W.parameters)==null?void 0:Ce.docs)==null?void 0:Ee.source}}};var Re,Be,Ve;H.parameters={...H.parameters,docs:{...(Re=H.parameters)==null?void 0:Re.docs,source:{originalSource:`{
  args: {
    title: 'The Third Man',
    description: DESCRIPTION,
    media: [{
      type: 'image',
      url: 'https://picsum.photos/seed/cinema1/640/360',
      alt: 'Vienna street scene'
    }],
    timestamps: [{
      time: '0:42'
    }, {
      time: '4:15'
    }, {
      time: '8:03'
    }, {
      time: '11:57'
    }],
    tags: ['film noir', 'post-war', 'orson welles', 'vienna', '1949', 'criterion']
  }
}`,...(Ve=(Be=H.parameters)==null?void 0:Be.docs)==null?void 0:Ve.source}}};var Ae,De,Le;K.parameters={...K.parameters,docs:{...(Ae=K.parameters)==null?void 0:Ae.docs,source:{originalSource:`{
  args: {
    title: 'Related Moments',
    description: DESCRIPTION,
    timestamps: [{
      time: '0:42'
    }, {
      time: '4:15'
    }, {
      time: '8:03'
    }]
  }
}`,...(Le=(De=K.parameters)==null?void 0:De.docs)==null?void 0:Le.source}}};var ze,Pe,Oe;Y.parameters={...Y.parameters,docs:{...(ze=Y.parameters)==null?void 0:ze.docs,source:{originalSource:`{
  args: {
    title: 'The Third Man',
    description: DESCRIPTION,
    tags: ['film noir', 'post-war', 'orson welles', 'vienna', '1949', 'criterion', 'british cinema', 'expressionism']
  }
}`,...(Oe=(Pe=Y.parameters)==null?void 0:Pe.docs)==null?void 0:Oe.source}}};var _e,qe,Fe;$.parameters={...$.parameters,docs:{...(_e=$.parameters)==null?void 0:_e.docs,source:{originalSource:`{
  args: {
    title: 'Scene Excerpt',
    description: DESCRIPTION,
    media: [{
      type: 'youtube',
      videoId: BBB_ID,
      start: 90,
      end: 150,
      title: 'The chase sequence (1:30 – 2:30)'
    }],
    timestamps: [{
      time: '1:30'
    }, {
      time: '2:00'
    }],
    tags: ['excerpt', 'action']
  }
}`,...(Fe=(qe=$.parameters)==null?void 0:qe.docs)==null?void 0:Fe.source}}};var Me,We,He;Q.parameters={...Q.parameters,docs:{...(Me=Q.parameters)==null?void 0:Me.docs,source:{originalSource:`{
  args: {
    title: 'Production Archive',
    description: DESCRIPTION,
    media: [{
      type: 'image',
      url: 'https://picsum.photos/seed/cinema1/640/360',
      alt: 'Vienna 1949'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 60,
      end: 120,
      title: 'Opening sequence (1:00 – 2:00)'
    }, {
      type: 'image',
      url: 'https://picsum.photos/seed/cinema3/640/360',
      alt: 'Film noir lighting'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 200,
      end: 240,
      title: 'Forest scene (3:20 – 4:00)'
    }],
    tags: ['film noir', 'archive']
  }
}`,...(He=(We=Q.parameters)==null?void 0:We.docs)==null?void 0:He.source}}};var Ke,Ye,$e;G.parameters={...G.parameters,docs:{...(Ke=G.parameters)==null?void 0:Ke.docs,source:{originalSource:`{
  args: {
    title: 'Key Scenes',
    description: DESCRIPTION,
    media: [{
      type: 'youtube',
      videoId: BBB_ID,
      start: 30,
      end: 60,
      title: 'Introduction (0:30 – 1:00)'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 90,
      end: 150,
      title: 'The chase (1:30 – 2:30)'
    }, {
      type: 'youtube',
      videoId: BBB_ID,
      start: 300,
      end: 360,
      title: 'Climax (5:00 – 6:00)'
    }],
    timestamps: [{
      time: '0:30'
    }, {
      time: '1:30'
    }, {
      time: '5:00'
    }],
    tags: ['scenes', 'highlights']
  }
}`,...($e=(Ye=G.parameters)==null?void 0:Ye.docs)==null?void 0:$e.source}}};var Qe,Ge,Ue;U.parameters={...U.parameters,docs:{...(Qe=U.parameters)==null?void 0:Qe.docs,source:{originalSource:`{
  args: {
    description: ''
  },
  render: () => {
    const [artifact, setArtifact] = useState<Partial<Artifact>>({
      title: 'The Third Man',
      description: DESCRIPTION,
      tags: ['film-noir', 'post-war', 'vienna'],
      videos: [{
        youtubeLink: 'https://youtu.be/dQw4w9WgXcQ',
        duration: 182,
        type: 'interview'
      }],
      links: [{
        url: 'https://www.criterion.com/films/27560-the-third-man',
        title: 'Criterion Collection',
        type: 'article'
      }]
    });
    return <div style={{
      minHeight: '100vh',
      background: '#0f0f0f',
      position: 'relative'
    }}>
        <Details title={artifact.title} description={artifact.description ?? ''} tags={artifact.tags} editable artifact={artifact} onArtifactChange={setArtifact} />
        {/* Live state panel */}
        <div style={{
        position: 'fixed',
        bottom: 6,
        left: 6,
        width: 320,
        maxHeight: '78vh',
        overflow: 'auto',
        background: '#0d0b09',
        border: '1px solid #222018',
        borderRadius: 2,
        padding: '12px 14px',
        fontFamily: 'ui-monospace, monospace',
        fontSize: 11,
        color: '#6b6254',
        lineHeight: 1.6
      }}>
          <div style={{
          color: '#4a3a2a',
          marginBottom: 6,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          fontSize: 9
        }}>
            Live artifact state
          </div>
          <pre style={{
          margin: 0,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all'
        }}>
            {JSON.stringify(artifact, null, 2)}
          </pre>
        </div>
      </div>;
  }
}`,...(Ue=(Ge=U.parameters)==null?void 0:Ge.docs)==null?void 0:Ue.source}}};const _t=["NoMedia","WithImages","WithVideos","MixedMedia","LongDescription","NoTitle","WithTimestampsAndTags","TimestampsOnly","TagsOnly","WithYouTubeClip","MixedWithYouTube","MultipleYouTubeClips","EditMode"];export{U as EditMode,M as LongDescription,F as MixedMedia,Q as MixedWithYouTube,G as MultipleYouTubeClips,O as NoMedia,W as NoTitle,Y as TagsOnly,K as TimestampsOnly,_ as WithImages,H as WithTimestampsAndTags,q as WithVideos,$ as WithYouTubeClip,_t as __namedExportsOrder,Ot as default};
