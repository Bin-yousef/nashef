/* نشّف — warm-up built from the day's own exercises. Loaded after play.js (uses S, D, LIB, SLOTS, getPlan, curDay,
   editToday, startTimer, MODE, esc, AR, toast).
   Three parts, in the order the evidence supports:
   1. general: ~5 min easy cardio that raises muscle temperature (Fradkin 2010 meta-analysis)
   2. dynamic moves for the joints and muscles of today's slots (Behm 2016: dynamic > long static holds)
   3. specific ramp-up sets before each new main movement, with loads taken from the user's own records
      (McCrary 2015, Ribeiro 2021: specific/high-load warm-up sets help strength)
   Stored: wo-<date>.wu = {day, done, at} */
"use strict";

/* movement pattern of each slot; slots not listed are isolation work and need no ramp-up sets */
const PATTERN = {bench:"hpush", incdb:"hpush", chestm:"hpush", ohp:"vpush", row:"hpull", crow:"hpull", latpd:"vpull", pullup:"vpull",
  squat:"squat", lpress:"squat", hack:"squat", lunge:"squat", rdl:"hinge", hipt:"glute"};
const EXTRA = {lcurl:"ham", slcurl:"ham", calf:"calf", lext:"quad", curl_i:"arms", pushd:"arms", ohtri:"arms", bbcurl:"arms", hammer:"arms",
  lat:"delt", fly:"hpush", face:"hpull", rdelt:"hpull", plank:"core", knee:"core"};

/* dynamic moves. need: equipment (any of, "|"), lim: skipped for that pain area, alt: used instead */
const WU = {
  leg_swing:{n:"مرجحة الرجل قدام وورا", d:"١٠ لكل رجل", c:"امسك الجدار وكبّر المرجحة شوي شوي، بدون نتر.", s:2},
  leg_side:{n:"مرجحة الرجل يمين ويسار", d:"١٠ لكل رجل", c:"قدّام جسمك والجذع ثابت.", s:2},
  wgs:{n:"طعنة مع لف الصدر", d:"٥ لكل جهة", c:"طعنة طويلة، نزّل كوعك جنب القدم الأمامية، ثم افتح ذراعك للسقف.", s:2, lim:"knee", alt:"hip_cars"},
  hip_cars:{n:"دوائر الورك وأنت واقف", d:"٦ لكل جهة", c:"امسك الجدار وارسم بالركبة دائرة كبيرة ببطء.", s:2},
  bw_squat:{n:"سكوات بوزن الجسم", d:"١٠", c:"انزل ببطء لنفس عمق تمرينك، والركبة باتجاه أصابع القدم.", lim:"knee", alt:"box_squat"},
  box_squat:{n:"جلوس وقيام من البنش", d:"١٠", c:"نفس السكوات بس تجلس على البنش وتقوم، بمدى ما يألمك.", img:"img/wu/bw_squat.jpg"},
  hinge:{n:"انحناءة الورك (قود مورنينق) بدون وزن", d:"١٠", c:"زي الصورة بس بدون بار: يدك ورا راسك، ادفع الورك للخلف لين تحس شد خفيف في الخلفية، والظهر مستقيم.", lim:"back", alt:"bridge"},
  bridge:{n:"جسر المقعدة", d:"١٢ ووقفة ثانيتين فوق", c:"ادفع بكعبك واعصر المقعدة بدون ما تقوّس ظهرك."},
  ankle:{n:"دفع الركبة قدّام عند الجدار", d:"١٠ لكل رجل", c:"يدك على الجدار ورجل قدّام الثانية: اثنِ ركبة الرجل الأمامية لقدّام والكعب لاصق بالأرض، ثم ارجع.", s:2},
  calf_raise:{n:"رفع كعب بطيء", d:"١٥", c:"بوزن جسمك بس: اطلع لأعلى نقطة وانزل ببطء.", img:"img/calf.jpg"},
  arm_circ:{n:"دوائر الذراع", d:"١٠ قدّام و١٠ ورا", c:"ابدأ صغيرة وكبّرها تدريجياً."},
  scap_push:{n:"ضغط لوحي الكتف", d:"١٠", c:"وضعية الضغط والذراع مفرودة: قرّب لوحي الكتف من بعض ثم بعّدهم."},
  scap_pull:{n:"شد لوحي الكتف وأنت معلّق", d:"٨", c:"تعلّق والذراع مفرودة، ونزّل لوحي الكتف لتحت بدون ما تثني الكوع.", need:"pull", alt:"straight_pd"},
  straight_pd:{n:"سحب كيبل بذراع مفرودة خفيف", d:"١٢", c:"وزن خفيف، اسحب البار لفخذك والذراع مفرودة.", need:"cable", alt:"ytw"},
  ext_rot:{n:"تدوير الكتف للخارج بالمطاط", d:"١٢ لكل يد", c:"الكوع لاصق بجنبك ومثني ٩٠ درجة، دوّر الساعد للخارج ببطء.", need:"acc|cable", alt:"side_er", s:2},
  side_er:{n:"تدوير الكتف للخارج على جنبك", d:"١٢ لكل يد", c:"نايم على جنبك والكوع على خصرك، ارفع الساعد للسقف ببطء. بدون وزن أو بوزن خفيف جداً.", s:2},
  pull_apart:{n:"سحب المطاط للجانبين", d:"١٥", c:"الذراع ممدودة قدّام صدرك، افتح واعصر لوحي الكتف.", need:"acc", alt:"ytw", img:"img/band_apart.jpg"},
  ytw:{n:"رفرفة خلفية بدون وزن (حرف T)", d:"١٢", c:"مايل لقدّام والظهر مستقيم، افتح ذراعيك للجانب وأنت تعصر لوحي الكتف. بدون دمبل."},
  scaption:{n:"رفع الذراع بزاوية Y", d:"١٠", c:"إبهامك لفوق، ارفع ذراعيك بين قدّام والجنب لمستوى الكتف أو أعلى شوي. بدون وزن أو ١–٢ كجم."},
  dislocate:{n:"تمرير عصا أو مطاط من قدّام لورا", d:"١٠", c:"قبضة عريضة والذراع مفرودة، وبمدى ما يألم.", lim:"shoulder", alt:"scaption"},
  t_rot:{n:"لف الصدر وأنت جالس", d:"٦ لكل جهة", c:"اجلس على البنش ويدينك ورا راسك، لف صدرك يمين ثم يسار ببطء والورك ثابت.", s:2},
  cat_cow:{n:"قطة وجمل", d:"٨", c:"على أربع: قوّس ظهرك لفوق ثم نزّله ببطء مع النفس."},
  incl_push:{n:"ضغط مائل على البنش", d:"٨ سهلة", c:"بدون تعب، بس عشان تفتح الصدر والترايسبس."},
  elbow:{n:"تدوير الرسغ وثني الكوع", d:"٢٠ ثانية", c:"دوائر بالرسغ، وافتح واثنِ الكوع بدون وزن."}
};
/* ordered by priority; the first that apply are taken */
const LOWER_WU = [["leg_swing",p=>p.squat||p.hinge||p.glute||p.ham], ["wgs",p=>p.squat||p.hinge||p.glute], ["bw_squat",p=>p.squat||p.quad],
  ["hinge",p=>p.hinge||p.ham], ["bridge",p=>p.glute], ["ankle",p=>p.squat||p.calf], ["leg_side",p=>p.squat], ["calf_raise",p=>p.calf]];
