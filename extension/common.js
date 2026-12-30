(() => {
  "use strict";
  const triggers = {
    right:"Right drag", left:"Left drag", middle:"Middle drag",
    back:"Mouse 4 drag", forward:"Mouse 5 drag",
    wheelUp:"Wheel up", wheelDown:"Wheel down",
    rightWheelUp:"Right + wheel up", rightWheelDown:"Right + wheel down",
    leftWheelUp:"Left + wheel up", leftWheelDown:"Left + wheel down",
    rockerRL:"Hold right, click left", rockerLR:"Hold left, click right"
  };
  const drag = ["right","left","middle","back","forward"];
  const modifiers = ["Ctrl","Alt","Shift","Meta"];
  const actions = {
    prev:"Previous tab", next:"Next tab", copyURL:"Copy page URL",
    copyTitle:"Copy page title", copySelection:"Copy selected text",
    restore:"Reopen closed tab", top:"Scroll to top", bottom:"Scroll to bottom",
    up:"Scroll up", down:"Scroll down", reload:"Reload", hardReload:"Reload without cache",
    settings:"Open settings", close:"Close tab", closeOthers:"Close other unpinned tabs",
    closeRight:"Close unpinned tabs to the right", newTab:"New tab",
    newWindow:"New window", closeWindow:"Close window", back:"Back", forward:"Forward",
    duplicate:"Duplicate tab", pin:"Toggle pin", mute:"Toggle mute"
  };
  const defaults = () => ({
    version:1, theme:"system", trail:true, color:"#00a896", threshold:22, superDrag:true, excluded:[],
    customs:[{id:"custom:notion",name:"Notion",type:"copy",template:"[%title](%url)",active:true}],
    bindings:[
      ["L","prev"],["R","next"],["U","copyURL"],["D","custom:notion"],
      ["LU","restore"],["RD","bottom"],["RU","top"],["UD","reload"],
      ["RDLU","settings"],["RL","close"],["RLRL","closeOthers"],["RLR","closeRight"]
    ].map(([path,action])=>({trigger:"right",mods:"",path,action})).concat([
      {trigger:"rightWheelUp",mods:"",path:"",action:"top"},
      {trigger:"leftWheelDown",mods:"",path:"",action:"bottom"}
    ])
  });
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const normPath = v => String(v).toUpperCase().replace(/\u2190/g,"L").replace(/\u2192/g,"R").replace(/\u2191/g,"U").replace(/\u2193/g,"D").replace(/[\s,\u2013-]/g,"");
  const normMods = v => modifiers.filter(m=>String(v).split("+").includes(m)).join("+");
  const eventMods = e=>modifiers.filter(m=>({"Ctrl":e.ctrlKey,"Alt":e.altKey,"Shift":e.shiftKey,"Meta":e.metaKey})[m]).join("+");
  const key = b=>[b.trigger,b.mods,b.path].join("|");
  const arrows = s => s.replace(/[LRUD]/g,c=>({L:"\u2190",R:"\u2192",U:"\u2191",D:"\u2193"})[c]);
  function step(s,x,y,threshold) {
    const dx=x-s.x,dy=y-s.y;
    if(Math.hypot(dx,dy)<threshold) return;
    const dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?"R":"L"):(dy>0?"D":"U");
    s.x=x;s.y=y;
    if(s.path.slice(-1)!==dir) s.path+=dir;
  }
  function actionName(cfg,id) {return own(actions,id)?actions[id]:cfg.customs.find(a=>a.id===id)?.name||"Unassigned";}
  const encode=v=>{const s=String(v??"");try{return encodeURIComponent(s);}catch{return encodeURIComponent(s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,"\uFFFD"));}};
  function format(template,data) {
    const values={title:data.title,url:data.url,domain:data.domain,selection:data.selection,date:data.date,time:data.time,
      titleEncoded:encode(data.title),urlEncoded:encode(data.url),selectionEncoded:encode(data.selection)};
    return template.replace(/%(titleEncoded|urlEncoded|selectionEncoded|title|url|domain|selection|date|time)\b/g,(_,k)=>String(values[k]??""));
  }
  const searchPresets=[
    ["Google","https://www.google.com/search?q=%s"],
    ["Google Images","https://www.google.com/search?tbm=isch&q=%s"],
    ["Shopee Indonesia","https://shopee.co.id/search?keyword=%s"],
    ["Tokopedia","https://www.tokopedia.com/search?st=product&q=%s"],
    ["YouTube","https://www.youtube.com/results?search_query=%s"],
    ["DuckDuckGo","https://duckduckgo.com/?q=%s"],
    ["Bing","https://www.bing.com/search?q=%s"]
  ];
  function searchURL(template,selection) {
    const text=String(selection??"").trim();
    if(!text)throw Error("Highlight some text first.");
    const placeholder=/%(?:selectionEncoded|selection|query|s)\b/g;
    if(!template.match(placeholder))throw Error("Include %s in the search URL for highlighted text.");
    const authority=template.trim().match(/^https?:\/\/([^/?#]+)/i);
    if(!authority||authority[1].match(placeholder))throw Error("Use a fixed HTTP(S) website in the search URL.");
    let url;
    try{url=new URL(template.trim().replace(placeholder,()=>encode(text)));}catch{throw Error("Enter a valid HTTP(S) search URL.");}
    if(!["http:","https:"].includes(url.protocol)||url.username||url.password||!url.hostname)throw Error("Enter a valid HTTP(S) search URL without login credentials.");
    return url.href;
  }
  function validate(input) {
    if(!input || input.version!==1 || !Array.isArray(input.bindings) || !Array.isArray(input.customs)) throw Error("Invalid settings file.");
    const ids=new Set(Object.keys(actions));
    const customs=input.customs.map(a=>{
      if(!a || !/^custom:[a-zA-Z0-9_-]{1,80}$/.test(a.id) || ids.has(a.id)) throw Error("Invalid or duplicate custom action ID.");
      if(typeof a.name!=="string" || !a.name.trim() || a.name.length>120 || !["copy","open","search"].includes(a.type) ||
         typeof a.template!=="string" || !a.template.trim() || a.template.length>8000) throw Error("Complete every custom action name and template.");
      if(a.type==="search"){try{searchURL(a.template,"example search");}catch(e){throw Error(a.name.trim()+": "+e.message);}}
      ids.add(a.id);return {id:a.id,name:a.name.trim(),type:a.type,template:a.template,active:a.active!==false};
    });
    const used=new Set();
    const bindings=input.bindings.map(b=>{
      if(!b || !own(triggers,b.trigger) || !ids.has(b.action)) throw Error("Select a valid trigger and action.");
      const path=drag.includes(b.trigger)?normPath(b.path):"";
      if(drag.includes(b.trigger)&&(!/^[LRUD]{1,16}$/.test(path)||/(.)\1/.test(path))) throw Error("Draw 1–16 directions, changing direction at each turn.");
      const x={trigger:b.trigger,mods:normMods(b.mods),path,action:b.action};
      if(used.has(key(x))) throw Error("Duplicate gesture: "+triggers[x.trigger]+(x.mods?" + "+x.mods:"")+(x.path?" "+arrows(x.path):""));
      used.add(key(x));return x;
    });
    if(bindings.length>500||customs.length>200) throw Error("Too many settings.");
    const threshold=Number(input.threshold);
    if(!Number.isFinite(threshold)||threshold<8||threshold>80) throw Error("Sensitivity must be 8–80 pixels.");
    if(!/^#[0-9a-fA-F]{6}$/.test(input.color)) throw Error("Invalid trail color.");
    const excluded=Array.isArray(input.excluded)?input.excluded.map(s=>String(s).trim().toLowerCase()).filter(Boolean):[];
    if(excluded.some(s=>!/^[a-z0-9.-]+$/.test(s))) throw Error("Excluded sites must be hostnames without https:// or paths.");
    const theme=["system","light","dark"].includes(input.theme)?input.theme:"system";
    return {version:1,theme,trail:!!input.trail,color:input.color,threshold,superDrag:!!input.superDrag,excluded,bindings,customs};
  }
  globalThis.Glide={triggers,drag,modifiers,actions,defaults,normPath,normMods,eventMods,key,arrows,step,actionName,format,searchURL,searchPresets,validate};
})();
