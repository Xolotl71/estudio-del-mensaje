const DB="estudio-del-mensaje-v1";
let db;
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains("messages")){const s=d.createObjectStore("messages",{keyPath:"id"});s.createIndex("title","title");}};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function allMessages(){return new Promise((res,rej)=>{const r=db.transaction("messages").objectStore("messages").getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function putMessage(m){return new Promise((res,rej)=>{const r=db.transaction("messages","readwrite").objectStore("messages").put(m);r.onsuccess=()=>res();r.onerror=()=>rej(r.error);});}
function notify(t){const n=document.getElementById("notice");n.textContent=t;n.style.display="block";setTimeout(()=>n.style.display="none",3200);}
function showTab(id){document.querySelectorAll(".panel").forEach(x=>x.classList.add("hidden"));document.getElementById(id).classList.remove("hidden");document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));if(id==="library")renderLibrary();if(id==="home")refreshStats();}
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
function parseText(raw){
 const lines=raw.replace(/\r/g,"").split("\n");
 const head=lines.find(x=>/^\s*\d{2,4}-\d{4}\s*[-–—]/.test(x))||"";
 const match=head.match(/^\s*(\d{2,4}-\d{4})\s*[-–—]\s*(.*)$/);
 const id=match?match[1]:"";const title=match?match[2].trim():"Mensaje sin identificar";
 const body=lines.filter((x,i)=>i!==lines.indexOf(head));
 const paras=[];let current=null;
 for(const line of body){
   const m=line.match(/^\s*(\d{1,4})\s+([\s\S]*)$/);
   if(m){if(current)paras.push(current);current={number:Number(m[1]),text:m[2].trim()};}
   else if(current){current.text+=(current.text?"\n":"")+line;}
 }
 if(current)paras.push(current);
 return {id,title,paras};
}
async function importRaw(raw){
 const parsed=parseText(raw);if(!parsed.paras.length)throw Error("No se detectaron párrafos numerados. Comprueba que cada párrafo comienza con su número.");
 const key=parsed.id||("manual-"+Date.now());let existing=await new Promise(r=>{const q=db.transaction("messages").objectStore("messages").get(key);q.onsuccess=()=>r(q.result);});
 const msg=existing||{id:key,title:parsed.title,paragraphs:[],favorite:false,createdAt:Date.now()};
 if(parsed.id&&msg.title==="Mensaje sin identificar")msg.title=parsed.title;
 let added=0,continued=0,unchanged=0;
 for(const p of parsed.paras){const idx=msg.paragraphs.findIndex(x=>x.number===p.number);if(idx<0){msg.paragraphs.push(p);added++;}else{const old=msg.paragraphs[idx].text;if(p.text===old||old.startsWith(p.text)){unchanged++;}else if(p.text.startsWith(old)){msg.paragraphs[idx].text=p.text;continued++;}else if(!old.includes(p.text)){msg.paragraphs[idx].text=old+"\n"+p.text;continued++;}else unchanged++;}}
 msg.paragraphs.sort((a,b)=>a.number-b.number);msg.updatedAt=Date.now();await putMessage(msg);
 return {key,added,continued,unchanged,total:msg.paragraphs.length,title:msg.title};
}
document.getElementById("importBtn").onclick=async()=>{const raw=document.getElementById("raw").value.trim();if(!raw)return notify("Pega primero el texto del mensaje.");try{const r=await importRaw(raw);document.getElementById("importResult").innerHTML=`<b class="success">Importación guardada</b><br>${esc(r.title)} (${esc(r.key)})<br>${r.added} párrafos nuevos · ${r.continued} continuaciones · ${r.unchanged} sin cambios · ${r.total} párrafos en total.`;document.getElementById("raw").value="";refreshStats();}catch(e){document.getElementById("importResult").textContent=e.message;}};
document.getElementById("clearBtn").onclick=()=>{document.getElementById("raw").value="";document.getElementById("importResult").textContent="";};
document.getElementById("txtFile").onchange=async e=>{const f=e.target.files[0];if(f){document.getElementById("raw").value=await f.text();notify("Archivo cargado. Revisa el texto y pulsa importar.");}};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function renderLibrary(){const q=(document.getElementById("libFilter").value||"").toLowerCase();const ms=(await allMessages()).filter(m=>(m.id+" "+m.title).toLowerCase().includes(q)).sort((a,b)=>a.id.localeCompare(b.id));const el=document.getElementById("libraryList");el.innerHTML=ms.length?ms.map(m=>`<div class="item"><div class="row"><div><h3>${esc(m.id)} · ${esc(m.title)}</h3><small>${m.paragraphs.length} párrafos</small></div><button onclick="openReader('${esc(m.id)}')">Abrir</button></div></div>`).join(""):'<p class="muted">Todavía no hay mensajes. Utiliza Importar para añadir el primero.</p>';refreshStats();}
document.getElementById("libFilter").oninput=renderLibrary;
async function refreshStats(){const ms=await allMessages();document.getElementById("count").textContent=ms.length;document.getElementById("pcount").textContent=ms.reduce((n,m)=>n+m.paragraphs.length,0);}
async function openReader(id){const m=(await allMessages()).find(x=>x.id===id);if(!m)return;document.getElementById("readerContent").innerHTML=`<h2>${esc(m.id)} · ${esc(m.title)}</h2><p><button class="secondary" onclick="toggleFavorite('${esc(id)}')">${m.favorite?"★ En favoritos":"☆ Añadir a favoritos"}</button></p>`+m.paragraphs.map(p=>`<div class="paragraph" id="p${p.number}"><strong>${p.number}</strong><div>${esc(p.text)}</div></div>`).join("");showTab("reader");}
async function toggleFavorite(id){const m=(await allMessages()).find(x=>x.id===id);if(m){m.favorite=!m.favorite;await putMessage(m);openReader(id);}}
document.getElementById("query").oninput=async e=>{const q=e.target.value.trim().toLowerCase();const out=document.getElementById("searchResults");if(q.length<2){out.innerHTML='<p class="muted">Escribe al menos dos caracteres.</p>';return;}const ms=await allMessages();let hits=[];for(const m of ms)for(const p of m.paragraphs)if(p.text.toLowerCase().includes(q)||m.title.toLowerCase().includes(q))hits.push({m,p});out.innerHTML=hits.length?hits.slice(0,100).map(h=>`<div class="item"><h3>${esc(h.m.id)} · ${esc(h.m.title)} · Párrafo ${h.p.number}</h3><p>${esc(h.p.text.slice(0,360))}${h.p.text.length>360?"…":""}</p><button class="secondary" onclick="openReader('${esc(h.m.id)}')">Abrir mensaje</button></div>`).join(""):`<p class="muted">No se encontraron coincidencias.</p>`;};
(async()=>{db=await openDB();await refreshStats();if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});})();