const UPPER_WU = [["arm_circ",p=>p.up], ["scap_push",p=>p.hpush], ["scap_pull",p=>p.vpull], ["ext_rot",p=>p.hpush||p.vpush||p.delt],
  ["pull_apart",p=>p.hpull||p.vpull], ["scaption",p=>p.vpush||p.delt], ["t_rot",p=>p.hpull], ["dislocate",p=>p.hpush],
  ["cat_cow",p=>p.hpull], ["incl_push",p=>p.hpush], ["elbow",p=>p.arms]];

function wuResolve(id, prog){
  const seen=new Set();
  while(id && !seen.has(id)){ seen.add(id); const m=WU[id];
    const gearOK = !m.need || m.need.split("|").some(t=>prog.eq.includes(t));
    if(gearOK && !(m.lim && prog.lim.includes(m.lim))) return id;
    id=m.alt; }
  return null;
}
function dayPatterns(day){
  const p={}; (day.ex||[]).forEach(e=>{ const s=e[4]; if(PATTERN[s]) p[PATTERN[s]]=1; if(EXTRA[s]) p[EXTRA[s]]=1; });
  p.up = !!(p.hpush||p.vpush||p.hpull||p.vpull||p.delt||p.arms);
  p.low = !!(p.squat||p.hinge||p.glute||p.ham||p.calf||p.quad);
  return p;
}
function pickMoves(list, p, prog, n, used){
  const out=[]; for(const [id,ok] of list){ if(out.length>=n) break; if(!ok(p)) continue;
    const r=wuResolve(id,prog); if(r && !used.has(r)){ used.add(r); out.push(r); } }
  return out;
}
/* the whole warm-up for one programme day */
function warmFor(idx){
  const prog=S.program, day=getPlan().days[idx]; if(!day || !day.ex.length) return null;
  const p=dayPatterns(day), used=new Set(), both=p.up && p.low;
  const moves = both ? [...pickMoves(LOWER_WU,p,prog,3,used), ...pickMoves(UPPER_WU,p,prog,3,used)]
                     : p.low ? pickMoves(LOWER_WU,p,prog,5,used) : pickMoves(UPPER_WU,p,prog,5,used);
  const prefs=prog.cardio, knee=prog.lim.includes("knee");
  const gen = p.low ? (prefs.includes("bike")||knee ? "bike" : prefs.includes("ellip") ? "ellip" : "walk")
                    : (prefs.includes("rowerg") ? "rowerg" : prefs.includes("ellip") ? "ellip" : prefs.includes("bike") ? "bike" : "walk");
  return {day, p, moves, gen, ramps:rampPlan(day.ex)};
}

