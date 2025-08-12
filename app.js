
async function getJSON(path){ const res = await fetch(path); return res.json(); }

function el(html){ const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

// HOME
async function loadPromos(){
  const promos = [
    {title:"Nouveaux maillots", img:"assets/logos/GM.svg"},
    {title:"Showmatch ce week‑end", img:"assets/logos/VIT.svg"},
    {title:"Bracket spécial fans", img:"assets/logos/KC.svg"},
  ];
  const wrap = document.getElementById('promos');
  wrap.innerHTML = '';
  promos.forEach(p => {
    const node = el(`<div class="tile" style="background-image:linear-gradient(to top, rgba(0,0,0,.6), transparent), url('${p.img}'); background-size:cover;">
      <div class="title">${p.title}</div>
    </div>`);
    wrap.appendChild(node);
  });
}

async function loadFeaturedMatches(){
  const teams = await getJSON('data/teams.json');
  const idMap = Object.fromEntries(teams.map(t=>[t.id,t]));
  // sample matches
  const matches = [
    {a:"GM", b:"VIT", time:"Jeu 14 août — 20:00", tag:"VALORANT"},
    {a:"KC", b:"BDS", time:"Sam 16 août — 18:30", tag:"RLCS"},
    {a:"FUR", b:"DIG", time:"Dim 17 août — 21:00", tag:"Showmatch"}
  ];
  const list = document.getElementById('featured-matches');
  list.innerHTML = '';
  matches.forEach(m => {
    const A = idMap[m.a], B = idMap[m.b];
    const card = el(`<div class="card p">
      <div class="row">
        <div class="logo"><img src="${A.logo}" width="40" height="40" alt="${A.name}"></div>
        <div style="font-weight:800">${A.name}</div>
        <div class="pill">vs</div>
        <div style="font-weight:800">${B.name}</div>
        <div class="logo"><img src="${B.logo}" width="40" height="40" alt="${B.name}"></div>
        <div style="margin-left:auto" class="muted">${m.time}</div>
      </div>
      <div class="pills" style="margin-top:8px"><span class="pill">${m.tag}</span></div>
    </div>`);
    list.appendChild(card);
  });
}

async function loadTeamsPreview(){
  const teams = await getJSON('data/teams.json');
  const list = document.getElementById('home-teams');
  list.innerHTML = '';
  teams.slice(0,6).forEach(t => {
    const card = el(`<div class="card team-card">
      <div class="logo"><img src="${t.logo}" width="40" height="40" alt="${t.name}"></div>
      <div class="info">
        <div class="name">${t.name}</div>
        <div class="bio">Clique pour en savoir plus → <a class="btn" style="padding:6px 10px;font-size:.85rem" href="teams.html">Équipes</a></div>
      </div>
    </div>`);
    list.appendChild(card);
  });
}

// TEAMS
async function loadTeamsList(){
  const teams = await getJSON('data/teams.json');
  const list = document.getElementById('teams-list');
  list.innerHTML = '';
  teams.forEach(t => {
    const card = el(`<div class="card team-card">
      <div class="logo"><img src="${t.logo}" width="40" height="40" alt="${t.name}"></div>
      <div class="info">
        <div class="name">${t.name}</div>
        <div class="bio">${t.bio}</div>
      </div>
    </div>`);
    list.appendChild(card);
  });
}

// BRACKET
let BRACKET_TEAMS = [];
async function initBracketPage(){
  const teams = await getJSON('data/teams.json');
  BRACKET_TEAMS = teams;
  const area = document.getElementById('team-selectors');
  area.innerHTML = '';
  teams.forEach(t => {
    const id = `chk-${t.id}`;
    const box = el(`<label class="pill" style="display:flex;align-items:center;gap:6px">
      <input type="checkbox" id="${id}" data-id="${t.id}">
      <img src="${t.logo}" width="16" height="16" /> ${t.name}
    </label>`);
    area.appendChild(box);
  });
  // preselect first 8
  teams.slice(0,8).forEach(t => {
    const chk = document.querySelector(`#chk-${t.id}`);
    if(chk) chk.checked = true;
  });
  renderBracket();
  area.addEventListener('change', () => {
    const selected = Array.from(area.querySelectorAll('input[type=checkbox]:checked'));
    if(selected.length > 8){
      // uncheck the last one checked
      const last = selected.pop();
      last.checked = false;
      alert('Sélectionne au maximum 8 équipes.');
    }
    renderBracket();
  });
}

function getSelectedTeams(){
  const ids = Array.from(document.querySelectorAll('#team-selectors input[type=checkbox]'))
    .filter(i=>i.checked).map(i=>i.dataset.id);
  return BRACKET_TEAMS.filter(t=>ids.includes(t.id)).slice(0,8);
}

function randomizeSeeds(){
  const selected = getSelectedTeams();
  for(let i=selected.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [selected[i],selected[j]] = [selected[j],selected[i]];
  }
  // apply randomized order by re-checking in that order
  const ids = selected.map(t=>t.id);
  document.querySelectorAll('#team-selectors input').forEach(i=>i.checked=false);
  ids.forEach(id => document.querySelector(`#chk-${id}`).checked = true);
  renderBracket();
}

function renderBracket(){
  const container = document.getElementById('bracket');
  const sel = getSelectedTeams();
  container.innerHTML = '';
  if(sel.length < 8){
    container.innerHTML = '<div class="muted">Sélectionne 8 équipes pour afficher le bracket.</div>';
    return;
  }
  // Round 1 pairs: (0,1) (2,3) (4,5) (6,7)
  const rounds = [
    sel.map((t,i)=>({team:t, index:i})).reduce((acc, _, i, arr)=>{
      if(i%2===0) acc.push([arr[i].team, arr[i+1].team]); return acc;
    }, []),
    [null, null],
    [null],
    [null],
  ];

  const state = { r1: rounds[0].map(pair=>({a:pair[0], b:pair[1], w:null})), r2:[{w:null},{w:null}], r3:[{w:null}], champion:null };

  function draw(){
    container.innerHTML='';
    // R1
    const r1 = el('<div class="round"></div>');
    state.r1.forEach((m,mi)=>{
      const card = el('<div class="match"></div>');
      const s1 = el(`<div class="slot ${m.w===m.a?'winner':''}"><img src="${m.a.logo}" width="20" height="20"> ${m.a.name}</div>`);
      const s2 = el(`<div class="slot ${m.w===m.b?'winner':''}"><img src="${m.b.logo}" width="20" height="20"> ${m.b.name}</div>`);
      s1.onclick=()=>{m.w=m.a; propagate(); draw();};
      s2.onclick=()=>{m.w=m.b; propagate(); draw();};
      card.append(s1,s2); r1.appendChild(card);
    });
    container.appendChild(r1);
    // R2
    const r2 = el('<div class="round"></div>');
    for(let i=0;i<2;i++){
      const srcA = state.r1[i*2].w, srcB = state.r1[i*2+1].w;
      const card = el('<div class="match"></div>');
      const s1 = el(`<div class="slot ${state.r2[i].w===srcA?'winner':''}">${srcA?`<img src="${srcA.logo}" width="20" height="20"> ${srcA.name}`:'—'}</div>`);
      const s2 = el(`<div class="slot ${state.r2[i].w===srcB?'winner':''}">${srcB?`<img src="${srcB.logo}" width="20" height="20"> ${srcB.name}`:'—'}</div>`);
      s1.onclick=()=>{ if(srcA){ state.r2[i].w=srcA; propagate(); draw(); } };
      s2.onclick=()=>{ if(srcB){ state.r2[i].w=srcB; propagate(); draw(); } };
      card.append(s1,s2); r2.appendChild(card);
    }
    container.appendChild(r2);
    // Final
    const r3 = el('<div class="round"></div>');
    const fA = state.r2[0].w, fB = state.r2[1].w;
    const fcard = el('<div class="match"></div>');
    const fs1 = el(`<div class="slot ${state.r3[0].w===fA?'winner':''}">${fA?`<img src="${fA.logo}" width="20" height="20"> ${fA.name}`:'—'}</div>`);
    const fs2 = el(`<div class="slot ${state.r3[0].w===fB?'winner':''}">${fB?`<img src="${fB.logo}" width="20" height="20"> ${fB.name}`:'—'}</div>`);
    fs1.onclick=()=>{ if(fA){ state.r3[0].w=fA; propagate(); draw(); } };
    fs2.onclick=()=>{ if(fB){ state.r3[0].w=fB; propagate(); draw(); } };
    fcard.append(fs1,fs2);
    r3.appendChild(fcard);
    container.appendChild(r3);
    // Champion
    const r4 = el('<div class="round"></div>');
    const champ = state.r3[0].w;
    const champCard = el('<div class="match"></div>');
    champCard.appendChild(el(`<div class="slot" style="justify-content:center;font-weight:800">${champ?`🏆 ${champ.name}`:'🏆 Vainqueur'}</div>`));
    r4.appendChild(champCard);
    container.appendChild(r4);
  }

  function propagate(){
    // reset downstream when sources change
    for(let i=0;i<2;i++){
      const srcA = state.r1[i*2].w, srcB = state.r1[i*2+1].w;
      if(state.r2[i].w && state.r2[i].w!==srcA && state.r2[i].w!==srcB) state.r2[i].w=null;
    }
    const fA = state.r2[0].w, fB = state.r2[1].w;
    if(state.r3[0].w && state.r3[0].w!==fA && state.r3[0].w!==fB) state.r3[0].w=null;
  }

  draw();
}
