import{j as a}from"./jsx-runtime-DFAAy_2V.js";import{fn as S}from"./index-DeN4tkzB.js";import{r as d}from"./index-Bc2G9s8g.js";import{S as p}from"./switch-DGg_46Zw.js";import"./index-g0ARl7yI.js";import"./index-BO6cjGmN.js";import"./utils-BEhiKRD9.js";const U={title:"UI/Switch",component:p,parameters:{layout:"centered",backgrounds:{default:"youtube-dark",values:[{name:"youtube-dark",value:"#0f0f0f"}]}},decorators:[e=>a.jsx("div",{className:"rounded bg-[#0f0f0f] p-6 text-zinc-100",children:a.jsx(e,{})})],args:{onCheckedChange:S()},tags:["autodocs"]};function C(e){const[x,c]=d.useState(!!e.checked);return d.useEffect(()=>{c(!!e.checked)},[e.checked]),a.jsx(p,{...e,checked:x,onCheckedChange:t=>{var n;c(t),(n=e.onCheckedChange)==null||n.call(e,t)}})}const r={render:e=>a.jsx(C,{...e}),args:{checked:!1,"aria-label":"Toggle option"}},o={render:e=>a.jsx(C,{...e}),args:{checked:!0,"aria-label":"Toggle option"}},s={args:{checked:!1,disabled:!0,"aria-label":"Disabled toggle"}};var l,i,g;r.parameters={...r.parameters,docs:{...(l=r.parameters)==null?void 0:l.docs,source:{originalSource:`{
  render: args => <ControlledSwitch {...args} />,
  args: {
    checked: false,
    'aria-label': 'Toggle option'
  }
}`,...(g=(i=r.parameters)==null?void 0:i.docs)==null?void 0:g.source}}};var m,u,h;o.parameters={...o.parameters,docs:{...(m=o.parameters)==null?void 0:m.docs,source:{originalSource:`{
  render: args => <ControlledSwitch {...args} />,
  args: {
    checked: true,
    'aria-label': 'Toggle option'
  }
}`,...(h=(u=o.parameters)==null?void 0:u.docs)==null?void 0:h.source}}};var f,k,b;s.parameters={...s.parameters,docs:{...(f=s.parameters)==null?void 0:f.docs,source:{originalSource:`{
  args: {
    checked: false,
    disabled: true,
    'aria-label': 'Disabled toggle'
  }
}`,...(b=(k=s.parameters)==null?void 0:k.docs)==null?void 0:b.source}}};const B=["Unchecked","Checked","Disabled"];export{o as Checked,s as Disabled,r as Unchecked,B as __namedExportsOrder,U as default};