/* ---------- ramp-up sets ---------- */
const roundTo = (x,step) => Math.round(x/step)*step;
function workWeight(id, reps){
  const last=S.lifts && S.lifts[id], info=LIB[id]; if(!last || !last.w || info.time) return 0;
  const top=parseInt(String(reps).split("–").pop(),10);
  return last.r>=top ? last.w+(info.big?5:2.5) : last.w;
}
/* which exercises of the day get ramp-up sets: the first one, and later the first of each new main pattern */
function rampPlan(ex){
  const seen=new Set(), out={};
  ex.forEach(([id,,,reps,slot],k)=>{
    const pat=PATTERN[slot]; if(!pat || seen.has(pat)) return; seen.add(pat);
    const info=LIB[id], top=parseInt(String(reps).split("–").pop(),10), heavy=top<=6 || info.big;
    const scheme = k===0 ? (heavy ? [[.5,8],[.7,4],[.85,2]] : [[.5,8],[.75,4]]) : (heavy ? [[.55,6],[.8,3]] : [[.6,6]]);
    out[id]={first:k===0, scheme, reps};
  });
  return out;
}
function rampText(id, r){
  const info=LIB[id], n=r.scheme.length;
  if(info.time) return "";
  if(id==="pullup" || id==="band_pullup" || id==="chinup") return "تعليق مع شد لوحي الكتف × ٨، ثم ٣ عقلات سهلة (أو بمساعدة).";
  if(id==="dips") return "٥ ديبس بنص المدى، ثم ٣ كاملة.";
  if(id==="pushup") return "٨ ضغط مائل على البنش.";
  if(SLOTS.lunge.o.includes(id)) return "مجموعة بدون وزن: ٦ لكل رجل.";
  const w=workWeight(id, r.reps);
  if(!w){
    if(info.bw) return "مجموعة سهلة بوزن الجسم: نص تكرارات الشغل.";
    return n>=3 ? "ما عندك وزن مسجّل: خفيف جداً × ٨، ثم نص وزن الشغل × ٤، ثم ٨٥٪ منه × ٢."
         : n===2 ? "ما عندك وزن مسجّل: نص وزن الشغل × ٦–٨، ثم ٧٥–٨٠٪ منه × ٣–٤."
                 : "ما عندك وزن مسجّل: مجموعة بـ٦٠٪ من وزن الشغل × ٦.";
  }
  const bar=info.need==="bb", step=info.need==="db" ? 2.5 : (info.need==="machine"||info.need==="cable") ? 5 : 2.5, min=bar ? 20 : step;
  const sets=[]; r.scheme.forEach(([pct,reps])=>{ let x=Math.max(min, roundTo(w*pct, step)); if(x>=w) return;
    const prev=sets[sets.length-1]; if(prev && prev[0]>=x){ prev[1]=Math.max(prev[1],reps); return; } sets.push([x,reps]); });
  if(!sets.length) return "";
  return sets.map(([x,reps])=>`${bar&&x===20?"البار فاضي":AR(x)+" كجم"} × ${AR(reps)}`).join(" ← ")+(info.bw?" (وزن إضافي)":"");
}
/* line shown inside an exercise card (training screen and focus mode) */
function rampHtml(id, slot){
  if(!S.program) return "";
  const pl=getPlan(), d=pl.days[curDay()]; if(!d) return "";
  const r=rampPlan(d.ex)[id]; if(!r) return "";
  const t=rampText(id, r); if(!t) return "";
  return `<div class="ramp"><span class="caption">تمهيدي قبل مجموعات الشغل</span><div class="ramp-sets">${esc(t)}</div>`+
    `<p class="footnote">${r.first ? "ما تنحسب ولا تسجّلها. راحة دقيقة بينها، ودقيقتين قبل أول مجموعة شغل." : "حركة جديدة اليوم، فتكفيها مجموعات قليلة وخفيفة."}</p></div>`;
}

