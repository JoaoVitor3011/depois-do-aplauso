"use strict";
const scenes = {
  flor: {
    object: "Rosa", label: "Minha flor", title: "Qual flor é a sua cara?",
    prompt: "Na peça, procura-se uma rosa. Mas, se eu fosse procurar a sua flor favorita, qual eu deveria trazer?",
    options: ["Rosa", "Girassol", "Tulipa", "Margarida", "Orquídea", "Flores do campo", "Prefiro um bilhete"],
    other: "Outra flor", hint: "Escreva o nome da sua flor"
  },
  cor: {
    object: "Fita", label: "Minha cor", title: "De que cor vai a fita?",
    prompt: "Vou amarrar seu bilhete com uma fita. Qual é sua cor favorita? Vale até me contar o tom certinho.",
    options: ["Vermelho", "Rosa", "Lilás", "Azul", "Verde", "Amarelo", "Preto", "Branco"],
    colors: ["#d65c5f","#eba1bc","#b299d6","#7bace0","#7baf8d","#edc66f","#202129","#eee9db"],
    other: "Outra cor", hint: "Pode até dizer o tom exato"
  },
  chocolate: {
    object: "Bombom", label: "Meu chocolate", title: "Qual bombom desaparece?",
    prompt: "Imagina uma caixinha aberta no camarim. Qual chocolate eu preciso guardar pra você antes que alguém pegue? kkkkk",
    options: ["Ao leite", "Meio amargo", "Branco", "Bem amargo", "Recheado", "Não curto chocolate"],
    other: "Tenho outro favorito", hint: "Pode ser um tipo, recheio ou marca"
  },
  bis: {
    object: "Ingresso", label: "Meu próximo bis", title: "A gente estica pra onde?",
    prompt: "Da última vez, o cinema rendeu um terraço. Se você escolher a nossa próxima cena, o que está no ingresso?",
    options: ["Café com meu guia em Patrocínio", "Mais uma conversa no terraço", "Cinema, eu escolho o filme", "Um lanche depois da peça", "A gente decide na hora"],
    other: "Tive outra ideia", hint: "Qual seria a sua cena?"
  }
};
const ids = Object.keys(scenes);
const game = document.getElementById("game");
const cover = document.getElementById("cover");
const instructions = document.getElementById("instructions");
const storageKey = "teatro-de-bolso-v1";
let state, openCards = [], locked = false, editing = false, timer;

function el(tag, cls, value) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value !== undefined) node.textContent = value;
  return node;
}
function button(text, cls, run) {
  const b = el("button", cls, text);
  b.type = "button";
  b.addEventListener("click", run);
  return b;
}
function art(key) {
  const c = el("canvas");
  c.width = c.height = 128;
  c.setAttribute("aria-hidden","true");
  const ctx = c.getContext("2d");
  ctx.scale(2,2);
  ctx.lineCap = ctx.lineJoin = "round";
  function shape(path, fill, stroke, width = 1.5) {
    const p = new Path2D(path);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(p); }
  }
  const ink = "#583437", red = "#ae3a50", coral = "#ed887b", gold = "#d5a051", green = "#4e7059";
  if(key === "flor") {
    shape("M36 28 Q28 41 31 57",null,green,3);
    shape("M30 48 Q17 48 14 37 Q26 36 30 48 M31 42 Q34 30 48 33 Q43 43 31 42",green,"#425746");
    shape("M32 33 Q20 29 19 20 Q18 14 24 14 Q24 7 32 10 Q38 4 41 11 Q49 10 47 18 Q49 28 36 33Z",red,ink);
    shape("M20 17 Q25 13 34 21 Q29 12 35 11 Q42 11 42 16 Q33 16 32 27 Q26 19 20 17Z",coral,ink,1);
    shape("M33 29 Q35 21 45 18",null,"#f3ac91",1.5);
  } else if(key === "cor") {
    shape("M28 32 Q22 28 11 20 L10 9 Q25 8 32 27 Q38 11 53 12 L54 22 Q47 30 36 32 L48 46 L39 44 L35 52 L30 34 L24 55 L20 48 L12 49Z","#ad556e",ink);
    shape("M29 29 Q19 21 13 16 Q23 17 29 29 M35 28 Q42 21 49 18 Q43 26 35 28",coral,ink,1);
    shape("M27 27 Q32 24 36 29 L35 35 L28 36Z","#e49a98",ink);
  } else if(key === "chocolate") {
    shape("M18 30 L5 19 L5 34 L9 37 L5 44 L20 39 M44 28 L57 19 L55 30 L60 33 L55 43 L44 37",gold,ink);
    shape("M19 24 Q28 16 41 22 Q49 26 47 36 Q45 45 33 46 Q20 46 16 37 Q14 30 19 24Z","#86484a",ink);
    shape("M20 25 Q27 28 25 41 M30 21 Q39 31 33 44 M40 23 Q44 32 40 40",null,coral,2.5);
    shape("M7 25 L15 31 M8 39 L15 35 M48 31 L54 25 M49 35 L54 38",null,ink,1);
  } else {
    ctx.translate(32,32);ctx.rotate(-.3);ctx.translate(-32,-32);
    shape("M7 18 H57 V27 Q50 32 57 37 V46 H7 V37 Q14 32 7 27Z",gold,ink,2);
    shape("M13 22 H38 V42 H13 M43 22 V25 M43 28 V31 M43 34 V37 M43 40 V42",null,ink);
    shape("M25 25 L27 30 L32 31 L28 34 L29 39 L25 36 L21 39 L22 34 L18 31 L23 30Z",red,ink,1);
  }
  return c;
}
function fresh() {
  const deck = [...ids, ...ids];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [deck[i],deck[j]] = [deck[j],deck[i]];
  }
  return {deck, answers:{}, scene:null};
}
function persist() {
  try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}
