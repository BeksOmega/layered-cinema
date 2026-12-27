import{j as r}from"./jsx-runtime-DFAAy_2V.js";import{fn as O}from"./index-DeN4tkzB.js";import{r as s}from"./index-Bc2G9s8g.js";import{C as f}from"./CinemaModeToggle-BRy8LLW9.js";import"./switch-DGg_46Zw.js";import"./index-g0ARl7yI.js";import"./index-BO6cjGmN.js";import"./utils-BEhiKRD9.js";const y={title:"Content/CinemaModeToggle",component:f,parameters:{layout:"centered",backgrounds:{default:"youtube-dark",values:[{name:"youtube-dark",value:"#0f0f0f"}]}},decorators:[e=>r.jsx("div",{className:"w-[360px] rounded border border-zinc-800 bg-[#0f0f0f] px-4 pt-4 text-zinc-100",children:r.jsx(e,{})})],args:{onToggle:O()},tags:["autodocs"]};function l(e){const[p,o]=s.useState(e.cinemaOn);return s.useEffect(()=>{o(e.cinemaOn)},[e.cinemaOn]),r.jsx(f,{cinemaOn:p,onToggle:t=>{o(t),e.onToggle(t)}})}const a={render:e=>r.jsx(l,{...e}),args:{cinemaOn:!1}},n={render:e=>r.jsx(l,{...e}),args:{cinemaOn:!0}};var c,m,i;a.parameters={...a.parameters,docs:{...(c=a.parameters)==null?void 0:c.docs,source:{originalSource:`{
  render: args => <InteractiveToggle {...args} />,
  args: {
    cinemaOn: false
  }
}`,...(i=(m=a.parameters)==null?void 0:m.docs)==null?void 0:i.source}}};var g,d,u;n.parameters={...n.parameters,docs:{...(g=n.parameters)==null?void 0:g.docs,source:{originalSource:`{
  render: args => <InteractiveToggle {...args} />,
  args: {
    cinemaOn: true
  }
}`,...(u=(d=n.parameters)==null?void 0:d.docs)==null?void 0:u.source}}};const I=["Off","On"];export{a as Off,n as On,I as __namedExportsOrder,y as default};
