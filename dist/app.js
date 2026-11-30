"use strict";
const app = document.querySelector('#app'), modal = document.querySelector('#modal');
const savedKey = 'palja-theater-birth-v1';
const state = {birth:null, chart:null, model:null, target:'natal', page:'home', choice:-1, scope:'원국', contexts:[]};
const names = {hour:'시주',day:'일주',month:'월주',year:'년주'};
const tabs = {natal:'내 사주',season:'시즌 2027',months:'열두 달',features:'사주 특징'};
const paths = {
 theater:'<path d="M2 4h20v16h-7v-3h-2v-2h-2v2H9v3H2zM4 6c1 4 3 6 6 7M20 6c-1 4-3 6-6 7M5 14v4m14-4v4M7 4v3m5-3v4m5-4v3"/>',
 book:'<path d="M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v14"/>',
 ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 7v2m0 2v2m0 2v2"/>',
 film:'<path d="M3 5h18v14H3zM7 5v14m10-14v14M3 9h4m-4 5h4m10-5h4m-4 5h4"/>',
 moon:'<path d="M16 3a8 8 0 1 0 5 13A9 9 0 0 1 16 3zM5 3v4M3 5h4"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-13 4h2m3 0h2m-7 3h2"/>'
};
const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24">'+paths[k]+'</svg>';
document.querySelector('#brand-icon').innerHTML=icon('theater');
document.querySelector('#book-icon').innerHTML=icon('book');
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,go,cls='tiny')=>'<button type="button" class="'+cls+'" data-go="'+go+'">'+label+'</button>';
const stored=()=>{try{return JSON.parse(localStorage.getItem(savedKey))}catch{return null}};
function erase(){try{localStorage.removeItem(savedKey);return true}catch{return false}}
function popup(html){document.querySelector('#modal-body').innerHTML=html;if(!modal.open)modal.showModal()}
document.querySelector('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
function openGuide(){popup('<div class="micro">CALCULATION NOTES</div><h2>계산 기준</h2><h3>입력 범위와 시간</h3><p>대한민국 출생 기준이며, 음력을 양력으로 변환한 뒤 1909년 1월 1일부터 2027년 12월 31일까지 계산합니다. 출생 당시 한국 표준시를 입력하세요. 서머타임으로 기록한 시각은 1시간을 빼고 자정을 넘으면 날짜도 조정합니다.</p><h3>네 기둥이 바뀌는 때</h3><p>입춘에 연주를, 12절입에 월주를 바꿉니다. 당시 표준시의 00시에 일주를 바꾸며 자시는 23시~다음 날 01시 전입니다. 진태양시 보정은 적용하지 않습니다.</p><p>시간을 모르면 시주를 비워 둡니다. 절입일에는 시각에 따라 달라지는 기둥도 보류합니다. 회차 안의 기간 경계는 뒤 기간의 시작 시각입니다.</p><h3>역법 자료</h3><p>음양력 변환은 korean-lunar-calendar, 태양 황경은 Astronomy Engine을 바탕으로 계산합니다. 두 라이브러리는 MIT 라이선스입니다. 2027년 절입은 한국천문연구원의 분 단위 자료를 따릅니다.</p><p><a href="https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027" target="_blank" rel="noopener">한국천문연구원 2027년 달력자료</a> · <a href="calendar-sources.txt" target="_blank" rel="noopener">데이터 출처와 라이선스</a></p><h3>풀이와 개인정보</h3><p>글자의 오행과 합·충 등 채택한 전통 규칙을 일상의 장면으로 풀어냅니다. 질문 답변도 이 기기에서 생성합니다. 출생 정보는 저장을 선택할 때만 이 브라우저에 남습니다.</p>')}
function home(){
 const cards=[['book','내 사주','만세력과 타고난 성향','natal'],['film','시즌 2027','한 해를 관통하는 이야기','season'],['calendar','월별 운세','열두 달, 열두 개의 에피소드','months']];
 return '<section class="hero"><div><div class="kicker">2027 SEASON PREMIERE</div><h1>내 인생이<br> 드라마라면,</h1><p class="sub">2027년은 무슨 장르일까?</p><p class="intro">나의 사주로 여는 단 하나의 상영관.<br>타고난 성향부터 열두 달의 장면까지 만나보세요.</p>'+button(icon('ticket')+' 내 드라마 예고편 보기','start','btn primary')+'<div class="preview-note">'+icon('lock')+' 회원가입 없이 · 기기 안에서 계산</div></div><figure class="poster"><div class="art" role="img" aria-label="자주색 커튼 사이로 달빛 아래 산과 무대 위 주인공이 보이는 극장 포스터"></div><figcaption class="posterFoot"><span>PALJA THEATER</span><span>특별 상영 · 2027</span><i class="barcode"></i></figcaption></figure></section><section class="program"><div class="section-top"><h2>상영 프로그램</h2><span class="micro">THE PROGRAM</span></div><div class="cards">'+cards.map(([i,t,s,v])=>button('<span class="iconbox">'+icon(i)+'</span><span><b>'+t+'</b><small>'+s+'</small></span><span class="corner" aria-hidden="true">›</span>','program-'+v,'program-card')).join('')+'</div></section>'}
function form(){
 const b=state.birth||stored()||{}, lunar=b.calendar==='lunar',unknown=b.time===null;
 return '<section class="page">'+button('‹ &nbsp; 상영관 홈','home','crumb')+'<div class="kicker">CASTING PROFILE</div><h1>주인공의 출생 정보</h1><p class="muted">생년월일을 입력하면 나의 첫 장면이 열립니다.</p><form id="birth" class="panel"><fieldset><legend>달력 종류</legend><div class="segmented">'+['solar','lunar'].map((v,i)=>'<label><input type="radio" name="calendar" value="'+v+'" '+((i===1)===lunar?'checked':'')+'> '+['양력','음력'][i]+'</label>').join('')+'</div></fieldset><div class="formrow"><label for="date">생년월일</label><input id="date" name="date" type="'+(lunar?'text':'date')+'" placeholder="YYYY-MM-DD" value="'+esc(b.date)+'" required><small>양력 환산 기준 1909~2027년</small></div><label id="leap-box" class="check" '+(lunar?'':'hidden')+'><input name="leap" type="checkbox" '+(b.leap?'checked':'')+'> 윤달에 태어났어요 <small>(선택하지 않으면 평달)</small></label><div class="formrow"><label for="time">출생 시각</label><input id="time" name="time" type="time" value="'+esc(b.time)+'" '+(unknown?'disabled':'required')+'><label class="check"><input name="unknown" type="checkbox" '+(unknown?'checked':'')+'> 태어난 시간을 몰라요</label></div><p class="muted">대한민국 출생 · 출생 당시 한국 표준시 기준<br><small>서머타임 시계로 기록했다면 1시간을 빼고 자정을 넘으면 날짜도 조정하세요.</small></p><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><label class="check"><input name="save" type="checkbox" '+(stored()?'checked':'')+'> 이 기기에 출생 정보 저장</label><div id="saved-tools">'+(stored()?button('저장한 정보 삭제','forget'):'')+'</div><p id="form-error" class="error" role="alert"></p><button class="btn primary">'+icon('ticket')+' 내 드라마 예고편 보기</button></form></section>'}
function heading(k,title,desc=''){return '<div class="heading"><div class="kicker">'+k+'</div><h1>'+esc(title)+'</h1>'+(desc?'<p class="muted">'+esc(desc)+'</p>':'')+'</div>'}
function grid(refs=[]){
 return '<div class="pillars">'+Object.entries(names).map(([p,label])=>'<div class="pillar"><strong>'+label+'</strong>'+(!state.chart.pillars[p]?'<div class="empty">'+(p==='hour'?'시간 미상':'경계 미확정')+'</div>':['stem','branch'].map(part=>{
 const m=Rules.meta(state.chart,p,part);return button('<b>'+esc(m.han)+'</b><small>'+esc(m.ko)+' · '+esc(m.element)+'</small>','letter-'+p+'-'+part,'letter '+(refs.some(r=>r.pillar===p&&r.part===part)?'lit':''))
 }).join(''))+'</div>').join('')+'</div>'}
function evidence(e){if(!e)return '';return '<details class="panel"><summary>이 장면의 해설</summary><h3>'+esc(e.term)+'</h3><p>'+esc(e.reason)+'</p><p>'+e.letters.map(x=>'<span class="term">'+esc(x)+'</span>').join(' ')+'</p><div class="sheet">'+grid(e.refs)+'</div></details>'}
function qa(context){const id=state.contexts.push(context)-1;return '<details class="qa"><summary>이 대목 더 묻기</summary><p class="muted">이 장면의 시기·근거·직장 적용을 규칙 기반으로 답해요.</p><div class="chips">'+['왜 이때야?','이게 직장에서는 어떻게 나타나?','원래 내 성향이야, 올해만 그런 거야?'].map(q=>'<button class="chip" data-q="'+id+'">'+q+'</button>').join('')+'</div><form data-ask="'+id+'"><input required maxlength="300" aria-label="직접 질문" placeholder="이 대목에 대해 직접 묻기"><button class="btn">묻기</button></form><div aria-live="polite" class="reply"></div></details>'}
function dialogue(){const d=state.model.dialogue, c=d.choices[state.choice];return '<article class="panel" id="dialogue"><div class="sectionLabel">관객 참여 장면</div><h2>같은 장면, 다른 대사</h2><p class="storyline">'+esc(d.scene)+'</p><p class="muted smallline">마음에 가까운 대사를 골라 보세요.</p>'+d.choices.map((v,i)=>'<button class="choice" data-line="'+i+'" aria-pressed="'+(state.choice===i)+'">'+esc(v.line)+'</button>').join('')+(c?'<div class="sheet"><h3>'+esc(c.perspective)+'</h3><p>'+esc(c.reading)+'</p><p>'+esc(c.question)+'</p></div>'+qa({type:'dialogue',index:state.choice}):'')+'</article>'}
function natal(){const m=state.model,c=state.chart;return heading('MY DRAMA TRAILER',m.title,m.intro)+'<div class="chips">'+m.traits.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div><article class="sheet"><h2>내 만세력</h2>'+grid()+'<p class="paperhint">일간은 나를 나타내는 글자입니다. 글자를 눌러 뜻을 확인하세요.</p>'+(c.note?'<p>'+esc(c.note)+'</p>':'')+(c.alternatives||[]).map(v=>'<p>'+esc(v.label)+' · '+['year','month'].map(p=>names[p]+' '+pillarText(v[p])).join(' / ')+'</p>').join('')+'</article>'+evidence(m.evidence)+qa({type:'natal'})+dialogue()}
function pillarText(p){return p?'甲乙丙丁戊己庚辛壬癸'[p.stem]+'子丑寅卯辰巳午未申酉戌亥'[p.branch]:'미확정'}
function season(){const s=state.model.season;return heading('SEASON 2027',s.title,'정미년의 이야기는 2월 4일 입춘부터 시작합니다. 이전 기간은 1·2월 회차에서 확인하세요.')+'<article class="sheet"><div class="sectionLabel">올해의 핵심 장면</div><p class="storyline">'+esc(s.scene)+'</p></article>'+evidence(s.evidence)+qa({type:'season'})+s.areas.map((a,i)=>'<article class="panel"><h2>'+esc(a.title)+'</h2><p>'+esc(a.text)+'</p>'+evidence(a.evidence)+qa({type:'season',area:i})+'</article>').join('')+'<article class="panel"><h2>눈여겨볼 달</h2>'+s.highlights.map(h=>button('<span><b>'+h.month+'월 회차 보기</b><br><small>'+esc(h.reason)+'</small></span>','ep-'+h.month,'item')).join('')+'</article>'}
function monthList(){return heading('EPISODE GUIDE','열두 달의 에피소드','양력 1월부터 12월까지, 궁금한 달을 골라 보세요.')+'<div class="monthlist">'+state.model.months.map(m=>button('<span class="num">'+m.month+'월</span><b>'+esc(m.title)+'</b><span>›</span>','ep-'+m.month,'item')).join('')+'</div>'}
function episode(n){const m=state.model.months[n-1];return button('‹ &nbsp; 열두 달 목록','months','crumb')+heading('EPISODE '+String(n).padStart(2,'0'),m.title,'2027년 '+n+'월')+'<article class="sheet"><div class="sectionLabel">'+esc(m.periods.at(-1).term)+' 이후의 장면</div><p class="storyline">'+esc(m.scene)+'</p></article><article class="panel"><h2>일상에서의 의미</h2><p>'+esc(m.meaning)+'</p><h3 class="heading">해볼 만한 행동 한 가지</h3><p>'+esc(m.action)+'</p></article>'+evidence(m.evidence)+qa({type:'month',month:n})+'<article class="panel"><h2>절입 전후의 월운</h2>'+m.periods.map((v,i)=>'<div class="heading"><div class="sectionLabel">'+esc(v.term)+' 절기 · '+esc(v.label)+'</div><h3>'+esc(v.title)+'</h3><p>'+esc(v.scene)+'</p><p>'+esc(v.meaning)+'</p><p><b>해볼 행동</b> · '+esc(v.action)+'</p>'+evidence(v.evidence)+qa({type:'month',month:n,period:i})+'</div>').join('')+'</article>'}
function features(){const f=state.model.features,scopes=[...new Set(f.map(v=>v.scope))];return heading('CHARACTER NOTES','내 사주의 특징','각 항목을 열어 글자와 판정 기준을 확인하세요.')+'<label>확인할 시기<select class="scope" id="scope">'+scopes.map(s=>'<option '+(s===state.scope?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'+f.map((v,i)=>v.scope!==state.scope?'':'<details class="feature"><summary>'+esc(v.name)+' · '+esc(v.status)+(v.period?' · '+esc(v.period):'')+'</summary><dl>'+[['쉬운 뜻',v.meaning],['해당 기둥과 글자',v.basis],['채택한 판정 기준',v.rule],['내 사주에서 읽는 방법',v.reading]].map(([k,t])=>'<dt>'+k+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl>'+evidence(v.evidence)+qa({type:'feature',index:i})+'</details>').join('')}
function render(page,top=true){
 state.page=page;state.contexts=[];
 if(page==='home')app.innerHTML=home();else if(page==='form')app.innerHTML=form();else{
 const tab=page.startsWith('ep-')?'months':page;
 app.innerHTML='<section class="page wide"><div class="section-top"><span class="muted">'+esc(state.chart.solarDate)+' · 양력</span>'+button('출생 정보 수정','form')+'</div><nav class="tabs" aria-label="결과 메뉴">'+Object.entries(tabs).map(([k,t])=>'<button data-go="'+k+'" '+(tab===k?'aria-current="page"':'')+'>'+t+'</button>').join('')+'</nav>'+(page==='natal'?natal():page==='season'?season():page==='months'?monthList():page==='features'?features():episode(Number(page.slice(3))))+'</section>'
 } if(top)window.scrollTo(0,0)
}
function navigate(page){if(location.hash==='#'+page)render(page);else location.hash=page}
function route(){let p=location.hash.slice(1)||'home';if(!['home','form',...Object.keys(tabs)].includes(p)&&!/^ep-([1-9]|1[0-2])$/.test(p))p='home';if(!state.model&&!['home','form'].includes(p)){state.target=p;p='form'}render(p)}
window.addEventListener('hashchange',route);
document.addEventListener('change',e=>{
 const f=document.querySelector('#birth');
 if(f&&e.target.name==='calendar'){const lunar=f.calendar.value==='lunar';document.querySelector('#leap-box').hidden=!lunar;f.date.type=lunar?'text':'date'}
 if(f&&e.target.name==='unknown'){f.time.disabled=f.unknown.checked;f.time.required=!f.unknown.checked}
 if(e.target.id==='scope'){state.scope=e.target.value;render('features',false)}
});
function answer(el,id,q){const box=el.closest('.qa').querySelector('.reply');box.innerHTML='<p class="answer"><b>'+esc(q)+'</b><br>'+esc(Story.ask(state.model,state.contexts[id],q))+'</p>'}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.q!==undefined){answer(b,+b.dataset.q,b.textContent);return}
 if(b.dataset.line!==undefined){state.choice=+b.dataset.line;const old=document.querySelector('#dialogue');old.outerHTML=dialogue();document.querySelector('#dialogue [aria-pressed=true]').focus({preventScroll:true});return}
 const g=b.dataset.go;if(!g)return;
 if(g==='guide'){openGuide();return}
 if(g==='forget'){const ok=erase();if(ok){document.querySelector('#birth').save.checked=false;document.querySelector('#saved-tools').textContent='이 기기에 저장한 정보를 삭제했습니다.'}return}
 if(g.startsWith('letter-')){const [,p,part]=g.split('-'),m=Rules.meta(state.chart,p,part),d=Rules.describe(state.chart,p,part);popup('<div class="micro">CHARACTER DETAIL</div><h2>'+names[p]+' '+(part==='stem'?'천간':'지지')+' · '+esc(m.han)+' '+esc(m.ko)+'</h2><span class="term">'+esc(m.element)+'</span><p>'+esc(d.meaning)+'</p><h3>내 풀이에 쓰인 이유</h3><p>'+esc(d.reason)+'</p>');return}
 if(g==='start'||g.startsWith('program-')){state.target=g==='start'?'natal':g.slice(8);navigate(state.model?state.target:'form');return}
 if(g==='form')state.target='natal';navigate(g)
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.dataset.ask!==undefined){const input=f.querySelector('input');if(input.value.trim())answer(f,+f.dataset.ask,input.value.trim());return}
 if(f.id!=='birth')return;
 const b={date:f.date.value.trim(),calendar:f.calendar.value,leap:f.calendar.value==='lunar'&&f.leap.checked,time:f.unknown.checked?null:f.time.value};
 try{const chart=CalendarEngine.calculate(b),model=Story.build(chart,CalendarEngine.months2027());Object.assign(state,{birth:b,chart,model,choice:-1,scope:'원국'});if(f.save.checked){try{localStorage.setItem(savedKey,JSON.stringify(b))}catch{popup('<h2>기기 저장을 사용할 수 없어요</h2><p>이번 상영의 결과는 계속 볼 수 있습니다.</p>')}}else erase();navigate(state.target)}
 catch(err){document.querySelector('#form-error').textContent=err.message||'입력한 날짜와 시각을 확인해 주세요.'}
});
route();