function restore() {
  try {
    const s = JSON.parse(sessionStorage.getItem(storageKey));
    if (!s || !Array.isArray(s.deck) || s.deck.length !== 8 || !ids.every(id=>s.deck.filter(k=>k===id).length===2)) return;
    if (!s.answers || typeof s.answers!=="object" || !Object.entries(s.answers).every(([k,a])=>ids.includes(k) && typeof a?.value==="string" && typeof a?.pick==="string" && typeof a?.detail==="string")) return;
    if (s.scene !== null && !ids.includes(s.scene)) return;
    return s;
  } catch {}
}
function sceneHeader(kicker, title, prompt) {
  cover.hidden = true; game.hidden = false;
  game.replaceChildren();
  const section = el("div","scene-enter");
  const label = el("p","eyebrow");
  const line = el("span","line");
  label.append(line,document.createTextNode(kicker));
  const h = el("h2","",title);
  h.id = "sceneTitle";h.tabIndex = -1;
  section.append(label,h,el("p","sub",prompt));
  game.append(section);
  h.focus({preventScroll:true});
  window.scrollTo(0,0);
  return section;
}
function start() {
  clearTimeout(timer);state = fresh();editing = false;
  persist();showBoard();
}
function showBoard() {
  clearTimeout(timer);openCards = [];locked = false;
  const count = Object.keys(state.answers).length;
  if (count === ids.length) { showTicket(); return; }
  const s = sceneHeader("Jogo da memória","Encontre os pares.","Vire duas cartas. Cada par guarda uma escolha sua.");
  const progress = el("div","progress");
  for (let i=0;i<ids.length;i++) progress.append(el("i",i<count?"lit":""));
  progress.append(el("span","",count+" de 4 pares"));
  const board = el("div","deck");
  const note = el("p","board-note","Escolha a primeira carta.");
  note.setAttribute("aria-live","polite");
  s.append(progress,board,note);
  state.deck.forEach((key,index)=>{
    const card = button("","memory",()=>flip(card,key,index,board,note));
    if (state.answers[key]) reveal(card,key,index,true);
    else hide(card,index);
    board.append(card);
  });
}
function hide(card,index) {
  card.className = "memory";card.disabled = false;
  card.setAttribute("aria-label","Carta "+(index+1)+", virada para baixo");
  const back = el("span","sigil");back.setAttribute("aria-hidden","true");back.append(el("i","","✦"));
  card.replaceChildren(back);
}
function reveal(card,key,index,solved) {
  card.className = "memory "+(solved?"solved":"open");
  card.disabled = solved;
  card.setAttribute("aria-label","Carta "+(index+1)+", "+scenes[key].object+(solved?", par encontrado":""));
  card.replaceChildren(art(key),el("span","caption",scenes[key].object));
}
function flip(card,key,index,board,note) {
  if (locked || state.answers[key] || openCards.includes(index)) return;
  reveal(card,key,index,false);openCards.push(index);
  if (openCards.length===1) { note.textContent = scenes[key].object+". Agora escolha outra carta."; return; }
  locked = true;
  const [a,b] = openCards;
  if (state.deck[a]===key) {
    note.textContent = "Par de "+scenes[key].object.toLowerCase()+" encontrado!";
    state.scene = key;persist();
    timer=setTimeout(()=>showChoice(key),620);
  } else {
    note.textContent = scenes[state.deck[a]].object+" e "+scenes[key].object.toLowerCase()+". Tente outro par.";
    timer=setTimeout(()=>{
      hide(board.children[a],a);hide(board.children[b],b);
      openCards=[];locked=false;
    },1150);
  }
}
function showChoice(key) {
  const item = scenes[key], prior = state.answers[key];
  const s = sceneHeader(editing?"Revisar bilhete":"Par encontrado · "+item.object,item.title,item.prompt);
  s.classList.add("scene-box");
  const illustration = el("div","object");
  illustration.append(art(key));s.insertBefore(illustration,s.querySelector("h2"));
  const opts = el("div","options");
  opts.setAttribute("role","group");opts.setAttribute("aria-label",item.title);
  const label = el("label","custom-label");
  const input = el("input");
  input.type="text";input.maxLength=90;input.autocomplete="off";
  const labelText = el("span");
  label.append(labelText,input);
  let pick = prior?.pick || "";
  function update() {
    Array.from(opts.children).forEach((btn,i)=>{
      const active = choices[i]===pick;
      btn.classList.toggle("selected",active);btn.setAttribute("aria-pressed",String(active));
    });
    const custom = pick===item.other;
    const detail = key==="chocolate" && pick && pick!=="Não curto chocolate" && !custom;
    label.hidden = !(custom||detail);
    labelText.textContent = custom?item.hint:"Algum recheio ou marca em especial? (opcional)";
    next.disabled = !pick || (custom && !input.value.trim());
  }
  const choices = [...item.options,item.other];
  choices.forEach((choice,i)=>{
    const btn=button("","option",()=>{
      if (pick!==choice && (pick===item.other || choice===item.other || choice==="Não curto chocolate")) input.value="";
      pick=choice;update();
      if (pick===item.other) input.focus();
    });
    const color = item.colors?.[i];
    const dot = el("span",color?"swatch":"dot");dot.setAttribute("aria-hidden","true");
    if(color) dot.style.background=color;
    btn.append(dot,document.createTextNode(choice));opts.append(btn);
  });
  if(prior) input.value=prior.detail;
  const finalPair = Object.keys(state.answers).length===3 && !prior;
  const next = button(editing?"Salvar no bilhete":finalPair?"Abrir meu bilhete":"Guardar minha escolha","primary",()=>{
    const detail = label.hidden?"":input.value.trim();
    if (!pick || (pick===item.other && !detail)) return;
    const value = pick===item.other?detail:detail?pick+" · "+detail:pick;
    state.answers[key]={pick,detail,value};state.scene=null;persist();
    if(editing){editing=false;showTicket();} else showBoard();
  });
  input.addEventListener("input",update);
  const actions=el("div","actions");actions.append(next);
  if(editing) actions.append(button("Cancelar","text-btn",()=>{editing=false;showTicket();}));
  s.append(opts,label,actions);update();
}
function showTicket() {
  const s = sceneHeader("Depois do aplauso","Esse bis é seu, Tati.","Quando você entrar em cena, já sabe quem vai estar procurando você na plateia. Boa peça! ♡");
  const paper=el("div","paper"), list=el("dl");
  paper.append(el("p","paper-title","Meu bilhete de saída"),list);
  ids.forEach(key=>{
    const row=el("div");
    row.append(el("dt","",scenes[key].label),el("dd","",state.answers[key].value));list.append(row);
  });
  const signature=el("label","custom-label","Sua assinatura (opcional)");
  const name=el("input");name.maxLength=50;name.autocomplete="off";
  name.placeholder="Seu nome ou apelido";name.value=state.name||"";
  name.addEventListener("input",()=>{state.name=name.value;persist();});
  signature.append(name);signature.style.maxWidth="545px";signature.style.marginInline="auto";
  const actions=el("div","actions");
  const feedback=el("p","final-note");
  feedback.setAttribute("aria-live","polite");
  const again=button("Jogar de novo","text-btn",start);
  if(state.sent) {
    paper.append(el("p","paper-sign",state.name?.trim()||"Com carinho ♡"));
    feedback.textContent="Bilhete entregue! Suas quatro escolhas chegaram ao meu painel. Até a peça ♡";
    actions.append(again);s.append(paper,feedback,actions);return;
  }
  const revise=button("Revisar escolhas","text-btn",showReview);
  const send=button("Finalizar e enviar","primary",async()=>{
    if(send.disabled) return;
    if(!state.pending) {
      state.name=name.value.trim();
      state.pending={id:Date.now()+"-"+crypto.randomUUID(),name:state.name,
        answers:Object.fromEntries(ids.map(key=>[key,state.answers[key].value]))};
      persist();
    }
    send.disabled=true;name.disabled=true;revise.disabled=true;
    feedback.textContent="Entregando seu bilhete…";
    const timeout=new AbortController();
    const deadline=setTimeout(()=>timeout.abort(),15000);
    try {
      const response=await fetch(bilhetesEndpoint,{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify(state.pending),signal:timeout.signal,credentials:"omit",referrerPolicy:"no-referrer"});
      if(!response.ok || (await response.json()).received!==true) throw Error("delivery");
      state.sent=true;delete state.pending;persist();showTicket();
    } catch {
      feedback.textContent="Ainda não consegui confirmar a entrega. Suas escolhas estão aqui. Confira a conexão e tente de novo.";
      send.textContent="Tentar entregar de novo";send.disabled=false;
    } finally { clearTimeout(deadline); }
  });
  if(state.pending){name.disabled=true;revise.disabled=true;send.textContent="Tentar entregar de novo";}
  feedback.textContent="Ao finalizar, você me envia as quatro escolhas deste bilhete.";
  actions.append(send,revise);
  s.append(paper,signature,feedback,actions);
}
function showReview() {
  const s=sceneHeader("Bilhete de saída","Mudar uma pista","Escolha o detalhe que você quer trocar.");
  s.classList.add("scene-box");
  const opts=el("div","options");
  ids.forEach(key=>opts.append(button(scenes[key].label,"option",()=>{editing=true;showChoice(key);})));
  s.append(opts,button("Voltar ao bilhete","text-btn replay",showTicket));
}
function enterGame() {
  if (!state) { start(); return; }
  if (state.scene) showChoice(state.scene);
  else showBoard();
}
function openCurtains(event) {
  const trigger=event.currentTarget;
  if (trigger.disabled) return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches) {enterGame();return;}
  trigger.disabled=true;
  const ticket=cover.querySelector(".ticket");
  const stage=ticket.querySelector(".art");
  const bounds=stage.getBoundingClientRect();
  const width=document.documentElement.clientWidth, height=window.innerHeight;
  const scale=Math.min(width*.79/stage.offsetWidth,height*.64/stage.offsetHeight,2.65);
  const duration=2050;
  ticket.style.setProperty("--stage-x",Math.round(width/2-bounds.left-bounds.width/2)+"px");
  // The ticket scales about its midpoint. Keep the illustrated stage centered after the stub falls.
  ticket.style.setProperty("--stage-y",Math.round(height/2-bounds.top-bounds.height/2+(scale-1)*(ticket.offsetHeight-stage.offsetHeight)/2)+"px");
  ticket.style.setProperty("--stage-scale",String(scale));
  document.body.style.setProperty("--scene-time",duration+"ms");
  document.body.classList.add("stage-transition");
  ticket.classList.add("detaching");
  let fallback;
  function finish() {
    if (!trigger.disabled) return;
    clearTimeout(fallback);
    ticket.removeEventListener("animationend",onEnd);
    motion.removeEventListener("change",onMotion);
    enterGame();
    ticket.classList.remove("detaching");
    document.body.classList.remove("stage-transition");
    trigger.disabled=false;
  }
  function onEnd(e){if(e.target===ticket && e.animationName==="stage-focus")finish();}
  function onMotion(e){if(e.matches)finish();}
  ticket.addEventListener("animationend",onEnd);
  motion.addEventListener("change",onMotion);
  fallback=setTimeout(finish,duration+140);
}
document.getElementById("start").addEventListener("click",openCurtains);
document.getElementById("help").addEventListener("click",()=>instructions.showModal());
document.getElementById("closeHelp").addEventListener("click",()=>instructions.close());
state = restore();
const entryUrl=new URL(location.href);
if(entryUrl.searchParams.get("cena")==="abertura"){
  entryUrl.searchParams.delete("cena");
  history.replaceState(null,"",entryUrl);
}else if(state) enterGame();
