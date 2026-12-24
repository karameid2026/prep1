(function(){
'use strict';
var BOOK = window.BOOK, LESSONS = BOOK.lessons;
var KEY = 'prep1_state_v1';
var S = load();
function load(){
  try{ var s = JSON.parse(localStorage.getItem(KEY)); if(s && s.lessons) return s; }catch(e){}
  return {points:0, lessons:{}, cards:{}, weakest:{}, narration:{}};
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function L(id){ for(var i=0;i<LESSONS.length;i++){ if(LESSONS[i].id===id) return LESSONS[i]; } return null; }
function st(id){ if(!S.lessons[id]) S.lessons[id]={done:false, score:null, best:0, stars:0, sections:[], writing:[], cardsKnown:0}; return S.lessons[id]; }
function el(tag, cls, html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function toast(msg){ var t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._t); t._t=setTimeout(function(){ t.classList.remove('show'); },2200); }
function level(){ return Math.floor(S.points/200)+1; }
function stars(score, total){ if(score>=total) return 3; if(score>=total-1) return 2; if(score>=Math.ceil(total*0.6)) return 1; return 0; }
function starsHtml(n){ var s=''; for(var i=0;i<3;i++) s += i<n ? '★' : '☆'; return '<span class="stars">'+s+'</span>'; }
function doneCount(){ return LESSONS.filter(function(l){ return st(l.id).done; }).length; }
function weakestTop(){
  var arr = Object.keys(S.weakest).map(function(k){ return {t:k,n:S.weakest[k]}; });
  arr.sort(function(a,b){ return b.n-a.n; });
  return arr.slice(0,3);
}
function hud(){
  var pct = Math.round(doneCount()/LESSONS.length*100);
  document.getElementById('hud').innerHTML =
    '<span class="chip">المستوى <b>'+level()+'</b></span>'+
    '<span class="chip"><b>'+S.points+'</b> نقطة</span>';
  return pct;
}

/* ---------- HOME ---------- */
function renderHome(){
  var v = document.getElementById('view'); v.innerHTML='';
  var pct = hud();
  var intro = el('div','card',
    '<h2>'+esc(BOOK.book.title)+'</h2>'+
    '<div class="muted">'+esc(BOOK.book.grade)+' · '+esc(BOOK.book.term)+' · '+esc(BOOK.book.year)+'</div>'+
    '<div class="progress-line"><i style="width:'+pct+'%"></i></div>'+
    '<div class="muted">خلصت '+doneCount()+' من '+LESSONS.length+' درس · '+pct+'%</div>'+
    '<div class="srcnote">المحتوى ملخص من كتاب الوزارة: '+esc(BOOK.book.publisher)+'، '+BOOK.book.pages+' صفحة.</div>');
  v.appendChild(intro);
  var lastUnit = 0, box = null;
  LESSONS.forEach(function(ls){
    if(ls.unitNo !== lastUnit){
      lastUnit = ls.unitNo;
      box = el('div', null, '');
      var head = el('div','unit-head','<span class="num">'+ls.unitNo+'</span><span>'+esc(ls.unit)+'</span>');
      v.appendChild(head);
    }
    var s = st(ls.id);
    var badge = s.done ? '<span class="badge done">خلصت</span>' : (ls.ready ? '<span class="badge ready">جاهز</span>' : '<span class="badge">قريبًا</span>');
    var row = el('button','lesson-row',
      '<span class="idx">'+ls.lessonNo+'</span>'+
      '<span class="lt">'+esc(ls.title)+'<span class="meta">الدرس '+ls.lessonNo+(ls.page?(' · صفحة '+ls.page):'')+'</span></span>'+
      badge);
    row.disabled = !ls.ready;
    if(ls.ready) row.onclick = function(){ location.hash = '#/lesson/'+ls.id; };
    v.appendChild(row);
  });
  var note = el('div','card','<div class="muted">الدروس التانية بيتجهّز لها نفس الشكل: شرح صوتي، أسئلة، بطاقات، تدريب كتابة، واختبار قصير. الدرس الأول جاهز بالكامل عشان تشوف الشكل.</div>');
  v.appendChild(note);
}

/* ---------- LESSON ---------- */
var audio = null, audioRate = 1;
function renderLesson(id){
  var ls = L(id); if(!ls || !ls.ready){ location.hash='#/'; return; }
  var v = document.getElementById('view'); v.innerHTML=''; hud();
  v.appendChild(el('div', null, '<h1 class="title">'+esc(ls.title)+'</h1><div class="cite">'+esc(ls.unit)+' · الدرس '+ls.lessonNo+' · صفحة '+ls.page+'</div>'));

  /* audio */
  var a = el('div','audio',
    '<div class="at"><b>شرح صوتي للدرس</b><span id="durTop">شرح صوتي</span></div>'+
    '<div class="audio-controls">'+
      '<button class="play" id="playBtn">▶</button>'+
      '<div class="bar" id="bar"><i id="barFill"></i></div>'+
      '<select class="speed" id="speedSel"><option value="0.75">×٠٫٧٥</option><option value="1" selected>×١</option><option value="1.25">×١٫٢٥</option></select>'+
    '</div>'+
    '<div class="timeRow"><span id="timeLbl">٠:٠٠ / ٠:٠٠</span></div>'+
    '<div class="note" id="audioNote">جاري تحميل التسجيل…</div>');
  v.appendChild(a);

  /* sections */
  ls.sections.forEach(function(sec, i){
    var c = el('div','card section',
      '<div class="section-title">'+esc(sec.title)+'</div>'+
      '<p>'+esc(sec.text)+'</p>'+
      '<button class="btn ghost small why-btn">مش فاهم؟</button>'+
      '<div class="why" style="display:none"><span class="lbl">ببساطة</span><p>'+esc(sec.simpler)+'</p><span class="lbl">مثال من حياتك</span><p>'+esc(sec.example)+'</p></div>');
    var btn = c.querySelector('.why-btn'), box = c.querySelector('.why');
    btn.onclick = function(){
      var open = box.style.display !== 'none';
      box.style.display = open ? 'none' : 'block';
      btn.textContent = open ? 'مش فاهم؟' : 'تمام، فهمت';
      if(!open){
        var s = st(ls.id); if(s.sections.indexOf(sec.id)<0){ s.sections.push(sec.id); save(); }
      }
    };
    v.appendChild(c);
  });

  /* flashcards */
  var f = el('div','card',
    '<div class="section-title">بطاقات الحفظ</div>'+
    '<div class="muted" id="cardStat"></div>'+
    '<div class="flash" id="flashBox"><div class="q">اضغط «ابدأ البطاقات» وهنشوف كلمة ونحاول نفتكر معناها.</div></div>'+
    '<div class="row" id="cardBtns"><button class="btn small" id="startCards">ابدأ البطاقات</button></div>');
  v.appendChild(f);

  /* writing */
  var w = el('div','card',
    '<div class="section-title">اكتب بكلامك</div>'+
    '<div class="muted" style="margin-bottom:8px">اكتب الفكرة بأسلوبك، وإحنا هنقولك إيه اللي ناقص.</div>'+
    '<div id="writeWrap"></div>');
  v.appendChild(w);

  /* Q&A */
  var qs = el('div','card','<div class="section-title">أسئلة وأجوبة الدرس</div>');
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

  wireAudio(ls);
  wireCards(ls);
  wireWriting(ls);
}

function wireAudio(ls){
  var playBtn = document.getElementById('playBtn');
  var fill = document.getElementById('barFill');
  var note = document.getElementById('audioNote');
  var speed = document.getElementById('speedSel');
  var timeLbl = document.getElementById('timeLbl');
  var barEl = document.getElementById('bar');
  var durTop = document.getElementById('durTop');
  function fmt(sec){
    if(!isFinite(sec) || sec<0) sec = 0;
    var m = Math.floor(sec/60), ss = Math.floor(sec%60);
    var t = m+':'+(ss<10?'0':'')+ss;
    return t.replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function updTime(){ if(timeLbl) timeLbl.textContent = fmt(audio.currentTime)+' / '+fmt(audio.duration); }
  audio = new Audio();
  audio.preload = 'metadata';
  audio.src = 'audio/'+ls.id+'.mp3';
  audio.playbackRate = audioRate;
  window.__prepAudio = audio;
  var ok = false;
  audio.addEventListener('loadedmetadata', function(){
    ok = true;
    note.textContent = 'التسجيل جاهز · '+String(Math.round(audio.duration)).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; })+' ثانية · بيشتغل من غير نت';
    if(durTop) durTop.textContent = fmt(audio.duration);
    updTime();
  });
  audio.addEventListener('error', function(){
    ok = false;
    note.innerHTML = 'التسجيل الصوتي لهذا الدرس لسه بيتسجّل، وهيشتغل أوفلاين أول ما يتحمّل. تقدر تكمل بالقراءة والبطاقات.';
  });
  audio.addEventListener('timeupdate', function(){
    if(audio.duration) fill.style.width = (audio.currentTime/audio.duration*100)+'%';
    updTime();
  });
  audio.addEventListener('ended', function(){ playBtn.textContent='▶'; fill.style.width='0%'; });
  playBtn.onclick = function(){
    if(!ok){ toast('التسجيل لسه بيتجهّز'); return; }
    if(audio.paused){ audio.play(); playBtn.textContent='❙❙'; }
    else { audio.pause(); playBtn.textContent='▶'; }
  };
  speed.onchange = function(){ audioRate = parseFloat(speed.value); if(audio) audio.playbackRate = audioRate; };
  if(barEl){
    barEl.onclick = function(ev){
      if(!ok || !isFinite(audio.duration)) return;
      var r = barEl.getBoundingClientRect();
      var frac = 1 - (ev.clientX - r.left)/r.width;
      if(frac<0) frac=0; if(frac>1) frac=1;
      audio.currentTime = frac*audio.duration;
      updTime();
    };
  }
}

function wireCards(ls){
  var box = document.getElementById('flashBox');
  var btns = document.getElementById('cardBtns');
  var stat = document.getElementById('cardStat');
  var queue = [], cur = null, revealed = false;
  function known(){ return Object.keys(S.cards).filter(function(k){ return S.cards[k]==='known' && k.indexOf(ls.id+':')===0; }).length; }
  function upd(){ stat.textContent = 'عرفت '+known()+' من '+ls.cards.length+' بطاقة'; }
  upd();
  document.getElementById('startCards').onclick = function(){
    queue = ls.cards.map(function(c,i){ return i; });
    queue.sort(function(){ return Math.random()-0.5; });
    next();
  };
  function next(){
    if(!queue.length){
      box.innerHTML = '<div class="q">خلصت البطاقات كلها 👏</div><div class="a">تقدر تعيدها في أي وقت.</div>';
      btns.innerHTML = '<button class="btn small" id="startCards2">عيد البطاقات</button>';
      document.getElementById('startCards2').onclick = function(){ queue = ls.cards.map(function(c,i){ return i; }); next(); };
      var s = st(ls.id); s.cardsKnown = known(); save(); upd();
      return;
    }
    cur = queue.shift(); revealed = false;
    box.innerHTML = '<div class="q">'+esc(ls.cards[cur].q)+'</div>';
    btns.innerHTML = '<button class="btn small gold" id="rev">اعرض الإجابة</button>';
    document.getElementById('rev').onclick = function(){
      revealed = true;
      box.innerHTML = '<div class="q">'+esc(ls.cards[cur].q)+'</div><div class="a">'+esc(ls.cards[cur].a)+'</div>';
      btns.innerHTML = '<button class="btn small" id="knew">عرفت</button><button class="btn small ghost" id="noknew">مش عارف</button>';
      document.getElementById('knew').onclick = function(){ S.cards[ls.id+':'+cur]='known'; S.points += 2; save(); upd(); next(); };
      document.getElementById('noknew').onclick = function(){
        S.cards[ls.id+':'+cur]='unknown'; save();
        queue.push(cur); queue.push(cur);
        toast('هترجعلك تاني قريب');
        next();
      };
    };
  }
}

function wireWriting(ls){
  var wrap = document.getElementById('writeWrap');
  ls.writing.forEach(function(w, i){
    var d = el('div', null,
      '<div class="qa"><div class="q">'+esc(w.prompt)+'</div>'+
      '<textarea id="ta'+i+'" placeholder="اكتب هنا…"></textarea>'+
      '<div class="row" style="margin-top:8px"><button class="btn small" id="chk'+i+'">صحّح لي</button>'+
      '<button class="btn small ghost" id="mod'+i+'">الإجابة النموذجية</button></div>'+
      '<div class="feedback" id="fb'+i+'" style="display:none"></div></div>');
    wrap.appendChild(d);
    var ta = d.querySelector('#ta'+i), fb = d.querySelector('#fb'+i);
    d.querySelector('#mod'+i).onclick = function(){
      fb.style.display='block'; fb.className='feedback ok'; fb.innerHTML = '<b>الإجابة النموذجية:</b> '+esc(w.model);
    };
    d.querySelector('#chk'+i).onclick = function(){
      var txt = (ta.value||'').trim();
      if(txt.length < 12){ fb.style.display='block'; fb.className='feedback miss'; fb.textContent='اكتب جملة كاملة الأول، وبعدين نصحّح سوا.'; return; }
      var hit = w.keywords.filter(function(k){ return txt.indexOf(k) > -1; });
      var missing = w.keywords.filter(function(k){ return txt.indexOf(k) < 0; });
      fb.style.display='block';
      if(hit.length >= w.min){
        fb.className='feedback ok';
        fb.innerHTML = '<b>تمام 👌</b> جبت '+hit.length+' من الأفكار المطلوبة.'+
          (missing.length ? '<br><span class="muted">لو حبيت تزوّد: '+esc(missing.slice(0,3).join(' · '))+'</span>' : '');
        var s = st(ls.id);
        if(s.writing.indexOf(w.id)<0){ s.writing.push(w.id); S.points += 5; save(); toast('+٥ نقاط للكتابة'); }
      } else {
        fb.className='feedback miss';
        fb.innerHTML = '<b>قرّبنا.</b> لسه ناقص: '+esc(missing.slice(0,4).join(' · '))+
          '<br><span class="muted">الفكرة مش لازم تكون بنفس الكلمات، بس لازم المعنى يكون موجود.</span>';
      }
    };
  });
}

/* ---------- QUIZ ---------- */
function renderQuiz(id){
  var ls = L(id); if(!ls || !ls.ready){ location.hash='#/'; return; }
  var v = document.getElementById('view'); v.innerHTML=''; hud();
  var i = 0, score = 0, answered = false;
  v.appendChild(el('div', null, '<h1 class="title">اختبار: '+esc(ls.title)+'</h1><div class="cite">٥ أسئلة اختيار من متعدد</div>'));
  var box = el('div','card'); v.appendChild(box);
  function draw(){
    answered = false;
    var q = ls.quiz[i];
    box.innerHTML = '<div class="muted">سؤال '+(i+1)+' من '+ls.quiz.length+'</div>'+
      '<div class="section-title" style="margin-top:6px">'+esc(q.q)+'</div><div id="opts"></div>';
    var opts = box.querySelector('#opts');
    q.options.forEach(function(o, oi){
      var b = el('button','opt', esc(o));
      b.onclick = function(){
        if(answered) return; answered = true;
        var correct = oi === q.correct;
        if(correct){ score++; b.classList.add('correct'); }
        else {
          b.classList.add('wrong');
          opts.children[q.correct].classList.add('correct');
          S.weakest[q.tag] = (S.weakest[q.tag]||0) + 1;
        }
        save();
        setTimeout(function(){ i++; if(i < ls.quiz.length) draw(); else finish(); }, 700);
      };
      opts.appendChild(b);
    });
  }
  function finish(){
    var total = ls.quiz.length, sc = stars(score, total), s = st(ls.id);
    s.best = Math.max(s.best||0, score); s.stars = Math.max(s.stars||0, sc); s.done = true;
    S.points += score*10; save();
    var line = sc===3 ? 'ممتاز! إنت فهمت الدرس كويس جدًا.' : sc===2 ? 'شغل حلو، وفاضل حاجة صغيرة تثبّتها.' : 'محتاج مراجعة سريعة للبطاقات، وبعدها هتلاقي الدنيا أسهل.';
    box.innerHTML = '<div style="text-align:center"><div style="font-size:34px;font-weight:800;color:#0B3B2E">'+score+' / '+total+'</div>'+
      starsHtml(sc)+'<p style="font-size:15px">'+line+'</p>'+
      '<p class="muted">+'+score*10+' نقطة · المستوى '+level()+'</p></div>';
    var row = el('div','row');
    var again = el('button','btn small ghost','عيد الاختبار');
    again.onclick = function(){ i=0; score=0; draw(); };
    var back = el('button','btn small','رجوع للمنهج');
    back.onclick = function(){ location.hash='#/'; };
    row.appendChild(again); row.appendChild(back);
    box.appendChild(row);
    if(sc<3){
      var tips = weakestTop();
      if(tips.length){
        var p = el('div','muted','<b>أضعف نقطة عندك:</b> '+esc(tips[0].t)+' — ارجع للشرح فوق وخد البطاقات تاني.');
        p.style.marginTop='10px'; box.appendChild(p);
      }
    }
  }
  draw();
}

/* ---------- PROGRESS ---------- */
function renderProgress(){
  var v = document.getElementById('view'); v.innerHTML=''; var pct = hud();
  v.appendChild(el('div','card','<h2>تقدمي</h2>'+
    '<div class="progress-line"><i style="width:'+pct+'%"></i></div>'+
    '<div class="stat"><span>الدروس اللي خلصتها</span><b>'+doneCount()+' / '+LESSONS.length+'</b></div>'+
    '<div class="stat"><span>النقاط</span><b>'+S.points+'</b></div>'+
    '<div class="stat"><span>المستوى</span><b>'+level()+'</b></div>'));
  var box = el('div','card','<div class="section-title">النتيجة في كل درس</div>');
  LESSONS.forEach(function(ls){
    var s = st(ls.id);
    box.appendChild(el('div','stat','<span>'+esc(ls.title)+'</span><b>'+(s.best? s.best+' / '+ls.quiz.length+' '+starsHtml(s.stars) : (s.done? '—' : 'لسه'))+'</b>'));
  });
  v.appendChild(box);
  var wk = weakestTop();
  v.appendChild(el('div','card','<div class="section-title">أضعف النقاط</div>'+
    (wk.length ? wk.map(function(w){ return '<div class="stat"><span>'+esc(w.t)+'</span><b>'+w.n+' غلطة</b></div>'; }).join('') : '<div class="muted">لسه مفيش بيانات كفاية. خلّص اختبار وهنقولك إيه اللي محتاج مراجعة.</div>')));
}

/* ---------- PARENT ---------- */
function renderParent(){
  var v = document.getElementById('view'); v.innerHTML=''; hud();
  var rows = LESSONS.map(function(ls){
    var s = st(ls.id);
    var status = s.done ? 'خلص' : (ls.ready ? 'متاح' : 'لسه');
    var score = s.best ? (s.best+' / '+ls.quiz.length) : '—';
    return '<div class="stat"><span>'+esc(ls.title)+'</span><b>'+status+' · '+score+'</b></div>';
  }).join('');
  var wk = weakestTop();
  v.appendChild(el('div','card','<h2>لوحة ولي الأمر</h2>'+
    '<div class="muted">ملخص سريع لمستوى الطالب في الترم الأول.</div>'+
    '<div class="stat"><span>دروس مكتملة</span><b>'+doneCount()+' من '+LESSONS.length+'</b></div>'+
    '<div class="stat"><span>متوسط النتيجة</span><b>'+avgScore()+'</b></div>'+
    '<div class="stat"><span>وقت متوقع للمراجعة</span><b>'+(doneCount()<LESSONS.length? 'لسه في دروس فاضلة' : 'خلّص الترم')+'</b></div>'));
  v.appendChild(el('div','card','<div class="section-title">حالة كل درس</div>'+rows));
  v.appendChild(el('div','card','<div class="section-title">نقاط تحتاج مراجعة</div>'+
    (wk.length? wk.map(function(w){ return '<div class="stat"><span>'+esc(w.t)+'</span><b>'+w.n+' غلطة</b></div>'; }).join('') : '<div class="muted">مفيش بيانات كفاية لحد الآن.</div>')));
}
function avgScore(){
  var done = LESSONS.filter(function(l){ return st(l.id).best>0; });
  if(!done.length) return '—';
  var sum = done.reduce(function(a,l){ return a + st(l.id).best; },0);
  return Math.round(sum/done.length*10)/10+' / 5';
}

/* ---------- ROUTER ---------- */
function route(){
  var h = location.hash || '#/';
  var m = h.match(/^#\/lesson\/(.+)$/); if(m) return renderLesson(m[1]);
  m = h.match(/^#\/quiz\/(.+)$/); if(m) return renderQuiz(m[1]);
  if(h==='#/progress') return renderProgress();
  if(h==='#/parent') return renderParent();
  return renderHome();
}
document.querySelectorAll('.tab').forEach(function(t){
  t.onclick = function(){
    var n = t.getAttribute('data-nav');
    document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('active'); });
    t.classList.add('active');
    location.hash = n==='home' ? '#/' : '#/'+n;
  };
});
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', route);
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
})();
