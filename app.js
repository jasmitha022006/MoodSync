/* MoodSync – emotion based music recommender (client-side, no backend) */
const MOODS = {
  happy:{e:'😄',c:'#fbbf24',d:'Feeling bright and cheerful – here are feel-good tracks.'},
  sad:{e:'😢',c:'#60a5fa',d:'A heavy heart – songs that understand, and gently lift.'},
  calm:{e:'😌',c:'#34d399',d:'Peaceful and relaxed – slow, soothing sounds.'},
  energetic:{e:'🔥',c:'#f97316',d:'Full of energy – high-tempo tracks to keep you moving.'},
  angry:{e:'😠',c:'#ef4444',d:'Frustrated – loud, intense tracks to release the tension.'},
  romantic:{e:'😍',c:'#ec4899',d:'Feeling the love – warm melodies for the heart.'},
  focused:{e:'🎯',c:'#8b5cf6',d:'Time to concentrate – distraction-free background music.'},
  anxious:{e:'😰',c:'#14b8a6',d:'Stressed or worried – reassuring songs to ease your mind.'}
};

/* Emotion lexicon: word stems per mood */
const LEX = {
  happy:['happ','joy','glad','cheer','great','awesome','good','wonderful','amazing','excellent','smile','fun','celebrat','win','won','proud','delight','😄','😊','😁','🙂'],
  sad:['sad','cry','depress','lonely','alone','miss','hurt','heartbr','down','unhappy','upset','grief','lost','tear','disappoint','low','😢','😭','☹','😞'],
  calm:['calm','relax','peace','chill','quiet','serene','rest','sleep','tranquil','easy','slow','😌','🧘'],
  energetic:['energ','excit','pump','hype','party','dance','active','workout','gym','thrill','motivat','run','power','🔥','💪','🤩'],
  angry:['angry','anger','mad','furious','annoy','irritat','hate','rage','frustrat','fight','pissed','😠','😡','🤬'],
  romantic:['love','romant','crush','kiss','date','darling','sweet','heart','beloved','miss you','❤','😍','🥰','💕'],
  focused:['focus','study','concentrat','work','exam','coding','code','assignment','project','read','homework','deadline','📚','💻'],
  anxious:['anxi','worr','nervous','stress','panic','afraid','scared','tense','overthink','fear','pressure','restless','😰','😟','😨']
};
const OPP = {happy:'sad',sad:'happy',calm:'anxious',anxious:'calm',angry:'calm',energetic:'calm',romantic:'sad',focused:'calm'};
const NEG = ['not','no','never',"don't","dont","isn't","isnt","wasn't","wasnt","cant","can't","cannot","hardly"];
const BOOST = ['very','so','really','extremely','super','too','totally','absolutely'];

/* Song dataset: Title | Artist | Language | Energy(1-5) */
const SONGS = {
  happy:['Happy|Pharrell Williams|English|4','Can\'t Stop the Feeling!|Justin Timberlake|English|4','Uptown Funk|Mark Ronson ft. Bruno Mars|English|5','Butta Bomma|Armaan Malik|Telugu|4','Badtameez Dil|Benny Dayal|Hindi|5','Good as Hell|Lizzo|English|4'],
  sad:['Someone Like You|Adele|English|1','Fix You|Coldplay|English|2','Let Her Go|Passenger|English|2','Channa Mereya|Arijit Singh|Hindi|2','Tum Hi Ho|Arijit Singh|Hindi|2','Hello|Adele|English|2'],
  calm:['Weightless|Marconi Union|Instrumental|1','Clair de Lune|Claude Debussy|Instrumental|1','River Flows in You|Yiruma|Instrumental|1','Kun Faya Kun|A. R. Rahman|Hindi|2','Holocene|Bon Iver|English|1','Samajavaragamana|Sid Sriram|Telugu|2'],
  energetic:['Believer|Imagine Dragons|English|5','Eye of the Tiger|Survivor|English|5','Lose Yourself|Eminem|English|5','Naatu Naatu|Rahul Sipligunj, Kaala Bhairava|Telugu|5','Zinda|Siddharth Mahadevan|Hindi|5','Dhoom Machale|Sunidhi Chauhan|Hindi|5'],
  angry:['Given Up|Linkin Park|English|5','Numb|Linkin Park|English|4','Killing in the Name|Rage Against the Machine|English|5','Bulls on Parade|Rage Against the Machine|English|5','Break Stuff|Limp Bizkit|English|5'],
  romantic:['Perfect|Ed Sheeran|English|2','Thinking Out Loud|Ed Sheeran|English|2','Tum Se Hi|Mohit Chauhan|Hindi|2','Kesariya|Arijit Singh|Hindi|3','Inkem Inkem Inkem Kaavale|Sid Sriram|Telugu|3','Samajavaragamana|Sid Sriram|Telugu|2'],
  focused:['Experience|Ludovico Einaudi|Instrumental|2','Nuvole Bianche|Ludovico Einaudi|Instrumental|1','Time|Hans Zimmer|Instrumental|3','Comptine d\'un autre été|Yann Tiersen|Instrumental|2','Strobe|deadmau5|Instrumental|3'],
  anxious:['Three Little Birds|Bob Marley|English|2','Here Comes the Sun|The Beatles|English|3','Let It Be|The Beatles|English|2','Don\'t Worry Be Happy|Bobby McFerrin|English|3','Weightless|Marconi Union|Instrumental|1','Lean on Me|Bill Withers|English|3']
};
const parse = s => { const [t,a,l,en] = s.split('|'); return {title:t,artist:a,lang:l,energy:+en}; };

