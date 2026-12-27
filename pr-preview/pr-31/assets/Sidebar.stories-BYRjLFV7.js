import{j as r}from"./jsx-runtime-DFAAy_2V.js";import{fn as b}from"./index-DeN4tkzB.js";import{r as f}from"./index-Bc2G9s8g.js";import{T as n}from"./filmIndex-BniAvnDI.js";import{C as v}from"./CinemaModeToggle-BRy8LLW9.js";import{S as j,d as E}from"./Sidebar-CMHFtYY7.js";import"./schema-DWIXr07I.js";import"./switch-DGg_46Zw.js";import"./index-g0ARl7yI.js";import"./index-BO6cjGmN.js";import"./utils-BEhiKRD9.js";import"./Details-CijA4PZg.js";import"./YouTubeEmbed-Dc5NnS9w.js";const C=b(),z={title:"Content/Sidebar",component:j,parameters:{layout:"fullscreen",backgrounds:{default:"youtube-dark",values:[{name:"youtube-dark",value:"#0f0f0f"}]}},decorators:[e=>r.jsx("div",{className:"min-h-screen bg-[#0f0f0f] p-6 text-zinc-100",children:r.jsx("div",{className:"w-[380px]",children:r.jsx(e,{})})})],argTypes:{toggle:{control:!1}},args:{toggle:null,onTimestampClick:b()},tags:["autodocs"]};function o(e){const[i,c]=f.useState(e.cinemaOn);return f.useEffect(()=>{c(e.cinemaOn)},[e.cinemaOn]),r.jsx(j,{...e,toggle:r.jsx(v,{cinemaOn:i,onToggle:m=>{c(m),C(m)}}),cinemaOn:i})}const a={render:e=>r.jsx(o,{...e}),args:{cinemaOn:!1,artifacts:E(n)}},t={render:e=>r.jsx(o,{...e}),args:{cinemaOn:!0,artifacts:E(n)}},s={render:e=>r.jsx(o,{...e}),args:{cinemaOn:!0,artifacts:n.artifacts}};var d,u,l;a.parameters={...a.parameters,docs:{...(d=a.parameters)==null?void 0:d.docs,source:{originalSource:`{
  render: args => <InteractiveSidebar {...args} />,
  args: {
    cinemaOn: false,
    artifacts: defaultArtifactsFor(TEST_FILM)
  }
}`,...(l=(u=a.parameters)==null?void 0:u.docs)==null?void 0:l.source}}};var p,g,x;t.parameters={...t.parameters,docs:{...(p=t.parameters)==null?void 0:p.docs,source:{originalSource:`{
  render: args => <InteractiveSidebar {...args} />,
  args: {
    cinemaOn: true,
    artifacts: defaultArtifactsFor(TEST_FILM)
  }
}`,...(x=(g=t.parameters)==null?void 0:g.docs)==null?void 0:x.source}}};var S,O,T;s.parameters={...s.parameters,docs:{...(S=s.parameters)==null?void 0:S.docs,source:{originalSource:`{
  render: args => <InteractiveSidebar {...args} />,
  args: {
    cinemaOn: true,
    artifacts: TEST_FILM.artifacts
  }
}`,...(T=(O=s.parameters)==null?void 0:O.docs)==null?void 0:T.source}}};const R=["CinemaOff","DefaultArtifacts","MultipleExpandedArtifacts"];export{a as CinemaOff,t as DefaultArtifacts,s as MultipleExpandedArtifacts,R as __namedExportsOrder,z as default};
