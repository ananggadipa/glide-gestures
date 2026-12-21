"use strict";
chrome.action.onClicked.addListener(()=>chrome.runtime.openOptionsPage());
function safeURL(value) {
  const u=new URL(value);
  if(!["http:","https:"].includes(u.protocol)) throw Error("Only HTTP and HTTPS URLs can be opened.");
  return u.href;
}
async function run(m,tab) {
  const id=tab.id,w=tab.windowId;
  switch(m.action) {
    case "prev": case "next": {
      const t=(await chrome.tabs.query({windowId:w})).sort((a,b)=>a.index-b.index);
      const i=t.findIndex(x=>x.id===id); if(i<0||!t.length)return;
      return chrome.tabs.update(t[(i+(m.action==="prev"?-1:1)+t.length)%t.length].id,{active:true});
    }
    case "restore":return chrome.sessions.restore();
    case "close":return chrome.tabs.remove(id);
    case "closeOthers":case "closeRight":{
      const t=(await chrome.tabs.query({windowId:w})).filter(x=>x.id!==id&&!x.pinned&&(m.action==="closeOthers"||x.index>tab.index)).map(x=>x.id);
      if(t.length)return chrome.tabs.remove(t);return;
    }
    case "reload":return chrome.tabs.reload(id);
    case "hardReload":return chrome.tabs.reload(id,{bypassCache:true});
    case "back":return chrome.tabs.goBack(id);
    case "forward":return chrome.tabs.goForward(id);
    case "newTab":return chrome.tabs.create({windowId:w,index:tab.index+1});
    case "duplicate":return chrome.tabs.duplicate(id);
    case "pin":return chrome.tabs.update(id,{pinned:!tab.pinned});
    case "mute":return chrome.tabs.update(id,{muted:!tab.mutedInfo?.muted});
    case "newWindow":return chrome.windows.create();
    case "closeWindow":return chrome.windows.remove(w);
    case "settings":return chrome.runtime.openOptionsPage();
    case "open":return chrome.tabs.create({windowId:w,index:tab.index+1,url:safeURL(m.url),active:m.active!==false});
    case "search":{
      const text=String(m.text??"").trim().slice(0,5000);
      if(!text)return;
      const t=await chrome.tabs.create({windowId:w,index:tab.index+1,active:m.active!==false});
      return chrome.search.query({text,tabId:t.id});
    }
    default:throw Error("Unsupported action.");
  }
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  if(!m||m.kind!=="glide-action"||sender.id!==chrome.runtime.id||!Number.isInteger(sender.tab?.id))return;
  run(m,sender.tab).then(()=>reply({ok:true}),e=>reply({ok:false,error:e.message||String(e)}));
  return true;
});