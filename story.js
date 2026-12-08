/* 원국과 연운·월운을 비교하는 규칙 기반 해석. */
(() => {
  "use strict";
  const R=globalThis.Rules;
  const kinNotes={
  "비견": {
    "title": "독립심·동료",
    "work": "자기 판단으로 일의 방향을 정하고 동료와 대등한 권한을 갖는 성질입니다.",
    "money": "비견은 재성을 극하는 비겁에 속합니다. 돈 문제에서는 자기 몫과 동료의 몫을 나누는 관계를 봅니다.",
    "people": "상하 관계보다 형제·친구·동료처럼 대등한 사람과의 협력과 경쟁을 뜻합니다.",
    "life": "자기 방식과 생활 반경을 스스로 유지하려는 성향입니다.",
    "meaning": "비견은 일간과 오행과 음양이 모두 같은 천간입니다."
  },
  "겁재": {
    "title": "경쟁·분배",
    "work": "동료와 같은 일감이나 자리를 두고 경쟁하거나 공동으로 일을 맡는 성질입니다.",
    "money": "겁재는 재물을 여럿이 나누거나 공동 자금을 두고 이해가 갈리는 문제와 연결합니다.",
    "people": "추진력이 비슷한 사람과 의기투합하는 면과 주도권을 다투는 면을 함께 봅니다.",
    "life": "독자적인 활동과 모임에 시간을 나누어 쓰는 성질입니다.",
    "meaning": "겁재는 일간과 오행이 같고 음양이 다른 천간입니다."
  },
  "식신": {
    "title": "기술·생산",
    "work": "익힌 기술을 반복해서 쓰고 일정한 결과물을 만들어 내는 능력입니다.",
    "money": "식신이 재성을 생한다는 식신생재의 관점에서는 기술과 생산물이 수입의 바탕입니다. 실제 원국에 재성이 있는지는 따로 봅니다.",
    "people": "말과 행동을 통해 돌보거나 필요한 것을 제공하는 표현으로 풀이합니다.",
    "life": "식록을 뜻해 먹고사는 기반, 일정한 생산과 휴식에 연결합니다.",
    "meaning": "식신은 일간이 생하는 오행 가운데 음양이 같은 천간입니다."
  },
  "상관": {
    "title": "표현·비판",
    "work": "설명·기획·발표처럼 자신의 생각을 드러내고 기존 절차의 문제를 짚는 능력입니다.",
    "money": "상관은 식상에 속해 재성을 생합니다. 말이나 기술을 상품과 서비스로 바꾸는 활동에 해당합니다.",
    "people": "표현이 분명한 만큼 관습이나 권위를 따르는 상대와 의견이 갈리는 면을 봅니다.",
    "life": "정해진 방법을 고쳐 자기 방식으로 일정을 짜는 성질입니다.",
    "meaning": "상관은 일간이 생하는 오행 가운데 음양이 다른 천간입니다."
  },
  "편재": {
    "title": "거래·유통",
    "work": "여러 사람과 자원을 연결하는 영업·거래·운영의 성질을 뜻합니다.",
    "money": "정해진 급여보다 거래량에 따라 달라지는 돈, 외부에서 들여와 운용하는 자금을 뜻합니다.",
    "people": "낯선 사람과 접점을 만들고 인맥을 넓히는 대외 활동으로 풀이합니다.",
    "life": "고정된 일과 외에 외부 일정이나 거래를 함께 처리하는 성질입니다.",
    "meaning": "편재는 일간이 극하는 오행 가운데 음양이 같은 천간입니다."
  },
  "정재": {
    "title": "고정 수입·관리",
    "work": "비용과 성과를 계산하고 맡은 자원을 꾸준히 관리하는 실무에 해당합니다.",
    "money": "정기적인 급여, 생활비, 저축처럼 규모와 쓰임을 파악할 수 있는 재물을 뜻합니다.",
    "people": "주고받는 몫을 분명히 하고 꾸준히 신뢰를 쌓는 관계로 풀이합니다.",
    "life": "수입과 지출, 일과 휴식을 일정한 단위로 관리하는 성질입니다.",
    "meaning": "정재는 일간이 극하는 오행 가운데 음양이 다른 천간입니다."
  },
  "편관": {
    "title": "통제·대응",
    "work": "편관은 칠살이라고도 합니다. 빠른 판단을 요구하는 일이나 강한 외부 통제 아래 맡는 책임을 뜻합니다.",
    "money": "돈 자체를 뜻하는 십신은 재성입니다. 편관이 드러난 때에는 금액보다 의무나 제약이 지출을 결정하는 관계를 봅니다.",
    "people": "긴장감이 있는 상하 관계, 경쟁 상대나 강한 요구에 대한 대응으로 풀이합니다.",
    "life": "외부의 요구에 맞춰 일을 집중적으로 처리하는 성질입니다.",
    "meaning": "편관은 일간을 극하는 오행 가운데 음양이 같은 천간입니다."
  },
  "정관": {
    "title": "직책·규범",
    "work": "조직 안의 직책, 정해진 절차, 부여된 권한과 책임을 뜻합니다.",
    "money": "재성이 관성을 생하는 관계에서 재물은 직책과 의무를 유지하는 기반입니다. 정관 자체로 소득 증가를 정하지 않습니다.",
    "people": "예의와 약속을 지키며 공적인 신뢰를 쌓는 관계로 풀이합니다.",
    "life": "규정이나 시간표에 따라 생활을 정돈하는 성질입니다.",
    "meaning": "정관은 일간을 극하는 오행 가운데 음양이 다른 천간입니다."
  },
  "편인": {
    "title": "탐구·전문 지식",
    "work": "통상적인 절차보다 전문 분야의 지식이나 독자적인 방법을 쓰는 일에 해당합니다.",
    "money": "생산물을 뜻하는 식신과 함께 있을 때에는 연구에 들이는 자원과 실제 산출물 사이의 관계를 봅니다.",
    "people": "다수와 폭넓게 어울리는 일보다 특정 관심이나 지식으로 맺는 인연에 해당합니다.",
    "life": "혼자 연구하거나 한 가지 기술에 시간을 집중하는 성질입니다.",
    "meaning": "편인은 일간을 생하는 오행 가운데 음양이 같은 천간입니다."
  },
  "정인": {
    "title": "학업·문서·보호",
    "work": "배움, 자격, 문서, 윗사람의 지원을 바탕으로 일을 익히는 관계입니다.",
    "money": "인성은 재물보다 지원 기반과 문서를 뜻합니다. 재정에서는 직접 거래하는 일보다 증빙·권리 문서와 관련지어 풀이합니다.",
    "people": "가르침을 받거나 보호를 제공하는 사람과의 인연을 뜻합니다.",
    "life": "기존 지식을 익히고 기록을 쌓는 생활에 해당합니다.",
    "meaning": "정인은 일간을 생하는 오행 가운데 음양이 다른 천간입니다."
  }
};
  const seen = entries => [...new Set(entries)];
  const refKey = r=>r.pillar+"."+r.part;
  function combine(term,reason,items) {
    const refs=items.flatMap(i=>i.refs);
    return {term,reason,letters:seen(items.flatMap(i=>i.letters)),refs:refs.filter((r,i)=>refs.findIndex(o=>refKey(o)===refKey(r))===i)};
  }
  function natalOverlap(chart, stem) {
    const positions=[];
    for(const key of R.keys){
      const pillar=chart.pillars[key];
      if(!pillar) continue;
      if(key!=="day" && pillar.stem===stem) positions.push(R.names[key]+" 천간 "+R.stems[stem]);
      if(R.principalStems[pillar.branch]===stem) positions.push(R.names[key]+" 지지 "+R.branches[pillar.branch]+"의 본기 "+R.stems[stem]);
    }
    const k=R.kin(chart,{stem}).name;
    return positions.length?"원국에서도 "+positions.join(", ")+"의 십신이 "+k+"입니다. 이 운은 원국에 이미 있는 "+k+"의 작용을 거듭 드러냅니다.":"확정된 원국에서 일간을 제외한 천간과 지지 본기를 살피면 "+k+"에 해당하는 글자는 없습니다. 여기서 말하는 "+k+"은 운의 천간이 들어와 성립합니다.";
  }
  function transit(chart,p,name,scope) {
    const kin=R.kin(chart,p), mode=kinNotes[kin.name];
    const root=R.principalStems[p.branch], rootKin=R.kin(chart,{stem:root});
    const rootReading=R.branches[p.branch]+"("+R.branchNames[p.branch]+")의 본기는 "+R.stemLabel(root)+"입니다. 일간 "+R.stemLabel(chart.pillars.day.stem)+"과의 관계는 "+rootKin.name+"입니다. 전통적인 의미는 "+kinNotes[rootKin.name].title+"입니다.";
    const links=R.relations(chart,{value:p,name,scope});
    const base=R.evidence(chart,kin.name+" · 지지 본기 "+rootKin.name,kin.reason+" "+rootReading,[{pillar:"day",part:"stem"}],[name+" "+R.pillarName(p)]);
    const primary=["지지충","천간합","지지육합","역마살","화개살","도화살"].map(n=>links.find(l=>l.name===n)).find(Boolean);
    const ev=primary?combine(kin.name+" · "+primary.name,kin.reason+" "+primary.basis+"에서 "+primary.name+" 관계도 확인돼요.",[base,primary.evidence]):base;
    return {kin,mode,rootReading,links,primary,evidence:ev};
  }
  function asPeriod(chart,segment,index,month) {
    const t=transit(chart,segment.month,"월운",month+"월 월운");
    const annual=transit(chart,segment.year,"연운","2027 연운");
    const note=kinNotes[t.kin.name], monthName=R.pillarName(segment.month);
    const title=monthName+"월 · "+t.kin.name+"("+note.title+")"+(t.primary?" · "+t.primary.name:"");
    const summary="월주는 "+monthName+"입니다. 월간 "+R.stems[segment.month.stem]+"을 내 일간 "+R.stems[chart.pillars.day.stem]+"과 비교하면 "+t.kin.name+"입니다. "+note.meaning;
    const meaning="이 기간의 연주는 "+R.pillarName(segment.year)+"입니다. 연간 "+R.stemLabel(segment.year.stem)+"의 십신은 "+annual.kin.name+", 월간 "+R.stemLabel(segment.month.stem)+"의 십신은 "+t.kin.name+"입니다. "+natalOverlap(chart,segment.month.stem);
    const action=t.rootReading;
    const term=segment.term || "절입";
    const ev=combine(t.evidence.term+" / 연운 "+annual.kin.name,t.evidence.reason+" 이 구간의 연주는 "+R.pillarName(segment.year)+"이며, 일간에 대한 연간의 십신은 "+annual.kin.name+"이에요.",[t.evidence,R.evidence(chart,annual.kin.name,annual.kin.reason,[{pillar:"day",part:"stem"}],["연운 "+R.pillarName(segment.year)])]);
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
      const reason=(annualEcho?"연간과 월간이 일간에 대해 같은 "+p.kin+"으로 읽혀요. ":"연운의 "+p.annualKin+" 주제에 월운의 "+p.kin+" 주제가 더해져요. ")+(shared?R.names[shared.pillar]+" "+(shared.part==="stem"?"천간":"지지")+"이 연운과 월운 양쪽의 관계에 다시 등장해요. ":"")+(link?link.name+"도 보여요. "+link.basis:"같은 주제가 두 번 드러나는 대목이에요.");
      return {month:m.month,score,reason};
    });
    return ranked.filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.month-b.month).slice(0,3).sort((a,b)=>a.month-b.month);
  }
  const tendencies=[
    "먼저 큰 방향을 세우고 일관된 기준을 지키려는 성향", "주변의 반응을 살피며 접근 방법을 조정하는 성향",
    "생각을 넓게 공유하고 함께할 방향을 제시하는 성향", "작은 차이를 살피고 필요한 곳에 집중하는 성향",
    "여러 요구 사이에서 중심을 잡고 안정성을 살피는 성향", "구체적인 조건을 점검하며 조금씩 개선하는 성향",
    "우선순위를 분명히 하고 결정을 실행으로 옮기는 성향", "세부 기준을 세우고 결과의 완성도를 살피는 성향",
    "서로 다른 정보를 모아 더 넓은 가능성을 찾는 성향", "변화를 차분히 관찰하고 상황에 맞게 대응하는 성향"
  ];
  function natalSections(chart,features) {
    const {day,month}=chart.pillars, stem=day.stem;
    const d=R.meta(chart,"day","stem"), b=R.meta(chart,"day","branch");
    const polarity=stem%2?"음":"양";
    const sections=[{title:"일간으로 읽는 기본 성향",text:"일간은 태어난 날의 천간이며 다른 글자들과의 관계를 읽는 기준입니다. 당신의 일간 "+d.han+"("+d.ko+")은 "+polarity+"의 "+d.element+"입니다. 전통 명리에서는 이를 "+R.images[stem]+"에 비유해 "+tendencies[stem]+"으로 풀이합니다. "}];
    const root=R.principalStems[day.branch], dayKin=R.kin(chart,{stem:root});
    sections.push({title:"일지에 놓인 십신 · "+dayKin.name,text:"일주 "+R.pillarName(day)+"에서 일지 "+b.han+"("+b.ko+")의 본기는 "+R.stemLabel(root)+"입니다. "+dayKin.reason+" 따라서 일지의 십신은 "+dayKin.name+"입니다. 일지는 일상생활과 가까운 관계를 보는 자리입니다. 이 자리에 나타난 "+dayKin.name+"은 다음과 같이 읽습니다. "+kinNotes[dayKin.name].people});
    if(month){
      const branch=month.branch, season=branch>=2&&branch<=4?"봄":branch>=5&&branch<=7?"여름":branch>=8&&branch<=10?"가을":"겨울";
      sections.push({title:"월지와 태어난 계절",text:"월주는 "+R.pillarName(month)+"이고 월지는 "+R.branches[branch]+"입니다. 절기 기준으로 "+season+"에 속합니다. 월지는 태어날 당시의 계절 조건을 나타내므로 같은 일간이라도 풀이의 배경이 달라집니다. 이 풀이에서는 월지의 본기 오행인 "+R.elements[R.element(branch,"branch")]+"를 분포에 한 번 반영합니다. 계절별 세력의 크기까지 점수화하지는 않습니다."});
    }else sections.push({title:"월지와 태어난 계절",text:"절입 당일이고 출생 시각이 없어 월주가 두 가지로 나뉩니다. 월지를 사용하는 계절 해석은 보류하고, 아래 만세력에 두 가능성을 표시했습니다."});
    const counts=features[0].counts,total=counts.reduce((a,b)=>a+b,0),most=R.elements.filter((v,i)=>counts[i]===Math.max(...counts)),missing=R.elements.filter((v,i)=>!counts[i]);
    sections.push({title:"오행의 분포와 읽는 방법",text:"확정된 "+total+"글자를 세면 "+features[0].basis+"입니다. "+most.join("·")+"이 "+Math.max(...counts)+"개로 가장 많이 나타납니다. "+(missing.length?missing.join("·")+"은 겉에 드러난 글자에서 세어지지 않습니다. 지지 안에 포함된 지장간까지 없다는 뜻은 아닙니다.":"다섯 오행이 모두 겉에 드러나 있습니다.")+" 이 수치는 글자의 개수이므로 많고 적음만으로 성격의 장단점이나 필요한 오행을 정할 수 없습니다."});
    if(month){
      const main=R.principalStems[month.branch], monthly=R.kin(chart,{stem:main});
      sections.push({title:"월령과 사회생활 · "+monthly.name,text:"월지 "+R.branches[month.branch]+"의 본기는 "+R.stemLabel(main)+"입니다. 일간 "+d.han+"에 대해 "+monthly.name+"이므로 사회생활을 읽을 때 "+kinNotes[monthly.name].title+"의 성질을 먼저 봅니다. "+kinNotes[monthly.name].work+" 월지는 태어난 계절의 기운을 대표하므로 단순히 오행 하나를 더 센 것과 해석상의 비중이 다릅니다."});
    }
    for(const key of ["year","month","hour"]){
      const p=chart.pillars[key]; if(!p) continue;
      const k=R.kin(chart,p),n=kinNotes[k.name], m=R.meta(chart,key,"stem");
      sections.push({title:R.names[key]+" 천간의 십신 · "+k.name,text:R.names[key]+"의 "+m.han+"("+m.ko+"·"+m.element+")과 일간 "+d.han+"의 관계입니다. "+k.reason+" "+n.work});
    }
    return sections;
  }
  function build(chart,calendarMonths=globalThis.CalendarEngine.months2027()){
    const features=R.natal(chart),day=chart.pillars.day, sections=natalSections(chart,features);
    const year=globalThis.CalendarEngine?.year2027||{stem:3,branch:7};
    const t=transit(chart,year,"2027 연운","2027 연운");
    const note=kinNotes[t.kin.name],months=monthsOf(chart,calendarMonths);
    const summary="2027년 입춘부터 연주는 丁未(정미)입니다. 연간 丁(정화)을 당신의 일간 "+R.stems[day.stem]+"과 비교하면 "+t.kin.name+"입니다. "+note.meaning;
    const links=t.links.map(l=>l.basis+"에서 "+l.name+" 관계를 확인합니다. "+l.reading);
    const season={title:"2027년 연간 운세",summary,meaning:t.rootReading+" "+natalOverlap(chart,year.stem),links:links.length?links:["확정된 원국과 정미년의 글자 사이에서 채택한 합·충·신살 규칙에 해당하는 짝이 없어 연간의 십신을 중심으로 읽습니다."],evidence:t.evidence,
      areas:[["일과 활동","work"],["돈과 소비","money"],["인간관계","people"],["생활 리듬","life"]].map(([title,k])=>({title,text:"연간 丁은 일간 "+R.stemLabel(day.stem)+"에 대해 "+t.kin.name+"입니다. "+t.mode[k],evidence:t.evidence})),highlights:highlights(months)};
    return {natalMode:kinNotes[R.kin(chart,{stem:R.principalStems[(chart.pillars.month||day).branch]}).name],title:R.pillarName(day)+" 일주 사주풀이",intro:"일간 "+R.stems[day.stem]+"("+R.stemNames[day.stem]+")을 기준으로 타고난 성향과 다른 기둥과의 관계를 읽습니다.",sections,
      evidence:R.evidence(chart,"일간과 오행 분포",features[0].basis+"입니다. "+features[0].rule,features[0].evidence.refs),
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
    const title=period?month.month+"월 〈"+period.title+"〉":feature?feature.scope+"의 "+feature.name:area?"2027년 연운 "+area.title:type==="season"?"2027년 연운 〈"+model.season.title+"〉":"〈"+model.title+"〉";
    const prompt=String(question).trim();
    const basis=ev.letters.length?" 근거 글자 — "+ev.letters.join(" · ")+".":"";
    const natal=type==="natal" || feature?.scope==="원국";
    let text;
    if(/수익률|로또|주가|병명|질병|진단|합격할|이별할|죽을|임신할|결혼할|취업할/.test(prompt)) {
      text="이 글자로 구체적인 사건이나 결과를 확인할 수는 없어요. 여기서 살펴볼 수 있는 범위는 "+ev.term+"이에요.";
    } else if(/본기|지장간/.test(prompt)) {
      text=period?period.action:type==="season"?model.season.meaning:model.sections[1].text;
    } else if(/십신|뜻|의미/.test(prompt)) {
      text=feature?feature.meaning+" "+feature.basis:period?period.summary+" "+period.mode.work:type==="season"?model.season.summary:model.sections[1].text;
    } else if(/왜|근거|글자|기준|언제|이때|이유/.test(prompt)) {
      text=(period?"이 풀이가 적용되는 구간은 "+period.label+"이에요. ":"")+(feature?feature.rule+" "+feature.basis:ev.reason);
    } else if(/원래|올해만|타고|성향|올해|이번만/.test(prompt)) {
      text=natal?"태어날 때 확정된 기둥에서 읽은 특징이에요. "+(feature?feature.basis:ev.reason):
        "태어날 때의 글자를 기준으로 "+(period?"이 구간의 월운과 연운":feature?.scope?.includes("월운")?"해당 구간의 월운":"2027년 입춘 이후의 연운")+"을 함께 읽었어요. "+ev.reason;
    } else if(/재물|재정|직업|직장|일할|업무|협업|관계|기대|사람|대화|소비|돈|생활|리듬|행동|해볼|해 볼|어떻게|준비/.test(prompt)) {
      const work=/직업|직장|업무|일할|협업/.test(prompt), people=/관계|기대|사람|대화/.test(prompt), money=/재물|재정|소비|돈/.test(prompt), life=/리듬|생활/.test(prompt);
      const i=work?0:money?1:people?2:life?3:-1;
      if(feature) text=feature.basis+" "+feature.reading;
      else if(period) text=period.meaning+" "+(i>=0?period.mode[["work","money","people","life"][i]]:period.action);
      else if(type==="season") text=(i>=0?model.season.areas[i]:area || model.season.areas[0]).text;
      else text=(model.sections.find(v=>v.title.startsWith("월령과"))||model.sections[1]).text+" "+model.natalMode[["work","money","people","life"][Math.max(i,0)]];
    } else {
      text="이 질문에 답할 정보는 현재 풀이에 충분하지 않아요. 여기서는 "+ev.term+"의 판정 근거, 직업·재물·대인관계 해석, 원국과 운의 차이를 물을 수 있어요.";
    }
    return title+"에서 보면, "+text+basis;
  }
  globalThis.Story=Object.freeze({build,ask,notes:kinNotes});
})();
