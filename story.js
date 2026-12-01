/* 원국과 연운·월운을 비교하는 규칙 기반 해석. */
(() => {
  "use strict";
  const R=globalThis.Rules;
  const kinNotes={
  "비견": {
    "title": "자기 기준과 대등한 협력",
    "meaning": "비견은 일간과 오행과 음양이 모두 같은 천간입니다. 전통적으로 스스로 결정하는 힘, 비슷한 처지에 있는 사람과의 협력을 함께 살핍니다.",
    "advice": "같은 일을 맡아도 서로 중요하게 여기는 기준이 다를 수 있습니다. 역할을 나누기 전에 각자 원하는 결과를 한 문장으로 적어 보세요."
  },
  "겁재": {
    "title": "공동 자원과 역할 배분",
    "meaning": "겁재는 일간과 오행이 같고 음양이 다른 천간입니다. 같은 목표를 두고 힘을 보태는 일과 한정된 자원을 나누는 일을 함께 읽습니다.",
    "advice": "함께 쓰는 시간과 비용이 있다면 누가 무엇을 결정하는지 확인해 보세요. 경쟁이나 손실이 일어난다는 의미로 단정할 수는 없습니다."
  },
  "식신": {
    "title": "꾸준한 표현과 생산",
    "meaning": "식신은 일간이 생하는 오행 가운데 음양이 같은 천간입니다. 배우고 익힌 것을 생활 속에서 반복해 구체적인 결과로 내놓는 과정에 주목합니다.",
    "advice": "한꺼번에 많은 것을 완성하려 하기보다 계속할 수 있는 분량을 정해 보세요. 작게 만든 결과를 쌓으면 자신의 방식도 살피기 쉽습니다."
  },
  "상관": {
    "title": "표현 방식과 개선",
    "meaning": "상관은 일간이 생하는 오행 가운데 음양이 다른 천간입니다. 관찰한 차이를 말이나 기술로 드러내고 기존 방식을 고쳐 보는 주제로 읽습니다.",
    "advice": "다른 의견을 전할 때 무엇을 바꾸고 싶은지, 바꾼 뒤 무엇이 좋아지는지를 함께 설명해 보세요."
  },
  "편재": {
    "title": "자원의 활용과 선택",
    "meaning": "편재는 일간이 극하는 오행 가운데 음양이 같은 천간입니다. 시간과 비용을 여러 선택지에 어떻게 배분할지, 움직일 수 있는 범위가 어디까지인지 살핍니다.",
    "advice": "가능한 선택지를 늘리는 일과 이미 선택한 일을 관리하는 데 쓸 시간을 따로 적어 보세요. 재성은 수익 규모를 예측하는 값이 아닙니다."
  },
  "정재": {
    "title": "예산과 지속적인 관리",
    "meaning": "정재는 일간이 극하는 오행 가운데 음양이 다른 천간입니다. 손에 잡히는 자원을 구체적으로 계산하고 꾸준히 관리하는 주제로 읽습니다.",
    "advice": "반복되는 지출이나 일정 하나를 골라 실제 사용량을 확인해 보세요. 숫자로 확인할 수 있는 작은 기준이 판단에 도움이 됩니다."
  },
  "편관": {
    "title": "책임의 우선순위와 대응",
    "meaning": "편관은 일간을 극하는 오행 가운데 음양이 같은 천간입니다. 외부 요구에 대응하는 힘과 그 요구를 감당할 범위를 함께 살핍니다.",
    "advice": "갑자기 요청을 받았다면 시급한 부분과 조정할 부분을 나누어 보세요. 부담을 혼자 떠맡기 전에 도움을 요청할 기준도 정할 수 있습니다."
  },
  "정관": {
    "title": "약속과 책임의 범위",
    "meaning": "정관은 일간을 극하는 오행 가운데 음양이 다른 천간입니다. 규칙, 역할, 서로 기대하는 책임을 정돈하는 주제로 읽습니다.",
    "advice": "약속을 시작할 때 완료 조건과 점검 시점을 합의해 보세요. 기준이 분명하면 일을 맡거나 거절할 때도 이유를 설명하기 쉽습니다."
  },
  "편인": {
    "title": "새로운 관점과 탐색",
    "meaning": "편인은 일간을 생하는 오행 가운데 음양이 같은 천간입니다. 익숙하지 않은 자료를 탐색하고 자신에게 맞는 방법을 찾아보는 관심과 연결합니다.",
    "advice": "새로 접한 생각이 있다면 실제 사례 한 가지에 대입해 보세요. 생각을 넓힐 시간과 결론을 내릴 시점을 나누어 보아도 좋습니다."
  },
  "정인": {
    "title": "학습과 기반 정리",
    "meaning": "정인은 일간을 생하는 오행 가운데 음양이 다른 천간입니다. 배움, 기록, 도움을 받아 토대를 다지는 일에 주목합니다.",
    "advice": "기존 자료에서 지금 다시 쓸 수 있는 내용을 골라 보세요. 도움이 필요한 부분을 구체적인 질문으로 정리하면 배운 것을 적용하기 쉽습니다."
  }
};
  const modes=[
    {meaning:"함께하는 일에서도 자기 몫을 설명할 때 호흡이 맞아질 수 있어요.",action:"함께하는 일 하나에서 내가 맡을 부분을 한 문장으로 적어 보세요.",
      work:"함께 쓸 부분과 따로 책임질 부분을 나눠 보세요.",money:"여럿이 쓰는 비용이라면 각자의 기준을 먼저 꺼내 보세요.",people:"같은 의견 옆에도 각자의 이유가 들어갈 자리를 두세요.",life:"다른 사람의 속도에 맞춘 일정 옆에 내 시간을 한 칸 남겨 보세요."},
    {meaning:"떠올린 것을 작게 표현해 보면 무엇을 다듬을지 더 선명해질 수 있어요.",action:"마음속 아이디어를 세 줄짜리 초안으로 꺼내 보세요.",
      work:"완성까지 기다리기보다 중간 초안을 놓고 이야기해 보세요.",money:"만들고 싶은 것 한 가지에 쓸 재료와 비용을 적어 보세요.",people:"상대가 알아주길 기다린 말을 짧게 표현해 보세요.",life:"하루 중 말이나 글로 생각을 꺼낼 짧은 시간을 찾아보세요."},
    {meaning:"시간과 자원을 어디에 쓸지 정하는 일이 이번 선택의 중심에 놓여요.",action:"이번 주에 지키고 싶은 우선순위를 하나 골라 적어 보세요.",
      work:"여러 요청 가운데 시간을 먼저 배정할 일을 골라 보세요.",money:"사고 싶은 물건 하나에 예상 사용 횟수와 비용을 함께 적어 보세요.",people:"약속을 정할 때 서로 내어 줄 수 있는 시간을 물어보세요.",life:"가장 힘을 주고 싶은 일에 비워 둘 시간을 잡아 보세요."},
    {meaning:"기대와 역할을 말로 확인하면 막연하던 부담을 구체적으로 다룰 수 있어요.",action:"맡아 달라는 일이 있다면 끝나는 기준을 한 가지 물어보세요.",
      work:"요청을 받으면 완료 기준과 의논할 사람을 먼저 확인해 보세요.",money:"정기 지출의 금액·날짜·해지 조건을 한 번 펼쳐 보세요.",people:"서로 당연하게 여긴 약속을 말로 맞춰 보세요.",life:"하루에 지킬 수 있는 작은 약속 하나를 정해 보세요."},
    {meaning:"바로 답을 내기 전에 자료를 다시 읽고 물어보는 시간이 힘이 될 수 있어요.",action:"결정 전에 확인하고 싶은 질문 한 가지를 노트에 적어 보세요.",
      work:"예전 기록에서 지금도 쓸 만한 사례 하나를 찾아보세요.",money:"결제 전에 설명과 조건을 천천히 읽는 시간을 잡아 보세요.",people:"상대의 말을 내가 이해한 표현으로 되짚어 보세요.",life:"일과 일 사이에 생각을 정리할 짧은 여백을 두세요."}
  ];
  const readingActions={
    "천간합":"두 의견에서 함께 쓸 수 있는 표현 하나를 골라 보세요.",
    "지지육합":"대화할 사람이 있다면 서로 편한 방식을 하나씩 적어 보세요.",
    "지지충":"바꾸고 싶은 일 하나와 지키고 싶은 일 하나를 나란히 적어 보세요.",
    "도화살":"보여 주고 싶은 생각을 짧은 소개 문장으로 써 보세요.",
    "역마살":"익숙한 일을 다른 순서로 한 번 시도해 보세요.",
    "화개살":"혼자 집중할 시간을 정하고 기록 한 줄을 남겨 보세요."
  };
  const seen = entries => [...new Set(entries)];
  const refKey = r=>r.pillar+"."+r.part;
  function combine(term,reason,items) {
    const refs=items.flatMap(i=>i.refs);
    return {term,reason,letters:seen(items.flatMap(i=>i.letters)),refs:refs.filter((r,i)=>refs.findIndex(o=>refKey(o)===refKey(r))===i)};
  }
  function transit(chart,p,name,scope) {
    const kin=R.kin(chart,p), mode=modes[kin.group];
    const links=R.relations(chart,{value:p,name,scope});
    const base=R.evidence(chart,kin.name,kin.reason,[{pillar:"day",part:"stem"}],[name+" "+R.pillarName(p)]);
    const primary=["지지충","천간합","지지육합","역마살","화개살","도화살"].map(n=>links.find(l=>l.name===n)).find(Boolean);
    const ev=primary?combine(kin.name+" · "+primary.name,kin.reason+" "+primary.basis+"에서 "+primary.name+" 관계도 확인돼요.",[base,primary.evidence]):base;
    return {kin,mode,links,primary,evidence:ev};
  }
  function asPeriod(chart,segment,index,month) {
    const t=transit(chart,segment.month,"월운",month+"월 월운");
    const annual=transit(chart,segment.year,"연운","2027 연운");
    const note=kinNotes[t.kin.name], monthName=R.pillarName(segment.month);
    const title=monthName+"월 · "+note.title+(t.primary?" · "+t.primary.name:"");
    const summary="월주는 "+monthName+"입니다. 월간 "+R.stems[segment.month.stem]+"을 내 일간 "+R.stems[chart.pillars.day.stem]+"과 비교하면 "+t.kin.name+"입니다. "+note.meaning;
    const meaning="이 기간의 연주는 "+R.pillarName(segment.year)+"이며 연간의 십신은 "+annual.kin.name+"입니다. "+(annual.kin.name===t.kin.name?"연간과 월간이 같은 십신이라 연간 풀이의 관심사가 이 기간에도 반복됩니다.":"연간의 주제인 ‘"+kinNotes[annual.kin.name].title+"’ 위에 월간의 주제인 ‘"+note.title+"’가 더해집니다.")+" "+(t.primary?t.primary.basis+"에서 "+t.primary.name+" 관계도 성립합니다. "+t.primary.reading:note.advice);
    const action=t.primary?readingActions[t.primary.name]:t.mode.action;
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
    const sections=[{title:"일간으로 읽는 기본 성향",text:"일간은 태어난 날의 천간이며 다른 글자들과의 관계를 읽는 기준입니다. 당신의 일간 "+d.han+"("+d.ko+")은 "+polarity+"의 "+d.element+"입니다. 전통 명리에서는 이를 "+R.images[stem]+"에 비유해 "+tendencies[stem]+"으로 풀이합니다. 최근 중요한 선택을 했을 때 어떤 점을 먼저 살폈는지 떠올리며 읽어 보세요."}];
    const relation=["두 글자가 같은 오행이어서 한 기둥 안에서 같은 주제가 반복됩니다.","일간이 일지의 오행을 생합니다. 자신의 생각을 표현하거나 무언가를 만들어 내는 쪽으로 힘을 쓰는 관계입니다.","일간이 일지의 오행을 극합니다. 일상에서 관리하고 조정할 대상을 어떤 기준으로 다루는지 살펴볼 수 있습니다.","일지의 오행이 일간을 극합니다. 자신을 둘러싼 기준이나 요구에 어떻게 대응하는지 살펴보는 관계입니다.","일지의 오행이 일간을 생합니다. 일상에서 무엇을 배우고 어디에서 도움이나 회복의 기반을 얻는지 살펴봅니다."][(R.element(day.branch,"branch")-R.element(stem,"stem")+5)%5];
    sections.push({title:"일주 안에서 천간과 지지가 맺는 관계",text:"일주는 "+R.pillarName(day)+"입니다. 위의 "+d.han+"은 "+d.element+", 아래의 "+b.han+"("+b.ko+")는 본기 기준 "+b.element+"에 속합니다. "+relation+" 이 설명은 일주 하나에서 확인한 관계이며 다른 기둥의 글자와 함께 읽습니다."});
    if(month){
      const branch=month.branch, season=branch>=2&&branch<=4?"봄":branch>=5&&branch<=7?"여름":branch>=8&&branch<=10?"가을":"겨울";
      sections.push({title:"월지와 태어난 계절",text:"월주는 "+R.pillarName(month)+"이고 월지는 "+R.branches[branch]+"입니다. 절기 기준으로 "+season+"에 속합니다. 월지는 태어날 당시의 계절 조건을 나타내므로 같은 일간이라도 풀이의 배경이 달라집니다. 이 풀이에서는 월지의 본기 오행인 "+R.elements[R.element(branch,"branch")]+"를 분포에 한 번 반영합니다. 계절별 세력의 크기까지 점수화하지는 않습니다."});
    }else sections.push({title:"월지와 태어난 계절",text:"절입 당일이고 출생 시각이 없어 월주가 두 가지로 나뉩니다. 월지를 사용하는 계절 해석은 보류하고, 아래 만세력에 두 가능성을 표시했습니다."});
    const counts=features[0].counts,total=counts.reduce((a,b)=>a+b,0),most=R.elements.filter((v,i)=>counts[i]===Math.max(...counts)),missing=R.elements.filter((v,i)=>!counts[i]);
    sections.push({title:"오행의 분포와 읽는 방법",text:"확정된 "+total+"글자를 세면 "+features[0].basis+"입니다. "+most.join("·")+"이 "+Math.max(...counts)+"개로 가장 많이 나타납니다. "+(missing.length?missing.join("·")+"은 겉에 드러난 글자에서 세어지지 않습니다. 지지 안에 포함된 지장간까지 없다는 뜻은 아닙니다.":"다섯 오행이 모두 겉에 드러나 있습니다.")+" 이 수치는 글자의 개수이므로 많고 적음만으로 성격의 장단점이나 필요한 오행을 정할 수 없습니다."});
    for(const key of ["year","month","hour"]){
      const p=chart.pillars[key]; if(!p) continue;
      const k=R.kin(chart,p),n=kinNotes[k.name], m=R.meta(chart,key,"stem");
      sections.push({title:R.names[key]+" 천간의 십신 · "+k.name,text:R.names[key]+"의 "+m.han+"("+m.ko+"·"+m.element+")과 일간 "+d.han+"의 관계입니다. "+n.meaning+" "+n.advice});
    }
    return sections;
  }
  function build(chart,calendarMonths=globalThis.CalendarEngine.months2027()){
    const features=R.natal(chart),day=chart.pillars.day, sections=natalSections(chart,features);
    const t=transit(chart,globalThis.CalendarEngine?.year2027||{stem:3,branch:7},"2027 연운","2027 연운");
    const note=kinNotes[t.kin.name],months=monthsOf(chart,calendarMonths);
    const summary="2027년 입춘부터 연주는 丁未(정미)입니다. 연간 丁(정화)을 당신의 일간 "+R.stems[day.stem]+"과 비교하면 "+t.kin.name+"입니다. "+note.meaning;
    const links=t.links.map(l=>l.basis+"에서 "+l.name+" 관계를 확인합니다. "+l.reading);
    const season={title:"2027년 연간 운세",summary,meaning:note.advice,links:links.length?links:["확정된 원국과 정미년의 글자 사이에서 채택한 합·충·신살 규칙에 해당하는 짝이 없어 연간의 십신을 중심으로 읽습니다."],evidence:t.evidence,
      areas:[["일과 활동","work"],["돈과 소비","money"],["인간관계","people"],["생활 리듬","life"]].map(([title,k])=>({title,text:"올해의 "+t.kin.name+"을 ‘"+note.title+"’이라는 관점에서 적용하면 다음과 같습니다. "+t.mode[k],evidence:t.evidence})),highlights:highlights(months)};
    return {title:R.pillarName(day)+" 일주 사주풀이",intro:"일간 "+R.stems[day.stem]+"("+R.stemNames[day.stem]+")을 기준으로 타고난 성향과 다른 기둥과의 관계를 읽습니다.",sections,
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
    } else if(/왜|근거|글자|기준|언제|이때|이유/.test(prompt)) {
      text=(period?"이 풀이가 적용되는 구간은 "+period.label+"이에요. ":"")+(feature?feature.rule+" "+feature.basis:ev.reason);
    } else if(/원래|올해만|타고|성향|올해|이번만/.test(prompt)) {
      text=natal?"태어날 때 확정된 기둥에서 읽은 특징이에요. "+(feature?feature.basis:ev.reason):
        "태어날 때의 글자를 기준으로 "+(period?"이 구간의 월운과 연운":feature?.scope?.includes("월운")?"해당 구간의 월운":"2027년 입춘 이후의 연운")+"을 함께 읽었어요. "+ev.reason;
    } else if(/직장|일할|업무|협업|관계|기대|사람|대화|소비|돈|생활|리듬|행동|해볼|해 볼|어떻게|준비/.test(prompt)) {
      const work=/직장|업무|일할|협업/.test(prompt), people=/관계|기대|사람|대화/.test(prompt), money=/소비|돈/.test(prompt), life=/리듬|생활/.test(prompt);
      const i=work?0:money?1:people?2:life?3:-1;
      if(feature) text=feature.reading+(feature.status==="해당"&&work?" 함께 진행할 일이 있다면 이 주제가 드러난 순간을 한 번 기록해 보세요.":"");
      else if(period) text=period.meaning+" "+(i>=0?period.mode[["work","money","people","life"][i]]:period.action);
      else if(type==="season") text=(i>=0?model.season.areas[i]:area || model.season.areas[0]).text;
      else text=model.sections[0].text+" "+(work?"함께 일한 날에 내 방식이 드러난 대목을 한 줄 적어 보세요.":"최근의 경험을 떠올려 이 설명과 닿는 부분을 한 줄 적어 보세요.");
    } else {
      text="이 질문에 답할 정보는 현재 풀이에 충분하지 않아요. 여기서는 "+ev.term+"의 근거, 일상에서 해볼 행동, 원국과 운의 차이를 물을 수 있어요.";
    }
    return title+"에서 보면, "+text+basis;
  }
  globalThis.Story=Object.freeze({build,ask});
})();
