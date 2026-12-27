import{j as r}from"./jsx-runtime-DFAAy_2V.js";import{fn as i}from"./index-DeN4tkzB.js";import{r as o}from"./index-Bc2G9s8g.js";import{a as f,T as g}from"./filmIndex-BniAvnDI.js";import{F as p}from"./App-Bbcn-HX6.js";import"./schema-DWIXr07I.js";import"./Timeline-GbBT731r.js";import"./utils-BEhiKRD9.js";const L={title:"Content/FilmTimelines",component:p,parameters:{layout:"padded",backgrounds:{default:"youtube-dark",values:[{name:"youtube-dark",value:"#0f0f0f"}]}},decorators:[e=>r.jsx("div",{className:"w-full max-w-4xl rounded border border-zinc-800 bg-[#0f0f0f] py-6 text-zinc-100",children:r.jsx(e,{})})],args:{onSeek:i(),onArtifactSelect:i()},tags:["autodocs"]};function S(e){const[x,n]=o.useState(e.currentTime);return o.useEffect(()=>{n(e.currentTime)},[e.currentTime]),r.jsx(p,{...e,currentTime:x,onSeek:s=>{n(s),e.onSeek(s)}})}const t={render:e=>r.jsx(S,{...e}),args:{film:g,currentTime:1850,duration:f}},a={render:e=>r.jsx(S,{...e}),args:{film:{...g,defaultTimelineTags:[]},currentTime:1200,duration:f}};var m,c,u;t.parameters={...t.parameters,docs:{...(m=t.parameters)==null?void 0:m.docs,source:{originalSource:`{
  render: args => <InteractiveTimelines {...args} />,
  args: {
    film: TEST_FILM,
    currentTime: 1850,
    duration: TEST_FILM_DURATION
  }
}`,...(u=(c=t.parameters)==null?void 0:c.docs)==null?void 0:u.source}}};var l,T,d;a.parameters={...a.parameters,docs:{...(l=a.parameters)==null?void 0:l.docs,source:{originalSource:`{
  render: args => <InteractiveTimelines {...args} />,
  args: {
    film: {
      ...TEST_FILM,
      defaultTimelineTags: []
    },
    currentTime: 1200,
    duration: TEST_FILM_DURATION
  }
}`,...(d=(T=a.parameters)==null?void 0:T.docs)==null?void 0:d.source}}};const M=["DefaultTagStrips","FallbackSingleStrip"];export{t as DefaultTagStrips,a as FallbackSingleStrip,M as __namedExportsOrder,L as default};
