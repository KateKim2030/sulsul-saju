/* 원국과 연운·월운을 비교하는 규칙 기반 해석. 중학생도 읽을 수 있는 말로 쓰고, 한자 옆에는 한글을 붙인다. */
(() => {
  "use strict";
  const R=globalThis.Rules, J=R.josa;
  const kinNotes={
  "비견": {
    "title": "나와 닮은 친구",
    "work": "남에게 기대기보다 스스로 판단해서 일의 방향을 정하고, 동료와 대등하게 일을 나누는 모습이에요.",
    "money": "돈 문제에서는 내 몫과 친구·동료의 몫을 어떻게 나누는지가 중요해져요.",
    "people": "윗사람·아랫사람보다 형제, 친구, 동료처럼 나와 비슷한 사람과 함께 힘을 모으거나 겨루는 관계예요.",
    "life": "내 방식과 내 생활 공간을 스스로 지키려는 모습이에요.",
    "meaning": "비견은 나(일간)와 오행도 같고 성질(음양)도 같은 글자예요. 나와 꼭 닮은 친구 같은 글자예요."
  },
  "겁재": {
    "title": "경쟁하는 친구",
    "work": "같은 일이나 자리를 두고 동료와 경쟁하기도 하고, 함께 팀을 이뤄 일을 맡기도 하는 모습이에요.",
    "money": "여럿이 돈을 나누거나 함께 모은 돈을 두고 생각이 갈리는 일과 관련이 있어요.",
    "people": "마음이 잘 맞아 뭉치기도 하지만, 누가 앞장설지를 두고 다투기도 하는 관계예요.",
    "life": "혼자 하는 활동과 모임 활동에 시간을 나눠 쓰는 모습이에요.",
    "meaning": "겁재는 나(일간)와 오행은 같지만 성질(음양)은 다른 글자예요. 힘이 비슷해서 함께하기도, 겨루기도 하는 친구 같은 글자예요."
  },
  "식신": {
    "title": "솜씨·꾸준한 결과",
    "work": "배운 기술을 되풀이해 쓰면서 꾸준히 결과물을 만들어 내는 힘이에요.",
    "money": "솜씨와 만들어 낸 결과가 돈을 버는 바탕이 된다고 봐요. 실제로 돈을 뜻하는 글자가 내 사주에 있는지는 따로 확인해요.",
    "people": "말과 행동으로 다른 사람을 챙기고 필요한 것을 나눠 주는 모습이에요.",
    "life": "먹고사는 바탕, 꾸준한 일과 충분한 쉼과 관련이 있어요.",
    "meaning": "식신은 내가 도와주는(생하는) 오행 가운데 성질(음양)이 나와 같은 글자예요. 내 힘이 결과물로 나오는 모습이에요."
  },
  "상관": {
    "title": "말솜씨·새 방식",
    "work": "설명하고 계획하고 발표하는 것처럼 내 생각을 드러내고, 기존 방식의 문제를 짚어 내는 힘이에요.",
    "money": "말솜씨나 기술을 물건이나 서비스로 바꿔 돈을 버는 활동과 관련이 있어요.",
    "people": "생각을 분명하게 말하는 만큼, 규칙이나 윗사람을 중요하게 여기는 사람과는 의견이 갈리기도 해요.",
    "life": "정해진 방법을 내 방식대로 고쳐서 일정을 짜는 모습이에요.",
    "meaning": "상관은 내가 도와주는(생하는) 오행 가운데 성질(음양)이 나와 다른 글자예요. 내 생각을 밖으로 표현하는 모습이에요."
  },
  "편재": {
    "title": "바깥 활동·거래",
    "work": "여러 사람과 물건·정보를 이어 주는 영업, 거래, 운영 같은 일의 성질이에요.",
    "money": "정해진 월급보다 활동한 만큼 들어오는 돈, 밖에서 끌어와 굴리는 돈을 뜻해요.",
    "people": "처음 보는 사람과도 쉽게 연결되고 아는 사람을 넓혀 가는 모습이에요.",
    "life": "정해진 일과 말고도 바깥 약속이나 거래를 함께 챙기는 모습이에요.",
    "meaning": "편재는 내가 누르는(극하는) 오행 가운데 성질(음양)이 나와 같은 글자예요. 내가 다루고 움직이는 바깥 재물이라고 봐요."
  },
  "정재": {
    "title": "꾸준한 돈·관리",
    "work": "돈과 성과를 꼼꼼히 계산하고, 맡은 것을 꾸준히 관리하는 일이에요.",
    "money": "월급, 생활비, 저금처럼 얼마나 들어오고 어디에 쓰는지 알 수 있는 돈을 뜻해요.",
    "people": "주고받는 것을 분명히 하면서 천천히 믿음을 쌓는 관계예요.",
    "life": "수입과 지출, 일과 쉼을 정해진 단위로 관리하는 모습이에요.",
    "meaning": "정재는 내가 누르는(극하는) 오행 가운데 성질(음양)이 나와 다른 글자예요. 차곡차곡 모으고 관리하는 재물이라고 봐요."
  },
  "편관": {
    "title": "압박·책임",
    "work": "빨리 판단해야 하는 일이나, 바깥에서 강하게 요구받으며 맡는 책임을 뜻해요. 옛 책에서는 칠살이라고도 불러요.",
    "money": "돈 자체를 뜻하는 글자는 아니에요. 이 글자가 보이면 해야 할 의무나 정해진 조건 때문에 돈을 쓰게 되는 일을 살펴봐요.",
    "people": "긴장감 있는 윗사람·아랫사람 관계, 경쟁 상대나 강한 요구에 맞서는 모습이에요.",
    "life": "바깥의 요구에 맞춰 일을 한꺼번에 몰아서 처리하는 모습이에요.",
    "meaning": "편관은 나를 누르는(극하는) 오행 가운데 성질(음양)이 나와 같은 글자예요. 나를 단련시키는 강한 압박이라고 봐요."
  },
  "정관": {
    "title": "규칙·직책",
    "work": "학교나 회사 같은 조직 안의 역할, 정해진 절차, 맡겨진 권한과 책임을 뜻해요.",
    "money": "돈은 내 역할과 의무를 지켜 가는 바탕이 된다고 봐요. 이 글자만으로 돈이 늘어난다고 하지는 않아요.",
    "people": "예의와 약속을 지키며 믿을 만한 사람이라는 평가를 쌓는 관계예요.",
    "life": "규칙과 시간표에 맞춰 생활을 정리하는 모습이에요.",
    "meaning": "정관은 나를 누르는(극하는) 오행 가운데 성질(음양)이 나와 다른 글자예요. 나를 바르게 잡아 주는 규칙이라고 봐요."
  },
  "편인": {
    "title": "남다른 공부",
    "work": "흔한 방법보다 한 분야의 깊은 지식이나 나만의 방법을 쓰는 일이에요.",
    "money": "공부나 연구에 들이는 돈과 시간이, 실제 결과물로 얼마나 이어지는지를 살펴봐요.",
    "people": "여럿과 두루 어울리기보다, 같은 관심사나 지식으로 맺어지는 인연이에요.",
    "life": "혼자 연구하거나 한 가지 기술에 시간을 쏟는 모습이에요.",
    "meaning": "편인은 나를 도와주는(생하는) 오행 가운데 성질(음양)이 나와 같은 글자예요. 나를 키워 주는 특별한 공부라고 봐요."
  },
  "정인": {
    "title": "배움·도움",
    "work": "배움, 자격증, 문서, 윗사람의 도움을 바탕으로 일을 익히는 모습이에요.",
    "money": "돈보다는 나를 받쳐 주는 도움과 문서를 뜻해요. 돈 문제에서는 직접 사고팔기보다 계약서나 증명서 같은 서류와 관련지어 봐요.",
    "people": "가르침을 받거나, 나를 보살펴 주는 사람과의 인연을 뜻해요.",
    "life": "이미 있는 지식을 익히고 꼼꼼히 기록해 두는 생활이에요.",
    "meaning": "정인은 나를 도와주는(생하는) 오행 가운데 성질(음양)이 나와 다른 글자예요. 엄마처럼 나를 보살피는 도움이라고 봐요."
  }
};
  const seen = entries => [...new Set(entries)];
  const refKey = r=>r.pillar+"."+r.part;
  const kinTag = k => "'"+k+"("+kinNotes[k].title+")'";
  function combine(term,reason,items) {
    const refs=items.flatMap(i=>i.refs);
    return {term,reason,letters:seen(items.flatMap(i=>i.letters)),refs:refs.filter((r,i)=>refs.findIndex(o=>refKey(o)===refKey(r))===i)};
  }
  function natalOverlap(chart, stem) {
    const positions=[];
    for(const key of R.keys){
      const pillar=chart.pillars[key];
      if(!pillar) continue;
      if(key!=="day" && pillar.stem===stem) positions.push(R.names[key]+" 위 글자 "+R.stemHk(stem));
      if(R.principalStems[pillar.branch]===stem) positions.push(R.names[key]+" 아래 글자 "+R.branchHk(pillar.branch)+" 속 "+R.stemHk(stem));
    }
    const k=R.kin(chart,{stem}).name;
    return positions.length?"내 사주에도 "+positions.join(", ")+"처럼 같은 글자가 있어요. 그래서 원래 가진 "+kinTag(k)+"의 성질이 이 시기에 더 또렷해져요.":"내 사주에는 "+kinTag(k)+"에 해당하는 글자가 없어요. 이 시기에 새로 들어오는 성질로 읽어요.";
  }
  function transit(chart,p,name,scope) {
    const kin=R.kin(chart,p), mode=kinNotes[kin.name];
    const root=R.principalStems[p.branch], rootKin=R.kin(chart,{stem:root});
    const rootReading="아래 글자 "+R.branchHk(p.branch)+" 속 대표 글자(본기)는 "+J(R.stemLabel(root),"이에요.","예요.")+" 내 일간 "+J(R.stemLabel(chart.pillars.day.stem),"과","와")+" 비교하면 "+kinTag(rootKin.name)+"의 성질이에요.";
    const links=R.relations(chart,{value:p,name,scope});
    const base=R.evidence(chart,kin.name+" · 아래 글자 "+rootKin.name,"위 글자 "+R.stemHk(p.stem)+": "+kin.reason+" "+rootReading,[{pillar:"day",part:"stem"}],[name+" "+R.pillarLabel(p)]);
    const primary=["지지충","천간합","지지육합","역마살","화개살","도화살"].map(n=>links.find(l=>l.name===n)).find(Boolean);
    const ev=primary?combine(kin.name+" · "+primary.name,base.reason+" "+primary.basis+" 사이에 "+primary.name+" 관계도 있어요.",[base,primary.evidence]):base;
    return {kin,mode,rootReading,links,primary,evidence:ev};
  }
  function asPeriod(chart,segment,index,month) {
    const t=transit(chart,segment.month,"월운",month+"월 월운");
    const annual=transit(chart,segment.year,"연운","2027 연운");
    const note=kinNotes[t.kin.name], monthName=R.pillarLabel(segment.month);
    const title=monthName+"월 · "+t.kin.name+"("+note.title+")"+(t.primary?" · "+t.primary.name:"");
    const summary="이 기간의 달 글자(월주)는 "+J(monthName,"이에요.","예요.")+" 위 글자 "+J(R.stemHk(segment.month.stem),"을","를")+" 내 일간 "+J(R.stemHk(chart.pillars.day.stem),"과","와")+" 비교하면 "+J(t.kin.name,"이에요.","예요.")+" "+note.meaning;
    const meaning="이 기간의 해 글자(연주)는 "+J(R.pillarLabel(segment.year),"이에요.","예요.")+" 해의 위 글자 "+J(R.stemHk(segment.year.stem),"은","는")+" 나에게 "+kinTag(annual.kin.name)+", 달의 위 글자 "+J(R.stemHk(segment.month.stem),"은","는")+" "+J(kinTag(t.kin.name),"이에요.","예요.")+" "+natalOverlap(chart,segment.month.stem);
    const action=t.rootReading;
    const term=segment.term || "절입";
    const ev=combine(t.evidence.term+" / 연운 "+annual.kin.name,t.evidence.reason+" 이 기간의 해 글자(연주)는 "+(R.pillarLabel(segment.year))+"이고"+", 해의 위 글자는 나에게 "+J(annual.kin.name,"이에요.","예요."),[t.evidence,R.evidence(chart,annual.kin.name,annual.kin.reason,[{pillar:"day",part:"stem"}],["연운 "+R.pillarLabel(segment.year)])]);
    const label=segment.start.slice(5).replace("T"," ")+" ~ "+segment.end.slice(5).replace("T"," ")+" 직전";
    return {start:segment.start,end:segment.end,term,label,title,summary,meaning,action,evidence:ev,links:t.links.map(l=>({...l,month,period:label})),kin:t.kin.name,annualKin:annual.kin.name,annualRefs:annual.links.flatMap(l=>l.evidence.refs),mode:t.mode};
  }
  function monthsOf(chart,calendarMonths) {
    return calendarMonths.map(({month,segments})=>{
      const periods=segments.map((s,i)=>asPeriod(chart,s,i,month));
      const p=periods[periods.length-1];
      return {month,title:p.title,summary:p.summary,meaning:p.meaning,action:p.action,evidence:p.evidence,periods};
    });
  }
  function highlights(months) {
    const ranked=months.map(m=>{
      const p=m.periods[m.periods.length-1];
      const annualEcho=p.kin===p.annualKin;
      const refs=seen(p.links.flatMap(l=>l.evidence.refs.map(refKey))).length;
      const annualRefs = new Set(p.annualRefs.map(refKey));
      const shared = p.links.flatMap(l=>l.evidence.refs).find(r=>annualRefs.has(refKey(r)));
      const score=refs+(annualEcho?3:0)+(shared?3:0);
      const link=p.links.find(l=>l.name==="지지충") || p.links[0];
      const reason=(annualEcho?"해 글자와 달 글자가 둘 다 나에게 "+J(kinTag(p.kin),"이라서","라서")+" 같은 성질이 겹쳐요. ":"한 해의 "+kinTag(p.annualKin)+"에 이달의 "+J(kinTag(p.kin),"이","가")+" 더해져요. ")+(shared?R.names[shared.pillar]+" "+(shared.part==="stem"?"위 글자가":"아래 글자가")+" 한 해와 이달의 관계에 모두 나와요. ":"")+(link?link.name+"도 있어요("+link.basis+").":"같은 주제가 두 번 나오는 달이에요.");
      return {month:m.month,score,reason};
    });
    return ranked.filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.month-b.month).slice(0,3).sort((a,b)=>a.month-b.month);
  }
  const tendencies=[
    "큰 방향을 먼저 정하고, 한번 정한 기준을 꾸준히 지키는", "주변 반응을 살피며 다가가는 방법을 그때그때 바꾸는",
    "생각을 널리 나누고 다 같이 갈 방향을 보여 주는", "작은 차이를 알아채고 필요한 곳에 힘을 모으는",
    "여러 사람의 요구 사이에서 중심을 잡고 안정을 챙기는", "구체적인 조건을 하나씩 점검하며 조금씩 나아지게 하는",
    "할 일의 순서를 분명히 정하고, 정한 일은 바로 실천하는", "세세한 기준을 세우고 결과를 꼼꼼하게 다듬는",
    "여러 정보를 모아 더 넓은 가능성을 찾는", "변화를 차분히 지켜보고 상황에 맞게 움직이는"
  ];
  const seasons=b=>b>=2&&b<=4?"봄":b>=5&&b<=7?"여름":b>=8&&b<=10?"가을":"겨울";
  function natalSections(chart,features) {
    const {day,month}=chart.pillars, stem=day.stem;
    const polarity=stem%2?"음":"양", dEl=R.elements[R.element(stem,"stem")];
    const sections=[{title:"일간으로 읽는 기본 성향",text:"일간은 태어난 날의 위 글자(천간)로, 사주에서 '나'를 나타내요. 다른 글자는 모두 이 글자와 비교해서 읽어요. 내 일간은 "+(R.stemHk(stem))+"이고"+", "+polarity+"의 "+J(dEl+"("+R.elementWords[R.elements.indexOf(dEl)]+")","이에요.","예요.")+" 옛 풀이에서는 이 글자를 '"+R.images[stem]+"'에 비유해요. 그래서 "+tendencies[stem]+" 성향으로 봐요."}];
    const root=R.principalStems[day.branch], dayKin=R.kin(chart,{stem:root});
    sections.push({title:"일지에 놓인 십신 · "+dayKin.name,text:"일지는 태어난 날의 아래 글자(지지)로, 집과 가족, 가까운 사람처럼 매일의 생활을 보여 줘요. 내 일지는 "+(R.branchHk(day.branch))+"이고"+", 그 속 대표 글자(본기)는 "+J(R.stemLabel(root),"이에요.","예요.")+" "+dayKin.reason+" 그래서 이 자리의 관계 이름(십신)은 "+J(kinTag(dayKin.name),"이에요.","예요.")+" "+kinNotes[dayKin.name].people});
    if(month){
      const branch=month.branch, mEl=R.elements[R.element(branch,"branch")];
      sections.push({title:"월지와 태어난 계절",text:"월지는 태어난 달의 아래 글자로, 태어난 계절을 알려 줘요. 내 월주는 "+R.pillarLabel(month)+", 월지는 "+(R.branchHk(branch))+"이고"+" 절기로 보면 "+J(seasons(branch),"이에요.","예요.")+" 같은 일간이라도 어느 계절에 태어났는지에 따라 풀이가 달라져요. 오행 개수를 셀 때 월지의 오행인 "+J(mEl,"도","도")+" 한 번 넣었어요."});
    }else sections.push({title:"월지와 태어난 계절",text:"태어난 날이 절기가 바뀌는 날인데 태어난 시간을 몰라서, 태어난 달의 글자(월주)를 하나로 정할 수 없어요. 그래서 계절 풀이는 잠시 미뤄 두고, 위 만세력에 두 가지 경우를 모두 적어 두었어요."});
    const counts=features[0].counts,total=counts.reduce((a,b)=>a+b,0),most=R.elements.filter((v,i)=>counts[i]===Math.max(...counts)),missing=R.elements.filter((v,i)=>!counts[i]);
    sections.push({title:"오행의 분포와 읽는 방법",text:"확인된 "+total+"글자를 오행별로 세면 이렇게 나와요: "+features[0].basis+". "+J(most.join("·"),"이","가")+" "+Math.max(...counts)+"개로 가장 많아요. "+(missing.length?J(missing.join("·"),"은","는")+" 겉에 보이는 글자에는 없어요. 하지만 아래 글자 속에 숨은 글자까지 없다는 뜻은 아니에요.":"다섯 오행이 모두 겉에 보여요.")+" 이 숫자는 글자 개수일 뿐이라, 많고 적은 것만으로 좋다·나쁘다를 정할 수는 없어요."});
    if(month){
      const main=R.principalStems[month.branch], monthly=R.kin(chart,{stem:main});
      sections.push({title:"월령과 사회생활 · "+monthly.name,text:"월지 "+R.branchHk(month.branch)+" 속 대표 글자는 "+J(R.stemLabel(main),"이에요.","예요.")+" 내 일간 "+J(R.stemHk(stem),"과","와")+" 비교하면 "+J(monthly.name,"이라","라")+", 학교나 일터 같은 사회생활에서는 '"+kinNotes[monthly.name].title+"'의 성질을 먼저 봐요. "+kinNotes[monthly.name].work+" 월지는 태어난 계절의 힘을 대표해서, 다른 글자보다 더 무게를 두고 읽어요."});
    }
    for(const key of ["year","month","hour"]){
      const p=chart.pillars[key]; if(!p) continue;
      const k=R.kin(chart,p),n=kinNotes[k.name];
      sections.push({title:R.names[key]+" 천간의 십신 · "+k.name,text:R.names[key]+"의 위 글자 "+J(R.stemLabel(p.stem),"과","와")+" 내 일간 "+R.stemHk(stem)+"의 관계예요. "+k.reason+" 그래서 관계 이름(십신)은 "+J(kinTag(k.name),"이에요.","예요.")+" "+n.work});
    }
    return sections;
  }
  function build(chart,calendarMonths=globalThis.CalendarEngine.months2027()){
    const features=R.natal(chart),day=chart.pillars.day, sections=natalSections(chart,features);
    const year=globalThis.CalendarEngine?.year2027||{stem:3,branch:7};
    const t=transit(chart,year,"2027 연운","2027 연운");
    const note=kinNotes[t.kin.name],months=monthsOf(chart,calendarMonths);
    const summary="2027년은 입춘(2월 4일)부터 丁未(정미)년이에요. 해의 위 글자 丁(정)은 화(불) 기운이고, 내 일간 "+J(R.stemHk(day.stem),"과","와")+" 비교하면 "+J(kinTag(t.kin.name),"이에요.","예요.")+" "+note.meaning;
    const links=t.links.map(l=>l.basis+" 사이에 "+l.name+" 관계가 있어요. "+l.reading);
    const season={title:"2027년 한 해 운세",summary,meaning:t.rootReading+" "+natalOverlap(chart,year.stem),links:links.length?links:["내 사주 글자와 2027년 글자 사이에 합·충 같은 특별한 짝은 없어요. 그래서 해의 위 글자와의 관계(십신)를 중심으로 읽어요."],evidence:t.evidence,
      areas:[["일과 공부","work"],["돈과 소비","money"],["사람 관계","people"],["생활 리듬","life"]].map(([title,k])=>({title,text:"2027년의 위 글자 丁(정)은 나에게 "+J(kinTag(t.kin.name),"이에요.","예요.")+" "+t.mode[k],evidence:t.evidence})),highlights:highlights(months)};
    return {natalMode:kinNotes[R.kin(chart,{stem:R.principalStems[(chart.pillars.month||day).branch]}).name],title:R.pillarLabel(day)+" 일주 사주풀이",intro:"일간 "+J(R.stemHk(day.stem),"을","를")+" 기준으로 타고난 성향과 다른 글자와의 관계를 읽어요.",sections,
      evidence:R.evidence(chart,"일간과 오행 개수","오행 개수: "+features[0].basis+". "+features[0].rule,features[0].evidence.refs),
      season,months,features:[...features,...t.links,...months.flatMap(m=>m.periods.flatMap(p=>p.links))]};
  }
  function ask(model,context={},question="") {
    const settings=context || {};
    const type=settings.type;
    const month=type==="month"?model.months.find(m=>m.month===Number(settings.month)):null;
    const period=month?.periods[settings.period??month.periods.length-1];
    const feature=type==="feature"?model.features[settings.index]:null;
    const area=type==="season"?model.season.areas[settings.area]:null;
    const ev=period?.evidence || feature?.evidence || area?.evidence || (type==="season"?model.season.evidence:model.evidence);
    const title=period?month.month+"월 〈"+period.title+"〉":feature?feature.scope+"의 "+feature.name:area?"2027년 운세 "+area.title:type==="season"?"2027년 운세 〈"+model.season.title+"〉":"〈"+model.title+"〉";
    const prompt=String(question).trim();
    const basis=ev.letters.length?" 근거가 된 글자: "+ev.letters.join(" · ")+".":"";
    const natal=type==="natal" || feature?.scope==="원국";
    let text;
    if(/수익률|로또|주가|병명|질병|진단|합격할|이별할|죽을|임신할|결혼할|취업할/.test(prompt)) {
      text="사주 글자로는 이런 구체적인 일이나 결과를 알 수 없어요. 여기서 살펴볼 수 있는 것은 '"+ev.term+"'까지예요.";
    } else if(/본기|지장간/.test(prompt)) {
      text=period?period.action:type==="season"?model.season.meaning:model.sections[1].text;
    } else if(/십신|뜻|의미/.test(prompt)) {
      text=feature?feature.meaning+" "+feature.basis:period?period.summary+" "+period.mode.work:type==="season"?model.season.summary:model.sections[1].text;
    } else if(/왜|근거|글자|기준|언제|이때|이유/.test(prompt)) {
      text=(period?"이 풀이가 맞는 기간은 "+period.label+"이에요. ":"")+(feature?feature.rule+" "+feature.basis:ev.reason);
    } else if(/원래|올해만|타고|성향|올해|이번만/.test(prompt)) {
      text=natal?"태어날 때 정해진 글자에서 읽은 특징이에요. 원래 가진 성질이에요. "+(feature?feature.basis:ev.reason):
        "태어날 때의 글자를 바탕으로 "+(period?"이 기간의 달 운과 해 운":feature?.scope?.includes("월운")?"그 기간의 달 운":"2027년 입춘 이후의 해 운")+"을 함께 읽었어요. 그 시기에만 더해지는 흐름이에요. "+ev.reason;
    } else if(/재물|재정|직업|직장|일할|업무|협업|관계|기대|사람|대화|소비|돈|생활|리듬|행동|해볼|해 볼|어떻게|준비/.test(prompt)) {
      const work=/직업|직장|업무|일할|협업/.test(prompt), people=/관계|기대|사람|대화/.test(prompt), money=/재물|재정|소비|돈/.test(prompt), life=/리듬|생활/.test(prompt);
      const i=work?0:money?1:people?2:life?3:-1;
      if(feature) text=feature.basis+" "+feature.reading;
      else if(period) text=period.meaning+" "+(i>=0?period.mode[["work","money","people","life"][i]]:period.action);
      else if(type==="season") text=(i>=0?model.season.areas[i]:area || model.season.areas[0]).text;
      else text=(model.sections.find(v=>v.title.startsWith("월령과"))||model.sections[1]).text+" "+model.natalMode[["work","money","people","life"][Math.max(i,0)]];
    } else {
      text="이 질문에 답할 내용이 지금 풀이에는 충분하지 않아요. 여기서는 '"+ev.term+"'의 근거, 일·돈·사람 관계 풀이, 타고난 성질과 그해에만 오는 흐름의 차이를 물어볼 수 있어요.";
    }
    return title+"에서 보면, "+text+basis;
  }
  globalThis.Story=Object.freeze({build,ask,notes:kinNotes});
})();
