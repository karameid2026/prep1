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
var AFR_RINGS = ["M226 153L241 161L247 166L245 173L248 175L247 178L248 182L251 186L248 188L241 189L237 191L231 190L227 186L225 183L219 181L215 180L213 179L208 173L208 169L209 166L212 162L213 161L212 158L213 158L212 154L217 154L226 153Z","M55 53L55 53L55 54L55 59L42 59L42 68L39 69L38 70L38 75L23 75L22 77L22 75L22 75L31 75L31 73L33 72L34 67L40 63L42 59L43 59L44 56L48 56L49 56L51 56L52 55L55 55L55 53L55 53Z","M207 166L211 175L206 179L204 188L208 193L203 193L193 191L187 188L180 188L177 181L172 176L168 175L163 178L156 173L141 171L140 168L144 166L151 165L156 156L161 150L162 142L166 134L177 135L183 134L191 132L199 132L207 135L213 138L212 144L208 152L206 158L207 166Z","M256 156L254 153L254 140L257 136L259 135L261 135L265 133L270 132L281 122L284 119L286 117L286 115L286 112L286 110L286 110L286 110L287 110L289 109L291 109L293 108L294 108L295 109L294 111L294 113L293 114L292 118L290 122L288 126L284 131L281 135L276 140L272 143L266 146L263 149L258 153L257 155L256 156Z","M247 166L241 163L241 161L226 154L226 153L226 150L227 148L229 146L230 143L228 139L228 138L226 135L228 133L231 131L233 131L233 133L235 134L237 134L242 137L244 137L245 137L246 138L248 138L249 137L253 135L255 136L257 136L254 140L254 153L256 156L254 157L253 159L251 159L250 161L249 163L248 165L247 166Z","M188 121L184 118L182 112L180 109L178 106L179 102L180 98L185 81L190 73L237 73L238 81L244 87L237 91L236 100L231 108L227 113L226 117L225 114L223 107L218 108L217 113L210 114L206 116L201 116L196 117L190 114L187 119L188 121Z","M185 81L182 95L179 100L179 102L178 105L179 106L180 109L181 111L177 113L170 118L165 119L164 121L157 124L155 123L151 124L150 121L148 119L147 115L150 115L150 112L150 107L148 103L146 101L146 95L151 87L154 79L152 76L149 70L169 75L185 81Z","M155 250L160 251L166 251L171 237L174 244L180 241L185 239L193 239L196 236L202 230L211 228L217 233L217 240L214 241L215 246L221 244L219 251L214 255L206 263L196 268L191 268L182 269L173 270L167 271L164 269L162 264L160 258L155 250Z","M206 251L204 250L202 251L200 252L198 255L201 257L202 257L203 256L205 255L206 254L207 252L206 251Z","M206 251L207 252L206 254L205 255L203 256L202 257L201 257L198 255L200 252L202 251L204 250L206 251Z","M215 228L213 228L211 228L209 227L208 227L205 226L202 225L201 223L201 222L199 221L195 218L193 216L193 215L191 212L196 212L197 213L198 213L200 211L204 208L205 207L206 206L208 205L211 204L211 206L215 206L217 206L217 207L219 207L221 208L221 213L221 215L220 218L221 219L221 221L220 221L219 224L215 228Z","M208 227L202 230L198 233L197 235L196 236L194 236L193 238L193 239L190 240L187 240L185 239L183 238L181 239L180 241L178 242L176 244L174 244L173 243L173 241L171 237L170 237L170 226L174 226L174 214L177 214L183 213L184 214L187 213L188 213L190 212L191 212L193 215L193 216L195 218L199 221L201 222L201 223L202 225L205 226L208 227Z","M170 237L170 250L166 251L164 252L161 251L160 251L159 249L157 248L155 250L152 247L151 245L150 241L149 239L148 233L148 229L147 227L145 226L143 223L141 219L140 217L137 213L137 211L139 210L141 209L144 209L146 211L147 211L163 211L166 212L176 213L183 211L186 211L189 211L190 212L190 212L188 213L187 213L184 214L183 213L177 214L174 214L174 226L170 226L170 237Z","M23 102L21 100L19 98L21 98L23 95L24 94L26 92L28 93L29 92L32 92L34 93L36 94L39 96L41 99L42 101L42 103L44 104L44 105L44 106L43 107L41 106L41 107L40 107L37 106L35 106L28 106L27 106L25 106L23 107L23 104L26 104L27 104L28 104L29 103L31 103L33 104L35 103L34 102L32 102L31 102L30 101L28 101L28 102L23 102Z","M44 106L44 104L42 101L43 98L45 96L50 96L52 96L69 93L66 78L70 63L97 78L101 81L103 83L107 91L105 96L96 96L91 98L88 97L82 99L78 102L76 103L73 104L69 109L68 112L67 114L65 113L63 113L60 114L58 114L57 112L56 112L56 110L54 108L53 107L50 108L48 108L46 107L44 108L44 106Z","M22 77L23 75L38 75L38 70L39 69L42 68L42 59L55 59L55 54L70 63L64 63L66 78L68 93L69 93L68 96L52 96L51 97L50 96L47 97L45 96L43 96L43 98L41 99L39 96L36 94L34 93L32 92L29 92L28 93L26 92L24 94L24 92L25 90L25 87L25 83L24 81L25 80L24 78L22 77Z","M101 128L97 129L96 126L97 118L96 117L96 116L94 114L93 113L94 112L95 111L96 110L98 109L99 108L100 107L101 107L104 109L104 110L105 112L104 114L105 115L103 117L102 118L101 120L101 122L101 128Z","M149 70L152 76L154 79L151 87L146 95L146 101L148 103L147 105L146 106L142 102L136 103L133 104L128 105L121 103L117 104L112 101L106 103L105 106L101 107L99 108L94 105L92 101L91 98L96 96L105 96L107 91L113 81L138 68L147 71L149 70Z","M101 128L101 120L103 117L104 114L104 110L105 106L106 103L112 101L117 104L121 103L128 105L133 104L136 103L142 102L146 106L148 108L148 109L143 114L142 117L139 121L137 124L134 127L130 125L127 127L124 133L118 134L114 135L110 130L104 128L101 128Z","M148 105L150 110L152 115L149 115L146 117L150 119L152 123L149 128L148 131L148 133L150 137L153 139L154 142L151 143L142 142L139 142L135 142L129 139L126 136L124 134L125 131L128 127L132 125L137 126L138 123L141 119L143 116L144 112L148 108L147 106L148 105Z","M94 112L93 113L94 114L96 116L96 117L97 118L96 126L97 129L94 129L93 128L92 126L92 124L93 121L92 120L91 117L91 114L90 113L90 111L94 112Z","M90 111L90 113L91 114L91 117L92 120L93 121L92 124L92 126L93 128L94 129L88 131L86 132L82 134L79 133L79 131L77 128L78 124L80 121L79 116L78 114L78 112L85 111L87 112L88 111L90 111Z","M58 114L58 114L60 114L63 115L63 113L64 114L65 113L66 115L67 114L68 114L70 114L71 116L73 116L74 115L76 115L79 116L80 121L78 124L77 128L79 131L79 133L77 133L74 132L71 132L67 133L64 134L60 135L59 135L59 132L60 131L60 130L58 129L57 128L56 127L56 126L56 124L56 123L57 123L57 122L57 121L57 120L59 120L58 117L57 116L57 115L58 114Z","M35 106L40 107L41 106L44 106L45 108L47 107L49 109L52 107L53 107L55 109L56 111L56 112L57 113L57 115L58 117L57 120L57 122L56 123L54 124L52 124L51 120L49 121L48 119L48 118L46 115L41 115L40 116L37 119L34 115L32 114L31 112L31 110L34 109L35 109L35 107L35 106Z","M23 107L25 106L27 106L28 106L35 106L35 107L35 108L35 109L34 109L34 109L32 110L31 110L29 111L27 110L26 110L25 109L25 108L24 107L23 107Z","M56 123L56 124L56 126L56 127L57 128L58 129L60 130L60 131L59 132L59 135L58 135L54 133L50 130L47 129L44 126L45 125L45 124L47 122L49 121L50 121L51 120L53 122L52 124L53 124L54 124L55 123L56 123Z","M37 119L39 117L40 116L40 116L41 115L42 115L46 115L47 116L48 118L47 119L48 119L48 121L49 121L47 122L45 124L45 125L44 126L43 126L40 125L38 123L38 121L37 119Z","M68 114L68 112L69 110L69 109L72 106L73 104L74 103L76 103L78 103L78 102L81 100L82 99L86 98L88 97L89 98L91 98L91 99L92 101L94 103L94 105L99 106L99 108L98 109L96 110L95 111L94 112L90 111L88 111L87 112L85 111L78 112L78 114L79 116L76 115L74 115L73 116L71 116L70 114L68 114Z","M199 132L196 132L191 132L189 133L183 134L181 134L177 135L171 134L166 134L164 138L159 137L154 142L153 139L150 137L148 133L148 131L149 128L154 124L156 123L162 122L166 120L166 118L174 117L179 112L182 112L184 116L184 119L188 121L190 124L195 127L199 131L199 132Z","M164 138L164 140L162 142L162 144L161 147L161 149L161 150L161 151L160 153L157 154L156 156L154 159L154 162L153 163L151 165L148 167L147 167L147 166L144 166L143 167L142 167L140 166L139 166L138 168L134 164L137 162L136 160L137 159L140 158L140 157L142 159L146 159L147 157L148 155L147 152L145 150L147 146L146 145L143 145L142 144L142 142L147 142L151 143L154 144L154 142L156 139L159 137L161 138L164 138Z","M135 142L137 142L139 142L142 142L142 142L142 144L143 145L146 145L147 146L145 150L147 152L148 155L147 157L146 159L142 159L140 157L140 158L137 159L136 160L137 162L134 164L130 160L128 158L125 154L125 153L126 152L127 149L128 146L129 146L135 146L135 142Z","M129 142L135 142L135 146L129 146L128 146L127 146L129 142Z","M213 179L216 181L221 182L224 187L222 191L222 195L223 199L211 204L206 206L204 208L198 213L196 212L190 212L189 211L183 211L178 206L186 195L186 193L186 189L187 188L189 189L193 191L199 191L203 193L206 196L208 193L205 192L204 188L204 182L206 179L213 179Z","M221 182L225 183L226 184L227 186L228 190L227 193L228 198L230 197L231 199L233 201L233 206L231 206L230 209L228 207L227 204L228 203L228 201L226 200L225 201L223 199L221 198L222 195L223 194L222 191L223 188L224 187L223 184L221 182Z","M228 190L237 191L244 189L251 186L252 191L253 201L248 209L235 215L229 219L231 226L232 231L232 234L222 239L222 242L218 242L218 235L219 224L221 219L221 213L217 207L211 206L223 199L228 201L228 207L233 206L230 197L228 190Z","M218 244L217 245L215 246L213 244L213 242L214 241L214 240L215 240L217 240L218 242L218 244Z","M142 167L141 167L140 168L140 170L139 170L138 168L139 166L140 166L142 167Z","M139 171L142 171L155 171L157 175L160 178L164 177L167 177L170 175L172 174L177 176L178 179L178 183L179 189L181 189L186 188L186 191L186 194L178 195L180 209L176 213L163 211L146 211L141 209L137 211L137 205L139 201L141 196L145 192L145 188L142 184L142 181L142 177L139 172L139 171Z","M212 158L212 160L213 161L213 162L212 162L210 164L209 166L207 166L207 162L206 160L209 160L210 158L212 158Z","M288 194L289 195L290 197L291 202L292 203L292 205L291 206L289 204L289 205L289 208L289 209L288 210L288 213L286 217L284 222L282 228L280 233L278 237L275 238L272 240L269 239L266 237L265 236L265 233L263 230L263 227L264 225L266 224L266 223L267 220L268 218L267 216L266 214L266 211L267 209L268 207L270 207L272 206L273 205L275 205L278 203L281 201L282 199L281 198L283 198L285 196L285 194L287 192L288 194Z","M23 102L28 102L28 101L30 101L31 102L32 102L34 102L35 103L33 104L31 103L29 103L28 104L27 104L26 104L23 104L23 102Z","M128 44L126 38L124 36L124 35L120 33L120 31L123 29L124 26L123 22L124 21L128 19L131 20L131 21L134 20L134 21L132 23L132 24L134 25L133 28L131 30L131 32L133 32L134 33L136 34L136 37L134 38L133 39L130 40L130 42L130 43L128 44Z","M55 54L55 53L62 46L69 45L75 42L78 39L85 37L84 35L83 29L85 25L92 23L103 21L111 21L119 20L124 21L124 26L120 31L124 35L126 38L129 47L129 51L129 55L127 59L130 63L133 64L138 68L113 81L103 83L101 81L97 78L70 63L55 54Z","M236 100L235 98L237 93L237 91L239 90L242 89L244 87L246 91L247 94L249 96L255 99L257 101L259 103L260 104L262 106L261 106L259 106L258 105L256 103L255 102L254 101L250 99L247 99L246 98L244 99L242 98L240 100L236 100Z","M81 27L83 31L86 36L80 38L75 39L71 43L66 46L55 49L55 53L52 55L49 56L44 56L42 59L34 67L31 73L22 75L22 73L25 71L26 67L30 64L31 60L35 57L38 53L43 51L48 48L51 41L53 36L59 32L65 27L69 25L75 26L81 27Z","M237 73L222 73L206 73L190 73L190 60L190 48L189 45L190 43L189 41L191 40L196 39L200 40L204 41L206 42L209 41L210 40L214 40L217 40L218 42L219 41L222 41L225 42L227 41L227 41L229 46L230 47L229 48L228 51L227 53L226 53L224 52L223 51L220 46L219 46L221 50L223 53L226 59L228 60L229 62L233 66L232 67L232 69L237 72L237 73Z","M190 73L185 80L169 75L149 70L144 69L136 66L131 65L130 61L129 57L129 53L129 49L128 44L130 42L133 39L136 37L141 35L146 36L153 40L162 42L168 43L169 39L173 36L182 36L184 37L190 38L189 41L189 45L190 60L190 73Z","M281 122L265 133L259 135L255 136L249 137L246 138L244 137L237 134L233 133L231 131L227 126L224 123L223 121L226 120L227 113L229 110L233 106L236 100L242 98L246 98L250 99L255 102L258 105L258 108L257 110L259 111L261 112L262 115L265 118L281 122Z","M259 106L261 106L262 106L263 107L263 108L261 109L263 110L261 112L260 111L259 111L257 111L257 110L257 109L258 108L259 106Z","M286 110L286 110L286 110L286 112L286 115L286 117L284 119L281 122L278 122L265 118L263 117L262 115L260 113L261 112L263 110L264 111L265 112L266 113L268 113L272 113L277 112L280 111L282 111L284 110L286 110L286 110Z","M226 153L217 154L213 154L212 154L209 155L208 155L208 152L209 151L210 148L210 146L212 144L213 144L215 142L213 142L213 138L213 138L215 137L218 138L221 137L224 137L226 135L228 138L228 139L230 143L229 146L227 148L226 150L226 153Z","M212 154L213 156L213 158L212 158L212 158L210 158L209 160L206 160L206 158L207 158L207 156L208 155L209 155L212 154Z","M213 138L209 134L205 134L202 135L199 131L195 127L190 124L188 121L187 119L189 116L193 114L196 117L198 116L202 117L206 116L208 115L213 116L217 113L219 109L221 108L223 107L223 112L225 115L226 117L225 121L222 123L226 125L229 127L228 133L224 137L218 138L213 138Z"];
function svgWrap(inner, cap){
  return '<div class="dgm"><svg viewBox="0 0 320 300" role="img" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>'+
    (cap? '<div class="cap">'+esc(cap)+'</div>':'')+'</div>';
}
function diagram(key){
  if(key==='graticule'){
    var g='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    g += '<g fill="#DFF0E4" stroke="#CFE3D6" stroke-width="0.7">'+AFR_RINGS.map(function(d){ return '<path d="'+d+'"/>'; }).join('')+'</g>';
    var lats=[[18.2,'٣٧°٤٠ شمالًا',0],[67.8,'مدار السرطان',0],[150,'خط الاستواء',1],[232.3,'مدار الجدي',0],[271.3,'٣٤°٤٠ جنوبًا',0]];
    lats.forEach(function(L){
      var y=L[0], eq=L[2];
      g += '<line x1="8" y1="'+y+'" x2="312" y2="'+y+'" '+(eq?'class="draw" ':'')+'stroke="'+(eq?'#C9A227':'#C9AE6A')+'" stroke-width="'+(eq?2:1)+'" opacity="0.9"'+(eq?'':' stroke-dasharray="4 3"')+'/>';
      g += '<text x="312" y="'+(y<30?(y+11):(y-4))+'" font-size="8" fill="#6B5A2A" text-anchor="start">'+L[1]+'</text>';
    });
    g += '<line x1="22" y1="16" x2="22" y2="290" stroke="#C9AE6A" stroke-width="1" stroke-dasharray="4 3" opacity="0.8"/>';
    g += '<line x1="294" y1="16" x2="294" y2="290" stroke="#C9AE6A" stroke-width="1" stroke-dasharray="4 3" opacity="0.8"/>';
    g += '<text x="22" y="12" font-size="8" fill="#6B5A2A" text-anchor="middle">١٧° غربًا</text>';
    g += '<text x="294" y="12" font-size="8" fill="#6B5A2A" text-anchor="middle">٥١° شرقًا</text>';
    g += '<text x="120" y="28" font-size="8.5" fill="#0B3B2E" text-anchor="middle">البحر المتوسط</text>';
    g += '<text x="13" y="150" font-size="8.5" fill="#0B3B2E" text-anchor="middle" transform="rotate(-90 13 150)">المحيط الأطلنطي</text>';
    g += '<text x="235" y="294" font-size="8.5" fill="#0B3B2E" text-anchor="middle">المحيط الهندي</text>';
    g += '<circle cx="222" cy="42" r="4" fill="#C9A227" class="key"/><text x="231" y="37" font-size="8" fill="#8A6D0B">قناة السويس</text>';
    return svgWrap(g,'رسم توضيحي مبسط: إفريقيا وخطوط الطول ودوائر العرض بالقيم اللي في الدرس.');
  }
  if(key==='importance'){
    var g2='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    g2 += '<g transform="translate(66,56) scale(0.6)" fill="#DFF0E4" stroke="#CFE3D6" stroke-width="0.8">'+AFR_RINGS.map(function(d){ return '<path d="'+d+'"/>'; }).join('')+'</g>';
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
    g3 += '<g fill="#EAF5EE" stroke="#0B3B2E" stroke-width="0.55" stroke-linejoin="round">'+AFR_RINGS.map(function(d){ return '<path d="'+d+'"/>'; }).join('')+'</g>';
    g3 += '<circle cx="100" cy="52" r="4.5" fill="#0B3B2E" class="key"/><text x="109" y="48" font-size="9" fill="#0B3B2E">الجزائر</text><text x="109" y="60" font-size="7.5" fill="#5E7A6E">أكبر مساحة</text>';
    g3 += '<circle cx="226" cy="52" r="4.5" fill="#C9A227"/><text x="216" y="44" font-size="9" fill="#0B3B2E" text-anchor="start">مصر</text>';
    g3 += '<text x="160" y="292" font-size="9.5" fill="#0B3B2E" text-anchor="middle">٥٤ دولة في القارة</text>';
    return svgWrap(g3,'رسم توضيحي مبسط: دول القارة وأكبر دولة مساحة وأكترها سكانًا.');
  }
  if(key==='discoveries'){
    var g4='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    g4 += '<line x1="296" y1="150" x2="24" y2="150" class="draw" stroke="#C9A227" stroke-width="3"/>';
    g4 += '<circle r="4" fill="#C9A227"><animateMotion dur="7s" repeatCount="indefinite" path="M296 150 L24 150"/></circle>';
    g4 += '<polygon points="24,150 36,144 36,156" fill="#C9A227"/>';
    var stops=[[266,'حرخوف','رحلات نحو الجنوب'],[190,'نخاو الثاني','بعثة حوالين القارة'],[114,'ابن بطوطة','وصل لمالي'],[40,'البرتغاليون','القرن ١٥ · رأس الرجاء الصالح']];
    stops.forEach(function(st,k){
      g4 += '<circle cx="'+st[0]+'" cy="150" r="'+(k===0?6:5)+'" fill="#0B3B2E"'+(k===0?' class="key"':'')+'/>';
      g4 += '<text x="'+st[0]+'" y="134" font-size="9.5" fill="#0B3B2E" text-anchor="middle">'+st[1]+'</text>';
      g4 += '<text x="'+st[0]+'" y="172" font-size="7.5" fill="#5E7A6E" text-anchor="middle">'+st[2]+'</text>';
    });
    g4 += '<text x="160" y="230" font-size="8.5" fill="#5E7A6E" text-anchor="middle">الزمن ماشي من اليمين إلى اليسار</text>';
    g4 += '<text x="160" y="250" font-size="8.5" fill="#5E7A6E" text-anchor="middle">دور مصر ثم العرب ثم الأوروبيين</text>';
    return svgWrap(g4,'خط زمني مبسط: أدوار المصريين والعرب والأوروبيين في اكتشاف القارة، زي ما في الدرس.');
  }
  if(key==='plateaus'){
    var p='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    p += '<g fill="#DFF0E4" stroke="#CFE3D6" stroke-width="0.7">'+AFR_RINGS.map(function(d){ return '<path d="'+d+'"/>'; }).join('')+'</g>';
    var pts=[[112,64,'هضبة شمال إفريقيا','منخفضة وواسعة'],[248,118,'هضبة الحبشة','أعلى هضاب القارة'],[170,168,'هضبة البحيرات','خط الاستواء يمر بها'],[186,236,'الهضبة الجنوبية','الأخدود العظيم']];
    pts.forEach(function(q,k){
      p += '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="4.5" fill="#0B3B2E"'+(k===0?' class="key"':'')+'/>';
      p += '<text x="'+(q[0]+8)+'" y="'+(q[1]-4)+'" font-size="9" fill="#0B3B2E" text-anchor="start">'+q[2]+'</text>';
      p += '<text x="'+(q[0]+8)+'" y="'+(q[1]+7)+'" font-size="7.5" fill="#5E7A6E" text-anchor="start">'+q[3]+'</text>';
    });
    return svgWrap(p,'رسم توضيحي مبسط: مواقع الهضاب الأربع في القارة زي ما في الدرس.');
  }
  if(key==='mountains'){
    var m='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    m += '<g fill="#DFF0E4" stroke="#CFE3D6" stroke-width="0.7">'+AFR_RINGS.map(function(d){ return '<path d="'+d+'"/>'; }).join('')+'</g>';
    function tri(x,y,c){ return '<polygon points="'+x+','+(y-7)+' '+(x-6)+','+(y+5)+' '+(x+6)+','+(y+5)+'" fill="'+c+'"/>'; }
    m += tri(76,66,'#0B3B2E')+'<text x="86" y="62" font-size="8.5" fill="#0B3B2E" text-anchor="start">أطلس (التوائية)</text>';
    m += tri(246,104,'#0B3B2E')+'<text x="254" y="100" font-size="8" fill="#0B3B2E" text-anchor="start">البحر الأحمر</text>';
    m += tri(214,170,'#C9A227')+'<text x="224" y="166" font-size="8.5" fill="#8A6D0B" text-anchor="start">كلمنجارو</text>';
    m += tri(196,236,'#0B3B2E')+'<text x="206" y="232" font-size="8" fill="#0B3B2E" text-anchor="start">دراكنزبرج</text>';
    m += tri(166,262,'#0B3B2E')+'<text x="150" y="284" font-size="8" fill="#0B3B2E" text-anchor="middle">جبال الكاب</text>';
    m += '<text x="160" y="22" font-size="8.5" fill="#5E7A6E" text-anchor="middle">أعلى قمة في القارة: كلمنجارو</text>';
    return svgWrap(m,'رسم توضيحي مبسط: أشهر الجبال ومواقعها التقريبية.');
  }
  if(key==='plains'){
    var pl='<rect x="0" y="0" width="320" height="300" fill="#FBF8F1"/>';
    pl += '<g fill="#DFF0E4" stroke="#CFE3D6" stroke-width="0.7">'+AFR_RINGS.map(function(d){ return '<path d="'+d+'"/>'; }).join('')+'</g>';
    pl += '<path d="M214 56 C206 90, 200 110, 196 150 C192 190, 194 220, 190 250" class="draw" fill="none" stroke="#2E7DA8" stroke-width="2.5"/>';
    pl += '<circle r="4" fill="#2E7DA8"><animateMotion dur="6s" repeatCount="indefinite" path="M214 56 C206 90, 200 110, 196 150 C192 190, 194 220, 190 250"/></circle>';
    pl += '<text x="228" y="150" font-size="8.5" fill="#2E7DA8" text-anchor="start">وادي النيل</text>';
    pl += '<text x="160" y="26" font-size="8.5" fill="#0B3B2E" text-anchor="middle">سهول البحر المتوسط</text>';
    pl += '<text x="312" y="120" font-size="8" fill="#0B3B2E" text-anchor="start">سهول البحر الأحمر</text>';
    pl += '<text x="250" y="292" font-size="8" fill="#0B3B2E" text-anchor="middle">سهول المحيط الهندي</text>';
    pl += '<text x="8" y="150" font-size="8" fill="#0B3B2E" text-anchor="start">سهول المحيط الأطلنطي</text>';
    pl += '<text x="160" y="210" font-size="7.5" fill="#5E7A6E" text-anchor="middle">سهول فيضية من طمي الأنهار</text>';
    return svgWrap(pl,'رسم توضيحي مبسط: السهول الساحلية على حدود القارة ووادي النيل.');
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
var audio = null, audioRate = 1, whyAudio = null;
function renderLesson(id, secId){
  var ls = L(id); if(!ls || !ls.ready){ location.hash='#/'; return; }
  var v = document.getElementById('view'); v.innerHTML=''; hud();
  v.appendChild(el('div', null, '<h1 class="title">'+esc(ls.title)+'</h1><div class="cite">'+esc(ls.unit)+' · الدرس '+ar(ls.lessonNo)+' · صفحة '+ar(ls.page)+'</div>'));
  if(ls.segments && ls.segments.length){
    v.appendChild(el('div','audio',
      '<div class="at"><b>شرح صوتي</b><span id="segLbl">—</span></div>'+
      '<div class="audio-controls">'+
        '<button class="play" id="playBtn">▶</button>'+
        '<div class="bar" id="bar"><i id="barFill"></i></div>'+
        '<select class="speed" id="speedSel"><option value="0.75">×٠٫٧٥</option><option value="1" selected>×١</option><option value="1.25">×١٫٢٥</option></select>'+
      '</div>'+
      '<div class="timeRow"><span id="timeLbl">٠:٠٠ / ٠:٠٠</span></div>'+
      '<div class="segs" id="segDots"></div>'+
      '<div class="checkpoint" id="cp" style="display:none">'+
        '<div class="cp-title">وقفة صغيرة يا زياد 👇</div>'+
        '<div class="cp-q" id="cpQ"></div>'+
        '<div class="row" style="margin-top:10px"><button class="btn small gold" id="cpDone">ردّدت / جاوبت · كمّل</button>'+
        '<button class="btn small ghost" id="cpShow">شوف الإجابة</button></div>'+
        '<div class="cp-a" id="cpA" style="display:none"></div>'+
      '</div>'+
      '<div class="note" id="audioNote">جاري تحميل الشرح…</div>'));
  }
  ls.sections.forEach(function(sec){
    var c = el('div','card section reveal',
      '<div class="section-title">'+esc(sec.title)+'</div>'+
      diagram(sec.diagram)+
      '<p>'+esc(sec.text)+'</p>'+
      '<button class="btn ghost small why-btn">مش فاهم؟ اسمع الشرح الأبسط</button>'+
      '<div class="why" style="display:none"><span class="lbl">ببساطة</span><p>'+esc(sec.simpler)+'</p><span class="lbl">مثال من حياتك</span><p>'+esc(sec.example)+'</p></div>');
    c.id = 'sec-'+sec.id;
    var btn = c.querySelector('.why-btn'), box = c.querySelector('.why');
    btn.onclick = function(){
      var s = st(ls.id);
      if(s.sections.indexOf(sec.id)<0){ s.sections.push(sec.id); save(); }
      if(sec.whyAudio){
        if(whyAudio){ whyAudio.pause(); }
        if(whyAudio && whyAudio._k === sec.whyAudio && box.style.display !== 'none'){
          box.style.display='none'; btn.textContent='مش فاهم؟ اسمع الشرح الأبسط'; return;
        }
        whyAudio = new Audio('audio/'+sec.whyAudio+'.mp3');
        whyAudio._k = sec.whyAudio;
        whyAudio.play().catch(function(){ toast('الصوت مش جاهز'); });
        whyAudio.onended = function(){ box.style.display='none'; btn.textContent='مش فاهم؟ اسمع الشرح الأبسط'; };
        box.style.display='block';
        btn.textContent='اقفل الشرح الأبسط';
        return;
      }
      var open = box.style.display !== 'none';
      box.style.display = open ? 'none' : 'block';
      btn.textContent = open ? 'مش فاهم؟ اسمع الشرح الأبسط' : 'تمام، فهمت';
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
  wirePlayer(ls); wireCards(ls); wireWriting(ls); wireReveal();
  if(secId){
    var target = document.getElementById('sec-'+secId);
    if(target){ setTimeout(function(){ target.scrollIntoView({behavior:'smooth', block:'start'}); }, 120); }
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
function wirePlayer(ls){
  var segs = ls.segments || []; if(!segs.length) return;
  var s = st(ls.id);
  if(!s.segs || s.segs.length !== segs.length) s.segs = segs.map(function(){ return false; });
  var idx = 0;
  for(var i=0;i<segs.length;i++){ if(!s.segs[i]){ idx = i; break; } idx = Math.min(i, segs.length-1); }
  var playBtn=document.getElementById('playBtn'), fill=document.getElementById('barFill'), note=document.getElementById('audioNote');
  var speed=document.getElementById('speedSel'), timeLbl=document.getElementById('timeLbl'), barEl=document.getElementById('bar');
  var cp=document.getElementById('cp'), cpQ=document.getElementById('cpQ'), cpA=document.getElementById('cpA'), segLbl=document.getElementById('segLbl'), dots=document.getElementById('segDots');
  function fmt(sec){ if(!isFinite(sec)||sec<0) sec=0; var m=Math.floor(sec/60), ss=Math.floor(sec%60); return ar(m+':'+(ss<10?'0':'')+ss); }
  function upd(){ if(timeLbl) timeLbl.textContent = fmt(audio.currentTime)+' / '+fmt(audio.duration); }
  function paint(){
    segLbl.textContent = 'مقطع '+ar(idx+1)+' من '+ar(segs.length);
    var h='';
    for(var i=0;i<segs.length;i++){ h += '<span class="dot'+(s.segs[i]?' done':'')+(i===idx?' now':'')+'"></span>'; }
    var done = s.segs.filter(Boolean).length;
    dots.innerHTML = h + '<span class="dots-lbl">'+ar(done)+' / '+ar(segs.length)+' خلصوا</span>';
  }
  audio = new Audio(); audio.preload='metadata'; audio.playbackRate=audioRate; window.__prepAudio=audio;
  function loadSeg(i){
    idx = i;
    audio.src = 'audio/'+segs[i].file+'.mp3';
    audio.playbackRate = audioRate;
    fill.style.width='0%';
    note.textContent = 'المقطع '+ar(i+1)+' · بيشتغل من غير نت';
    playBtn.textContent='▶';
    cp.style.display='none'; cpA.style.display='none';
    paint();
  }
  audio.addEventListener('timeupdate', function(){ if(audio.duration) fill.style.width=(audio.currentTime/audio.duration*100)+'%'; upd(); });
  audio.addEventListener('loadedmetadata', upd);
  audio.addEventListener('ended', function(){
    playBtn.textContent='▶';
    var q = segs[idx];
    cpQ.textContent = q.q;
    cpA.textContent = q.a;
    cpA.style.display='none';
    cp.style.display='block';
    cp.scrollIntoView({behavior:'smooth', block:'center'});
  });
  playBtn.onclick = function(){
    if(audio.paused){ audio.play().catch(function(){ toast('اضغط تاني للتشغيل'); }); playBtn.textContent='❙❙'; }
    else { audio.pause(); playBtn.textContent='▶'; }
  };
  speed.onchange = function(){ audioRate=parseFloat(speed.value); audio.playbackRate=audioRate; };
  if(barEl) barEl.onclick = function(ev){ if(!isFinite(audio.duration)) return; var r=barEl.getBoundingClientRect(); var f=1-(ev.clientX-r.left)/r.width; if(f<0)f=0; if(f>1)f=1; audio.currentTime=f*audio.duration; upd(); };
  document.getElementById('cpDone').onclick = function(){
    s.segs[idx]=true; S.points+=3; save(); playSnd('correct');
    cp.style.display='none'; paint();
    if(idx+1 < segs.length){
      loadSeg(idx+1);
      audio.play().catch(function(){});
      playBtn.textContent='❙❙';
    } else {
      note.innerHTML = '<b>برافو يا زياد! خلّصت شرح الدرس كله.</b> يلا نجرب الاختبار القصير.';
      toast('برافو يا زياد!');
    }
  };
  document.getElementById('cpShow').onclick = function(){ cpA.style.display='block'; };
  loadSeg(idx);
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
