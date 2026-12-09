"use strict";
const app = document.querySelector('#app'), modal = document.querySelector('#modal');
const legacyKey = 'palja-theater-birth-v1', profileKey = 'palja-profiles-v1';
const state = {profile:null, chart:null, model:null, target:'natal', page:'home', scope:'원국', contexts:[], formFor:undefined, todayDate:null, partnerId:null};
const names = {hour:'시주',day:'일주',month:'월주',year:'년주'};
const tabs = {natal:'내 사주',daewoon:'대운',season:'2027년 운세',months:'월별 운세',today:'오늘 운세',match:'궁합',features:'사주 특징'};
const paths = {
 book:'<path d="M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v14"/>',
 moon:'<path d="M16 3a8 8 0 1 0 5 13A9 9 0 0 1 16 3zM5 3v4M3 5h4"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-13 4h2m3 0h2m-7 3h2"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>'
};
const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24">'+paths[k]+'</svg>';
document.querySelector('#brand-icon').textContent='술';
document.querySelector('#book-icon').innerHTML=icon('book');
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,go,cls='tiny')=>'<button type="button" class="'+cls+'" data-go="'+go+'">'+label+'</button>';
const hanStem='甲乙丙丁戊己庚辛壬癸', hanBranch='子丑寅卯辰巳午未申酉戌亥';
function pillarText(p){return p?Rules.pillarLabel(p):'미확정'}
// 좁은 칸용: 큰 한자 아래 작은 한글
function pillarStack(p){return p?Rules.pillarName(p)+'<small>'+Rules.stemNames[p.stem]+Rules.branchNames[p.branch]+'</small>':'—'}

/* ---------- 여러 사람 저장 ---------- */
// {list:[{id,name,gender,birth}], last:id}. 예전 한 명 저장(legacyKey)은 처음 읽을 때 옮깁니다.
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function loadProfiles(){
 try{const v=JSON.parse(localStorage.getItem(profileKey));if(v&&Array.isArray(v.list))return v}catch{}
 try{const old=JSON.parse(localStorage.getItem(legacyKey));if(old&&old.date){const p={id:newId(),name:'나',gender:'',birth:old},v={list:[p],last:p.id};localStorage.setItem(profileKey,JSON.stringify(v));localStorage.removeItem(legacyKey);return v}}catch{}
 return {list:[],last:null};
}
function saveProfiles(v){try{localStorage.setItem(profileKey,JSON.stringify(v));return true}catch{return false}}
const findProfile=id=>loadProfiles().list.find(p=>p.id===id)||null;
function upsertProfile(p){const v=loadProfiles(),i=v.list.findIndex(x=>x.id===p.id);if(i<0)v.list.push(p);else v.list[i]=p;v.last=p.id;return saveProfiles(v)}
function removeProfile(id){const v=loadProfiles();v.list=v.list.filter(x=>x.id!==id);if(v.last===id)v.last=v.list[0]?.id||null;return saveProfiles(v)}
const displayName=p=>p&&p.name?p.name:'이름 없음';

