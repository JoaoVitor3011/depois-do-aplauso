"use strict";
const sessionKey="teatro-bolso-leitura";
const statusLine=document.getElementById("status");
const refresh=document.getElementById("refresh");
const older=document.getElementById("older");
const tickets=document.getElementById("tickets");
const labels={flor:"Flor favorita",cor:"Cor favorita",chocolate:"Chocolate",bis:"Próximo encontro"};
let key=location.hash.slice(1), cursor=null, loading=false, authorized=true;
const seen=new Map();
if(key){
  if(/^[a-f0-9]{64}$/.test(key)){
    try{sessionStorage.setItem(sessionKey,key);}catch{}
  }
  history.replaceState(null,"",location.pathname+location.search);
}else{
  try{key=sessionStorage.getItem(sessionKey);}catch{}
}
function element(tag,text,cls=""){
  const result=document.createElement(tag);result.className=cls;result.textContent=text;return result;
}
function render(){
  const records=[...seen.values()].sort((a,b)=>b.received.localeCompare(a.received));
  const fragment=document.createDocumentFragment();
  for(const row of records){
    const card=element("article","","paper");
    const stamp=new Date(row.received).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short",timeZone:"America/Sao_Paulo"});
    card.append(element("h3",row.name,"paper-title"),element("p",stamp+" · horário de Brasília"));
    const dl=element("dl","");
    for(const [k,label] of Object.entries(labels)){
      const line=element("div","");line.append(element("dt",label),element("dd",row.answers[k]));dl.append(line);
    }
    card.append(dl);fragment.append(card);
  }
  tickets.replaceChildren(fragment);
  statusLine.textContent=records.length?"Atualizado às "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})+". Novos bilhetes aparecem aqui.":"Aguardando o primeiro bilhete. Quando alguém finalizar o jogo e enviar, as escolhas aparecem aqui.";
}
async function load(append=false){
  if(!key || loading || !authorized) return;
  loading=true;refresh.disabled=true;older.disabled=true;
  const deadline=new AbortController(), timer=setTimeout(()=>deadline.abort(),12000);
  try {
    const requestUrl=new URL(bilhetesEndpoint);
    if(append && cursor)requestUrl.searchParams.set("cursor",cursor);
    const response=await fetch(requestUrl,{headers:{"X-Bilhete-Key":key},cache:"no-store",credentials:"omit",signal:deadline.signal});
    if(response.status===403){
      authorized=false;key="";seen.clear();tickets.replaceChildren();refresh.hidden=true;older.hidden=true;
      try{sessionStorage.removeItem(sessionKey);}catch{}
      statusLine.textContent="Para ver os bilhetes, abra o link privado completo.";return;
    }
    if(!response.ok)throw Error("lookup");
    const result=await response.json();
    if(!Array.isArray(result.tickets))throw Error("lookup");
    if(!append)seen.clear();
    for(const row of result.tickets)seen.set(row.id,row);
    cursor=result.cursor;older.hidden=!cursor;render();
  } catch {
    statusLine.textContent="Não consegui atualizar os bilhetes agora. Confira sua conexão e toque em Atualizar agora.";
  } finally {
    clearTimeout(timer);loading=false;refresh.disabled=false;older.disabled=false;
  }
}
if(!key || !/^[a-f0-9]{64}$/.test(key)){
  statusLine.textContent="Para ver os bilhetes, abra o link privado completo.";
}else{
  refresh.hidden=false;refresh.addEventListener("click",()=>load());
  older.addEventListener("click",()=>load(true));
  load();
  setInterval(()=>{if(!document.hidden)load();},15000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)load();});
}
