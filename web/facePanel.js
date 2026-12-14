import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";
const paths={
 hair:"M3 21C5 16 2 3 12 3S19 16 21 21M12 3Q12 10 7 12L6 20M12 5Q13 10 17 11L18 20",
 upload:"M4 15V4h16v9M4 14l5-5 4 4m1-5a1 1 0 1 0 2 0 1 1 0 1 0-2 0M15 22v-8m-4 4 4-4 4 4",folder:"M3 6h7l2 2h9v12H3z",
 person:"M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2c0-6 16-6 16 0v2",
 body:"M6 3l-3 5 4 2v11h10V10l4-2-3-5-3-1a3 3 0 0 1-6 0z",
 pose:"M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M3 8l9 3 9-3M12 11v5l-5 6M12 16l5 6",
 home:"M3 11l9-8 9 8M5 10v11h14V10M10 21v-7h4v7",
 cam:"M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
 light:"M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
 star:"M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9M19 2v6m-3-3h6",
 tune:"M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z",
 down:"M6 9l6 6 6-6",ok:"M4 12l5 5L20 6",close:"M6 6l12 12M6 18L18 6",frame:"M4 4h16v16H4z",layers:"M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"
};
function el(tag,cls,text){
 const x=document.createElement(tag);x.className="psx-"+cls;
 if(text!==undefined)x.textContent=text;
 if(tag==="button")x.type="button";
 return x
}
function icon(id,ratio){
 const ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg"),p=document.createElementNS(ns,"path");
 for(const [k,v] of Object.entries({viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":1.75,"stroke-linecap":"round","stroke-linejoin":"round",class:"psx-icon","aria-hidden":true}))s.setAttribute(k,v);
 let d=paths[id]||paths.star;
 if(ratio){const w=18*Math.min(1,ratio),h=18*Math.min(1,1/ratio);d="M"+(12-w/2)+" "+(12-h/2)+"h"+w+"v"+h+"h-"+w+"Z"}
 p.setAttribute("d",d);s.append(p);return s
}
const names={age:"person",build:"person",pose:"pose",outfit:"body",environment:"home",hair:"hair",style:"cam",lighting:"light",lora_file:"layers",resolution:"frame",formato:"frame",seed:"tune"};
const nice=t=>t===t.toUpperCase()?t.charAt(0)+t.slice(1).toLowerCase():t;
const norm=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const split=v=>{const m=String(v).match(/^(\d+)\s*[x×]\s*(\d+)/);return m?[+m[1],+m[2]]:null};
const formats=[
 ["1344x768","16:9","Wide"],["768x1344","9:16","Vertical"],
 ["1024x1024","1:1","Square"],["1152x832","4:3","Classic"],
 ["832x1152","3:4","Traditional"],["1216x832","3:2","Landscape"],
 ["832x1216","2:3","Portrait"],["1536x640","21:9","Ultrawide"]
];
const presetKeys=new Set(["age","build","pose","outfit","environment","hair","style","lighting","custom","details"]);
function info(key,v){
 let s=String(v??""),title=s,sub="",ratio;
 if(key==="resolution"&&split(v)){
  const [x,y]=split(v);let a=x,b=y;while(b)[a,b]=[b,a%b];
  const fmt=formats.find(f=>f[0]===x+"x"+y);
  ratio=x/y;title=x/a+":"+y/a;sub=fmt?.[2]??(ratio<0.65?"Vertical":ratio<1?"Portrait":ratio>=2?"Ultrawide":ratio>=1.6?"Wide":"Landscape")
 }else if(key==="lora_file"){title=s.split(/[\\/]/).pop().replace(/\.safetensors$/i,"")}
 else if(key!=="seed"&&key!=="file"){
  title=s.replace(" | "," · ")
 }
 return {title,sub,ratio}
}
let popup;
function closeMenu(focus=false){
 if(!popup)return;
 const {anchor,box,abort}=popup;popup=null;abort.abort();box.remove();anchor.setAttribute("aria-expanded","false");if(focus)anchor.focus({preventScroll:true})
}
function draw(b,key,v){
 let {title,sub,ratio}=info(key,v);
 if(key==="environment"&&v&&v!=="None"){
  title=locationName(v)+(period(v)==="Automatic"?"":" · "+period(v))
 }
 b.replaceChildren(icon(names[key],ratio),el("span","value",title));
 if(key==="resolution")sub+=" · "+split(v)?.join(" × ");if(sub){const desc=el("span","sub",sub);if(key==="resolution")desc.style.maxWidth="70%";b.append(desc)}b.append(icon("down"));
 b.title=presetKeys.has(key)?title:String(v);b.setAttribute("aria-label",b.dataset.field+" · "+b.title)
}
function period(v){return v.includes(" | ")?v.split(" | ")[0]:"Automatic"}
function locationName(v){return v.split(" | ").at(-1)}
function pairedPicker(box,values,current,select,place,key,angle){
 const env=key==="environment",clothes=key==="outfit";
 const standalone=["Topless","Bottomless","No clothing"];
 const group=v=>env?period(v):standalone.includes(v)?v:v.includes(" | ")?v.split(" | ")[0]:"Other";
 const title=v=>v.split(" | ").slice(1).join(" · ")||v;
 const groups=[...new Set(values.filter(v=>v!=="None").map(group))].sort((a,b)=>a.localeCompare(b,"en"));
 const items=values.filter(v=>v!=="None");
 box.replaceChildren();box.style.cssText="padding:14px;gap:11px;overflow:auto;color:var(--fp-ink);font-size:12px;color-scheme:inherit";
 function field(text){
  const label=el("label","pickerfield",text),s=document.createElement("select");
  s.style.cssText="display:block;width:100%;margin-top:5px;background:var(--fp-bg);color:inherit;border:1px solid var(--fp-line);border-radius:8px;padding:8px;font:inherit";
  label.append(s);box.append(label);return s
 }
 const category=field(env?"Time of day":"Category"),variant=field(env?"Location":"Variation");
 let camera,framing;
 if(key==="pose"&&angle){
  camera=field("Angle");
  for(const value of angle.options)camera.add(new Option(nice(value),value));
  camera.value=angle.get();
  camera.onchange=()=>angle.set(camera.value);
  if(angle.frame){
   framing=field("Framing");
   for(const value of angle.frame.options)framing.add(new Option(nice(value),value));
   framing.value=angle.frame.get();
   framing.onchange=()=>angle.frame.set(framing.value)
  }
 }
 category.add(new Option(env?"None":"None",""));
 for(const g of groups)if(items.some(v=>group(v)===g))category.add(new Option(env && g==="Automatic" ? "Automatic" : g,g));
 function fill(selected){
  const g=category.value;
  variant.replaceChildren(new Option(env?(g?"Choose a location":"Select a time of day"):(g?"Choose a variation":"Select a category"),""));
  variant.disabled=!g;variant.options[0].disabled=true;
  const filtered=items.filter(v=>group(v)===g);
  if(env||clothes)filtered.sort((a,b)=>title(a,g).localeCompare(title(b,g),"en"));
  for(const v of filtered)variant.add(new Option(title(v,g),v));
  const direct=clothes&&filtered.length===1&&standalone.includes(filtered[0]);
  variant.parentElement.hidden=direct;
  variant.value=direct?filtered[0]:selected||""

 }
 category.value=items.includes(current)?group(current):"";fill(category.value?current:"");
 category.onchange=()=>{fill("");if(!category.value)select("None");else if(variant.parentElement.hidden)select(variant.value)};
 variant.onchange=()=>{if(variant.value)select(variant.value)};
 const bar=el("div","actions"),clear=el("button","clearall","Clear"),done=el("button","finish","Done");
 bar.style.cssText="display:flex;justify-content:space-between";
 for(const b of [clear,done])b.style.cssText="border-radius:7px;padding:7px 10px;font-size:12px";
 done.style.background="var(--fp-selected)";
 clear.onclick=()=>{category.value="";category.onchange();if(camera){camera.value="None";camera.onchange()}if(framing){framing.value="None";framing.onchange()}};
 done.onclick=()=>{if(category.value&&!variant.value){variant.focus();return}closeMenu(true)};
 bar.append(clear,done);box.append(bar);
 box.onkeydown=e=>{e.stopPropagation();if(e.key==="Escape")closeMenu(true)};
 place();category.focus({preventScroll:true})
}
function menu(anchor,key,values,current,select,angle){
 if(presetKeys.has(key))values.sort((a,b)=>a===b?0:a==="None"?-1:b==="None"?1:info(key,a).title.localeCompare(info(key,b).title,"en",{numeric:true}));
 const multi=key==="details"&&Array.isArray(current);
 const same=popup?.anchor===anchor;closeMenu();if(same)return;
 const box=el("div","popup"),list=el("div","options"),q=el("input","search"),abort=new AbortController();
 popup={anchor,box,abort};anchor.setAttribute("aria-expanded","true");
 box.setAttribute("role","dialog");box.setAttribute("aria-label",anchor.dataset.field);
 q.placeholder=key==="resolution"?"Size or aspect ratio…":"Search…";q.setAttribute("aria-label","Search "+anchor.dataset.field);
 const searchable=values.length>6;
 if(searchable)box.append(q);box.append(list);document.body.append(box);
 if(multi){
  const bar=el("div","actions"),clear=el("button","clearall","Clear"),done=el("button","finish","Done");
  bar.style.cssText="display:flex;justify-content:space-between;gap:6px;padding-top:5px;border-top:1px solid var(--fp-line)";
  for(const b of [clear,done])b.style.cssText="border-radius:7px;padding:7px 10px;font-size:12px";
  done.style.background="var(--fp-selected)";
  clear.onclick=()=>{current=[];select(current);q.value="";render();q.focus()};
  done.onclick=()=>closeMenu(true);bar.append(clear,done);box.append(bar)
 }
 function place(){
  if(!anchor.isConnected)return closeMenu();
  const r=anchor.getBoundingClientRect(),w=Math.min(innerWidth-16,Math.max(255,r.width)),below=innerHeight-r.bottom-10,up=below<270&&r.top>below;
  Object.assign(box.style,{width:w+"px",left:Math.max(8,Math.min(innerWidth-8-w,r.left))+"px",top:up?"auto":r.bottom+5+"px",bottom:up?innerHeight-r.top+5+"px":"auto",maxHeight:Math.min(380,up?r.top-12:below)+"px"})
 }
 const opt={signal:abort.signal,capture:true};
 for(const event of ["focusin","pointerdown"])document.addEventListener(event,e=>{if(!box.contains(e.target)&&!anchor.contains(e.target))closeMenu()},opt);
 document.addEventListener("scroll",e=>{if(!box.contains(e.target)&&e.target.contains?.(anchor)){const r=anchor.getBoundingClientRect(),p=e.target.getBoundingClientRect?.();if(p&&(r.bottom<p.top||r.top>p.bottom))closeMenu();else place()}},opt);window.addEventListener("resize",place,opt)
 if(["pose","environment","outfit"].includes(key))return pairedPicker(box,values,current,select,place,key,angle);
 let buttons=[],idx=-1;
 function render(){
  buttons=[];idx=-1;list.replaceChildren();let prev="";
  for(const v of values){
   
   if(multi&&v==="None")continue;
   const {title,sub,ratio}=info(key,v),group=key==="resolution"?"":sub;
   const alias=key==="resolution"?formats.find(f=>f[0]===split(v)?.join("x"))?.[1]:"";
   if(!norm([v,title,sub,group,alias].join(" ")).replace(/\s/g,"").includes(norm(q.value).replace(/×/g,"x").replace(/\s/g,"")))continue;
   if(group&&group!==prev)list.append(el("div","group",group.toUpperCase()));prev=group;
   const row=el("button","item");row.title=presetKeys.has(key)?title:String(v);row.append(icon(names[key],ratio),el("span","value",title));
   if(key==="resolution"){
    row.children[1].style.flex="0 0 50px";
    const desc=el("span","sub",sub);desc.style.cssText="flex:1;max-width:none;font-size:12px";
    row.append(desc,el("span","sub",split(v)?.join("×")||""));
   }
   if(multi){
    row.firstChild.remove();
    const check=el("span","tick");
    check.style.cssText="width:16px;height:16px;border:1px solid var(--fp-muted);border-radius:4px;display:grid;place-items:center;flex:none";
    row.prepend(check);row.setAttribute("role","checkbox");
    const paint=()=>{
     const on=current.includes(v);
     row.setAttribute("aria-checked",String(on));row.classList.toggle("psx-active",on);
     check.textContent=on?"✓":"";check.style.background=on?"var(--fp-selected)":"transparent"
    };
    paint();row.onclick=()=>{current=current.includes(v)?current.filter(x=>x!==v):[...current,v];select(current);paint()};
    buttons.push(row);list.append(row);continue
   }
   if(key==="resolution"&&v!==current)row.style.paddingRight="32px";if(v===current){row.classList.add("psx-active");row.append(icon("ok"));idx=buttons.length}
   row.onclick=()=>{closeMenu(true);select(v)};buttons.push(row);list.append(row)
  }
  if(!buttons.length)list.append(el("div","group","No matches"));
  place();if(!q.value&&idx>=0)list.scrollTop=Math.max(0,buttons[idx].offsetTop-list.clientHeight/2)
 }
 q.oninput=render;render();(searchable?q:buttons[Math.max(0,idx)])?.focus({preventScroll:true});
 box.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==="Escape"){e.preventDefault();closeMenu(true)}
  if(multi&&e.target.parentElement?.classList.contains("psx-actions"))return;
  if(e.key==="Enter"){e.preventDefault();(buttons.includes(e.target)?e.target:buttons[Math.max(idx,0)])?.click()}
  if(["ArrowDown","ArrowUp"].includes(e.key)&&buttons.length){
   e.preventDefault();buttons[idx]?.classList.remove("psx-hover");
   idx=(idx+(e.key==="ArrowDown"?1:-1)+buttons.length)%buttons.length;
   buttons[idx].classList.add("psx-hover");buttons[idx].scrollIntoView({block:"nearest"});if(!searchable)buttons[idx].focus()
  }
 };

}
function selectButton(key,label,get,options,set){
 const b=el("button","select");b.dataset.field=label;b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-expanded","false");
 b.onclick=()=>menu(b,key,Array.from(options()),get(),set);return b
}
function mount(host,rows){
 const parent=rows[0].parentElement;const updates=[],created=[],modified=[];
 const widget=k=>host.widgets.find(w=>w.name===k);
 const mark=(x,c)=>{x.classList.add("psx-"+c);modified.push([x,c])};
 const add=(p,x,before=null)=>{created.push(x);p.insertBefore(x,before);return x};
 const byKey=Object.fromEntries(rows.map(x=>[x.dataset.widgetKey.split(":").pop(),x]));
 const refresh=()=>updates.forEach(f=>f());
 const set=(w,value,node=host)=>{
  if(w.value===value)return;
  app.graph.beforeChange?.();
  try{w.value=value;w.callback?.(value,app.canvas,node,undefined,undefined);node.setDirtyCanvas?.(true,true)}
  finally{app.graph.afterChange?.()}
  refresh()
 };
 function watch(get,fn){let old=Symbol();updates.push(()=>{const v=get();if(v!==old){old=v;fn(v)}})}
 function pair(a,b){if(byKey[a]&&byKey[b]&&byKey[a].nextElementSibling===byKey[b])for(const k of [a,b])mark(byKey[k],"half")}
 function dispose(){
  closeMenu();for(const x of created)x.remove();
  for(const [x,c] of modified){x.classList.remove("psx-"+c);if(c==="original"&&x.tagName==="SPAN")x.hidden=false;}
  for(const x of rows){delete x.dataset.psx;x.classList.remove("psx-hidden")}
 }
 try{
 mark(parent,"list");
 pair("age","build");pair("pose","outfit");pair("style","lighting");pair("custom","details");pair("upscale","refine");
 for(const [key,row] of Object.entries(byKey)){
  const w=widget(key);if(!w)continue;
  const label=row.querySelector('[data-testid=builder-widget-label]'),head=label?.parentElement;
  if(!head||head.parentElement!==row)continue;
  const original=row.lastElementChild;
  row.dataset.psx=key;mark(row,"row");mark(head,"label");
  if(key==="reference_image"&&head!==original){
   const resetButton=add(head,el("button","reset","Default"),head.lastElementChild);
   resetButton.title="Use the standard panel for this session";resetButton.onclick=()=>{paused=true;reset();schedule()};
   const area=add(row,el("div","upload"));
   const choose=el("button","import"),pic=el("img","thumb"),caption=el("span","caption","Import image");
   const archive=el("button","library"),fileName=el("span","filename","Local images");
   const uploadIcon=icon("upload");pic.alt="";pic.hidden=true;
   archive.append(icon("folder"),fileName,icon("down"));
   archive.dataset.field="Local images";archive.setAttribute("aria-haspopup","dialog");
   archive.setAttribute("aria-label","Choose a local image");archive.setAttribute("aria-expanded","false");
   choose.append(pic,uploadIcon,caption);area.append(archive,choose);
   const native=()=>original.querySelector('input[type=file]');
   const selected=()=>typeof w.value==="string"?w.value:"";
   const show=(name)=>{
    pic.hidden=true;uploadIcon.style.display="";caption.textContent="Import image";
    fileName.textContent=name?name.split(/[\\/]/).pop():"Local images";
    archive.title=name||"Choose an imported image";
    if(!name){pic.removeAttribute("src");return}
    const path=name.replace(/\s*\[input\]$/,"").replaceAll("\\","/"),i=path.lastIndexOf("/");
    const params=new URLSearchParams({filename:path.slice(i+1),subfolder:path.slice(0,i+1),type:"input",preview:"webp;80"});
    pic.onload=()=>{pic.hidden=false;uploadIcon.style.display="none";caption.textContent="Change image"};
    pic.onerror=()=>{fileName.textContent="Local images";archive.title="Choose an imported image"};
    pic.src=api.apiURL("/view?"+params)
   };
   watch(selected,show);
   const open=()=>{const input=native();if(input){input.value="";input.click()}else original.classList.remove("psx-original")};
   choose.onclick=open;
   archive.onclick=()=>{
    const choices=Array.from(w.options?.values||[]).filter(v=>typeof v==="string"&&v);
    if(!choices.length)return open();
    menu(archive,"file",choices,selected(),v=>set(w,v))
   };
   for(const event of ["dragenter","dragover","dragleave","drop"])area.addEventListener(event,e=>{
    if(!Array.from(e.dataTransfer?.types||[]).includes("Files"))return;
    e.preventDefault();e.stopPropagation();
    if(event==="dragleave"&&area.contains(e.relatedTarget))return;
    area.classList.toggle("psx-over",event==="dragenter"||event==="dragover");
    if(event!=="drop")return;
    const input=native(),file=e.dataTransfer.files[0];
    if(!file||!(file.type.startsWith("image/")||/\.(png|webp|jpe?g|avif|gif|bmp)$/i.test(file.name))){caption.textContent="Choose an image";return}
    if(!input){original.classList.remove("psx-original");return}
    const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;
    input.dispatchEvent(new Event("change",{bubbles:true}))
   });
   mark(original,"original");
   continue
  }
  if(key==="additional"){
   const toggle=add(parent,el("button","more","More"));
   toggle.type="button";
   toggle.prepend(icon("tune"));toggle.append(icon("down"));
   toggle.style.order="10";
   toggle.setAttribute("aria-expanded","false");
   mark(row,"hidden");
   toggle.onclick=()=>{
    const open=row.classList.toggle("psx-hidden")===false;
    toggle.setAttribute("aria-expanded",String(open));
    if(open)row.scrollIntoView({block:"nearest"});
   };
   const b=add(head,el("button","clear"),head.lastElementChild);b.append(icon("close"));b.title="Clear additional prompt";b.setAttribute("aria-label",b.title);
   b.onclick=()=>{const area=row.querySelector("textarea");if(area){area.value="";area.dispatchEvent(new Event("input",{bubbles:true}));area.dispatchEvent(new Event("change",{bubbles:true}))}}
   continue
  }
  if(key==="reference_image"||head===original)continue;
  if(w.type==="toggle"){
   const seg=add(row,el("div","seg"));seg.setAttribute("role","group");seg.setAttribute("aria-label",label.textContent);
   for(const val of [false,true]){
    const b=el("button","part",val?"Yes":"No");b.onclick=()=>{set(w,val)};
    seg.append(b);watch(()=>Boolean(w.value),v=>b.setAttribute("aria-pressed",String(v===val)))
   }
   mark(original,"original");continue
  }
  if(w.type!=="combo"||!Array.isArray(w.options?.values))continue;
  const get=()=>w.value,choices=()=>w.options.values;
  if(key==="resolution"){
   mark(label,"original");label.hidden=true;
   add(head,el("span","format-label","Format"),label).style.cssText="font-size:12px;font-weight:550";
  }
  if(key==="details"){
   const node=host.subgraph.getNodeById(55),extra=node?.widgets?.find(w=>w.name==="extra_details");
   if(extra){
    const read=()=>{
     if(!w.value||w.value==="None")return [];
     let rest=[];try{rest=JSON.parse(extra.value||"[]")}catch{}
     return [...new Set([w.value,...(Array.isArray(rest)?rest:[])])].filter(v=>v!=="None"&&choices().includes(v))
    };
    const button=add(row,selectButton(key,label.textContent,read,choices,items=>{
     set(extra,items.length>1?JSON.stringify(items.slice(1)):"",node);
     set(w,items[0]||"None")
    }));
    watch(()=>JSON.stringify(read()),raw=>{
     const items=JSON.parse(raw),titles=items.map(v=>info(key,v).title);
     draw(button,key,items.length>1?items.length+" selected":items[0]||"None");
     if(items.length)button.title=titles.join(" · ")
    });mark(original,"original");continue
   }
  }
  const b=add(row,selectButton(key,key==="resolution"?"Format":label.textContent,get,choices,v=>set(w,v)));
  const angleNode=key==="pose"?host.subgraph.getNodeById(55):null;
  const angleWidget=angleNode?.widgets?.find(x=>x.name==="angle");
  if(angleWidget?.options?.values){
   const angle={options:angleWidget.options.values,get:()=>angleWidget.value||"None",set:v=>set(angleWidget,v,angleNode)};
   const frame=angleNode.widgets.find(x=>x.name==="framing");
   if(frame?.options?.values)angle.frame={options:frame.options.values,get:()=>frame.value||"None",set:v=>set(frame,v,angleNode)};
   b.onclick=()=>menu(b,key,Array.from(choices()),get(),v=>set(w,v),angle);
   watch(()=>JSON.stringify([get(),angle.get(),angle.frame?.get()]),()=>{
    draw(b,key,get());
    const parts=[angle.get(),angle.frame?.get()].filter(v=>v&&v!=="None").map(nice);
    if(parts.length){
     const text=[...(get()==="None"?[]:[b.title]),...parts].join(" · ");
     b.querySelector(".psx-value").textContent=text;b.title=text;b.setAttribute("aria-label","Pose · "+text)
    }
   })
  }else watch(get,v=>draw(b,key,v));
  mark(original,"original");

 }
 if(byKey.lora_file&&widget("lora"))watch(()=>!!widget("lora").value,v=>byKey.lora_file.classList.toggle("psx-hidden",!v));
 const hairNode=host.subgraph.getNodeById(55);
 const hairFields=["hair_type","hair_length","hair_color"].map(k=>hairNode?.widgets?.find(w=>w.name===k));
 if(byKey.environment&&hairFields.every(w=>w?.options?.values)){
  const row=add(parent,el("div","row"),byKey.environment.nextSibling);
  row.dataset.psx="hair";mark(row,"half");mark(byKey.environment,"half");
  const title=el("div","label","Hair");title.style.cssText="font-size:12px;font-weight:550;display:flex;align-items:center;min-height:20px";
  const b=el("button","select");b.dataset.field="Hair";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-expanded","false");row.append(title,b);
  const values=()=>hairFields.map(w=>w.value||"None");
  watch(()=>JSON.stringify(values()),()=>draw(b,"hair",values().filter(v=>v!=="None").map(nice).join(" · ")||"None"));
  b.onclick=()=>{
   const same=popup?.anchor===b;closeMenu();if(same)return;
   const box=el("div","popup"),abort=new AbortController();popup={anchor:b,box,abort};b.setAttribute("aria-expanded","true");
   box.setAttribute("role","dialog");box.setAttribute("aria-label","Hair");
   box.style.cssText="padding:14px;gap:11px;overflow:auto;color:var(--fp-ink);font-size:12px;color-scheme:inherit";
   const fields=hairFields.map((w,i)=>{
    const label=el("label","hairfield",["Type","Length","Color"][i]),s=document.createElement("select");
    s.style.cssText="display:block;width:100%;margin-top:5px;background:var(--fp-bg);color:inherit;border:1px solid var(--fp-line);border-radius:8px;padding:8px;font:inherit";
    for(const v of w.options.values)s.add(new Option(nice(v),v));
    s.value=values()[i];s.onchange=()=>set(w,s.value,hairNode);label.append(s);box.append(label);return s
   });
   const bar=el("div","hairbar"),clear=el("button","clearhair","Clear"),done=el("button","done","Done");
   bar.style.cssText="display:flex;justify-content:space-between";for(const btn of [clear,done])btn.style.cssText="padding:6px 12px;border-radius:7px";
   done.style.background="var(--fp-selected)";bar.append(clear,done);box.append(bar);
   clear.onclick=()=>fields.forEach((s,i)=>{s.value="None";set(hairFields[i],s.value,hairNode)});done.onclick=()=>closeMenu(true);
   document.body.append(box);
   function place(){const r=b.getBoundingClientRect(),width=Math.min(275,innerWidth-16);
    Object.assign(box.style,{width:width+"px",maxHeight:(innerHeight-16)+"px",left:Math.max(8,Math.min(r.right-width,innerWidth-width-8))+"px"});
    const h=box.offsetHeight;box.style.top=Math.max(8,r.bottom+h+6<innerHeight?r.bottom+5:r.top-h-5)+"px"}
   place();fields[0].focus({preventScroll:true});
   const opt={signal:abort.signal,capture:true};
   for(const event of ["focusin","pointerdown"])document.addEventListener(event,e=>{if(!box.contains(e.target)&&!b.contains(e.target))closeMenu()},opt);
   box.onkeydown=e=>{e.stopPropagation();if(e.key==="Escape")closeMenu(true)};
   window.addEventListener("resize",place,opt);document.addEventListener("scroll",place,opt)
  }
 }
 const sampler=host.subgraph.getNodeById(7),seed=sampler?.widgets?.find(w=>w.name==="seed"),mode=sampler?.widgets?.find(w=>w.name==="control_after_generate");
 if(seed&&mode&&sampler.type==="KSampler"&&Array.isArray(mode.options?.values)){
  const opts={randomize:"Random",fixed:"Fixed",increment:"Increment",decrement:"Decrement"};
  const block=add(parent,el("div","advanced"),rows.at(-1).nextSibling);
  const more=el("button","more","Seed · "+(opts[mode.value]||mode.value)),line=el("div","seed"),num=el("input","num");
  more.prepend(icon("tune"));more.append(icon("down"));more.setAttribute("aria-expanded","false");
  line.style.display="none";more.onclick=()=>{const open=line.style.display==="none";more.setAttribute("aria-expanded",String(open));line.style.display=open?"flex":"none";line.style.marginTop="6px"};
  const m=selectButton("seed","Seed",()=>opts[mode.value],()=>mode.options.values.map(v=>opts[v]||v),v=>set(mode,Object.keys(opts).find(k=>opts[k]===v)||v,sampler));
  num.setAttribute("aria-label","Seed value");num.inputMode="numeric";
  num.onchange=()=>{const v=Number(num.value);if(/^\d+$/.test(num.value)&&Number.isSafeInteger(v)&&v>=0&&v<=(seed.options?.max??Number.MAX_SAFE_INTEGER))set(seed,v,sampler);else num.value=seed.value};
  line.append(m,num);block.append(more,line);
  watch(()=>mode.value,v=>{draw(m,"seed",opts[v]||v);more.childNodes[1].textContent="Seed · "+(opts[v]||v);num.disabled=v==="randomize"});
  watch(()=>seed.value,v=>num.value=v)
 }
 refresh();return {host,rows,refresh,dispose,parent}
 }catch(err){dispose();throw err}
}
let ready=false,current,paused=false,scheduled=false,failed=false;
const selector='[data-testid="app-mode-widget-item"][data-widget-key]';
function reset(){current?.dispose();current=null}
function sync(){
 scheduled=false;
 if(!ready||failed)return;
 const rows=[...document.querySelectorAll(selector)];
 const host=app.graph?._nodes?.find(n=>n.subgraph?.name==="Portrait Studio"&&n.subgraph._nodes?.some(x=>x.type==="PortraitStudioPresets"));
 const list=host?rows.filter(x=>x.dataset.widgetKey.split(":").at(-2)===String(host.id)):[];
 if(current&&(current.host!==host||current.rows.length!==list.length||list.some((r,i)=>r!==current.rows[i])||!current.parent.isConnected))reset();
 if(!host||!list.length)return;
 try{
  if(paused){
   if(!current){const b=el("button","restore","Enable panel Portrait Studio");b.style.cssText="cursor:pointer;padding:6px;font-size:12px;color:inherit";list[0].before(b);b.onclick=()=>{paused=false;reset();schedule()};current={host,rows:list,parent:b.parentElement,dispose:()=>b.remove(),refresh:()=>{}}}
  }else if(!current&&list.every(x=>x.children.length>=2&&x.querySelector("[data-testid=builder-widget-label]")))current=mount(host,list);
  else current?.refresh()
 }catch(e){failed=true;reset();console.warn("Portrait Studio: using default panel",e)}
}
function schedule(){if(!scheduled&&!failed){scheduled=true;requestAnimationFrame(sync)}}
app.registerExtension({
 name:"PortraitStudioPresets.Panel",
 setup(){
  const css=document.createElement("link");css.rel="stylesheet";css.href=new URL("./facePanel.css",import.meta.url).href;
  css.onload=()=>{ready=true;
   const observer=new MutationObserver(changes=>{if(changes.some(c=>c.target.closest?.("[data-widget-key]")||[...c.addedNodes,...c.removedNodes].some(n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector)))))schedule()});
   observer.observe(document.body,{childList:true,subtree:true});schedule();
   setInterval(()=>{if(current&&!document.hidden)schedule()},600)
  };
  document.head.append(css)
 },afterConfigureGraph(){reset();schedule()}
});