const $ = id => document.getElementById(id);
let current = null;

/* ---------- Emotion detection ---------- */
function detect(text){
  const scores = Object.fromEntries(Object.keys(MOODS).map(m => [m,0]));
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}'’]+|[^\s\p{L}\p{N}]/gu) || [];
  tokens.forEach((tok,i) => {
    for (const m in LEX){
      if (!LEX[m].some(w => tok.startsWith(w))) continue;
      let w = 1;
      const prev = tokens.slice(Math.max(0,i-3),i);
      if (prev.some(p => BOOST.includes(p))) w = 1.5;
      const target = prev.some(p => NEG.includes(p)) ? OPP[m] : m;
      scores[target] += w;
    }
  });
  const total = Object.values(scores).reduce((a,b)=>a+b,0);
  if (!total) return null;
  const top = Object.entries(scores).sort((a,b)=>b[1]-a[1])[0][0];
  const pct = Object.fromEntries(Object.entries(scores).map(([m,v]) => [m, Math.round(v/total*100)]));
  return {mood:top, pct};
}

/* ---------- Rendering ---------- */
function bars(el, data){
  el.innerHTML = Object.entries(data).sort((a,b)=>b[1]-a[1]).filter(([,v])=>v>0)
    .map(([m,v]) => `<div class="bar"><span>${MOODS[m].e} ${m}</span><div><i style="width:${v}%;background:${MOODS[m].c}"></i></div><span>${v}%</span></div>`).join('');
}
function showMood(mood, pct, save=true, text=''){
  current = mood;
  const m = MOODS[mood];
  document.documentElement.style.setProperty('--accent', m.c);
  $('emoji').textContent = m.e;
  $('moodName').textContent = mood[0].toUpperCase()+mood.slice(1);
  $('moodDesc').textContent = m.d;
  bars($('bars'), pct || {[mood]:100});
  $('result').classList.remove('hidden');
  if (save) addHistory(mood, text);
  renderSongs();
  $('result').scrollIntoView({behavior:'smooth'});
}
function renderSongs(){
  if (!current) return;
  const lang = $('lang').value, en = $('energy').value, view = $('view').value;
  let list = SONGS[current].map(parse);
  if (view === 'fav') list = Object.values(SONGS).flat().map(parse).filter(s => favs().includes(key(s)));
  list = list.filter(s => (lang==='all' || s.lang===lang) &&
    (en==='any' || (en==='low'&&s.energy<=2) || (en==='mid'&&s.energy===3) || (en==='high'&&s.energy>=4)));
  const seen = new Set(); list = list.filter(s => !seen.has(key(s)) && seen.add(key(s)));
  $('songs').innerHTML = list.length ? list.map(s => {
    const q = encodeURIComponent(s.title+' '+s.artist);
    return `<li class="song"><div><b>${s.title}</b><small>${s.artist} · ${s.lang} · Energy ${s.energy}/5</small></div>
      <div class="act"><a target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${q}">▶ YouTube</a>
      <a target="_blank" rel="noopener" href="https://open.spotify.com/search/${q}">Spotify</a>
      <button class="fav" data-k="${key(s)}">${favs().includes(key(s))?'❤️':'🤍'}</button></div></li>`;
  }).join('') : '<li class="song"><small>No songs match these filters.</small></li>';
}

/* ---------- Storage (history + favourites) ---------- */
const key = s => s.title+' – '+s.artist;
const load = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const favs = () => load('ms_favs', []);
function addHistory(mood, text){
  const h = load('ms_hist', []); h.unshift({mood, text:text.slice(0,60), t:new Date().toLocaleString()});
  save('ms_hist', h.slice(0,50)); renderHistory();
}
function renderHistory(){
  const h = load('ms_hist', []);
  const counts = {}; h.forEach(x => counts[x.mood] = (counts[x.mood]||0)+1);
  const pct = Object.fromEntries(Object.entries(counts).map(([m,v]) => [m, Math.round(v/h.length*100)]));
  bars($('stats'), pct);
  $('log').innerHTML = h.length ? h.slice(0,8).map(x => `<li><span>${MOODS[x.mood].e} ${x.mood}${x.text?' – “'+x.text.replace(/</g,'&lt;')+'”':''}</span><span>${x.t}</span></li>`).join('')
    : '<li>No moods logged yet. Detect your first mood above!</li>';
}

/* ---------- Events ---------- */
$('chips').innerHTML = Object.entries(MOODS).map(([k,m]) => `<button class="chip" data-m="${k}">${m.e} ${k}</button>`).join('');
$('chips').onclick = e => { const b = e.target.closest('[data-m]'); if (b) showMood(b.dataset.m, null, true, 'picked manually'); };
$('analyze').onclick = () => {
  const text = $('text').value.trim();
  if (!text) { $('text').focus(); return; }
  const r = detect(text);
  if (!r) { alert("Couldn't read a clear emotion from that. Try more descriptive words, or pick a mood below."); return; }
  showMood(r.mood, r.pct, true, text);
};
['lang','energy','view'].forEach(id => $(id).onchange = renderSongs);
$('songs').onclick = e => {
  const b = e.target.closest('.fav'); if (!b) return;
  let f = favs(); f = f.includes(b.dataset.k) ? f.filter(x => x!==b.dataset.k) : [...f, b.dataset.k];
  save('ms_favs', f); renderSongs();
};
$('clear').onclick = () => { save('ms_hist', []); renderHistory(); };
renderHistory();
