(function(){
'use strict';
var BOOK = window.BOOK, LESSONS = BOOK.lessons;
var KEY = 'prep1_state_v1';
var S = load();
function load(){
  try{ var s = JSON.parse(localStorage.getItem(KEY)); if(s && s.lessons) return s; }catch(e){}
  return {points:0, lessons:{}, cards:{}, weakest:{}, muted:false};
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function L(id){ for(var i=0;i<LESSONS.length;i++){ if(LESSONS[i].id===id) return LESSONS[i]; } return null; }
function st(id){ if(!S.lessons[id]) S.lessons[id]={done:false, score:null, best:0, stars:0, sections:[], writing:[], cardsKnown:0}; return S.lessons[id]; }
function el(tag, cls, html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function ar(d){ return String(d).replace(/[0-9]/g, function(x){ return '٠١٢٣٤٥٦٧٨٩'[x]; }); }
function toast(msg){ var t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._t); t._t=setTimeout(function(){ t.classList.remove('show'); },2400); }
function level(){ return Math.floor(S.points/200)+1; }
function stars(n,total){ if(n>=total) return 3; if(n>=total-1) return 2; if(n>=Math.ceil(total*0.6)) return 1; return 0; }
function starsHtml(n){ var s=''; for(var i=0;i<3;i++) s += i<n ? '★' : '☆'; return '<span class="stars">'+s+'</span>'; }
function doneCount(){ return LESSONS.filter(function(l){ return st(l.id).done; }).length; }
function weakestTop(){ var a=Object.keys(S.weakest).map(function(k){ return {t:k,n:S.weakest[k]}; }); a.sort(function(x,y){ return y.n-x.n; }); return a.slice(0,3); }

/* ---------- sounds ---------- */
var sndCache = {};
function playSnd(name){
  if(S.muted) return;
  try{
    if(!sndCache[name]){ sndCache[name] = new Audio('audio/'+name+'.mp3'); sndCache[name].preload='auto'; }
    var a = sndCache[name]; a.currentTime = 0; a.volume = 0.55; a.play().catch(function(){});
  }catch(e){}
}
function muteBtn(){
  return '<button class="mute" id="muteBtn" aria-label="الصوت">'+(S.muted?'🔇':'🔊')+'</button>';
}
function wireMute(){
  var b = document.getElementById('muteBtn');
  if(!b) return;
  b.onclick = function(){ S.muted = !S.muted; save(); b.textContent = S.muted?'🔇':'🔊'; toast(S.muted?'الصوت اتقفل':'الصوت اتفتح'); };
}
function hud(){
  document.getElementById('hud').innerHTML =
    '<span class="chip">المستوى <b>'+ar(level())+'</b></span>'+
    '<span class="chip"><b>'+ar(S.points)+'</b> نقطة</span>'+muteBtn();
  wireMute();
}

/* ---------- diagrams ---------- */
var AFR = "M55.3 54.1 L55.3 53.4 L55.3 53.2 L55.3 49.1 L61.8 46.5 L65.8 45.9 L69.0 45.0 L70.6 43.2 L75.2 41.9 L75.4 39.3 L77.7 39.0 L79.5 37.7 L84.8 37.1 L85.5 35.7 L84.4 35.0 L83.1 31.3 L82.8 29.2 L81.3 26.9 L85.2 25.0 L89.5 24.4 L92.0 22.9 L95.9 21.9 L102.6 21.3 L109.3 21.0 L111.3 21.5 L115.0 20.1 L119.3 20.1 L120.9 20.9 L123.7 20.7 L122.9 22.5 L123.5 25.8 L122.6 28.7 L120.1 30.7 L120.5 33.3 L123.7 35.4 L123.8 36.2 L126.2 37.6 L127.9 43.9 L129.2 47.0 L129.4 48.6 L128.7 51.5 L129.0 53.1 L128.5 55.0 L128.9 57.2 L127.3 58.7 L129.6 61.2 L129.8 62.7 L131.2 64.7 L133.1 64.0 L136.2 65.7 L138.0 67.8 L124.3 74.5 L112.7 81.4 L107.1 83.0 L102.6 83.3 L102.6 81.1 L100.7 80.5 L98.2 79.5 L97.3 77.9 L83.8 70.2 L70.3 62.6 L55.3 54.1 Z M207.4 165.7 L208.1 169.0 L207.7 170.8 L208.5 172.8 L210.8 174.8 L213.0 179.2 L213.0 179.2 L211.4 178.8 L206.0 179.4 L204.9 179.8 L203.8 182.1 L204.7 183.6 L204.0 187.8 L203.5 191.3 L204.6 191.9 L207.4 193.3 L208.5 192.6 L208.8 196.4 L205.7 196.4 L204.1 194.4 L202.6 193.0 L199.6 192.5 L198.7 190.6 L196.2 191.7 L193.0 191.2 L191.7 189.7 L189.1 189.3 L187.3 189.4 L187.0 188.3 L185.6 188.2 L183.8 188.0 L181.3 188.6 L179.6 188.5 L178.6 188.8 L178.8 184.6 L177.5 183.3 L177.2 181.2 L177.8 179.1 L177.0 177.7 L176.9 175.5 L172.1 175.5 L172.4 174.3 L170.4 174.3 L170.2 174.9 L167.7 175.0 L166.7 177.1 L166.1 178.0 L163.9 177.5 L162.5 178.0 L159.9 178.2 L158.4 176.4 L157.4 175.3 L156.3 173.2 L155.3 170.6 L143.5 170.5 L142.1 170.9 L140.9 170.9 L139.3 171.4 L138.7 170.3 L139.7 169.9 L139.9 168.4 L140.5 167.5 L142.0 166.7 L143.0 167.1 L144.4 165.8 L146.6 165.8 L146.8 166.8 L148.3 167.4 L150.7 165.2 L153.0 163.5 L154.0 162.4 L153.9 159.5 L155.6 156.1 L157.5 154.3 L160.1 152.6 L160.6 151.5 L160.7 150.2 L161.3 149.0 L161.1 147.0 L161.6 143.9 L162.4 141.7 L163.6 139.8 L163.8 137.7 L164.2 135.3 L165.7 133.5 L167.9 132.4 L171.2 133.6 L173.7 134.9 L176.6 135.2 L179.6 135.9 L180.8 133.8 L181.4 133.5 L183.2 133.9 L187.6 132.1 L189.2 132.9 L190.5 132.8 L191.1 131.9 L192.6 131.6 L195.6 132.0 L198.2 132.1 L199.5 131.7 L201.9 134.6 L203.7 135.0 L204.8 134.4 L206.6 134.6 L208.9 133.9 L209.8 135.4 L213.3 137.7 L213.3 137.7 L213.1 141.8 L214.7 142.3 L213.4 143.5 L211.9 144.5 L210.3 146.3 L209.5 147.9 L209.3 150.7 L208.4 152.1 L208.3 154.7 L207.2 155.7 L207.0 157.8 L206.5 158.0 L206.1 159.9 L207.1 161.5 L207.4 165.7 Z";
function svgWrap(inner, cap){
  return '<div class="dgm"><svg viewBox="0 0 320 300" role="img" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>'+
    (cap? '<div class="cap">'+esc(cap)+'</div>':'')+'</div>';
}
function diagram(key){
  if(key==='graticule'){
    var g='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    var lats=[[20.5,'٣٧° شمالًا',0],[67.8,'مدار السرطان ٢٣٫٥° شمالًا',0],[150,'خط الاستواء ٠°',1],[232.3,'مدار الجدي ٢٣٫٥° جنوبًا',0],[272.5,'٣٥° جنوبًا',0]];
    lats.forEach(function(L){
      var y=L[0], eq=L[2];
      g += '<line x1="8" y1="'+y+'" x2="312" y2="'+y+'" stroke="'+(eq?'#C9A227':'#D8C9A0')+'" stroke-width="'+(eq?2:1)+'"'+(eq?'':' stroke-dasharray="4 4"')+'/>';
      g += '<text x="314" y="'+(y-3.5)+'" font-size="8" fill="#7A6A3A" text-anchor="end">'+L[1]+'</text>';
    });
    g += '<line x1="22" y1="16" x2="22" y2="290" stroke="#D8C9A0" stroke-width="1" stroke-dasharray="4 4"/>';
    g += '<line x1="294" y1="16" x2="294" y2="290" stroke="#D8C9A0" stroke-width="1" stroke-dasharray="4 4"/>';
    g += '<text x="22" y="12" font-size="8" fill="#7A6A3A" text-anchor="middle">١٧° غربًا</text>';
    g += '<text x="294" y="12" font-size="8" fill="#7A6A3A" text-anchor="middle">٥١° شرقًا</text>';
    g += '<path d="'+AFR+'" fill="#DFF0E4" stroke="#0B3B2E" stroke-width="1.8" stroke-linejoin="round"/>';
    g += '<text x="120" y="30" font-size="8.5" fill="#0B3B2E" text-anchor="middle">البحر المتوسط</text>';
    g += '<text x="14" y="150" font-size="8.5" fill="#0B3B2E" text-anchor="middle" transform="rotate(-90 14 150)">المحيط الأطلنطي</text>';
    g += '<text x="309" y="150" font-size="8" fill="#0B3B2E" text-anchor="middle" transform="rotate(-90 309 150)">البحر الأحمر</text>';
    g += '<text x="235" y="292" font-size="8.5" fill="#0B3B2E" text-anchor="middle">المحيط الهندي</text>';
    g += '<circle cx="220" cy="45" r="4" fill="#C9A227" class="key"/><text x="229" y="40" font-size="8" fill="#8A6D0B">قناة السويس</text>';
    return svgWrap(g,'رسم توضيحي مبسط: إفريقيا وخطوط الطول ودوائر العرض بالقيم اللي في الدرس.');
  }
  if(key==='importance'){
    var g2='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    g2 += '<g transform="translate(66,56) scale(0.6)"><path d="'+AFR+'" fill="#DFF0E4" stroke="#0B3B2E" stroke-width="3"/></g>';
    g2 += '<text x="176" y="26" font-size="9.5" fill="#0B3B2E" text-anchor="middle">أوروبا</text>';
    g2 += '<text x="296" y="120" font-size="9.5" fill="#0B3B2E" text-anchor="middle">آسيا</text>';
    g2 += '<text x="30" y="250" font-size="9.5" fill="#0B3B2E" text-anchor="middle">الأمريكتان</text>';
    g2 += '<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#C9A227"/></marker></defs>';
    g2 += '<line x1="176" y1="34" x2="158" y2="72" stroke="#C9A227" stroke-width="2.5" marker-end="url(#ah)"/>';
    g2 += '<line x1="286" y1="116" x2="240" y2="112" stroke="#C9A227" stroke-width="2.5" marker-end="url(#ah)"/>';
    g2 += '<line x1="52" y1="240" x2="104" y2="206" stroke="#C9A227" stroke-width="2.5" marker-end="url(#ah)"/>';
    g2 += '<circle cx="198" cy="83" r="4" fill="#C9A227" class="key"/><text x="206" y="79" font-size="8" fill="#8A6D0B">قناة السويس</text>';
    g2 += '<text x="160" y="288" font-size="8.5" fill="#5E7A6E" text-anchor="middle">إفريقيا في الوسط: تربط القارات وطرق التجارة بتعدّي على سواحلها</text>';
    return svgWrap(g2,'رسم توضيحي مبسط: إفريقيا حلقة وصل بين القارات.');
  }
  if(key==='political'){
    var g3='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    g3 += '<path d="'+AFR+'" fill="#DFF0E4" stroke="#0B3B2E" stroke-width="1.8" stroke-linejoin="round"/>';
    g3 += '<circle cx="100" cy="52" r="4.5" fill="#0B3B2E" class="key"/><text x="109" y="48" font-size="9" fill="#0B3B2E">الجزائر</text><text x="109" y="60" font-size="7.5" fill="#5E7A6E">أكبر مساحة</text>';
    g3 += '<circle cx="122" cy="117" r="4.5" fill="#0B3B2E"/><text x="114" y="112" font-size="9" fill="#0B3B2E" text-anchor="end">نيجيريا</text><text x="114" y="124" font-size="7.5" fill="#5E7A6E" text-anchor="end">أكتر سكانًا</text>';
    g3 += '<text x="160" y="292" font-size="9.5" fill="#0B3B2E" text-anchor="middle">٥٤ دولة في القارة</text>';
    return svgWrap(g3,'رسم توضيحي مبسط: دول القارة وأكبر دولة مساحة وأكترها سكانًا.');
  }
  if(key==='discoveries'){
    var g4='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    g4 += '<line x1="290" y1="150" x2="34" y2="150" stroke="#C9A227" stroke-width="3"/>';
    g4 += '<polygon points="34,150 46,144 46,156" fill="#C9A227"/>';
    g4 += '<text x="290" y="128" font-size="8.5" fill="#5E7A6E" text-anchor="middle">القرن ١٥</text>';
    g4 += '<circle cx="232" cy="150" r="6" fill="#0B3B2E" class="key"/>';
    g4 += '<text x="232" y="132" font-size="12" fill="#0B3B2E" text-anchor="middle">١٤٨٧</text>';
    g4 += '<text x="232" y="172" font-size="9.5" fill="#0B3B2E" text-anchor="middle">بارثولوميو دياز</text>';
    g4 += '<text x="232" y="185" font-size="8.5" fill="#5E7A6E" text-anchor="middle">وصل رأس الرجاء الصالح</text>';
    g4 += '<circle cx="96" cy="150" r="6" fill="#0B3B2E"/>';
    g4 += '<text x="96" y="132" font-size="12" fill="#0B3B2E" text-anchor="middle">١٤٩٨</text>';
    g4 += '<text x="96" y="172" font-size="9.5" fill="#0B3B2E" text-anchor="middle">فاسكو دا جاما</text>';
    g4 += '<text x="96" y="185" font-size="8.5" fill="#5E7A6E" text-anchor="middle">لفّ حوالين إفريقيا ووصل الهند</text>';
    g4 += '<text x="160" y="240" font-size="8.5" fill="#5E7A6E" text-anchor="middle">الزمن ماشي من اليمين إلى اليسار</text>';
    return svgWrap(g4,'خط زمني مبسط: الرحلتان المذكورتان في الدرس.');
  }
  return '';
}

/* ---------- home ---------- */
function renderHome(){
  var v = document.getElementById('view'); v.innerHTML=''; hud();
  var pct = Math.round(doneCount()/LESSONS.length*100);
  v.appendChild(el('div','card',
    '<h2>'+esc(BOOK.book.title)+'</h2>'+
    '<div class="muted">'+esc(BOOK.book.grade)+' · '+esc(BOOK.book.term)+' · '+esc(BOOK.book.year)+'</div>'+
    '<div class="progress-line"><i style="width:'+pct+'%"></i></div>'+
    '<div class="muted">خلصت '+ar(doneCount())+' من '+ar(LESSONS.length)+' درس · '+ar(pct)+'%</div>'+
    '<div class="srcnote">المحتوى ملخص من كتاب الوزارة: '+esc(BOOK.book.publisher)+'، '+ar(BOOK.book.pages)+' صفحة.</div>'));
  var lastUnit = 0;
  LESSONS.forEach(function(ls){
    if(ls.unitNo !== lastUnit){
      lastUnit = ls.unitNo;
      v.appendChild(el('div','unit-head','<span class="num">'+ar(ls.unitNo)+'</span><span>'+esc(ls.unit)+'</span>'));
    }
    var s = st(ls.id);
    var badge = s.done ? '<span class="badge done">خلصت</span>' : (ls.ready ? '<span class="badge ready">جاهز</span>' : '<span class="badge">قريبًا</span>');
    var row = el('button','lesson-row',
      '<span class="idx">'+ar(ls.lessonNo)+'</span>'+
      '<span class="lt">'+esc(ls.title)+'<span class="meta">الدرس '+ar(ls.lessonNo)+(ls.page?(' · صفحة '+ar(ls.page)):'')+'</span></span>'+badge);
    row.disabled = !ls.ready;
    if(ls.ready) row.onclick = function(){ location.hash = '#/lesson/'+ls.id; };
    v.appendChild(row);
  });
  v.appendChild(el('div','card','<div class="muted">باقي الدروس بيتجهّز لها نفس الشكل: شرح صوتي، رسم توضيحي، أسئلة، بطاقات، تدريب كتابة، واختبار قصير.</div>'));
}

/* ---------- lesson ---------- */
var audio = null, audioRate = 1;
function renderLesson(id, secId){
  var ls = L(id); if(!ls || !ls.ready){ location.hash='#/'; return; }
  var v = document.getElementById('view'); v.innerHTML=''; hud();
  v.appendChild(el('div', null, '<h1 class="title">'+esc(ls.title)+'</h1><div class="cite">'+esc(ls.unit)+' · الدرس '+ar(ls.lessonNo)+' · صفحة '+ar(ls.page)+'</div>'));
  v.appendChild(el('div','audio',
    '<div class="at"><b>شرح صوتي للدرس</b><span id="durTop">—</span></div>'+
    '<div class="audio-controls">'+
      '<button class="play" id="playBtn">▶</button>'+
      '<div class="bar" id="bar"><i id="barFill"></i></div>'+
      '<select class="speed" id="speedSel"><option value="0.75">×٠٫٧٥</option><option value="1" selected>×١</option><option value="1.25">×١٫٢٥</option></select>'+
    '</div>'+
    '<div class="timeRow"><span id="timeLbl">٠:٠٠ / ٠:٠٠</span></div>'+
    '<div class="note" id="audioNote">جاري تحميل التسجيل…</div>'));
  ls.sections.forEach(function(sec){
    var c = el('div','card section reveal',
      '<div class="section-title">'+esc(sec.title)+'</div>'+
      diagram(sec.diagram)+
      '<p>'+esc(sec.text)+'</p>'+
      '<button class="btn ghost small why-btn">مش فاهم؟</button>'+
      '<div class="why" style="display:none"><span class="lbl">ببساطة</span><p>'+esc(sec.simpler)+'</p><span class="lbl">مثال من حياتك</span><p>'+esc(sec.example)+'</p></div>');
    c.id = 'sec-'+sec.id;
    var btn = c.querySelector('.why-btn'), box = c.querySelector('.why');
    btn.onclick = function(){
      var open = box.style.display !== 'none';
      box.style.display = open ? 'none' : 'block';
      btn.textContent = open ? 'مش فاهم؟' : 'تمام، فهمت';
      if(!open){ var s = st(ls.id); if(s.sections.indexOf(sec.id)<0){ s.sections.push(sec.id); save(); } }
    };
    v.appendChild(c);
  });
  var f = el('div','card reveal',
    '<div class="section-title">بطاقات الحفظ</div><div class="muted" id="cardStat"></div>'+
    '<div class="flash" id="flashBox"><div class="q">اضغط «ابدأ البطاقات» وهنشوف كلمة ونحاول نفتكر معناها.</div></div>'+
    '<div class="row" id="cardBtns"><button class="btn small" id="startCards">ابدأ البطاقات</button></div>');
  v.appendChild(f);
  v.appendChild(el('div','card reveal','<div class="section-title">اكتب بكلامك</div><div class="muted" style="margin-bottom:8px">اكتب الفكرة بأسلوبك، وإحنا هنقولك إيه اللي ناقص.</div><div id="writeWrap"></div>'));
  var qs = el('div','card reveal','<div class="section-title">أسئلة وأجوبة الدرس</div>');
  ls.questions.forEach(function(q){
    var d = el('div','qa','<div class="q">'+esc(q.q)+'</div><button>شوف الإجابة</button><div class="a">'+esc(q.a)+'</div>');
    var b = d.querySelector('button');
    b.onclick = function(){ d.classList.toggle('open'); b.textContent = d.classList.contains('open') ? 'اقفل الإجابة' : 'شوف الإجابة'; };
    qs.appendChild(d);
  });
  v.appendChild(qs);
  var go = el('button','btn gold','ابدأ الاختبار القصير (٥ أسئلة)');
  go.onclick = function(){ location.hash = '#/quiz/'+ls.id; };
  v.appendChild(go);
  wireAudio(ls); wireCards(ls); wireWriting(ls); wireReveal();
  if(secId){
    var target = document.getElementById('sec-'+secId);
    if(target){
      var wb = target.querySelector('.why'); wb.style.display='block';
      var bb = target.querySelector('.why-btn'); bb.textContent='تمام، فهمت';
      setTimeout(function(){ target.scrollIntoView({behavior:'smooth', block:'start'}); }, 120);
    }
  }
}
function wireReveal(){
  var els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  }, {threshold:0.12});
  els.forEach(function(e){ io.observe(e); });
}
function wireAudio(ls){
  var playBtn=document.getElementById('playBtn'), fill=document.getElementById('barFill'), note=document.getElementById('audioNote');
  var speed=document.getElementById('speedSel'), timeLbl=document.getElementById('timeLbl'), barEl=document.getElementById('bar'), durTop=document.getElementById('durTop');
  function fmt(sec){ if(!isFinite(sec)||sec<0) sec=0; var m=Math.floor(sec/60), ss=Math.floor(sec%60); return ar(m+':'+(ss<10?'0':'')+ss); }
  function upd(){ if(timeLbl) timeLbl.textContent = fmt(audio.currentTime)+' / '+fmt(audio.duration); }
  audio = new Audio(); audio.preload='metadata'; audio.src='audio/'+ls.id+'.mp3'; audio.playbackRate=audioRate; window.__prepAudio=audio;
  var ok=false;
  audio.addEventListener('loadedmetadata', function(){ ok=true; note.textContent='التسجيل جاهز · '+ar(Math.round(audio.duration))+' ثانية · بيشتغل من غير نت'; if(durTop) durTop.textContent=fmt(audio.duration); upd(); });
  audio.addEventListener('error', function(){ ok=false; note.innerHTML='التسجيل الصوتي لهذا الدرس لسه بيتسجّل، وهيشتغل أوفلاين أول ما يتحمّل.'; });
  audio.addEventListener('timeupdate', function(){ if(audio.duration) fill.style.width=(audio.currentTime/audio.duration*100)+'%'; upd(); });
  audio.addEventListener('ended', function(){ playBtn.textContent='▶'; fill.style.width='0%'; });
  playBtn.onclick = function(){ if(!ok){ toast('التسجيل لسه بيتجهّز'); return; } if(audio.paused){ audio.play(); playBtn.textContent='❙❙'; } else { audio.pause(); playBtn.textContent='▶'; } };
  speed.onchange = function(){ audioRate=parseFloat(speed.value); if(audio) audio.playbackRate=audioRate; };
  if(barEl) barEl.onclick = function(ev){ if(!ok||!isFinite(audio.duration)) return; var r=barEl.getBoundingClientRect(); var frac=1-(ev.clientX-r.left)/r.width; if(frac<0)frac=0; if(frac>1)frac=1; audio.currentTime=frac*audio.duration; upd(); };
}
function wireCards(ls){
  var box=document.getElementById('flashBox'), btns=document.getElementById('cardBtns'), stat=document.getElementById('cardStat');
  var queue=[], cur=null;
  function known(){ return Object.keys(S.cards).filter(function(k){ return S.cards[k]==='known' && k.indexOf(ls.id+':')===0; }).length; }
  function upd(){ stat.textContent='عرفت '+ar(known())+' من '+ar(ls.cards.length)+' بطاقة'; }
  upd();
  function start(){ queue=ls.cards.map(function(c,i){ return i; }); queue.sort(function(){ return Math.random()-0.5; }); next(); }
  document.getElementById('startCards').onclick = start;
  function next(){
    if(!queue.length){
      box.innerHTML='<div class="q">خلصت البطاقات كلها يا زياد 👏</div><div class="a">تقدر تعيدها في أي وقت.</div>';
      btns.innerHTML='<button class="btn small" id="again">عيد البطاقات</button>';
      document.getElementById('again').onclick=start; var s=st(ls.id); s.cardsKnown=known(); save(); upd(); return;
    }
    cur=queue.shift();
    box.innerHTML='<div class="q">'+esc(ls.cards[cur].q)+'</div>';
    btns.innerHTML='<button class="btn small gold" id="rev">اعرض الإجابة</button>';
    document.getElementById('rev').onclick=function(){
      box.innerHTML='<div class="q">'+esc(ls.cards[cur].q)+'</div><div class="a">'+esc(ls.cards[cur].a)+'</div>';
      btns.innerHTML='<button class="btn small" id="knew">عرفت</button><button class="btn small ghost" id="noknew">مش عارف</button>';
      document.getElementById('knew').onclick=function(){ S.cards[ls.id+':'+cur]='known'; S.points+=2; save(); playSnd('correct'); upd(); next(); };
      document.getElementById('noknew').onclick=function(){ S.cards[ls.id+':'+cur]='unknown'; save(); queue.push(cur); queue.push(cur); toast('هترجعلك تاني قريب'); next(); };
    };
  }
}
function wireWriting(ls){
  var wrap=document.getElementById('writeWrap');
  ls.writing.forEach(function(w,i){
    var d = el('div', null, '<div class="qa"><div class="q">'+esc(w.prompt)+'</div>'+
      '<textarea id="ta'+i+'" placeholder="اكتب هنا يا زياد…"></textarea>'+
      '<div class="row" style="margin-top:8px"><button class="btn small" id="chk'+i+'">صحّح لي</button>'+
      '<button class="btn small ghost" id="mod'+i+'">الإجابة النموذجية</button></div>'+
      '<div class="feedback" id="fb'+i+'" style="display:none"></div></div>');
    wrap.appendChild(d);
    var ta=d.querySelector('#ta'+i), fb=d.querySelector('#fb'+i);
    d.querySelector('#mod'+i).onclick=function(){ fb.style.display='block'; fb.className='feedback ok'; fb.innerHTML='<b>الإجابة النموذجية:</b> '+esc(w.model); };
    d.querySelector('#chk'+i).onclick=function(){
      var txt=(ta.value||'').trim();
      if(txt.length<12){ fb.style.display='block'; fb.className='feedback miss'; fb.textContent='اكتب جملة كاملة الأول يا زياد، وبعدين نصحّح سوا.'; return; }
      var hit=w.keywords.filter(function(k){ return txt.indexOf(k)>-1; });
      var missing=w.keywords.filter(function(k){ return txt.indexOf(k)<0; });
      fb.style.display='block';
      if(hit.length>=w.min){
        fb.className='feedback ok';
        fb.innerHTML='<b>برافو يا زياد 👏</b> جبت '+ar(hit.length)+' من الأفكار المطلوبة.'+(missing.length?'<br><span class="muted">لو حبيت تزوّد: '+esc(missing.slice(0,3).join(' · '))+'</span>':'');
        var s=st(ls.id); if(s.writing.indexOf(w.id)<0){ s.writing.push(w.id); S.points+=5; save(); toast('+٥ نقاط للكتابة'); }
        playSnd('correct');
      } else {
        fb.className='feedback miss';
        fb.innerHTML='<b>معلش يا زياد، خلينا نرجع للجزء ده.</b> لسه ناقص: '+esc(missing.slice(0,4).join(' · '))+'<br><span class="muted">الفكرة مش لازم تكون بنفس الكلمات، بس المعنى يكون موجود.</span>';
      }
    };
  });
}

/* ---------- quiz ---------- */
function renderQuiz(id){
  var ls = L(id); if(!ls || !ls.ready){ location.hash='#/'; return; }
  var v=document.getElementById('view'); v.innerHTML=''; hud();
  var i=0, score=0, locked=false;
  v.appendChild(el('div', null, '<h1 class="title">اختبار: '+esc(ls.title)+'</h1><div class="cite">٥ أسئلة اختيار من متعدد</div>'));
  var box=el('div','card'); v.appendChild(box);
  function draw(){
    locked=false;
    var q=ls.quiz[i];
    box.innerHTML='<div class="muted">سؤال '+ar(i+1)+' من '+ar(ls.quiz.length)+'</div>'+
      '<div class="section-title" style="margin-top:6px">'+esc(q.q)+'</div><div id="opts"></div><div id="qfb"></div>';
    var opts=box.querySelector('#opts');
    q.options.forEach(function(o,oi){
      var b=el('button','opt',esc(o));
      b.onclick=function(){
        if(locked) return;
        var fb=box.querySelector('#qfb');
        if(oi===q.correct){
          locked=true; score++; b.classList.add('correct'); playSnd('correct');
          fb.innerHTML='<div class="feedback ok"><b>برافو يا زياد 👏</b><br>'+esc(q.why||'')+'</div>';
          setTimeout(function(){ i++; if(i<ls.quiz.length) draw(); else finish(); }, 1600);
        } else {
          b.classList.add('tried');
          S.weakest[q.tag]=(S.weakest[q.tag]||0)+1; save(); playSnd('wrong');
          fb.innerHTML='<div class="feedback miss"><b>معلش يا زياد، خلينا نرجع للجزء ده.</b>'+
            '<div class="row" style="margin-top:8px">'+
            '<button class="btn small ghost" id="goSec">افتح الشرح</button>'+
            '<button class="btn small" id="tryAgain">جرّب تاني</button></div></div>';
          fb.querySelector('#goSec').onclick=function(){ location.hash='#/lesson/'+ls.id+'?sec='+q.sec; };
          fb.querySelector('#tryAgain').onclick=function(){
            b.classList.remove('tried'); fb.innerHTML=''; playSnd('wrong');
          };
        }
      };
      opts.appendChild(b);
    });
  }
  function finish(){
    var total=ls.quiz.length, sc=stars(score,total), s=st(ls.id), before=level();
    s.best=Math.max(s.best||0,score); s.stars=Math.max(s.stars||0,sc); s.done=true; S.points+=score*10; save();
    var after=level();
    if(after>before){ playSnd('levelup'); } 
    var line = sc===3 ? 'ممتاز يا زياد! إنت فهمت الدرس كويس جدًا.' : sc===2 ? 'شغل حلو يا زياد، وفاضل حاجة صغيرة تثبّتها.' : 'متزعلش يا زياد، راجع البطاقات مرة وبعدها هتلاقي الدنيا سهلة.';
    box.innerHTML='<div style="text-align:center"><div class="bigscore">'+ar(score)+' / '+ar(total)+'</div>'+starsHtml(sc)+'<p style="font-size:15px">'+line+'</p>'+
      '<p class="muted">+'+ar(score*10)+' نقطة · المستوى '+ar(after)+'</p></div>';
    var row=el('div','row');
    var again=el('button','btn small ghost','عيد الاختبار'); again.onclick=function(){ i=0; score=0; draw(); };
    var back=el('button','btn small','رجوع للمنهج'); back.onclick=function(){ location.hash='#/'; };
    row.appendChild(again); row.appendChild(back); box.appendChild(row);
    if(sc<3){ var tips=weakestTop(); if(tips.length){ var p=el('div','muted','<b>أضعف نقطة:</b> '+esc(tips[0].t)+' — ارجع للشرح وخد البطاقات تاني.'); p.style.marginTop='10px'; box.appendChild(p); } }
  }
  draw();
}

/* ---------- progress / parent ---------- */
function renderProgress(){
  var v=document.getElementById('view'); v.innerHTML=''; hud();
  var pct=Math.round(doneCount()/LESSONS.length*100);
  v.appendChild(el('div','card','<h2>تقدمي</h2><div class="progress-line"><i style="width:'+pct+'%"></i></div>'+
    '<div class="stat"><span>الدروس اللي خلصتها</span><b>'+ar(doneCount())+' / '+ar(LESSONS.length)+'</b></div>'+
    '<div class="stat"><span>النقاط</span><b>'+ar(S.points)+'</b></div>'+
    '<div class="stat"><span>المستوى</span><b>'+ar(level())+'</b></div>'));
  var box=el('div','card','<div class="section-title">النتيجة في كل درس</div>');
  LESSONS.forEach(function(ls){ var s=st(ls.id);
    box.appendChild(el('div','stat','<span>'+esc(ls.title)+'</span><b>'+(s.best? ar(s.best)+' / '+ar(ls.quiz.length)+' '+starsHtml(s.stars) : (s.done?'—':'لسه'))+'</b>'));
  });
  v.appendChild(box);
  var wk=weakestTop();
  v.appendChild(el('div','card','<div class="section-title">أضعف النقاط</div>'+
    (wk.length? wk.map(function(w){ return '<div class="stat"><span>'+esc(w.t)+'</span><b>'+ar(w.n)+' غلطة</b></div>'; }).join('') : '<div class="muted">لسه مفيش بيانات كفاية. خلّص اختبار وهنقولك إيه اللي محتاج مراجعة.</div>')));
}
function renderParent(){
  var v=document.getElementById('view'); v.innerHTML=''; hud();
  var rows=LESSONS.map(function(ls){ var s=st(ls.id); var status=s.done?'خلص':(ls.ready?'متاح':'لسه'); var score=s.best?(ar(s.best)+' / '+ar(ls.quiz.length)):'—';
    return '<div class="stat"><span>'+esc(ls.title)+'</span><b>'+status+' · '+score+'</b></div>'; }).join('');
  var wk=weakestTop();
  v.appendChild(el('div','card','<h2>لوحة ولي الأمر</h2><div class="muted">ملخص سريع لمستوى زياد في الترم الأول.</div>'+
    '<div class="stat"><span>دروس مكتملة</span><b>'+ar(doneCount())+' من '+ar(LESSONS.length)+'</b></div>'+
    '<div class="stat"><span>متوسط النتيجة</span><b>'+avgScore()+'</b></div>'));
  v.appendChild(el('div','card','<div class="section-title">حالة كل درس</div>'+rows));
  v.appendChild(el('div','card','<div class="section-title">نقاط تحتاج مراجعة</div>'+
    (wk.length? wk.map(function(w){ return '<div class="stat"><span>'+esc(w.t)+'</span><b>'+ar(w.n)+' غلطة</b></div>'; }).join('') : '<div class="muted">مفيش بيانات كفاية لحد الآن.</div>')));
}
function avgScore(){
  var done=LESSONS.filter(function(l){ return st(l.id).best>0; });
  if(!done.length) return '—';
  var sum=done.reduce(function(a,l){ return a+st(l.id).best; },0);
  return ar(Math.round(sum/done.length*10)/10)+' / '+ar(5);
}

/* ---------- router ---------- */
function route(){
  var h=location.hash||'#/';
  var m=h.match(/^#\/lesson\/([^?]+)(?:\?sec=(\w+))?/); if(m) return renderLesson(m[1], m[2]);
  m=h.match(/^#\/quiz\/(.+)$/); if(m) return renderQuiz(m[1]);
  if(h==='#/progress') return renderProgress();
  if(h==='#/parent') return renderParent();
  return renderHome();
}
document.querySelectorAll('.tab').forEach(function(t){
  t.onclick=function(){
    var n=t.getAttribute('data-nav');
    document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('active'); });
    t.classList.add('active');
    location.hash = n==='home' ? '#/' : '#/'+n;
  };
});
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
})();
