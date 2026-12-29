(() => {
  "use strict";
  const G=Glide;
  const names=["left","middle","right","back","forward"], masks=[1,4,2,8,16];
  let cfg=null,s=null,held=0,consumed=false,overlay=null,blockContext=0,blockClick=0,lastWheel=0;
  function load(value){try{cfg=G.validate(value??G.defaults());}catch{cfg=G.defaults();}cancel();}
  chrome.storage.local.get("config").then(x=>load(x.config)).catch(()=>load());
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes.config)load(changes.config.newValue);});
  const enabled=()=>cfg&&!cfg.excluded.some(h=>location.hostname===h||location.hostname.endsWith("."+h));
  const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();};
  const listen=(type,fn)=>window.addEventListener(type,fn,{capture:true,passive:false});
  const binding=(trigger,mods,path)=>cfg.bindings.find(b=>b.trigger===trigger&&b.mods===mods&&b.path===path);
  const has=(trigger,mods)=>cfg.bindings.some(b=>b.trigger===trigger&&b.mods===mods);
  const element=e=>e.composedPath().find(x=>x instanceof Element)||document.documentElement;
  function cancel(){s=null;overlay?.remove();overlay=null;}
  function notice(message){
    const n=document.createElement("div");
    n.textContent=message;
    n.style.cssText="position:fixed;right:18px;bottom:18px;z-index:2147483647;pointer-events:none;background:#152a2b;color:white;padding:12px 17px;font:13px system-ui;border-radius:8px;max-width:380px;box-shadow:0 4px 16px #0004";
    document.documentElement.append(n);setTimeout(()=>n.remove(),1700);
  }
  function selectedText(){
    const el=document.activeElement;
    if(el?.tagName==="TEXTAREA"||el?.tagName==="INPUT"){
      if(el.type==="password")return "";
      if(typeof el.selectionStart==="number"&&typeof el.selectionEnd==="number")return el.value.slice(el.selectionStart,el.selectionEnd);
    }
    return String(getSelection()||"");
  }
  function data(selection){
    const d=new Date(),pad=n=>String(n).padStart(2,"0");
    return {title:document.title,url:location.href,domain:location.hostname,selection:selection??selectedText(),
      date:d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate()),time:pad(d.getHours())+":"+pad(d.getMinutes())};
  }
  async function copy(text){
    try{if(navigator.clipboard){await navigator.clipboard.writeText(text);return;}}catch{}
    const focus=document.activeElement,sel=getSelection(),ranges=[];
    if(sel)for(let i=0;i<sel.rangeCount;i++)ranges.push(sel.getRangeAt(i).cloneRange());
    const a=document.createElement("textarea");a.value=text;a.style.cssText="position:fixed;left:-9999px;top:0";
    document.documentElement.append(a);a.select();
    let ok=false;try{ok=document.execCommand("copy");}finally{a.remove();focus?.focus?.({preventScroll:true});}
    if(sel){sel.removeAllRanges();ranges.forEach(r=>sel.addRange(r));}
    if(!ok)throw Error("Clipboard write was blocked.");
  }
  function scroll(action,target){
    let el=target;
    while(el&&el!==document.body&&el!==document.documentElement){
      if(el.scrollHeight>el.clientHeight+2&&/auto|scroll/.test(getComputedStyle(el).overflowY))break;
      el=el.parentElement;
    }
    if(!el||el===document.body||el===document.documentElement)el=document.scrollingElement||document.documentElement;
    if(action==="top"||action==="bottom")el.scrollTo({top:action==="top"?0:el.scrollHeight,behavior:"smooth"});
    else el.scrollBy({top:(action==="up"?-1:1)*el.clientHeight*.85,behavior:"smooth"});
  }
  async function send(action,extra={}){
    const r=await chrome.runtime.sendMessage({kind:"glide-action",action,...extra});
    if(!r?.ok)throw Error(r?.error||"Action could not be completed.");
  }
  async function perform(id,st){
    try{
      const ctx=data(st?.selection);
      if(["top","bottom","up","down"].includes(id)){scroll(id,st?.target||document.documentElement);return;}
      if(["copyURL","copyTitle","copySelection"].includes(id)){
        await copy({copyURL:ctx.url,copyTitle:ctx.title,copySelection:ctx.selection}[id]);notice("Copied");return;
      }
      const a=cfg.customs.find(x=>x.id===id);
      if(a){if(a.type==="search"){await send("open",{url:G.searchURL(a.template,ctx.selection),active:a.active});return;}const value=G.format(a.template,ctx);if(a.type==="copy"){await copy(value);notice("Copied: "+a.name);}else await send("open",{url:value,active:a.active});return;}
      await send(id);
    }catch(e){notice(e.message||String(e));}
  }
  function candidate(e,target){
    if(target.closest("input,textarea,select,[contenteditable]:not([contenteditable=false])"))return null;
    const sel=getSelection();
    if(sel&&!sel.isCollapsed&&sel.rangeCount){
      for(const r of sel.getRangeAt(0).getClientRects())if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)return {type:"text",text:String(sel)};
    }
    const a=target.closest("a[href]");if(a)return{type:"link",url:a.href,text:(a.innerText||a.textContent||a.href).trim()};
    const img=target.closest("img");if(img)return{type:"image",url:img.currentSrc||img.src};
    return null;
  }
  function customSearchBinding(st){
    if(st.candidate?.type!=="text")return null;
    const b=binding(st.trigger,st.mods,st.path);
    return b&&cfg.customs.some(a=>a.id===b.action&&a.type==="search")?b:null;
  }
  function superAction(st){
    const c=st.candidate,p=st.path;
    if(c.type==="text")return p==="R"?["search",true]:p==="L"?["search",false]:p==="D"?["copyText"]:null;
    if(p==="R"||p==="L")return ["open",p==="R"];
    if(c.type==="link"&&p==="LDR")return ["copyText"];
    if((c.type==="link"&&p==="RDL")||(c.type==="image"&&p==="D"))return ["copyURL"];
    return null;
  }
  async function performSuper(st){
    try{const a=superAction(st),c=st.candidate;if(!a)return;
      if(a[0]==="copyURL"||a[0]==="copyText"){await copy(a[0]==="copyURL"?c.url:c.text);notice("Copied");}
      else if(a[0]==="search")await send("search",{text:c.text,active:a[1]});
      else await send("open",{url:c.url,active:a[1]});
    }catch(e){notice(e.message||String(e));}
  }
  function draw(st){
    if(!cfg.trail)return;
    if(!overlay){
      overlay=document.createElement("canvas");overlay.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;pointer-events:none";
      document.documentElement.append(overlay);
    }
    if(overlay.width!==innerWidth||overlay.height!==innerHeight){overlay.width=innerWidth;overlay.height=innerHeight;}
    const c=overlay.getContext("2d");c.clearRect(0,0,innerWidth,innerHeight);
    c.beginPath();st.points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=4;c.lineCap="round";c.lineJoin="round";c.strokeStyle=cfg.color;c.stroke();
    const b=binding(st.trigger,st.mods,st.path),sa=st.candidate?superAction(st):null;
    const label=G.arrows(st.path)+"   "+(customSearchBinding(st)?G.actionName(cfg,b.action):st.candidate?(sa?sa[0]:"Super Drag"):b?G.actionName(cfg,b.action):"");
    c.font="bold 16px system-ui";c.fillStyle="#152a2b";c.fillRect(12,12,Math.min(innerWidth-24,c.measureText(label).width+24),36);
    c.fillStyle="#fff";c.fillText(label,24,35,Math.max(10,innerWidth-48));
  }
  function suppress(){blockContext=Date.now()+500;blockClick=Date.now()+500;}
  listen("mousedown",e=>{
    if(!e.isTrusted||!enabled())return;
    held=e.buttons;
    if(e.buttons===3){
      const b=binding(e.button===0?"rockerRL":"rockerLR",G.eventMods(e),"");
      if(b){const selection=s?.selection??selectedText();cancel();consumed=true;suppress();stop(e);perform(b.action,{target:element(e),selection});return;}
    }
    if(e.buttons!==masks[e.button]){cancel();return;}
    cancel();consumed=false;blockContext=0;blockClick=0;
    const trigger=names[e.button],mods=G.eventMods(e),target=element(e);
    if(!trigger)return;
    const c=trigger==="left"&&!mods&&cfg.superDrag?candidate(e,target):null;
    if(!c&&!has(trigger,mods))return;
    s={button:e.button,trigger,mods,target,candidate:c,selection:c?.type==="text"?c.text:selectedText(),x:e.clientX,y:e.clientY,path:"",points:[[e.clientX,e.clientY]]};
    if(trigger==="middle")e.preventDefault();
  });
  listen("mousemove",e=>{
    if(!s||!e.isTrusted)return;
    if(!(e.buttons&masks[s.button])){cancel();return;}
    G.step(s,e.clientX,e.clientY,cfg.threshold);
    s.points.push([e.clientX,e.clientY]);if(s.points.length>600)s.points.shift();
    if(s.path){stop(e);draw(s);}
  });
  listen("mouseup",e=>{
    if(!e.isTrusted)return;
    held=e.buttons;
    if(consumed){stop(e);suppress();if(!held)consumed=false;return;}
    if(!s||s.button!==e.button)return;
    const st=s;G.step(st,e.clientX,e.clientY,cfg.threshold);cancel();
    if(!st.path)return;
    stop(e);suppress();
    const search=customSearchBinding(st);if(search){perform(search.action,st);return;}
    if(st.candidate){performSuper(st);return;}
    const b=binding(st.trigger,st.mods,st.path);if(b)perform(b.action,st);
  });
  listen("contextmenu",e=>{if((s?.button===2&&s.path)||Date.now()<blockContext)stop(e);});
  for(const type of ["click","auxclick"])listen(type,e=>{if(Date.now()<blockClick)stop(e);});
  listen("dragstart",e=>{if(s?.button===0)stop(e);});
  listen("wheel",e=>{
    if(!e.isTrusted||!enabled()||!e.deltaY)return;
    const buttons=e.buttons||held;
    const direction=e.deltaY<0?"Up":"Down";
    const trigger=(buttons===2?"rightWheel":buttons===1?"leftWheel":buttons===0?"wheel":null);
    if(!trigger)return;
    const b=binding(trigger+direction,G.eventMods(e),"");
    if(!b)return;
    const selection=s?.selection??selectedText();stop(e);cancel();if(buttons){consumed=true;suppress();}
    const now=Date.now();if(now-lastWheel<350){lastWheel=now;return;}lastWheel=now;
    perform(b.action,{target:element(e),selection});
  });
  listen("keydown",e=>{if(e.key==="Escape"&&s){cancel();stop(e);}});
  listen("blur",()=>{cancel();held=0;consumed=false;});
  listen("mouseout",e=>{if(!e.relatedTarget){cancel();held=0;consumed=false;}});
})();