/* ---------- card: illustrated checklist ---------- */
const wuImg = m => WU[m].img || `img/wu/${m}.jpg`;
let wuOpen=null, wuWhy=false;
const wuSecs = m => WU[m].s===2 ? 60 : 40;
function wuItems(w){
  const g=MODE[w.gen]||MODE.walk, rampIds=Object.keys(w.ramps);
  return [
    {k:"gen", t:"تسخين عام: "+g.n, d:"٥ د", c:"ابدأ خفيف وزد الشدة شوي شوي لين تحس بدفا وعرق خفيف، وتقدر تتكلم بجمل كاملة. لا تتعب نفسك قبل الحديد."},
    ...w.moves.map(m=>({k:"m:"+m, t:WU[m].n, d:WU[m].d, c:WU[m].c, img:wuImg(m)})),
    {k:"ramp", t:"مجموعات تمهيدية", d:"٢–٣ د",
     c: rampIds.length ? `قبل «${LIB[rampIds[0]].n}»${rampIds.length>1?` وأول تمرين من كل حركة جديدة (${rampIds.slice(1).map(id=>"«"+LIB[id].n+"»").join("، ")})`:""}: أوزان متدرجة وتكرارات قليلة. الأوزان مكتوبة داخل كرت كل تمرين.`
                       : "اليوم تمارين عزل، فأول مجموعة من كل تمرين خلها أخف شوي."}
  ];
}
function wuState(d, items){
  const wu=S.wo && S.wo.wu; if(!wu || wu.day!==d) return {chk:new Set(), done:false};
  const chk=new Set(wu.chk || (wu.done ? items.map(i=>i.k) : []));
  return {chk, done:!!wu.done};
}
function renderWarm(){
  const el=document.getElementById("wu-card"); if(!el || !S.settings) return;
  const d=curDay(), w=warmFor(d); if(!w){ el.hidden=true; return; } el.hidden=false;
  const items=wuItems(w), st=wuState(d, items), n=items.filter(i=>st.chk.has(i.k)).length, done=st.done;
  const open = wuOpen==null ? !done : wuOpen;
  const mvSec=w.moves.reduce((a,m)=>a+wuSecs(m),0), total=Math.round((300+mvSec)/60)+3;
  const head=`<div class="row between"><h2>إحماء ${esc(w.day.t)}</h2><span class="pill${done?"":" alt"} num">${done?"تم ✓":AR(n)+" من "+AR(items.length)}</span></div>
    <div class="bar wu-bar" aria-hidden="true"><i style="width:${n/items.length*100}%"></i></div>`;
  if(!open){
    el.innerHTML = head + `<p class="muted">${done?"خلصت الإحماء. المجموعات التمهيدية مكتوبة داخل كرت التمرين.":"مخصص لعضلات اليوم، حوالي "+AR(total)+" دقيقة."}</p><button class="ghost" id="wu-toggle">اعرض الإحماء</button>`;
    return;
  }
  el.innerHTML = head +
    `<p class="muted">حوالي ${AR(total)} دقيقة، مخصص للعضلات والمفاصل اللي بتشتغل عليها اليوم. اضغط على كل خطوة إذا خلصتها.</p>
    <ul class="wu-list">${items.map((it,i)=>{ const on=st.chk.has(it.k); return `
      <li class="wu-item${on?" on":""}">
        <button class="wu-row" data-k="${it.k}" role="checkbox" aria-checked="${on}">
          <span class="wu-chk" aria-hidden="true">${on?"✓":AR(i+1)}</span>
          <span class="wu-txt"><span class="row between"><b>${esc(it.t)}</b><span class="caption num">${esc(it.d)}</span></span>
          <span class="footnote">${esc(it.c)}</span></span>
        </button>
        ${it.img ? `<img class="wu-img" src="${it.img}" alt="طريقة ${esc(it.t)}" loading="lazy" width="804" height="300">` : ""}
      </li>`; }).join("")}</ul>
    <div class="actions"><button id="wu-timer">ابدأ الإحماء الموجّه</button>${n<items.length?`<button class="ghost" id="wu-all">علّم الكل</button>`:""}</div>
    <p class="footnote">الصور توضح الحركة، والتكرارات المكتوبة هي المهمة. الإطالة الثابتة الطويلة (أكثر من ٦٠ ثانية للعضلة) خلها بعد التمرين. أي حركة تألمك تخطاها.</p>
    <button class="ghost" id="wu-why" aria-expanded="${wuWhy}">${wuWhy?"خبّ المصادر":"ليش كذا؟ المصادر"}</button>
    ${wuWhy ? `<div class="wu-why">
      <p><b>التسخين العام:</b> مراجعة منهجية لـ٣٢ دراسة لقت إن الإحماء حسّن الأداء في ٧٩٪ من المقاييس. <a href="https://pubmed.ncbi.nlm.nih.gov/19996770/" target="_blank" rel="noopener">Fradkin وزملاؤه ٢٠١٠</a></p>
      <p><b>الحركات الديناميكية بدل الإطالة الطويلة:</b> الإطالة الثابتة ٦٠ ثانية أو أكثر للعضلة نقصت الأداء بحوالي ٤.٦٪، وأقل من ٦٠ ثانية حوالي ١٪ بس. <a href="https://pubmed.ncbi.nlm.nih.gov/26642915/" target="_blank" rel="noopener">Behm وزملاؤه ٢٠١٦</a></p>
      <p><b>المجموعات التمهيدية:</b> فيه دليل قوي إن الإحماء الحركي بأحمال عالية يحسّن القوة والقدرة في الجزء العلوي، والإحماء الخاص بأوزان قريبة من وزن الشغل ممكن يحسّن القوة القصوى، لكن النتائج مو متفقة كلها. <a href="https://bjsm.bmj.com/content/49/14/935" target="_blank" rel="noopener">McCrary ٢٠١٥</a> · <a href="https://doi.org/10.6063/motricidade.21143" target="_blank" rel="noopener">Ribeiro ٢٠٢١</a></p>
      <p><b>بصراحة:</b> الدليل على إن الإحماء يمنع إصابات الحديد بالذات ضعيف. الهدف هنا أداء أفضل وحركة أريح. الحركات اختيار عملي حسب المفاصل اللي بتشتغل، مو بروتوكول من دراسة وحدة.</p>
      <p class="footnote">الصور من free-exercise-db (ملكية عامة).</p>
    </div>` : ""}
    ${done?`<button class="ghost" id="wu-toggle">صغّر</button>`:""}`;
}
function setWarm(mut){
  const d=curDay(), w=warmFor(d); if(!w) return;
  const items=wuItems(w), keys=items.map(i=>i.k), was=wuState(d, items);
  const chk=new Set(was.chk); mut(chk, keys);
  const done=keys.every(k=>chk.has(k));
  editToday(x => { x.wu={day:d, chk:keys.filter(k=>chk.has(k)), done, at:Date.now()}; });
  if(done && !was.done){ wuOpen=null; toast("جاهز يا بطل! الإحماء خلص، يلا على الحديد"); }
  renderWarm();
}
document.getElementById("wu-card").addEventListener("click", e => {
  const t=e.target;
  const row=t.closest(".wu-row"); if(row){ const k=row.dataset.k; setWarm(c=>{ c.has(k)?c.delete(k):c.add(k); }); return; }
  if(t.closest("#wu-toggle")){ const st=wuState(curDay(), wuItems(warmFor(curDay()))); wuOpen = !(wuOpen==null ? !st.done : wuOpen); renderWarm(); return; }
  if(t.closest("#wu-why")){ wuWhy=!wuWhy; renderWarm(); return; }
  if(t.closest("#wu-all")){ setWarm((c,keys)=>keys.forEach(k=>c.add(k))); return; }
  if(t.closest("#wu-timer")){
    const w=warmFor(curDay()); if(!w) return; const g=MODE[w.gen]||MODE.walk;
    const seg=[["wg",300,"تسخين: "+g.n,"","ابدأ خفيف وزد الشدة شوي شوي لين تعرق خفيف."],
      ...w.moves.map(m=>["wm",wuSecs(m),`${WU[m].n}، ${WU[m].d}`,wuImg(m),WU[m].c])];
    startTimer({title:"إحماء "+w.day.t, seg, kind:"wu", doneLabel:"خلصت الإحماء"});
  }
});
/* guided timer finished: tick the general part and the moves; ramp-up sets are still to do */
function warmFinished(){
  setWarm(c=>{ c.add("gen"); warmFor(curDay()).moves.forEach(m=>c.add("m:"+m)); });
  const st=wuState(curDay(), wuItems(warmFor(curDay())));
  if(!st.done){ toast("ممتاز! باقي المجموعات التمهيدية لأول تمرين");
    const first=document.querySelector("#tr-body .ramp"); if(first) first.scrollIntoView({block:"center", behavior:"smooth"}); }
}
