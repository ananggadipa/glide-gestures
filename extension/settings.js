(() => {
  "use strict";
  const G=Glide,$=id=>document.getElementById(id);
  let cfg=G.defaults();
  const sample={title:"Prinity product design",url:"https://example.com/products/stand?id=42",domain:"example.com",selection:"3D printed stand",date:"2026-12-21",time:"19:30"};
  const make=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;};
  function button(text,fn){const b=make("button",text);b.type="button";b.addEventListener("click",fn);return b;}
  function select(entries,val,fn){const e=make("select");for(const [id,label] of entries){const o=make("option",label);o.value=id;e.append(o);}e.value=val;e.addEventListener("change",()=>fn(e.value));return e;}
  function input(value,fn){const e=make("input");e.value=value;e.addEventListener("input",()=>fn(e.value));return e;}
  function announce(text){$("status").textContent=text;}
  function names(){return Object.entries(G.actions).concat(cfg.customs.map(a=>[a.id,"Custom: "+a.name]));}
  function refreshActions(){document.querySelectorAll("select.action").forEach(e=>{const v=e.value;e.replaceChildren();for(const [id,label] of names()){const o=make("option",label);o.value=id;e.append(o);}e.value=v;});}
  function modEntries(){return Array.from({length:16},(_,i)=>{const s=G.modifiers.filter((m,k)=>i&(1<<k)).join("+");return[s,s||"None"];});}
  function renderBindings(openIndex=-1){
    const body=$("bindings");body.replaceChildren();
    cfg.bindings.forEach((b,i)=>{
      const tr=make("tr"),td=()=>{const e=make("td");tr.append(e);return e;};
      const isDrag=()=>G.drag.includes(b.trigger);
      let refreshEditor;
      const trigger=select(Object.entries(G.triggers),b.trigger,v=>{
        const wasDrag=isDrag();b.trigger=v;if(!isDrag())b.path="";
        refreshEditor(!wasDrag&&isDrag());
      });
      td().append(trigger);td().append(select(modEntries(),b.mods,v=>b.mods=v));
      const box=make("div");box.className="gesture-editor";
      const display=make("button");display.type="button";display.className="gesture-display";
      display.setAttribute("aria-expanded","false");
      const sequence=make("span");sequence.className="arrow-sequence";
      const edit=make("span","Edit");edit.className="gesture-edit-label";
      display.append(sequence,edit);
      const immediate=make("span","No drag needed");immediate.className="subtle";
      const panel=make("div");panel.className="gesture-tools";panel.hidden=true;
      const pad=make("div");pad.className="direction-pad";
      let original="",stroke=null,expanded=false;
      const preview=(path=b.path)=>{
        sequence.replaceChildren();
        const dirs=G.arrows(path);
        if(!dirs){const empty=make("span","Choose directions");empty.className="gesture-empty";sequence.append(empty);}
        else for(const arrow of dirs){const chip=make("span",arrow);chip.className="direction-chip";chip.setAttribute("aria-hidden","true");sequence.append(chip);}
        display.setAttribute("aria-label",dirs?"Edit gesture "+[...dirs].join(" "):"Set gesture directions");
      };
      function setPath(path){
        b.path=G.normPath(path).slice(0,16);preview();
        undo.disabled=clear.disabled=!b.path;
      }
      function addDirection(dir){
        if(b.path.length>=16){announce("A gesture can have at most 16 directions.");return;}
        if(b.path.endsWith(dir)){announce("Change direction to continue the gesture.");return;}
        setPath(b.path+dir);
      }
      const dirNames={L:"Left",U:"Up",D:"Down",R:"Right"};
      for(const dir of ["L","U","D","R"]){
        const arrow=button(G.arrows(dir),()=>addDirection(dir));
        arrow.className="direction-button";
        arrow.title=arrow.textContent+" "+dirNames[dir];
        arrow.setAttribute("aria-label","Add "+dirNames[dir]+" direction");
        pad.append(arrow);
      }
      const undo=button("Undo",()=>setPath(b.path.slice(0,-1)));
      const clear=button("Clear",()=>setPath(""));
      const record=make("button","Draw");record.type="button";record.className="record";
      record.title="Hold and drag to record a gesture";
      record.addEventListener("pointerdown",e=>{
        if(e.button!==0)return;e.preventDefault();record.setPointerCapture(e.pointerId);
        original=b.path;stroke={x:e.clientX,y:e.clientY,path:""};record.textContent="Drawing";
      });
      record.addEventListener("pointermove",e=>{
        if(!stroke)return;G.step(stroke,e.clientX,e.clientY,cfg.threshold);preview(stroke.path.slice(0,16));
      });
      record.addEventListener("pointerup",e=>{
        if(!stroke)return;G.step(stroke,e.clientX,e.clientY,cfg.threshold);
        setPath(stroke.path||original);stroke=null;record.textContent="Draw";
      });
      record.addEventListener("pointercancel",()=>{stroke=null;preview(original);record.textContent="Draw";});
      const tools=make("div");tools.className="gesture-controls";tools.append(undo,clear,record);
      panel.append(pad,tools);box.append(display,panel,immediate);
      function show(open){expanded=open&&isDrag();panel.hidden=!expanded;display.setAttribute("aria-expanded",String(expanded));edit.textContent=expanded?"Done":"Edit";}
      refreshEditor=open=>{display.hidden=!isDrag();immediate.hidden=isDrag();setPath(b.path);show(open);};
      display.addEventListener("click",()=>show(!expanded));
      display.addEventListener("keydown",e=>{
        const dirs={ArrowLeft:"L",ArrowUp:"U",ArrowDown:"D",ArrowRight:"R"};
        if(dirs[e.key]){e.preventDefault();show(true);addDirection(dirs[e.key]);}
        else if(e.key==="Backspace"&&expanded){e.preventDefault();setPath(b.path.slice(0,-1));}
        else if(e.key==="Escape"&&expanded){e.preventDefault();show(false);}
      });
      refreshEditor(i===openIndex);
      td().append(box);
      const a=select(names(),b.action,v=>b.action=v);a.className="action";td().append(a);
      td().append(button("Delete",()=>{cfg.bindings.splice(i,1);renderBindings();}));body.append(tr);
    });
  }
  function labelled(text,control){const l=make("label",text);l.append(control);return l;}
  function renderCustoms(){
    const root=$("customs");root.replaceChildren();
    cfg.customs.forEach((a,i)=>{
      const card=make("div");card.className="card";const row=make("div");row.className="grid";
      const preview=make("div");preview.className="preview";
      const update=()=>{
        try{preview.textContent=a.type==="search"?G.searchURL(a.template,sample.selection):G.format(a.template,sample);}
        catch(e){preview.textContent=e.message;}
      };
      const name=input(a.name,v=>{a.name=v;refreshActions();});
      const active=select([["true","Foreground tab"],["false","Background tab"]],String(a.active),v=>a.active=v==="true");
      const activeLabel=labelled("Open in",active);
      const t=make("textarea");t.value=a.template;t.addEventListener("input",()=>{a.template=t.value;update();});
      const templateLabel=make("label"),templateTitle=make("span");templateLabel.append(templateTitle,t);
      const help=make("p");help.className="subtle";
      const previewTitle=make("p");
      const presets=select([["","Choose a search engine"],...G.searchPresets.map(([label,url])=>[url,label])],"",v=>{
        if(!v)return;
        const preset=G.searchPresets.find(([,url])=>url===v);
        if(a.name==="New action"||G.searchPresets.some(([label])=>a.name===label+" search")){
          a.name=preset[0]+" search";name.value=a.name;refreshActions();
        }
        a.template=v;t.value=v;update();
      });
      const presetLabel=labelled("Search preset",presets);
      function sync(){
        const search=a.type==="search";
        activeLabel.hidden=a.type==="copy";presetLabel.hidden=!search;
        templateTitle.textContent=search?"Search URL":"Template";
        t.placeholder=search?"https://www.google.com/search?q=%s":"[%title](%url)";
        help.textContent=search?"Use %s for highlighted text. Glide automatically URL-encodes the query. Choose a preset or enter your own search URL.":"Use the template placeholders above.";
        previewTitle.textContent=search?'Preview for selected text: “'+sample.selection+'”':"Preview using example page data";
        presets.value=G.searchPresets.some(([,url])=>url===a.template)?a.template:"";update();
      }
      t.addEventListener("input",()=>{presets.value=G.searchPresets.some(([,url])=>url===a.template)?a.template:"";});
      const type=select([["copy","Copy formatted text"],["open","Open URL"],["search","Custom search (selected text)"]],a.type,v=>{
        a.type=v;
        if(v==="search"){try{G.searchURL(a.template,sample.selection);}catch{a.template=G.searchPresets[0][1];t.value=a.template;}}
        sync();
      });
      row.append(labelled("Name",name),labelled("Action type",type),activeLabel,presetLabel);
      card.append(row,templateLabel,help,previewTitle,preview,
        button("Delete custom action",()=>{if(!confirm("Delete this action and any gestures assigned to it?"))return;cfg.customs.splice(i,1);cfg.bindings=cfg.bindings.filter(b=>b.action!==a.id);renderCustoms();renderBindings();}));
      sync();root.append(card);
    });
  }
  function applyTheme(theme){document.documentElement.dataset.theme=theme;$("theme").value=theme;}
  function render(){
    applyTheme(cfg.theme);$("trail").checked=cfg.trail;$("color").value=cfg.color;$("threshold").value=cfg.threshold;$("superDrag").checked=cfg.superDrag;$("excluded").value=cfg.excluded.join("\n");renderBindings();renderCustoms();
  }
  function collect(){return G.validate({...cfg,theme:$("theme").value,trail:$("trail").checked,color:$("color").value,threshold:Number($("threshold").value),superDrag:$("superDrag").checked,excluded:$("excluded").value.split(/\r?\n/)});}
  $("theme").onchange=()=>{cfg.theme=$("theme").value;applyTheme(cfg.theme);announce("Appearance preview. Save settings to keep it.");};
  $("addBinding").onclick=()=>{cfg.bindings.push({trigger:"right",mods:"",path:"",action:"copyURL"});renderBindings(cfg.bindings.length-1);};
  $("addCustom").onclick=()=>{cfg.customs.push({id:"custom:"+crypto.randomUUID(),name:"New action",type:"copy",template:"[%title](%url)",active:true});renderCustoms();refreshActions();};
  $("addSearch").onclick=()=>{
    cfg.customs.push({id:"custom:"+crypto.randomUUID(),name:"Google search",type:"search",template:G.searchPresets[0][1],active:true});
    renderCustoms();refreshActions();
  };
  $("save").onclick=async()=>{try{const v=collect();await chrome.storage.local.set({config:v});cfg=v;render();announce("Saved.");}catch(e){announce(e.message);}};
  $("reset").onclick=()=>{if(confirm("Replace the current draft with the screenshot preset?")){cfg=G.defaults();render();announce("Preset loaded. Save to apply.");}};
  $("export").onclick=()=>{try{const blob=new Blob([JSON.stringify(collect(),null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download="glide-settings.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);announce("Exported.");}catch(e){announce(e.message);}};
  $("import").onclick=()=>$("file").click();
  $("file").onchange=async()=>{try{const f=$("file").files[0];if(!f)return;if(f.size>1000000)throw Error("Settings file is too large.");cfg=G.validate(JSON.parse(await f.text()));render();announce("Imported. Save to apply.");}catch(e){announce(e.message);}finally{$("file").value="";}};
  chrome.storage.local.get("config").then(x=>{try{cfg=G.validate(x.config??G.defaults());}catch{cfg=G.defaults();announce("Invalid saved configuration; preset loaded.");}render();}).catch(e=>{render();announce(e.message);});
})();
