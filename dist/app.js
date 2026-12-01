"use strict";
const app = document.querySelector('#app'), modal = document.querySelector('#modal');
const savedKey = 'palja-theater-birth-v1';
const state = {birth:null, chart:null, model:null, target:'natal', page:'home',  scope:'원국', contexts:[]};
const names = {hour:'시주',day:'일주',month:'월주',year:'년주'};
const tabs = {natal:'내 사주',season:'연간 운세',months:'월별 운세',features:'사주 특징'};
const paths = {
 book:'<path d="M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v14"/>',
 moon:'<path d="M16 3a8 8 0 1 0 5 13A9 9 0 0 1 16 3zM5 3v4M3 5h4"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-13 4h2m3 0h2m-7 3h2"/>'
};
const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24">'+paths[k]+'</svg>';
document.querySelector('#brand-icon').innerHTML=icon('book');
document.querySelector('#book-icon').innerHTML=icon('book');
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,go,cls='tiny')=>'<button type="button" class="'+cls+'" data-go="'+go+'">'+label+'</button>';
const stored=()=>{try{return JSON.parse(localStorage.getItem(savedKey))}catch{return null}};
function erase(){try{localStorage.removeItem(savedKey);return true}catch{return false}}
function popup(html){document.querySelector('#modal-body').innerHTML=html;if(!modal.open)modal.showModal()}
document.querySelector('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
function openGuide(){popup('<div class="micro">역법과 해석 방법</div><h2>계산 기준</h2><h3>입력 범위와 시간</h3><p>대한민국 출생 기준이며, 음력을 양력으로 변환한 뒤 1909년 1월 1일부터 2027년 12월 31일까지 계산합니다. 출생 당시 한국 표준시를 입력하세요. 서머타임으로 기록한 시각은 1시간을 빼고 자정을 넘으면 날짜도 조정합니다.</p><h3>네 기둥이 바뀌는 때</h3><p>입춘에 연주를, 12절입에 월주를 바꿉니다. 당시 표준시의 00시에 일주를 바꾸며 자시는 23시~다음 날 01시 전입니다. 진태양시 보정은 적용하지 않습니다.</p><p>시간을 모르면 시주를 비워 둡니다. 절입일에는 시각에 따라 달라지는 기둥도 보류합니다. 월별 풀이의 기간 경계는 뒤 기간의 시작 시각입니다.</p><h3>역법 자료</h3><p>음양력 변환은 korean-lunar-calendar, 태양 황경은 Astronomy Engine을 바탕으로 계산합니다. 두 라이브러리는 MIT 라이선스입니다. 2027년 절입은 한국천문연구원의 분 단위 자료를 따릅니다.</p><p><a href="https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027" target="_blank" rel="noopener">한국천문연구원 2027년 달력자료</a> · <a href="calendar-sources.txt" target="_blank" rel="noopener">데이터 출처와 라이선스</a></p><h3>풀이와 개인정보</h3><p><a href="https://encykorea.aks.ac.kr/Article/E0025957" target="_blank" rel="noopener">한국민족문화대백과사전의 사주 해설</a>에서 일간과 생극·합충의 기본 개념을 확인할 수 있습니다. 각 풀이에는 일간, 오행의 생극 관계, 합·충 등 적용한 명리 규칙과 해당 글자가 표시됩니다. 질문 답변도 이 기기에서 생성합니다. 출생 정보는 저장을 선택할 때만 이 브라우저에 남습니다.</p>')}
function home(){
 const cards=[['book','원국 해석','일간의 성향과 오행의 분포','natal'],['moon','2027년 연운','정미년과 내 사주의 관계','season'],['calendar','월별 운세','절입 전후로 살펴보는 열두 달','months']];
 const cycle=[['木','목','나무'],['火','화','불'],['土','토','흙'],['金','금','쇠'],['水','수','물']];
 return '<section class="hero"><div><div class="kicker">四柱命理</div><h1>나의 사주,<br>글자부터 풀이까지</h1><p class="intro">태어난 날의 일간을 기준으로 성향과 오행의 관계를 읽고,<br>2027년 한 해와 열두 달의 흐름을 살펴보세요.</p>'+button(icon('book')+' 내 사주 풀이 보기','start','btn primary')+'<div class="preview-note">'+icon('lock')+' 회원가입 없이 이 기기에서 계산합니다.</div></div><figure class="cycle"><figcaption>오행의 상생 순환</figcaption><div class="wheel"><div class="wheel-center"><b>五行</b><small>오행</small></div>'+cycle.map(([h,k,v],i)=>'<div class="el el'+i+'"><b>'+h+'</b><small>'+k+' · '+v+'</small></div>').join('')+'</div><p>목 → 화 → 토 → 금 → 수 → 목</p></figure></section><section class="program"><div class="section-top"><h2>사주풀이 살펴보기</h2></div><div class="cards">'+cards.map(([i,t,d,v])=>button('<span class="iconbox">'+icon(i)+'</span><span><b>'+t+'</b><small>'+d+'</small></span>','program-'+v,'program-card')).join('')+'</div></section>'}
function form(){
 const b=state.birth||stored()||{}, lunar=b.calendar==='lunar',unknown=b.time===null;
 return '<section class="page">'+button('‹ &nbsp; 처음으로','home','crumb')+'<div class="kicker">만세력 계산</div><h1>출생 정보 입력</h1><p class="muted">태어난 날짜와 시각을 기준으로 원국과 운세를 계산합니다.</p><form id="birth" class="panel"><fieldset><legend>달력 종류</legend><div class="segmented">'+['solar','lunar'].map((v,i)=>'<label><input type="radio" name="calendar" value="'+v+'" '+((i===1)===lunar?'checked':'')+'> '+['양력','음력'][i]+'</label>').join('')+'</div></fieldset><div class="formrow"><label for="date">생년월일</label><input id="date" name="date" type="'+(lunar?'text':'date')+'" placeholder="YYYY-MM-DD" value="'+esc(b.date)+'" required><small>양력 환산 기준 1909~2027년</small></div><label id="leap-box" class="check" '+(lunar?'':'hidden')+'><input name="leap" type="checkbox" '+(b.leap?'checked':'')+'> 윤달에 태어났어요 <small>(선택하지 않으면 평달)</small></label><div class="formrow"><label for="time">출생 시각</label><input id="time" name="time" type="time" value="'+esc(b.time)+'" '+(unknown?'disabled':'required')+'><label class="check"><input name="unknown" type="checkbox" '+(unknown?'checked':'')+'> 태어난 시간을 몰라요</label></div><p class="muted">대한민국 출생 · 출생 당시 한국 표준시 기준<br><small>서머타임 시계로 기록했다면 1시간을 빼고 자정을 넘으면 날짜도 조정하세요.</small></p><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><label class="check"><input name="save" type="checkbox" '+(stored()?'checked':'')+'> 이 기기에 출생 정보 저장</label><div id="saved-tools">'+(stored()?button('저장한 정보 삭제','forget'):'')+'</div><p id="form-error" class="error" role="alert"></p><button class="btn primary">'+icon('book')+' 내 사주 풀이 보기</button></form></section>'}
function heading(k,title,desc=''){return '<div class="heading"><div class="kicker">'+k+'</div><h1>'+esc(title)+'</h1>'+(desc?'<p class="muted">'+esc(desc)+'</p>':'')+'</div>'}
function grid(refs=[]){
 return '<div class="pillars">'+Object.entries(names).map(([p,label])=>'<div class="pillar"><strong>'+label+'</strong>'+(!state.chart.pillars[p]?'<div class="empty">'+(p==='hour'?'시간 미상':'경계 미확정')+'</div>':['stem','branch'].map(part=>{
 const m=Rules.meta(state.chart,p,part);return button('<b>'+esc(m.han)+'</b><small>'+esc(m.ko)+' · '+esc(m.element)+'</small>','letter-'+p+'-'+part,'letter '+(refs.some(r=>r.pillar===p&&r.part===part)?'lit':''))
 }).join(''))+'</div>').join('')+'</div>'}
function evidence(e){if(!e)return '';return '<details class="panel"><summary>판정 근거와 만세력 글자</summary><h3>'+esc(e.term)+'</h3><p>'+esc(e.reason)+'</p><p>'+e.letters.map(x=>'<span class="term">'+esc(x)+'</span>').join(' ')+'</p><div class="sheet">'+grid(e.refs)+'</div></details>'}
function qa(context){const id=state.contexts.push(context)-1;return '<details class="qa"><summary>이 풀이에 질문하기</summary><p class="muted">이 해석의 시기·근거·생활 속 적용을 규칙 기반으로 답해요.</p><div class="chips">'+['어떤 글자가 근거인가요?','이 풀이의 뜻은 무엇인가요?','원국의 특징인가요, 올해의 운인가요?'].map(q=>'<button class="chip" data-q="'+id+'">'+q+'</button>').join('')+'</div><form data-ask="'+id+'"><input required maxlength="300" aria-label="직접 질문" placeholder="이 대목에 대해 직접 묻기"><button class="btn">묻기</button></form><div aria-live="polite" class="reply"></div></details>'}
function natal(){const m=state.model,c=state.chart;return heading('원국 해석',m.title,m.intro)+'<article class="sheet"><h2>내 만세력</h2>'+grid()+'<p class="paperhint">일간은 나를 나타내는 글자입니다. 글자를 눌러 뜻을 확인하세요.</p>'+(c.note?'<p>'+esc(c.note)+'</p>':'')+(c.alternatives||[]).map(v=>'<p>'+esc(v.label)+' · '+['year','month'].map(p=>names[p]+' '+pillarText(v[p])).join(' / ')+'</p>').join('')+'</article>'+m.sections.map(v=>'<article class="panel reading"><h2>'+esc(v.title)+'</h2><p>'+esc(v.text)+'</p></article>').join('')+evidence(m.evidence)+qa({type:'natal'})}
function pillarText(p){return p?'甲乙丙丁戊己庚辛壬癸'[p.stem]+'子丑寅卯辰巳午未申酉戌亥'[p.branch]:'미확정'}
function season(){const s=state.model.season;return heading('정미년 丁未',s.title,'정미년 연운은 2월 4일 입춘부터 시작합니다. 이전 기간은 1·2월 월별 운세에서 확인하세요.')+'<article class="sheet"><div class="sectionLabel">연간 십신과 주요 해석</div><p class="storyline">'+esc(s.summary)+'</p><p>'+esc(s.meaning)+'</p><h3>원국과 정미년의 관계</h3>'+s.links.map(x=>'<p>'+esc(x)+'</p>').join('')+'</article>'+evidence(s.evidence)+qa({type:'season'})+s.areas.map((a,i)=>'<article class="panel"><h2>'+esc(a.title)+'</h2><p>'+esc(a.text)+'</p>'+evidence(a.evidence)+qa({type:'season',area:i})+'</article>').join('')+'<article class="panel"><h2>눈여겨볼 달</h2>'+s.highlights.map(h=>button('<span><b>'+h.month+'월 풀이 보기</b><br><small>'+esc(h.reason)+'</small></span>','ep-'+h.month,'item')).join('')+'</article>'}
function monthList(){return heading('2027년 운세','월별 운세','양력 1월부터 12월까지, 궁금한 달을 골라 보세요.')+'<div class="monthlist">'+state.model.months.map(m=>button('<span class="num">'+m.month+'월</span><b>'+esc(m.title)+'</b><span>›</span>','ep-'+m.month,'item')).join('')+'</div>'}
function episode(n){
 const m=state.model.months[n-1], periods=m.periods;
 return button('월별 운세 목록','months','crumb')+heading('월별 운세','2027년 '+n+'월 풀이',periods[1].label.split(' ~ ')[0]+'에 '+periods[1].term+' 절입을 맞아 월주가 바뀝니다.')+periods.map((v,i)=>'<article class="sheet reading"><div class="sectionLabel">'+esc(periods[1].term)+(i?' 이후':' 이전')+' · '+esc(v.label)+'</div><h2>'+esc(v.title)+'</h2><p>'+esc(v.summary)+'</p><h3>연운 및 원국과의 관계</h3><p>'+esc(v.meaning)+'</p><h3>월지 본기의 십신</h3><p>'+esc(v.action)+'</p><h3>직업·재물·대인관계</h3>'+[['직업',v.mode.work],['재물',v.mode.money],['대인관계',v.mode.people]].map(([k,t])=>'<p><b>'+k+'</b> · '+esc(t)+'</p>').join('')+'<h3>이번 월운과 원국의 합·충·신살</h3>'+(v.links.length?v.links.map(l=>'<p><b>'+esc(l.name)+'</b> · '+esc(l.basis)+'</p><p>'+esc(l.reading)+'</p>').join(''):'<p>확정된 원국 글자와 이 월운 사이에 해당하는 합·충·신살이 없습니다.</p>')+evidence(v.evidence)+qa({type:'month',month:n,period:i})+'</article>').join('');
}
function features(){const f=state.model.features,scopes=[...new Set(f.map(v=>v.scope))];return heading('합·충과 신살','내 사주의 특징','각 항목을 열어 글자와 판정 기준을 확인하세요.')+'<label>확인할 시기<select class="scope" id="scope">'+scopes.map(s=>'<option '+(s===state.scope?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>'+f.map((v,i)=>v.scope!==state.scope?'':'<details class="feature"><summary>'+esc(v.name)+' · '+esc(v.status)+(v.period?' · '+esc(v.period):'')+'</summary><dl>'+[['쉬운 뜻',v.meaning],['해당 기둥과 글자',v.basis],['채택한 판정 기준',v.rule],['내 사주에서 읽는 방법',v.reading]].map(([k,t])=>'<dt>'+k+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl>'+evidence(v.evidence)+qa({type:'feature',index:i})+'</details>').join('')}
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

 const g=b.dataset.go;if(!g)return;
 if(g==='guide'){openGuide();return}
 if(g==='forget'){const ok=erase();if(ok){document.querySelector('#birth').save.checked=false;document.querySelector('#saved-tools').textContent='이 기기에 저장한 정보를 삭제했습니다.'}return}
 if(g.startsWith('letter-')){const [,p,part]=g.split('-'),m=Rules.meta(state.chart,p,part),d=Rules.describe(state.chart,p,part);popup('<div class="micro">만세력 글자 해설</div><h2>'+names[p]+' '+(part==='stem'?'천간':'지지')+' · '+esc(m.han)+' '+esc(m.ko)+'</h2><span class="term">'+esc(m.element)+'</span><p>'+esc(d.meaning)+'</p><h3>내 풀이에 쓰인 이유</h3><p>'+esc(d.reason)+'</p>');return}
 if(g==='start'||g.startsWith('program-')){state.target=g==='start'?'natal':g.slice(8);navigate(state.model?state.target:'form');return}
 if(g==='form')state.target='natal';navigate(g)
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.dataset.ask!==undefined){const input=f.querySelector('input');if(input.value.trim())answer(f,+f.dataset.ask,input.value.trim());return}
 if(f.id!=='birth')return;
 const b={date:f.date.value.trim(),calendar:f.calendar.value,leap:f.calendar.value==='lunar'&&f.leap.checked,time:f.unknown.checked?null:f.time.value};
 try{const chart=CalendarEngine.calculate(b),model=Story.build(chart,CalendarEngine.months2027());Object.assign(state,{birth:b,chart,model,scope:'원국'});if(f.save.checked){try{localStorage.setItem(savedKey,JSON.stringify(b))}catch{popup('<h2>기기 저장을 사용할 수 없어요</h2><p>이번 사주풀이 결과는 계속 볼 수 있습니다.</p>')}}else erase();navigate(state.target)}
 catch(err){document.querySelector('#form-error').textContent=err.message||'입력한 날짜와 시각을 확인해 주세요.'}
});
route();
