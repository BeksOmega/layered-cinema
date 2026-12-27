import{j as t}from"./jsx-runtime-DFAAy_2V.js";import{r as n}from"./index-Bc2G9s8g.js";import{T as m}from"./Timeline-C_hLel5c.js";import"./utils-BEhiKRD9.js";function D(e){const[d,r]=n.useState(e.currentTime),[a,c]=n.useState(e.initialEvents??e.events??[]);return n.useEffect(()=>{r(e.currentTime)},[e.currentTime]),t.jsxs("div",{className:"w-full max-w-2xl space-y-3 p-8",children:[t.jsx(m,{...e,events:a,currentTime:d,onChange:r,onEventsChange:c,onEventClick:(S,j)=>console.log("event clicked",j,S),editable:!0}),t.jsx("pre",{className:"rounded bg-zinc-900 p-2 text-[10px] text-zinc-400",children:JSON.stringify(a,null,2)})]})}const F={title:"Components/Timeline",component:m,parameters:{layout:"padded",backgrounds:{default:"dark"}}};function u(e){const[d,r]=n.useState(e.currentTime);return n.useEffect(()=>{r(e.currentTime)},[e.currentTime]),t.jsx("div",{className:"w-full max-w-2xl p-8",children:t.jsx(m,{...e,currentTime:d,onChange:r,onEventClick:(a,c)=>console.log("event clicked",c,a)})})}const s={render:e=>t.jsx(u,{...e}),args:{duration:5580,currentTime:200,events:[{start:42,end:255,label:"The Harry Lime Theme"},{start:255,end:900,label:"Dutch angle compositions"},{start:483,end:750,label:"Shadow as moral indicator"}]}},l={render:e=>t.jsx(u,{...e}),args:{duration:5580,currentTime:1800,events:[{start:42,end:420,label:"The Harry Lime Theme"},{start:255,end:900,label:"Dutch angle compositions"},{start:483,end:750,label:"Shadow as moral indicator"},{start:717,end:1200,label:"Holly's moral compromise"},{start:980,end:1400,label:"Wet cobblestone motif"},{start:1200,end:1800,label:"Lime's cat"},{start:1550,end:2100,label:"Zither leitmotif"},{start:1900,end:2400,label:"The Ferris wheel"},{start:2200,end:2800,label:"Post-war moral ambiguity"},{start:2600,end:3100,label:"The sewer geography"}]}},i={render:e=>t.jsx(u,{...e}),args:{duration:90,currentTime:15,events:[]}},o={render:e=>t.jsx(D,{...e,initialEvents:[{start:120,end:480,label:"Opening credits"},{start:600,end:1200,label:"The Third Man theme"},{start:1400,end:1900,label:"Ferris wheel scene"}]}),args:{duration:5580,currentTime:300}};var b,g,h;s.parameters={...s.parameters,docs:{...(b=s.parameters)==null?void 0:b.docs,source:{originalSource:`{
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
}`,...(h=(g=s.parameters)==null?void 0:g.docs)==null?void 0:h.source}}};var T,p,v;l.parameters={...l.parameters,docs:{...(T=l.parameters)==null?void 0:T.docs,source:{originalSource:`{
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
}`,...(v=(p=l.parameters)==null?void 0:p.docs)==null?void 0:v.source}}};var f,x,E;i.parameters={...i.parameters,docs:{...(f=i.parameters)==null?void 0:f.docs,source:{originalSource:`{
  render: args => <Controlled {...args} />,
  args: {
    duration: 90,
    currentTime: 15,
    events: []
  }
}`,...(E=(x=i.parameters)==null?void 0:x.docs)==null?void 0:E.source}}};var w,y,C;o.parameters={...o.parameters,docs:{...(w=o.parameters)==null?void 0:w.docs,source:{originalSource:`{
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
}`,...(C=(y=o.parameters)==null?void 0:y.docs)==null?void 0:C.source}}};const O=["Default","Dense","NoEvents","Editable"];export{s as Default,l as Dense,o as Editable,i as NoEvents,O as __namedExportsOrder,F as default};