function popup(html){document.querySelector('#modal-body').innerHTML=html;if(!modal.open)modal.showModal()}
document.querySelector('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
function openGuide(){popup('<div class="micro">처음 보는 말이 있다면</div><h2>사주 낱말 풀이</h2>'+[
 ['사주(四柱)·팔자(八字)','태어난 해·달·날·시간을 네 기둥(사주)으로 나타내고, 기둥마다 위아래 두 글자씩 모두 여덟 글자(팔자)를 써요.'],
 ['만세력','날짜와 시간을 사주 글자로 바꿔 주는 달력이에요.'],
 ['원국','태어날 때 정해진 내 사주 여덟 글자 그 자체예요.'],
 ['천간(天干)','기둥의 위 글자예요. 甲(갑)·乙(을)·丙(병)·丁(정)·戊(무)·己(기)·庚(경)·辛(신)·壬(임)·癸(계) 열 개가 있어요.'],
 ['지지(地支)','기둥의 아래 글자예요. 子(자)·丑(축)·寅(인)·卯(묘)·辰(진)·巳(사)·午(오)·未(미)·申(신)·酉(유)·戌(술)·亥(해) 열두 개로, 띠 동물과 같은 글자예요.'],
 ['일간','태어난 날의 위 글자예요. 사주에서 \'나\'를 나타내고, 다른 글자는 모두 이 글자와 비교해서 읽어요.'],
 ['오행(五行)','목(나무)·화(불)·토(흙)·금(쇠)·수(물) 다섯 가지 기운이에요. 나무는 불을 키우고(생), 물은 불을 끄는(극) 것처럼 서로 도와주거나 누르는 사이가 있어요.'],
 ['음양(陰陽)','같은 오행 안에서도 힘차고 밖으로 뻗는 양, 부드럽고 안으로 모이는 음으로 나눠요.'],
 ['십신(十神)','나(일간)와 다른 글자의 관계에 붙인 이름 열 가지예요. 비견·겁재(친구), 식신·상관(표현), 편재·정재(돈), 편관·정관(규칙과 책임), 편인·정인(배움과 도움)이에요.'],
 ['본기','아래 글자(지지) 속에 들어 있는 대표 글자예요. 아래 글자의 관계 이름을 정할 때 써요.'],
 ['대운·연운·월운·일진','대운은 10년마다, 연운은 해마다, 월운은 달마다, 일진은 날마다 바뀌는 글자가 주는 흐름이에요.'],
 ['절기·입춘','사주에서는 1월 1일이 아니라 입춘(2월 4일 무렵)에 해가 바뀌고, 절기가 올 때마다 달이 바뀌어요.'],
 ['합·충·신살','글자끼리 손을 잡는 짝이 합, 부딪히는 짝이 충이에요. 신살은 도화·역마·화개처럼 특정한 글자 조합에 붙인 이름표예요.']
].map(([t,d])=>'<h3>'+t+'</h3><p>'+d+'</p>').join('')+
'<h2 style="margin-top:22px">계산 기준</h2><h3>입력 범위</h3><p>대한민국에서 태어난 사람을 기준으로, 1909년 1월 1일부터 2027년 12월 31일까지 계산해요. 음력은 양력으로 바꾼 뒤 계산해요. 태어날 때 시계가 가리킨 시각을 넣어 주세요.</p><h3>서머타임</h3><p>1948~1951년, 1955~1960년, 1987~1988년에는 여름에 시계를 1시간 앞당겼어요(서머타임). 이 기간에 태어났다면 시계 시각에서 1시간을 빼서 계산해요. 이미 뺀 시각을 알고 있다면 \'시간 계산 옵션\'에서 끌 수 있어요.</p><h3>밤 11시~12시에 태어났다면</h3><p>밤 11시부터 새벽 1시 전까지를 자시라고 해요. 기본(야자시)은 밤 11시대에 태어나도 날짜는 그날로 두고, 시간 글자만 다음 날 기준으로 정해요. 정자시를 고르면 밤 11시부터 다음 날로 봐요.</p><h3>30분 보정</h3><p>한국의 시계는 실제 해의 위치보다 30분쯤 빨라요. \'30분 보정\'을 켜면 시각을 30분 늦춰서 날과 시간 글자를 정해요. 1912년 이전과 1954~1961년에는 원래 시계가 맞았기 때문에 보정하지 않아요.</p><h3>정할 수 없는 글자</h3><p>태어난 시간을 모르면 시주를 비워 둬요. 절기가 바뀌는 날에 시간을 모르면, 시간에 따라 달라지는 기둥도 정하지 않고 두 가지 경우를 모두 보여 줘요.</p><h3>대운</h3><p>태어난 해의 위 글자가 양인 남성과 음인 여성은 대운이 앞으로(순행), 그 밖에는 거꾸로(역행) 흘러요. 태어난 때부터 다음(또는 바로 앞) 절기까지의 날 수를 3으로 나누면 첫 대운이 시작하는 나이가 나와요. 나이는 만 나이로 어림한 값이에요.</p><h3>달력 자료</h3><p>음력·양력 바꾸기는 korean-lunar-calendar, 해의 위치 계산은 Astronomy Engine을 썼어요(둘 다 MIT 라이선스). 2027년 절기는 한국천문연구원 자료를 따랐어요.</p><p><a href="https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027" target="_blank" rel="noopener">한국천문연구원 2027년 달력자료</a> · <a href="calendar-sources.txt" target="_blank" rel="noopener">데이터 출처와 라이선스</a></p><h3>풀이와 개인정보</h3><p>풀이는 정해진 규칙으로 만들어요. 사주의 기본 개념은 <a href="https://encykorea.aks.ac.kr/Article/E0025957" target="_blank" rel="noopener">한국민족문화대백과사전</a>에서도 볼 수 있어요. 질문에 대한 답도 이 기기 안에서 만들고, 출생 정보는 \'이 기기에 저장\'을 골랐을 때만 이 브라우저에 남아요.</p>')}

/* ---------- 홈 ---------- */
function home(){
 const cards=[['book','내 사주 풀이','타고난 성향과 다섯 기운(오행)','natal'],['user','대운','10년마다 바뀌는 큰 흐름','daewoon'],['moon','2027년 운세','丁未(정미)년은 나에게 어떤 해일까','season'],['calendar','월별 운세','절기마다 바뀌는 열두 달의 흐름','months'],['calendar','오늘 운세','오늘 날짜의 글자와 내 사주','today'],['user','궁합','저장한 두 사람의 사주 비교','match']];
 const cycle=[['木','목','나무'],['火','화','불'],['土','토','흙'],['金','금','쇠'],['水','수','물']];
 const saved=loadProfiles().list;
 const people=saved.length?'<section class="program"><div class="section-top"><h2>저장한 사람</h2>'+button('+ 새 사람 입력','new')+'</div><div class="people">'+saved.map(p=>button('<span class="iconbox">'+icon('user')+'</span><span><b>'+esc(displayName(p))+'</b><small>'+esc(p.birth.date)+' · '+(p.birth.calendar==='lunar'?'음력'+(p.birth.leap?'(윤달)':''):'양력')+(p.birth.time?' · '+esc(p.birth.time):' · 시간 미상')+'</small></span>','open-'+p.id,'program-card')).join('')+'</div></section>':'';
 const A=Art;
 return '<section class="hero">'+A.deco(A.blob('#b7d3f6'),'left:-60px;top:-30px;width:200px;height:110px;opacity:.6;transform:rotate(-8deg)')+A.deco(A.zig('#f2937a'),'left:6px;top:10px;width:84px;height:28px')+A.deco(A.dots('#f6c84a'),'left:46%;bottom:18px;width:46px;height:40px')+A.deco(A.star('#6fc6b7'),'left:40%;top:30px;width:26px;height:26px')+
  '<div class="hero-text"><span class="badge">四柱命理(사주명리) · 사주풀이</span><h1>내 사주,<br><span class="brushword">'+A.brush('#f6d56a',.95)+'술술</span> 풀이</h1><p class="intro">태어난 날의 글자로 나의 타고난 성향을 읽고, <br>10년 운(대운)과 2027년 한 해, 열두 달의 흐름을 살펴봐요.</p>'+button(icon('book')+' 내 사주 풀이 보기','start','btn primary')+'<div class="preview-note">'+icon('lock')+' 회원가입 없이 이 기기에서 계산합니다.</div></div><figure class="cycle">'+A.deco(A.blob('#e4e0fb'),'inset:0;width:100%;height:100%')+'<figcaption>오행의 상생 순환</figcaption><div class="wheel"><div class="wheel-center"><b>五行</b><small>오행</small></div>'+cycle.map(([h,k,v],i)=>'<div class="el el'+i+'">'+A.actor(i,52,i%2?'wow':'smile')+'<small><b>'+h+'</b> '+k+' · '+v+'</small></div>').join('')+'</div><p>목 → 화 → 토 → 금 → 수 → 목</p></figure></section>'+people+'<section class="program"><div class="section-top"><h2>사주풀이 살펴보기</h2></div><div class="cards">'+cards.map(([i,t,d,v])=>button('<span class="iconbox">'+icon(i)+'</span><span><b>'+t+'</b><small>'+d+'</small></span>','program-'+v,'program-card')).join('')+'</div></section>'}

/* ---------- 출생 정보 입력 ---------- */
// 음력 날짜는 연·월·일 선택으로 받고, 양력 입력칸과 값을 따로 둡니다.
const lunarTable=()=>globalThis.PaljaCalendarData.lunar;
const lunarYears=()=>Object.keys(lunarTable()).map(Number).sort((a,b)=>a-b);
function lunarDays(year,month,leap){
 const row=lunarTable()[year];if(!row||!month)return 30;
 const [,repeated,lengths]=row;if(leap&&month!==repeated)return 30;
 const position=month-1+Number(repeated>0&&(month>repeated||leap));
 return 29+Number(lengths[position]);
}
const options=(values,selected,blank,unit)=>'<option value="">'+blank+'</option>'+values.map(v=>'<option value="'+v+'" '+(v===selected?'selected':'')+'>'+v+unit+'</option>').join('');
const range=(from,to)=>Array.from({length:to-from+1},(_,i)=>from+i);
function lunarFields(y,m,d,leap){
 return '<select name="ly" aria-label="음력 연도">'+options(lunarYears(),y,'연도','년')+'</select><select name="lm" aria-label="음력 월">'+options(range(1,12),m,'월','월')+'</select><select name="ld" aria-label="음력 일">'+options(range(1,lunarDays(y,m,leap)),d,'일','일')+'</select>';
}
function leapHint(year){const row=lunarTable()[year];return !year?'':row&&row[1]?year+'년에는 윤'+row[1]+'월이 있어요.':year+'년에는 윤달이 없어요.'}
function syncLunar(f){
 const y=Number(f.ly.value)||null,m=Number(f.lm.value)||null,d=Number(f.ld.value)||null,row=lunarTable()[y];
 // 고른 해·달에 윤달이 없으면 윤달 선택을 막습니다.
 f.leap.disabled=Boolean(y&&m&&!(row&&row[1]===m));if(f.leap.disabled)f.leap.checked=false;
 const max=lunarDays(y,m,f.leap.checked);
 f.ld.innerHTML=options(range(1,max),d&&d<=max?d:null,'일','일');
 document.querySelector('#leap-hint').textContent=leapHint(y);
}
function setCalendar(f,lunar){
 document.querySelector('#solar-box').hidden=lunar;document.querySelector('#lunar-box').hidden=!lunar;document.querySelector('#leap-box').hidden=!lunar;
 f.date.disabled=lunar;f.date.required=!lunar;
 for(const s of [f.ly,f.lm,f.ld]){s.disabled=!lunar;s.required=lunar}
 document.querySelector('#date-label').htmlFor=lunar?'':'date';
 document.querySelector('#form-error').textContent='';
 if(lunar)syncLunar(f);
 dstHint(f);
}
// 입력한 양력 날짜·시각이 서머타임 기간이면 알려 줍니다(음력은 제출 후 결과에서 안내).
function dstHint(f){
 const box=document.querySelector('#dst-hint');if(!box)return;
 const solar=f.calendar.value==='solar'&&f.date.value&&f.time.value&&!f.unknown.checked;
 const period=solar&&CalendarEngine.inDaylightSaving(f.date.value+'T'+f.time.value);
 box.textContent=period?'이 시각은 서머타임 기간('+period[0].slice(0,10)+' ~ '+period[1].slice(0,10)+')이에요. '+(f.dst.checked?'1시간을 빼서 계산해요.':'보정하지 않고 계산해요.'):'';
}
function form(){
 const p=state.formFor===undefined?(state.profile||findProfile(loadProfiles().last)):state.formFor;
 const b=p?.birth||{}, lunar=b.calendar==='lunar',unknown=b.time===null, saved=p&&findProfile(p.id);
 const [ly,lm,ld]=lunar&&/^\d{4}-\d{2}-\d{2}$/.test(b.date||'')?b.date.split('-').map(Number):[null,null,null];
 const radio=(name,list,current)=>list.map(([v,t])=>'<label><input type="radio" name="'+name+'" value="'+v+'" '+(v===current?'checked':'')+'> '+t+'</label>').join('');
 return '<section class="page">'+button('‹ &nbsp; 처음으로','home','crumb')+'<div class="kicker">만세력 계산</div><h1>'+(saved?esc(displayName(p))+'의 출생 정보':'출생 정보 입력')+'</h1><p class="muted">태어난 날짜와 시각을 기준으로 원국과 운세를 계산합니다.</p>'+(saved?'<p>'+button('+ 다른 사람 새로 입력','new')+'</p>':'')+'<form id="birth" class="panel"><input type="hidden" name="pid" value="'+esc(saved?p.id:'')+'">'+
 '<div class="formrow"><label for="pname">이름 또는 별칭</label><input id="pname" name="pname" maxlength="20" placeholder="예: 나, 엄마, 민수" value="'+esc(p?.name||'')+'"></div>'+
 '<fieldset><legend>성별 <small>(대운 방향 계산에 써요)</small></legend><div class="segmented">'+radio('gender',[['female','여성'],['male','남성']],p?.gender||'')+'</div></fieldset>'+
 '<fieldset style="margin-top:18px"><legend>달력 종류</legend><div class="segmented">'+radio('calendar',[['solar','양력'],['lunar','음력']],lunar?'lunar':'solar')+'</div></fieldset>'+
 '<div class="formrow"><label id="date-label" '+(lunar?'':'for="date"')+'>생년월일</label><div id="solar-box" '+(lunar?'hidden':'')+'><input id="date" name="date" type="date" min="1909-01-01" max="2027-12-31" value="'+(lunar?'':esc(b.date))+'" '+(lunar?'disabled':'required')+'></div><div id="lunar-box" class="ymd" role="group" aria-labelledby="date-label" '+(lunar?'':'hidden')+'>'+lunarFields(ly,lm,ld,!!b.leap)+'</div><small>양력 환산 기준 1909~2027년</small></div><div id="leap-box" '+(lunar?'':'hidden')+'><label class="check"><input name="leap" type="checkbox" '+(b.leap?'checked':'')+'> 윤달에 태어났어요 <small>(선택하지 않으면 평달)</small></label><small id="leap-hint" class="muted">'+leapHint(ly)+'</small></div>'+
 '<div class="formrow"><label for="time">출생 시각</label><input id="time" name="time" type="time" value="'+esc(b.time)+'" '+(unknown?'disabled':'required')+'><label class="check"><input name="unknown" type="checkbox" '+(unknown?'checked':'')+'> 태어난 시간을 몰라요</label><small id="dst-hint" class="notice" aria-live="polite"></small></div>'+
 '<details class="options"'+(b.zasi==='jeong'||b.offset30||b.dst===false?' open':'')+'><summary>시간 계산 옵션</summary><fieldset><legend>밤 11시~12시에 태어났다면 (자시)</legend><div class="segmented">'+radio('zasi',[['ya','야자시 (기본)'],['jeong','정자시']],b.zasi||'ya')+'</div><small>야자시: 밤 11시대에 태어나도 그날로 봐요 · 정자시: 밤 11시부터 다음 날로 봐요</small></fieldset><label class="check"><input name="offset30" type="checkbox" '+(b.offset30?'checked':'')+'> 30분 보정 <small>(한국의 실제 해 위치에 맞춰 시각을 30분 늦춰 계산)</small></label><label class="check"><input name="dst" type="checkbox" '+(b.dst===false?'':'checked')+'> 서머타임 기간이면 1시간 빼기 <small>(1948~51, 1955~60, 1987~88년)</small></label></details>'+
 '<p class="muted">대한민국 출생 · 출생 당시 시계 시각 기준</p><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><label class="check"><input name="save" type="checkbox" '+(saved||!p?'checked':'')+'> 이 기기에 저장 <small>(여러 명 저장해 궁합을 볼 수 있어요)</small></label><div id="saved-tools">'+(saved?button('이 사람 정보 삭제','forget'):'')+'</div><p id="form-error" class="error" role="alert"></p><button class="btn primary">'+icon('book')+' 사주 풀이 보기</button></form></section>'}

/* ---------- 결과 화면 공통 ---------- */
function heading(k,title,desc=''){return '<div class="heading"><div class="kicker">'+k+'</div><h1>'+esc(title)+'</h1>'+(desc?'<p class="muted">'+esc(desc)+'</p>':'')+'</div>'}
function grid(refs=[]){
 return '<div class="pillars">'+Object.entries(names).map(([p,label])=>'<div class="pillar"><strong>'+label+'</strong>'+(!state.chart.pillars[p]?'<div class="empty">'+(p==='hour'?'시간 미상':'경계 미확정')+'</div>':['stem','branch'].map(part=>{
 const m=Rules.meta(state.chart,p,part);return button('<b>'+esc(m.han)+'</b><small>'+esc(m.ko)+' · '+esc(m.element)+'</small>','letter-'+p+'-'+part,'letter e'+elementKo.indexOf(m.element)+(refs.some(r=>r.pillar===p&&r.part===part)?' lit':''))
 }).join(''))+'</div>').join('')+'</div>'}
function evidence(e){if(!e)return '';return '<details class="panel"><summary>왜 이렇게 풀었나요? (근거 글자 보기)</summary><h3>'+esc(e.term)+'</h3><p>'+esc(e.reason)+'</p><p>'+e.letters.map(x=>'<span class="term">'+esc(x)+'</span>').join(' ')+'</p><div class="sheet">'+grid(e.refs)+'</div></details>'}
function qa(context){const id=state.contexts.push(context)-1;return '<details class="qa"><summary>이 풀이에 질문하기</summary><p class="muted">이 풀이의 근거나 생활 속 의미를 물어보세요. 정해진 규칙으로 답해요.</p><div class="chips">'+['어떤 글자가 근거인가요?','이 풀이의 뜻은 무엇인가요?','타고난 건가요, 올해만 그런가요?'].map(q=>'<button class="chip" data-q="'+id+'">'+q+'</button>').join('')+'</div><form data-ask="'+id+'"><input required maxlength="300" aria-label="직접 질문" placeholder="이 대목에 대해 직접 묻기"><button class="btn">묻기</button></form><div aria-live="polite" class="reply"></div></details>'}
const elementKo=['목','화','토','금','수'], elementHan=['木','火','土','金','水'];
function elementBars(counts){
 const max=Math.max(4,...counts);
 return '<div class="elbars" role="img" aria-label="오행 분포 '+counts.map((n,i)=>elementKo[i]+' '+n).join(', ')+'">'+counts.map((n,i)=>'<div class="elbar e'+i+'"><span class="elname"><b>'+elementHan[i]+'</b> '+elementKo[i]+'</span><span class="track"><span style="width:'+(n/max*100)+'%"></span></span><span class="elcount">'+n+'</span></div>').join('')+'</div>'}
function adjustNotes(c){return (c.adjustments||[]).map(a=>'<p class="notice">'+esc(a)+'</p>').join('')}


/* 깊이 풀이 조각 (Lore: 풀이 자료, Insight: 개수·기운 세기 계산) */
const elHk=i=>elementHan[i]+'('+elementKo[i]+')';
const pts=items=>'<ul class="pts">'+items.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>';
const mini=t=>'<h4 class="mini">'+t+'</h4>';
const tagsOf=items=>'<div class="fitchips">'+items.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
const kinPairs={비겁:['비견','겁재'],식상:['식신','상관'],재성:['편재','정재'],관성:['편관','정관'],인성:['편인','정인']};
function kinDetail(kin){const L=globalThis.Lore;if(!L||!L.kin[kin])return '';const k=L.kin[kin];
 return '<p><b>'+esc(k.core)+'</b></p>'+mini('이런 점이 강해요')+pts(k.strengths)+mini('이런 점은 챙겨요')+pts(k.cautions)+mini('일')+'<p>'+esc(k.work)+'</p>'+mini('돈')+'<p>'+esc(k.money)+'</p>'+mini('연애·가까운 관계')+'<p>'+esc(k.love)+'</p>'+mini('운으로 들어올 때')+'<p>'+esc(k.luck)+'</p>'}
function themeLines(kin){const L=globalThis.Lore;if(!L)return '';const t=Insight.themes(kin,state.profile?.gender).map(x=>L.themes[x]).filter(Boolean);return t.length?mini('이 운에서 눈여겨볼 일')+pts(t):''}

/* 운을 내 사주와 엮어 읽는 '흐름' 상자 (Insight.flow + Lore.flow·luckAdvice) */
const TONE_BADGE={tail:'순풍',head:'조절',mixed:'반반',even:'고른 흐름'};
function dwAt(year){const d=Luck.daewoon(state.chart,state.profile?.gender);return d.status==='확인'?d.list.find(x=>year>=x.fromYear&&year<=x.toYear):null}
function flowPart(f,x,p){const L=Lore,el=elHk(x.el);
 const letter=x.kind==='stem'?'위 글자 '+Rules.stemHk(p.stem):'아래 글자 '+Rules.branchHk(p.branch)+(Rules.principalStems[p.branch]!==undefined?' 속 '+Rules.stemHk(x.stem):'');
 const help=x.help>0?' 나에게 필요한 '+el+' 기운이에요.':x.help<0?' 내 사주에 이미 넉넉한 쪽('+x.group+')을 더하는 '+el+' 기운이에요.':' '+el+' 기운이에요.';
 const extra=(x.isNew?' '+L.elements[x.el].comes:x.isMany?' '+el+' 기운은 내 사주에 이미 많아서, 그 장점과 단점이 함께 커지기 쉬워요.':'')+(x.kinNew?' '+Rules.josa(x.kin,'은','는')+' 내 사주에 없던 십신이라 새로운 경험으로 다가오기 쉬워요.':'');
 return '<div class="flowpart"><small>'+(x.kind==='stem'?'겉으로 드러나는 일·마음':'실제로 겪는 환경·일상')+'</small><b>'+letter+' → '+x.kin+'('+esc(Story.notes[x.kin].title)+')</b><p>'+help+extra+'</p></div>'}
function flowHtml(p,layers,opts={}){const L=globalThis.Lore;if(!L||!L.flow||!p)return '';
 const f=Insight.flow(state.chart,p,{gender:state.profile?.gender,layers}),t=L.flow[f.tone],adv=[L.luckAdvice[f.top.kin],L.luckAdvice[f.bottom.kin]];
 const echo=f.echo.map(e=>e.kind==='kin'?e.label+'에도 '+Rules.josa(e.kin,'이','가')+' 있어서 이 성질이 더 또렷해져요.':e.label+'에도 '+elHk(e.el)+' 기운이 있어서 같은 기운이 겹쳐요.');
 const dos=[...new Set([adv[0].do[0],adv[1].do[0],adv[0].do[1]])].slice(0,3),avoid=[...new Set([adv[0].avoid[0],adv[1].avoid[0]])];
 return '<div class="flow tone-'+f.tone+'"><div class="flowhead"><span class="tonebadge">'+TONE_BADGE[f.tone]+'</span><b>'+esc(t.title)+'</b></div><p>'+esc(t.text)+'</p>'+
  '<div class="flowparts">'+flowPart(f,f.top,p)+flowPart(f,f.bottom,p)+'</div>'+
  (f.bogeum.length&&L.bogeum?mini('내 사주와 똑같은 두 글자 (복음)')+pts(f.bogeum.map(k=>names[k]+' '+Rules.josa(pillarText(state.chart.pillars[k]),'과','와')+' 같아요. '+L.bogeum.about+' '+L.bogeum[k])):'')+
  (echo.length?mini('다른 운과 겹치는 점')+pts(echo):'')+
  (f.topics.length?mini('눈여겨볼 주제')+pts(f.topics.map(x=>L.themes[x])):'')+
  '<div class="dodont"><div>'+mini('해 볼 일')+pts(dos)+'</div><div>'+mini('조심할 일')+pts(avoid)+'</div></div></div>'}
function flowMini(p,layers){const L=globalThis.Lore;if(!L||!L.flow)return '';
 const f=Insight.flow(state.chart,p,{gender:state.profile?.gender,layers}),a=L.luckAdvice[f.top.kin],b=L.luckAdvice[f.bottom.kin];
 return '<div class="flow mini tone-'+f.tone+'"><div class="flowhead"><span class="tonebadge">'+TONE_BADGE[f.tone]+'</span><b>오늘의 낱말 · '+esc(a.keyword)+'</b></div><p>'+esc(L.flow[f.tone].day)+'</p><div class="dodont"><div>'+mini('해 볼 일')+pts([a.do[0]])+'</div><div>'+mini('조심할 일')+pts([b.avoid[0]])+'</div></div>'+(f.echo.length?'<p class="hint">'+esc(f.echo.map(e=>e.kind==='kin'?e.label+'에도 '+e.kin:e.label+'에도 '+elementKo[e.el]+' 기운').join(', '))+' · 이 성질이 겹쳐요.</p>':'')+'</div>'}
/* ---------- 탭별 화면 ---------- */
/* 내 사주: 파스텔 스티커 잡지형 (시안 B) */
const mzSweeps=['#f6d56a','#b7d3f6','#f8c3b3','#bfe8df','#e4e0fb'];
const mzOrder=['hour','day','month','year'];
function natal(){
 const m=state.model,c=state.chart,P=c.pillars,A=Art,R=Rules,counts=m.features[0].counts,total=counts.reduce((a,b)=>a+b,0);
 const dayEl=R.element(P.day.stem,'stem'),most=counts.indexOf(Math.max(...counts)),missing=counts.map((n,i)=>n?null:i).filter(i=>i!==null);
 const sec=t=>m.sections.find(s=>s.title.startsWith(t)),s0=sec('일간으로'),s1=sec('일지에'),s2=sec('월지와'),s3=sec('오행의'),s4=sec('월령과');
 const dayKin=s1?s1.title.split('· ')[1]:'',workKin=s4?s4.title.split('· ')[1]:'';
 const hl=t=>'<span class="hl">'+t+'</span>';
 const q=(n,title,sub,body)=>'<section class="q"><h2><span class="qno">'+n+'</span><span class="txt"><span class="sweep">'+A.brush(mzSweeps[(n-1)%5],.85)+'</span>'+title+'</span></h2><p class="sub">'+sub+'</p>'+body+'</section>';
 const card=html=>'<div class="mzcard">'+html+'</div>';
 const talk=(e,text,right=false,mood='smile')=>'<div class="talk'+(right?' right':'')+'">'+A.actor(e,64,mood)+'<div class="bubble">'+text+'</div></div>';
 // 표지
 const hero='<div class="mz-hero">'+A.deco(A.blob('#b7d3f6'),'left:-50px;top:-36px;width:190px;height:110px;opacity:.7;transform:rotate(-8deg)')+A.deco(A.blob('#7b6fd6'),'right:-70px;top:4px;width:170px;height:120px;opacity:.85;transform:rotate(12deg)')+A.deco(A.blob('#f6d56a'),'right:-40px;bottom:-34px;width:210px;height:90px;opacity:.9')+A.deco(A.zig('#f2937a'),'left:12px;top:6px;width:84px;height:28px')+A.deco(A.zig('#f2937a'),'left:26px;top:30px;width:64px;height:22px')+A.deco(A.dots('#f6c84a'),'right:22px;bottom:96px;width:46px;height:40px')+A.deco(A.star('#6fc6b7'),'right:120px;top:26px;width:26px;height:26px')+
  '<div class="in"><span class="badge">'+esc(displayName(state.profile))+'의 사주 풀이</span><h1 class="title">내 사주,<br><span class="brushword">'+A.brush('#f6d56a',.95)+'술술</span> 풀이</h1><p class="lead">'+esc(R.pillarLabel(P.day))+' 일주</p><div class="cast">'+[0,1,2,3,4].map(i=>A.actor(i,66,i===dayEl?'wow':'smile')).join('')+'<div class="hello">나는 '+hl(A.NICK[dayEl])+'!</div></div></div></div>';
 // 만세력 도해
 const above={day:['purple','이게 바로 나!'],year:['mint','뿌리·집안']},below={month:['coral','태어난 계절'],hour:['yellow','앞날·계획']};
 const callout=(k,down)=>{const x=(down?below:above)[k];return '<div class="callout'+(x&&P[k]?' c-'+x[0]:'')+(down?' down':'')+'">'+(x&&P[k]?'<b>'+x[1]+'</b>':'')+'</div>'};
 const glyph=(k,part)=>{const g=R.meta(c,k,part);return button('<b>'+esc(g.han)+'</b><span>'+esc(g.ko)+' · '+esc(g.element)+'</span>','letter-'+k+'-'+part,'glyph e'+elementKo.indexOf(g.element)+(k==='day'&&part==='stem'?' me':''))};
 const diagram=card('<div class="diagram"><h2><span class="qno" style="background:var(--mz-coral)">✦</span>내 '+hl('만세력')+'</h2><p class="sub">네 기둥 · 여덟 글자</p><div class="chart">'+
  mzOrder.map(k=>callout(k,false)).join('')+
  mzOrder.map(k=>'<div class="col"><small>'+names[k]+'</small>'+(P[k]?glyph(k,'stem')+glyph(k,'branch'):'<div class="glyph none"><b>?</b><span>'+(k==='hour'?'시간 미상':'경계 미확정')+'</span></div>')+'</div>').join('')+
  mzOrder.map(k=>callout(k,true)).join('')+
  '</div><p class="hint">보라 테두리 글자가 일간이에요. 글자를 누르면 뜻이 열려요.</p>'+adjustNotes(c)+(c.note?'<p class="notice">'+esc(c.note)+'</p>':'')+(c.alternatives||[]).map(v=>'<p class="hint">'+esc(v.label)+' · '+['year','month'].map(p=>names[p]+' '+pillarText(v[p])).join(' / ')+'</p>').join('')+'</div>');
 // 오행 띠그래프 + 캐릭터
 const BAND=['#2fa84f','#ec3a2b','#f7c21b','#ffffff','#1f2a3c'],BANDTXT=['#fff','#fff','#24212f','#24212f','#fff'],pct=counts.map(n=>total?Math.round(n/total*100):0);
 const band='<div class="band" role="img" aria-label="오행 비율 '+counts.map((n,i)=>elementKo[i]+' '+pct[i]+'%').join(', ')+'">'+counts.map((n,i)=>n?'<span style="flex:'+n+';background:'+BAND[i]+';color:'+BANDTXT[i]+'">'+(pct[i]>=15?pct[i]+'%':'')+'</span>':'').join('')+'</div>';
 const tags='<div class="tags">'+counts.map((n,i)=>'<div class="tag'+(n?'':' none')+'"><b>'+n+'개</b>'+A.actor(i,n?30+Math.min(n,4)*8:34,n?(i===most?'wow':'smile'):'sleep')+'<small>'+elementHan[i]+' '+elementKo[i]+'</small></div>').join('')+'</div>';
 // 천간 십신 카드: 누르면 풀이가 열림
 const rels=['year','month','hour'].filter(k=>P[k]&&sec(names[k]+' 천간')).map(k=>{const kin=R.kin(c,P[k]).name;return button('<small>'+names[k]+' 천간</small><b>'+R.stems[P[k].stem]+'</b><small>'+R.stemNames[P[k].stem]+'</small><span class="kin">'+kin+'</span><small>'+esc(Story.notes[kin].title)+'</small>','kin-'+k,'relcard')}).join('');
 const dayStem=R.stems[P.day.stem]+'('+R.stemNames[P.day.stem]+')',dayElKo=elementKo[dayEl];
 const L=globalThis.Lore,I=globalThis.Insight,kc=I.kinCounts(c),st=I.strength(c),hp=I.helpful(c),load=I.elementLoad(c,counts);
 const ig=L?L.ilgan[P.day.stem]:null,jj=L?L.jiji[P.day.branch]:null,sameN=counts[dayEl]-1;
 const sameText=sameN<=0?'내 일간과 같은 오행이 다른 자리에는 없어요. 내 생각을 밀어붙이기보다 주변과 맞춰 가는 힘이 더 크게 드러나는 편이에요.':sameN>=3?'내 일간과 같은 오행이 '+sameN+'개 더 있어요. 내 생각과 기준이 뚜렷한 편이에요. 지나치면 고집으로 보일 수 있어서, 다른 사람 의견을 한 번 더 들어 보면 좋아요.':'내 일간과 같은 오행이 '+sameN+'개 더 있어요. 내 생각을 지키는 힘이 알맞게 있는 편이에요.';
 const nai=ig?'<p style="margin-top:10px"><b>'+esc(ig.core)+'</b></p>'+mini('이런 점이 강해요')+pts(ig.strengths)+mini('이런 점은 챙겨요')+pts(ig.cautions)+mini('잘 맞는 일')+tagsOf(ig.fits)+mini('사람을 대할 때')+'<p>'+esc(ig.people)+'</p>':'';
 const elNotes=L?load.many.map(e=>'<div class="elnote e'+e+'"><b>'+elHk(e)+' 기운이 많아요 ('+counts[e]+'개'+(e===load.monthEl?', 월지 포함':'')+')</b><p>'+esc(L.elements[e].many)+'</p><p>'+esc(L.elements[e].manyTip)+'</p>'+tagsOf(L.elements[e].fits)+'</div>').join('')+load.none.map(e=>'<div class="elnote none"><b>'+elHk(e)+' 기운이 겉글자에 없어요</b><p>'+esc(L.elements[e].none)+'</p><p>'+esc(L.elements[e].comes)+'</p></div>').join(''):'';
 const lv=L?L.strength[st.level]:null,missHelp=hp.elements.filter(e=>!counts[e]);
 const power=L?q(3,'나의 '+hl('기운 세기'),'나를 돕는 글자 '+st.help+' · 힘을 빼는 글자 '+(st.total-st.help)+' (월지는 2로 셈)',card('<div class="meter"><span style="left:'+Math.round(st.help/st.total*100)+'%"></span></div><div class="meterlbl"><span>여린 편</span><span>고른 편</span><span>센 편</span></div><p style="margin-top:10px"><b>'+esc(lv.title)+'</b></p><p>'+esc(lv.text)+'</p><p>'+esc(lv.tip)+'</p>'+mini('어떻게 셌나요?')+'<p>'+esc(L.strength.how)+'</p>'+mini('나에게 필요한 기운(용신)')+'<p>'+esc(L.yongsin.about)+' '+esc(st.level==='strong'?L.yongsin.strong:st.level==='weak'?L.yongsin.weak:'기운이 고른 편이라, 한쪽 기운을 꼭 채워야 한다고 보지는 않아요.')+'</p>'+(hp.groups.length?'<p>내 사주에서는 '+hp.groups.map((g,i)=>g+'에 해당하는 '+elHk(hp.elements[i])).join(', ')+' 기운이에요.'+(missHelp.length?' 이 가운데 '+Rules.josa(missHelp.map(elHk).join('·'),'은','는')+' 겉글자에 없어서, 이 오행이 운으로 들어오는 때를 눈여겨볼 만해요.':'')+'</p>':'')+'<p class="hint">'+esc(L.yongsin.check)+'</p>')):'';
 const jiHtml=jj?mini(R.branchHk(P.day.branch)+' · '+esc(jj.animal)+' · '+esc(jj.season))+'<p>'+esc(jj.core)+'</p>'+pts(jj.traits)+mini('재능과 무기')+'<p>'+esc(jj.talent)+'</p>'+mini('가까운 사람과 있을 때')+'<p>'+esc(jj.day)+'</p>':'';
 const manyKin=I.KINS.filter(k=>kc.counts[k]>=3),noneGroup=I.GROUPS.filter(g=>!kc.groups[g]),hasSah=['편관','상관','편인','겁재'].some(k=>kc.counts[k]);
 const kinMap=L?'<div class="kingrid">'+I.GROUPS.map(g=>'<div class="kg'+(kc.groups[g]?'':' none')+'"><b>'+g+' <span>'+kc.groups[g]+'</span></b><small>'+kinPairs[g].map(k=>k+' '+kc.counts[k]).join(' · ')+'</small><p>'+esc(L.groups[g].about)+'</p></div>').join('')+'</div>'+manyKin.map(k=>mini(Rules.josa(k,'이','가')+' 많아요 ('+kc.counts[k]+'개)')+'<p>'+esc(L.kin[k].many)+'</p>').join('')+noneGroup.map(g=>mini(Rules.josa(g+'('+kinPairs[g].join('·')+')','이','가')+' 없어요')+'<p>'+esc(L.kin[kinPairs[g][0]].none)+'</p>').join('')+(hasSah?mini('사흉신이라는 말')+'<p>'+esc(L.sahyung)+'</p>':''):'';
 return '<div class="mz">'+hero+'<div class="mz-tools">'+button(icon('download')+' 결과 카드 저장','card','tiny cardbtn')+'</div>'+diagram+
  (s0?q(1,'타고난 '+hl('나'),'일간 '+dayStem+' · '+dayElKo+' 기운',card('<p><span class="pull">'+dayStem+' — '+esc(R.images[P.day.stem])+'</span></p><p style="margin-top:10px">'+esc(s0.text)+'</p>'+nai+mini('나와 같은 오행')+'<p>'+sameText+'</p>')):'')+
  q(2,hl('오행')+' 분포','확정된 '+total+'글자 기준 · '+A.josa(elementKo[most],'이','가')+' 가장 많아요',card(band+tags+(s3?'<p style="margin-top:12px">'+esc(s3.text)+'</p>':'')+elNotes))+power+
  '<div class="qgrid">'+
  (s1?q(4,'가까운 '+hl('관계'),'일지 '+R.branchHk(P.day.branch)+' · '+esc(dayKin),card('<p>'+esc(s1.text)+'</p>'+jiHtml)):'')+
  (s2?q(5,'태어난 '+hl('계절'),'월지 '+(P.month?R.branchHk(P.month.branch):'미확정')+(workKin?' · '+esc(workKin):''),card('<p>'+esc(s2.text)+'</p>'+(s4?'<p>'+esc(s4.text)+'</p>':''))):'')+
  '</div>'+
  (rels?q(6,'글자들의 '+hl('십신'),'년·월·시 천간과 나의 관계','<div class="rel">'+rels+'</div>'+'<p class="hint">카드를 누르면 자세한 풀이가 열려요.</p>'+card(mini('내 사주의 십신 개수 (일간 빼고 일곱 글자)')+kinMap)):'')+
  '<div class="more">'+button('대운 보러 가기 →','daewoon','')+button('2027년은 어떤 해?','season','')+button('오늘 운세','today','')+'</div></div>'+
  evidence(m.evidence)+qa({type:'natal'})}
function daewoonPage(){
 const d=Luck.daewoon(state.chart,state.profile?.gender);
 if(d.status!=='확인')return heading('대운','10년 단위 대운')+'<article class="panel"><h2>대운을 계산하려면</h2><p>'+esc(d.reason)+'</p>'+(d.status==='성별 필요'?'<p>'+button('출생 정보에서 성별 선택','form','btn primary')+'</p>':'')+'</article>';
 const cur=d.current2027,n=Story.notes;
 return heading('대운','10년마다 바뀌는 큰 흐름','첫 대운 '+d.startAge+'살 · '+(d.forward?'앞으로(순행)':'거꾸로(역행)')+' · 2027년에는 '+(cur?pillarText(cur.pillar)+' 대운':'대운 시작 전'))+
 '<article class="sheet"><div class="sectionLabel">대운을 세운 방법</div><p>'+esc(d.rule)+' 더 정확히는 태어나고 '+esc(d.exact)+' 뒤에 첫 대운이 시작돼요.</p>'+(d.timeUnknown?'<p class="notice">태어난 시간을 몰라 낮 12시로 계산했어요. 첫 대운 나이가 1살쯤 달라질 수 있어요.</p>':'')+(d.estimated?'<p class="notice">2028년 소한(절기) 시각은 자료에 없어서 어림한 시각을 썼어요.</p>':'')+'</article>'+
 '<div class="dwlist">'+d.list.map(x=>button('<span class="dwage">'+x.age+'~'+x.endAge+'세</span><b>'+pillarStack(x.pillar)+'</b><small>'+x.fromYear+'~'+x.toYear+'</small><small>'+x.kin+' · '+x.rootKin+'</small>','dw-'+x.order,'dwcard'+(x===cur?' lit':''))).join('')+'</div>'+
 (cur?'<article class="panel reading"><div class="sectionLabel">2027년이 속한 대운 · '+cur.age+'~'+cur.endAge+'세</div><h2>'+pillarText(cur.pillar)+' 대운 · '+cur.kin+'('+esc(n[cur.kin].title)+')</h2><p>이 대운의 위 글자 '+Rules.josa(Rules.stemHk(cur.pillar.stem),'은','는')+' 나에게 \''+cur.kin+'('+esc(n[cur.kin].title)+')\', 아래 글자 '+Rules.branchHk(cur.pillar.branch)+' 속 대표 글자는 \''+cur.rootKin+'('+esc(n[cur.rootKin].title)+')\'의 성질이에요.</p><p>'+esc(globalThis.Lore?Lore.kin[cur.kin].luck:'')+'</p>'+flowHtml(cur.pillar,[])+'<h3>일·돈·사람 관계</h3><p><b>일</b> · '+esc(n[cur.kin].work)+'</p><p><b>돈</b> · '+esc(n[cur.kin].money)+'</p><p><b>사람 관계</b> · '+esc(n[cur.kin].people)+'</p>'+linksHtml(cur.links,'이 대운 글자와 내 사주 사이에 특별한 짝(합·충·신살)은 없어요.')+'</article>':'')+
 '<p class="muted">나이는 만 나이로 어림한 값이에요. 대운이 바뀌는 해 앞뒤에는 두 대운의 성질을 함께 봐요.</p>'}
function linksHtml(links,empty){return '<h3>내 사주와의 특별한 짝 (합·충·신살)</h3>'+(links.length?links.map(l=>'<p><b>'+esc(l.name)+'</b> · '+esc(l.basis)+'</p><p>'+esc(l.reading)+'</p>').join(''):'<p>'+esc(empty)+'</p>')}
function year2027Html(){const L=globalThis.Lore;if(!L||!L.year2027)return '';const y=L.year2027,b=y.byIlgan[state.chart.pillars.day.stem];return '<article class="sheet reading"><div class="sectionLabel">2027 丁未(정미)년은 어떤 해?</div><p>'+esc(y.about)+'</p>'+pts(y.points)+mini('내 일간 '+Rules.stemHk(state.chart.pillars.day.stem)+'에게 2027년')+'<p><b>'+esc(b.core)+'</b></p>'+mini('기회')+pts(b.chance)+mini('조심할 점')+pts(b.caution)+mini('미리 준비할 것')+pts(b.prepare)+'</article>'}
function season(){const s=state.model.season;return heading('丁未(정미)년',s.title,'사주에서는 입춘(2월 4일)부터 2027년이 시작돼요. 그 전 기간은 1·2월 월별 운세에서 볼 수 있어요.')+year2027Html()+'<article class="sheet"><div class="sectionLabel">2027년 글자와 나의 관계</div><p class="storyline">'+esc(s.summary)+'</p><p>'+esc(globalThis.Lore?Lore.kin[Rules.kin(state.chart,CalendarEngine.year2027).name].luck:'')+'</p>'+flowHtml(CalendarEngine.year2027,[{label:'지금 대운',pillar:dwAt(2027)?.pillar}])+'<p>'+esc(s.meaning)+'</p><h3>내 사주와 2027년 글자 사이의 짝</h3>'+s.links.map(x=>'<p>'+esc(x)+'</p>').join('')+'</article>'+evidence(s.evidence)+qa({type:'season'})+s.areas.map((a,i)=>'<article class="panel"><h2>'+esc(a.title)+'</h2><p>'+esc(a.text)+'</p>'+evidence(a.evidence)+qa({type:'season',area:i})+'</article>').join('')+'<article class="panel"><h2>눈여겨볼 달</h2>'+s.highlights.map(h=>button('<span><b>'+h.month+'월 풀이 보기</b><br><small>'+esc(h.reason)+'</small></span>','ep-'+h.month,'item')).join('')+'</article>'}
function monthList(){return heading('2027년 운세','월별 운세','양력 1월부터 12월까지, 궁금한 달을 골라 보세요.')+'<div class="monthlist">'+state.model.months.map(m=>button('<span class="num">'+m.month+'월</span><b>'+esc(m.title)+'</b><span>›</span>','ep-'+m.month,'item')).join('')+'</div>'}
function segOf(n,i){return CalendarEngine.months2027()[n-1].segments[i].month}
function segYear(n,i){return CalendarEngine.months2027()[n-1].segments[i].year}
function episode(n){
 const m=state.model.months[n-1], periods=m.periods;
 return button('월별 운세 목록','months','crumb')+heading('월별 운세','2027년 '+n+'월 풀이',periods[1].label.split(' ~ ')[0]+'에 절기 '+Rules.josa(periods[1].term,'이','가')+' 와서 달의 글자(월주)가 바뀌어요.')+periods.map((v,i)=>'<article class="sheet reading"><div class="sectionLabel">'+esc(periods[1].term)+(i?' 이후':' 이전')+' · '+esc(v.label)+'</div><h2>'+esc(v.title)+'</h2><p>'+esc(v.summary)+'</p>'+flowHtml(state.model.months[n-1].periods[i]?segOf(n,i):null,[{label:'이 해',pillar:segYear(n,i)},{label:'대운',pillar:dwAt(2027)?.pillar}])+'<h3>한 해의 운, 내 사주와의 관계</h3><p>'+esc(v.meaning)+'</p><h3>이달 아래 글자 속 성질</h3><p>'+esc(v.action)+'</p><h3>일·돈·사람 관계</h3>'+[['일',v.mode.work],['돈',v.mode.money],['사람 관계',v.mode.people]].map(([k,t])=>'<p><b>'+k+'</b> · '+esc(t)+'</p>').join('')+'<h3>이달 글자와 내 사주 사이의 특별한 짝 (합·충·신살)</h3>'+(v.links.length?v.links.map(l=>'<p><b>'+esc(l.name)+'</b> · '+esc(l.basis)+'</p><p>'+esc(l.reading)+'</p>').join(''):'<p>이달 글자와 내 사주 사이에 특별한 짝은 없어요.</p>')+evidence(v.evidence)+qa({type:'month',month:n,period:i})+'</article>').join('');
}
const localToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const clampDate=d=>d<CalendarEngine.firstDate?CalendarEngine.firstDate:d>CalendarEngine.lastDate?CalendarEngine.lastDate:d;
const shiftDate=(d,days)=>new Date(Date.parse(d+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
function todayPage(){
 const today=localToday(),date=clampDate(state.todayDate||today),r=Luck.dayReading(state.chart,date),n=Story.notes,week='일월화수목금토'[new Date(date+'T00:00:00Z').getUTCDay()];
 return heading('일진',(date===today?'오늘':Number(date.slice(5,7))+'월 '+Number(date.slice(8))+'일')+'의 운세',date+' ('+week+') · 이날의 글자(일진)와 내 사주의 관계')+
 '<div class="daynav">'+button('‹ 전날','day-prev')+'<input type="date" id="today-date" aria-label="날짜 고르기" min="'+CalendarEngine.firstDate+'" max="'+CalendarEngine.lastDate+'" value="'+date+'">'+button('다음 날 ›','day-next')+(date!==today?button('오늘','day-today'):'')+'</div>'+
 (today>CalendarEngine.lastDate?'<p class="notice">자료가 2027년 12월 31일까지라 그 이후 날짜는 볼 수 없어요.</p>':'')+
 '<article class="sheet reading"><div class="sectionLabel">날 '+pillarText(r.pillar)+' · 달 '+pillarText(r.month)+' · 해 '+pillarText(r.year)+'</div><h2>'+pillarText(r.pillar)+'일 · '+r.kin+'('+esc(r.title)+')</h2><p>'+esc(r.text)+'</p>'+flowMini(r.pillar,[{label:'이달',pillar:r.month},{label:'올해',pillar:r.year},{label:'대운',pillar:dwAt(Number(date.slice(0,4)))?.pillar}])+'<h3>일과 사람 관계</h3><p><b>일</b> · '+esc(r.work)+'</p><p><b>사람 관계</b> · '+esc(r.people)+'</p>'+linksHtml(r.links,'이날 글자와 내 사주 사이에 특별한 짝은 없어요.')+'</article>'}
function matchPage(){
 const others=loadProfiles().list.filter(p=>p.id!==state.profile?.id);
 const head=heading('궁합',displayName(state.profile)+'의 궁합','저장한 사람 가운데 한 명을 골라 두 원국을 비교해요.');
 if(!others.length)return head+'<article class="panel"><h2>비교할 사람이 없어요</h2><p>궁합을 보려면 상대의 출생 정보를 \'이 기기에 저장\'을 켜고 입력해 주세요. 저장한 뒤 이 탭에서 고를 수 있어요.</p><p>'+button('+ 상대 출생 정보 입력','new','btn primary')+'</p></article>';
 const partner=others.find(p=>p.id===state.partnerId)||others[0];
 let body='';
 try{const other=CalendarEngine.calculate(partner.birth),r=Luck.compatibility(state.chart,other,displayName(state.profile),displayName(partner));
  body='<article class="sheet"><div class="sectionLabel">두 사람의 만세력</div><div class="matchgrid">'+[[state.profile,state.chart],[partner,other]].map(([p,c])=>'<div><b>'+esc(displayName(p))+'</b><div class="minipillars">'+['hour','day','month','year'].map(k=>'<span><small>'+names[k]+'</small>'+pillarStack(c.pillars[k])+'</span>').join('')+'</div></div>').join('')+'</div><p class="storyline">'+esc(r.summary)+'</p></article>'+
  compatBlend(state.chart,other,displayName(state.profile),displayName(partner))+r.items.map(i=>'<article class="panel reading"><div class="sectionLabel">'+esc(i.tone)+' · '+esc(i.basis)+'</div><h2>'+esc(i.title)+'</h2><p>'+esc(i.text)+'</p></article>').join('')+'<p class="muted">궁합은 두 사람의 일간(나를 나타내는 글자), 태어난 날과 해의 아래 글자, 오행 개수만 비교한 풀이예요. 두 사람 사이가 어떻게 될지를 정하지는 않아요.</p>'}
 catch(err){body='<p class="error">'+esc(displayName(partner))+'의 출생 정보를 계산하지 못했어요: '+esc(err.message)+'</p>'}
 return head+'<label>비교할 사람<select id="partner">'+others.map(p=>'<option value="'+p.id+'" '+(p===partner?'selected':'')+'>'+esc(displayName(p))+' · '+esc(p.birth.date)+'</option>').join('')+'</select></label>'+body}
function compatBlend(a,b,na,nb){const L=globalThis.Lore;if(!L)return '';const x=Insight.blend(a,b);
 const give=(fills,who,from)=>fills.map(f=>'<p><b>'+esc(who)+'</b>에게 없는 '+elHk(f.element)+' 기운을 '+esc(Rules.josa(from,'이','가'))+' 채워 줘요. '+esc(who)+'의 사주에서 이 기운은 '+Rules.josa(f.group,'이에요','예요')+'. '+esc(L.groups[f.group].give)+'</p>').join('');
 return '<article class="panel reading"><div class="sectionLabel">두 사람 글자 합쳐 보기 · 다섯 오행 중 '+x.present+'가지</div><h2>오행을 서로 채워 주나요?</h2><p>두 사람의 겉글자를 합치면 '+elementKo.map((k,i)=>k+' '+x.sum[i]).join(' · ')+'개예요.</p><p>'+esc(x.present>=4?L.compat.fill:L.compat.crowd)+'</p>'+give(x.fillsA,na,nb)+give(x.fillsB,nb,na)+'<p class="hint">'+esc(L.compat.tip)+'</p></article>'}
function features(){const f=state.model.features,scopes=[...new Set(f.map(v=>v.scope))];return heading('합·충과 신살','내 사주의 특징','글자끼리 손잡는 짝(합), 부딪히는 짝(충), 특별한 이름표(신살)를 찾아봐요. 항목을 누르면 자세히 나와요.')+'<label>확인할 시기<select class="scope" id="scope">'+scopes.map(s=>'<option value="'+esc(s)+'" '+(s===state.scope?'selected':'')+'>'+esc(s==='원국'?'내 사주(타고난 글자)':s.replace('연운','년 운세').replace('월운','운세'))+'</option>').join('')+'</select></label>'+f.map((v,i)=>v.scope!==state.scope?'':'<details class="feature"><summary>'+esc(v.name)+' · '+esc(v.status)+(v.period?' · '+esc(v.period):'')+'</summary><dl>'+[['쉬운 뜻',v.meaning],['찾은 글자',v.basis],['찾는 방법',v.rule],['내 사주에서는',v.reading],...((x=>v.status==='해당'&&x?[['더 알아보기',x.about],['이렇게 써 보세요',x.use],['조심할 점',x.caution]]:[])(globalThis.Lore&&Lore.sinsal[v.name.replace(/살$/,'')]))].filter(([k,t])=>t).map(([k,t])=>'<dt>'+k+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl>'+evidence(v.evidence)+qa({type:'feature',index:i})+'</details>').join('')}

/* ---------- 결과 카드 이미지 ---------- */
function drawCard(){
 const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const serif='Batang, "바탕", "Songti SC", Georgia, serif',sans='"Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif';
 const c=state.chart,m=state.model,p=state.profile,counts=m.features[0].counts;
 const display='Jua, '+sans,round=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 g.fillStyle='#f9ede7';g.fillRect(0,0,W,H);g.fillStyle='#fffaf7';round(36,36,W-72,H-72,48);
 g.fillStyle='#7b6fd6';g.beginPath();g.arc(100,100,26,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.font='28px '+display;g.textAlign='center';g.fillText('술',100,110);g.textAlign='left';
 g.fillStyle='#7b6fd6';g.font='32px '+display;g.fillText('술술사주',140,112);
 g.fillStyle='#24212f';g.font='68px '+display;g.fillText(displayName(p)+'의 사주',80,200);
 g.fillStyle='#6b6472';g.font='30px '+sans;const fixes=[c.adjustments.some(a=>a.startsWith('서머타임'))&&'서머타임 보정',c.options?.offset30&&c.adjustments.some(a=>a.includes('30분'))&&'30분 보정',c.options?.zasi==='jeong'&&'정자시'].filter(Boolean);
 g.fillText(c.solarDate+' 양력 · '+(p?.birth?.time||'시간 미상')+(fixes.length?' ('+fixes.join(', ')+')':''),80,250);
 const keys=['hour','day','month','year'],bw=210,gap=20,x0=(W-(bw*4+gap*3))/2,colors=[['#dff3d4','#3f7a2e','#8fd07a'],['#fde0d7','#a8472c','#f2937a'],['#fcefcf','#8a6514','#f2c46b'],['#eceff5','#4b4655','#b9c0d0'],['#dcecfb','#2f6596','#8ec5f2']],tiles=[['#2fa84f','#fff'],['#ec3a2b','#fff'],['#f7c21b','#24212f'],['#ffffff','#24212f'],['#1f2a3c','#fff']];
 keys.forEach((k,i)=>{const x=x0+i*(bw+gap);g.fillStyle='#6b6472';g.font='bold 28px '+sans;g.textAlign='center';g.fillText(names[k],x+bw/2,320);
  ['stem','branch'].forEach((part,j)=>{const y=340+j*190,meta=Rules.meta(c,k,part);
   if(!meta){g.fillStyle='#f1ebe7';round(x,y,bw,175,28);g.fillStyle='#8a8290';g.font='28px '+sans;g.fillText(k==='hour'?'시간 미상':'미확정',x+bw/2,y+100);return}
   const e=elementKo.indexOf(meta.element);g.fillStyle=tiles[e][0];round(x,y,bw,175,28);g.strokeStyle='#24212f';g.lineWidth=4;g.beginPath();g.roundRect(x+2,y+2,bw-4,171,26);g.stroke();if(k==='day'&&part==='stem'){g.strokeStyle='#7b6fd6';g.lineWidth=8;g.beginPath();g.roundRect(x-8,y-8,bw+16,191,34);g.stroke()}
   g.fillStyle=tiles[e][1];g.font='96px '+serif;g.fillText(meta.han,x+bw/2,y+110);g.font='26px '+sans;g.fillText(meta.ko+' · '+meta.element,x+bw/2,y+155)})});
 g.textAlign='left';g.fillStyle='#24212f';g.font='40px '+display;g.fillText('오행 분포',80,780);
 const max=Math.max(4,...counts);counts.forEach((n,i)=>{const y=810+i*58;g.fillStyle='#24212f';g.font='bold 30px '+serif;g.fillText(elementHan[i]+' '+elementKo[i],80,y+32);g.fillStyle='#f1ebe7';round(230,y+8,640,30,15);if(n){const w=Math.max(30,640*n/max);g.fillStyle=tiles[i][0];round(230,y+8,w,30,15);g.strokeStyle='#24212f';g.lineWidth=3;g.beginPath();g.roundRect(231.5,y+9.5,w-3,27,13.5);g.stroke()}g.fillStyle='#24212f';g.font='bold 30px '+sans;g.fillText(String(n),900,y+33)});
 const d=Luck.daewoon(c,p?.gender),lines=['2027 丁未(정미)년 · '+Rules.kin(c,CalendarEngine.year2027).name+'('+Story.notes[Rules.kin(c,CalendarEngine.year2027).name].title+')'];
 if(d.status==='확인'&&d.current2027)lines.push('2027년의 대운 · '+Rules.pillarLabel(d.current2027.pillar)+' ('+d.current2027.age+'~'+d.current2027.endAge+'세, '+d.current2027.kin+')');
 g.font='32px '+sans;g.fillStyle='#24212f';lines.forEach((t,i)=>g.fillText(t,80,1150+i*52));
 g.fillStyle='#6b6472';g.font='24px '+sans;g.fillText('일간(굵은 테두리)을 기준으로 읽는 만세력 · 규칙 기반 풀이',80,1270);
 return cv;
}
// 카드 글꼴(Jua)이 아직 안 받아졌으면 받은 뒤 그립니다.
function saveCard(){(document.fonts?document.fonts.load('40px Jua').catch(()=>{}):Promise.resolve()).then(saveCardNow)}
function saveCardNow(){
 const cv=drawCard(),name='사주카드-'+displayName(state.profile).replace(/[\\/:*?"<>|\s]+/g,'_')+'.png';
 cv.toBlob(async blob=>{
  if(!blob)return;const file=new File([blob],name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/Mobi|Android|iPhone/.test(navigator.userAgent)){try{await navigator.share({files:[file],title:'내 사주 카드'});return}catch{}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 },'image/png');
}

/* ---------- 화면 전환 ---------- */
function render(page,top=true){
 state.page=page;state.contexts=[];
 if(page==='home')app.innerHTML=home();else if(page==='form'){app.innerHTML=form();const f=document.querySelector('#birth');setCalendar(f,f.calendar.value==='lunar')}else{
 const tab=page.startsWith('ep-')?'months':page;
 const views={natal,daewoon:daewoonPage,season,months:monthList,today:todayPage,match:matchPage,features};
 app.innerHTML='<section class="page wide"><div class="section-top"><span class="muted"><b>'+esc(displayName(state.profile))+'</b> · '+esc(state.chart.solarDate)+' · 양력</span><span class="toolrow">'+(loadProfiles().list.length>1?button('사람 바꾸기','home'):'')+button('출생 정보 수정','form')+'</span></div><nav class="tabs" aria-label="결과 메뉴">'+Object.entries(tabs).map(([k,t])=>'<button data-go="'+k+'" '+(tab===k?'aria-current="page"':'')+'>'+t+'</button>').join('')+'</nav>'+(views[page]?views[page]():episode(Number(page.slice(3))))+'</section>';
 document.querySelector('.tabs [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});
 } if(top)window.scrollTo(0,0)
}
function navigate(page){if(location.hash==='#'+page)render(page);else location.hash=page}
function compute(profile){const chart=CalendarEngine.calculate(profile.birth),model=Story.build(chart,CalendarEngine.months2027());Object.assign(state,{profile,chart,model,scope:'원국',partnerId:null})}
function route(){
 let p=location.hash.slice(1)||'home';
 if(!['home','form',...Object.keys(tabs)].includes(p)&&!/^ep-([1-9]|1[0-2])$/.test(p))p='home';
 // 새로고침해도 마지막으로 본 저장 정보가 있으면 결과를 다시 계산해 보여 줍니다.
 if(!state.model&&!['home','form'].includes(p)){const last=findProfile(loadProfiles().last);if(last){try{compute(last)}catch{}}}
 if(!state.model&&!['home','form'].includes(p)){state.target=p;p='form'}
 render(p)
}
window.addEventListener('hashchange',route);
document.addEventListener('change',e=>{
 const f=document.querySelector('#birth');
 if(f&&e.target.name==='calendar')setCalendar(f,f.calendar.value==='lunar');
 if(f&&['ly','lm','leap'].includes(e.target.name))syncLunar(f);
 if(f&&e.target.name==='unknown'){f.time.disabled=f.unknown.checked;f.time.required=!f.unknown.checked}
 if(f&&['date','time','unknown','dst'].includes(e.target.name))dstHint(f);
 if(e.target.id==='scope'){state.scope=e.target.value;render('features',false)}
 if(e.target.id==='today-date'&&e.target.value){state.todayDate=clampDate(e.target.value);render('today',false)}
 if(e.target.id==='partner'){state.partnerId=e.target.value;render('match',false)}
});
document.addEventListener('input',e=>{const f=document.querySelector('#birth');if(f&&e.target.name==='time')dstHint(f)});
function answer(el,id,q){const box=el.closest('.qa').querySelector('.reply');box.innerHTML='<p class="answer"><b>'+esc(q)+'</b><br>'+esc(Story.ask(state.model,state.contexts[id],q))+'</p>'}
function openProfile(id){const p=findProfile(id);if(!p)return;try{compute(p);const v=loadProfiles();v.last=id;saveProfiles(v);navigate(state.target&&state.target!=='form'?state.target:'natal')}catch(err){state.formFor=p;navigate('form')}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.q!==undefined){answer(b,+b.dataset.q,b.textContent);return}
 const g=b.dataset.go;if(!g)return;
 if(g==='guide'){openGuide();return}
 if(g==='card'){saveCard();return}
 if(g==='forget'){const id=document.querySelector('#birth').pid.value;if(id&&confirm('이 사람의 저장한 정보를 삭제할까요?')){removeProfile(id);if(state.profile?.id===id)Object.assign(state,{profile:null,chart:null,model:null});state.formFor=null;navigate('home')}return}
 if(g==='new'){state.formFor=null;state.target='natal';if(location.hash==='#form')render('form');else navigate('form');return}
 if(g.startsWith('open-')){state.target='natal';openProfile(g.slice(5));return}
 if(g.startsWith('dw-')){const d=Luck.daewoon(state.chart,state.profile?.gender),x=d.list[Number(g.slice(3))-1],n=Story.notes[x.kin];popup('<div class="micro">'+x.order+'번째 대운 · '+x.age+'~'+x.endAge+'세 ('+x.fromYear+'~'+x.toYear+')</div><h2>'+pillarText(x.pillar)+' 대운 · '+x.kin+'</h2><p>위 글자 '+Rules.josa(Rules.stemHk(x.pillar.stem),'은','는')+' 나에게 \''+x.kin+'('+esc(n.title)+')\', 아래 글자 '+Rules.branchHk(x.pillar.branch)+' 속 대표 글자는 \''+x.rootKin+'('+esc(x.rootTitle)+')\'의 성질이에요.</p>'+flowHtml(x.pillar,[])+'<p>'+esc(n.work)+'</p><p>'+esc(n.people)+'</p>'+linksHtml(x.links,'이 대운 글자와 내 사주 사이에 특별한 짝은 없어요.'));return}
 if(g==='day-prev'||g==='day-next'){state.todayDate=clampDate(shiftDate(clampDate(state.todayDate||localToday()),g==='day-prev'?-1:1));render('today',false);return}
 if(g==='day-today'){state.todayDate=null;render('today',false);return}
 if(g.startsWith('kin-')){const k=g.slice(4),s=state.model.sections.find(v=>v.title.startsWith(names[k]+' 천간'));if(s){const kin=Rules.kin(state.chart,state.chart.pillars[k]).name;popup('<div class="micro">'+names[k]+' 위 글자 '+Rules.stemHk(state.chart.pillars[k].stem)+'</div><h2>'+esc(kin)+' · '+esc(Story.notes[kin].title)+'</h2><p>'+esc(s.text)+'</p>'+kinDetail(kin))}return}
 if(g.startsWith('letter-')){const [,p,part]=g.split('-'),m=Rules.meta(state.chart,p,part),d=Rules.describe(state.chart,p,part);popup('<div class="micro">만세력 글자 풀이</div><h2>'+names[p]+' '+(part==='stem'?'위 글자(천간)':'아래 글자(지지)')+' · '+esc(m.han)+'('+esc(m.ko)+')</h2><span class="term">'+esc(m.element)+'('+Rules.elementWords[Rules.elements.indexOf(m.element)]+') 기운</span><p>'+esc(d.meaning)+'</p><h3>나와의 관계</h3><p>'+esc(d.reason)+'</p>');return}
 if(g==='start'||g.startsWith('program-')){state.target=g==='start'?'natal':g.slice(8);if(state.model){navigate(state.target);return}const last=findProfile(loadProfiles().last);if(last&&g!=='start'){openProfile(last.id);return}state.formFor=undefined;navigate('form');return}
 if(g==='form'){state.formFor=state.profile;state.target=state.page&&state.page!=='form'&&state.page!=='home'?state.page:'natal'}
 if(g==='home')state.formFor=undefined;
 navigate(g)
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.dataset.ask!==undefined){const input=f.querySelector('input');if(input.value.trim())answer(f,+f.dataset.ask,input.value.trim());return}
 if(f.id!=='birth')return;
 const lunar=f.calendar.value==='lunar',pad=v=>String(v).padStart(2,'0');
 const date=lunar?f.ly.value+'-'+pad(f.lm.value)+'-'+pad(f.ld.value):f.date.value.trim();
 const birth={date,calendar:f.calendar.value,leap:lunar&&f.leap.checked,time:f.unknown.checked?null:f.time.value,zasi:f.zasi.value||'ya',offset30:f.offset30.checked,dst:f.dst.checked};
 const profile={id:f.pid.value||newId(),name:f.pname.value.trim(),gender:f.gender.value,birth};
 try{compute(profile);
  if(f.save.checked){if(!upsertProfile(profile))popup('<h2>기기 저장을 사용할 수 없어요</h2><p>이번 사주풀이 결과는 계속 볼 수 있습니다.</p>')}
  else if(f.pid.value)removeProfile(f.pid.value);
  state.formFor=undefined;navigate(state.target&&state.target!=='form'?state.target:'natal')}
 catch(err){document.querySelector('#form-error').textContent=err.message||'입력한 날짜와 시각을 확인해 주세요.'}
});
route();
// 설치형 앱: 서비스 워커는 http(s)에서만 등록합니다.
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
