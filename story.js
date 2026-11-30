/* 계산된 기둥과 규칙 판정에서만 문장을 만드는 로컬 대본. */
(() => {
  "use strict";
  const R=globalThis.Rules;
  const dayImages=[
    ["나무가 먼저 길을 낸다","먼저 방향을 정하고 한 걸음 내딛는", "방향을 세우는 힘"],
    ["담장 너머로 번지는 초록","주변을 살피며 길을 이어 가는","부드러운 연결"],
    ["불 켜진 창문들","멀리 있는 사람에게도 생각을 건네는","드러내는 표현"],
    ["마지막 등불이 있는 방","작은 차이를 발견해 비추는","가까이 보는 눈"],
    ["언덕 위의 편집실","흩어진 장면의 중심을 잡는","중심을 잡는 감각"],
    ["작은 뜰의 시나리오","조금씩 가꾸어 일상의 모양을 만드는","돌보고 가꾸기"],
    ["첫 장면을 자르는 사람","복잡한 선택 앞에서 기준을 세우는","분명한 선택"],
    ["빛을 고르는 세공사","마지막 한 줄의 결까지 다듬는","섬세한 완성"],
    ["강이 만나는 극장","여러 갈래 이야기를 모아 길을 찾는","넓게 보는 시선"],
    ["빗소리를 적는 밤","사이사이에 숨은 단서를 천천히 읽는","차분한 관찰"]
  ];
  const modes=[
    {title:"나란히 서는 연습",short:"내 몫",scene:"두 사람이 각자 적어 온 초안을 테이블에 펼쳐 놓는다. 겹치는 문장 옆에 각자의 이름을 적는다.",meaning:"함께하는 일에서도 자기 몫을 설명할 때 호흡이 맞아질 수 있어요.",action:"함께하는 일 하나에서 내가 맡을 부분을 한 문장으로 적어 보세요.",
      work:"함께 쓸 부분과 따로 책임질 부분을 나눠 보세요.",money:"여럿이 쓰는 비용이라면 각자의 기준을 먼저 꺼내 보세요.",people:"같은 의견 옆에도 각자의 이유가 들어갈 자리를 두세요.",life:"다른 사람의 속도에 맞춘 일정 옆에 내 시간을 한 칸 남겨 보세요."},
    {title:"첫 문장을 들려주는 날",short:"첫 공개",scene:"머릿속에서만 고치던 대사를 처음 소리 내어 읽는다. 생각과 달리 귀에 걸리는 단어 하나가 들린다.",meaning:"떠올린 것을 작게 표현해 보면 무엇을 다듬을지 더 선명해질 수 있어요.",action:"마음속 아이디어를 세 줄짜리 초안으로 꺼내 보세요.",
      work:"완성까지 기다리기보다 중간 초안을 놓고 이야기해 보세요.",money:"만들고 싶은 것 한 가지에 쓸 재료와 비용을 적어 보세요.",people:"상대가 알아주길 기다린 말을 짧게 표현해 보세요.",life:"하루 중 말이나 글로 생각을 꺼낼 짧은 시간을 찾아보세요."},
    {title:"한 장의 표를 고른다면",short:"남길 것",scene:"주머니 속 표 두 장을 꺼낸다. 같은 시간에 시작하는 두 상영 가운데 오래 기다렸던 한 편에 동그라미를 친다.",meaning:"시간과 자원을 어디에 쓸지 정하는 일이 이번 선택의 중심에 놓여요.",action:"이번 주에 지키고 싶은 우선순위를 하나 골라 적어 보세요.",
      work:"여러 요청 가운데 시간을 먼저 배정할 일을 골라 보세요.",money:"사고 싶은 물건 하나에 예상 사용 횟수와 비용을 함께 적어 보세요.",people:"약속을 정할 때 서로 내어 줄 수 있는 시간을 물어보세요.",life:"가장 힘을 주고 싶은 일에 비워 둘 시간을 잡아 보세요."},
    {title:"내 이름 옆의 역할",short:"약속의 범위",scene:"대본 첫 장에 적힌 이름 옆에 작은 칸이 비어 있다. 누군가 펜을 내밀자 맡을 수 있는 범위를 먼저 적는다.",meaning:"기대와 역할을 말로 확인하면 막연하던 부담을 구체적으로 다룰 수 있어요.",action:"맡아 달라는 일이 있다면 끝나는 기준을 한 가지 물어보세요.",
      work:"요청을 받으면 완료 기준과 의논할 사람을 먼저 확인해 보세요.",money:"정기 지출의 금액·날짜·해지 조건을 한 번 펼쳐 보세요.",people:"서로 당연하게 여긴 약속을 말로 맞춰 보세요.",life:"하루에 지킬 수 있는 작은 약속 하나를 정해 보세요."},
    {title:"밑줄이 머무는 페이지",short:"다시 읽기",scene:"덮어 두었던 노트를 편다. 처음엔 지나쳤던 여백에서 다음 장면을 여는 질문 하나를 발견한다.",meaning:"바로 답을 내기 전에 자료를 다시 읽고 물어보는 시간이 힘이 될 수 있어요.",action:"결정 전에 확인하고 싶은 질문 한 가지를 노트에 적어 보세요.",
      work:"예전 기록에서 지금도 쓸 만한 사례 하나를 찾아보세요.",money:"결제 전에 설명과 조건을 천천히 읽는 시간을 잡아 보세요.",people:"상대의 말을 내가 이해한 표현으로 되짚어 보세요.",life:"일과 일 사이에 생각을 정리할 짧은 여백을 두세요."}
  ];
  // 지지 계절에 맞춘 무대 소품. 동일한 십신도 다른 달에는 다른 장면을 얻는다.
  const settings=[
    ["심야 상영","마지막 상영이 끝난 빈 객석"],["오래된 서랍","겨울빛이 내려앉은 서랍 앞"],
    ["새 연습실","아직 난방이 돌기 전의 연습실"],["창가의 편지","연둣빛이 비치는 창가"],
    ["비 오는 복도","빗자국이 남은 복도 끝"],["조금 열린 문","햇살이 길어진 연습실 문턱"],
    ["한낮의 무대","조명이 환하게 켜진 무대 한쪽"],["느린 리허설","선풍기 돌아가는 소리가 들리는 대기실"],
    ["빈 편집실","식은 커피가 남은 편집실"],["노을의 좌석","마지막 노을이 걸린 객석"],
    ["접어 둔 대본","낙엽 한 장이 끼인 대본 옆"],["이른 저녁","해가 일찍 진 골목의 작은 극장"]
  ];
  const readingActions={
    "천간합":"두 의견에서 함께 쓸 수 있는 표현 하나를 골라 보세요.",
    "지지육합":"대화할 사람이 있다면 서로 편한 방식을 하나씩 적어 보세요.",
    "지지충":"바꾸고 싶은 일 하나와 지키고 싶은 일 하나를 나란히 적어 보세요.",
    "도화살":"보여 주고 싶은 생각을 짧은 소개 문장으로 써 보세요.",
    "역마살":"익숙한 일을 다른 순서로 한 번 시도해 보세요.",
    "화개살":"혼자 집중할 시간을 정하고 기록 한 줄을 남겨 보세요."
  };
  const sceneDetails={
    "천간합":["한 줄이 된 두 문장","따로 적어 온 두 문장이 한 대사처럼 이어진다."],
    "지지육합":["같은 박자의 두 발","처음엔 엇갈리던 발소리가 문 앞에서 같은 박자가 된다."],
    "지지충":["잠깐, 다른 길로","방금 그어 놓은 동선 위로 반대쪽을 향한 연필선이 지나간다."],
    "도화살":["누군가 돌아본 순간","낮은 목소리로 읽은 한 줄에 건너편 사람이 고개를 든다."],
    "역마살":["자리 하나를 옮기면","의자를 반대편으로 옮겨 앉자 무대 뒤편이 처음으로 눈에 들어온다."],
    "화개살":["혼자 남은 한 장","모두 나간 뒤 빈 페이지에 오래 품고 있던 한 줄이 남는다."]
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
    const place=settings[segment.month.branch];
    const detail=sceneDetails[t.primary?.name];
    const scene=place[1]+"에서 이야기가 시작된다. "+t.mode.scene+(detail?" "+detail[1]:"");
    const meaning=t.mode.meaning+(t.primary?" "+t.primary.reading:"");
    const action=t.primary?readingActions[t.primary.name]:t.mode.action;
    const term=segment.term || "절입";
    const ev=combine(t.evidence.term+" / 연운 "+annual.kin.name,t.evidence.reason+" 이 구간의 연주는 "+R.pillarName(segment.year)+"이며, 일간에 대한 연간의 십신은 "+annual.kin.name+"이에요.",[t.evidence,R.evidence(chart,annual.kin.name,annual.kin.reason,[{pillar:"day",part:"stem"}],["연운 "+R.pillarName(segment.year)])]);
    const label=segment.start.slice(5).replace("T"," ")+" ~ "+segment.end.slice(5).replace("T"," ")+" 직전";
    return {start:segment.start,end:segment.end,term,label,title:place[0]+", "+(detail?detail[0]:t.mode.title),scene,meaning,action,evidence:ev,links:t.links.map(l=>({...l,month,period:label})),kin:t.kin.name,annualKin:annual.kin.name,annualRefs:annual.links.flatMap(l=>l.evidence.refs),mode:t.mode};
  }
  function monthsOf(chart,calendarMonths) {
    return calendarMonths.map(({month,segments})=>{
      const periods=segments.map((s,i)=>asPeriod(chart,s,i,month));
      const p=periods[periods.length-1];
      return {month,title:p.title,scene:p.scene,meaning:p.meaning,action:p.action,evidence:p.evidence,periods};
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
  function build(chart,calendarMonths=globalThis.CalendarEngine.months2027()) {
    const day=chart.pillars.day, avatar=dayImages[day.stem], features=R.natal(chart);
    const distribution=features[0], peak=Math.max(...distribution.counts);
    const abundant=R.elements.filter((_,i)=>distribution.counts[i]===peak).join("·");
    const visible=features.slice(1).find(f=>f.status==="해당");
    const evidence=R.evidence(chart,"일간 · 오행 분포","일간 "+R.stems[day.stem]+"을 ‘"+R.images[day.stem]+"’에 비유했어요. "+distribution.basis+"의 비중은 확정된 글자만 센 값이에요.",distribution.evidence.refs);
    const year=globalThis.CalendarEngine?.year2027 || {stem:3,branch:7};
    const t=transit(chart,year,"2027 연운","2027 연운"), mode=t.mode;
    const months=monthsOf(chart,calendarMonths);
    const season={title:mode.title,scene:mode.scene,meaning:mode.meaning,evidence:t.evidence,
      areas:[["일·활동","work"],["돈·소비","money"],["인간관계","people"],["생활 리듬","life"]].map(([title,k])=>({title,text:mode[k],evidence:t.evidence})),
      highlights:highlights(months)};
    const choices=[
      ["좋아요. 어떤 그림을 생각하셨어요?","기회와 관계","이 대사에서는 상대가 그리고 있는 장면에 먼저 귀를 기울여요. "+mode.people,"서로의 기대를 어떻게 맞출까?"],
      ["제가 맡을 역할부터 듣고 싶어요.","역할과 협업","이 대사에서는 함께할 일의 경계를 먼저 그려요. "+mode.work,"직장에서는 어떻게 나타나?"],
      ["생각해 보고 내일 연락드릴게요.","판단 속도와 준비","이 대사에서는 답하기 전에 숨을 고를 시간을 만들어요. "+mode.life,"지금 해볼 행동은?"]
    ].map(([line,perspective,reading,question])=>({line,perspective,reading,question}));
    return {title:avatar[0],intro:avatar[1]+" 주인공. "+settings[day.branch][1]+"에서 첫 장면이 열려요.",
      traits:[avatar[2],"표면에 많은 "+abundant+" 기운",visible?visible.name+"의 실마리":"일지 "+R.branches[day.branch]+"의 리듬"],
      evidence,season,months,features:[...features,...t.links,...months.flatMap(m=>m.periods.flatMap(p=>p.links))],
      dialogue:{scene:"리허설이 끝난 뒤 상대가 대본 한 권을 건넨다. “이번 일, 저랑 같이 해보실래요?”",choices,evidence:t.evidence}};
  }
  function ask(model,context={},question="") {
    const settings=context || {};
    const type=settings.type;
    const month=type==="month"?model.months.find(m=>m.month===Number(settings.month)):null;
    const period=month?.periods[settings.period??month.periods.length-1];
    const feature=type==="feature"?model.features[settings.index]:null;
    const choice=type==="dialogue"?model.dialogue.choices[settings.index??0]:null;
    const area=type==="season"?model.season.areas[settings.area]:null;
    const ev=period?.evidence || feature?.evidence || area?.evidence || (type==="season"||choice?model.season.evidence:model.evidence);
    const title=period?month.month+"월 〈"+period.title+"〉":feature?feature.scope+"의 "+feature.name:choice?"‘"+choice.perspective+"’ 대사":area?"시즌 2027 "+area.title:type==="season"?"시즌 2027 〈"+model.season.title+"〉":"〈"+model.title+"〉";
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
      else if(choice) text=choice.reading;
      else if(period) text=period.meaning+" "+(i>=0?period.mode[["work","money","people","life"][i]]:period.action);
      else if(type==="season") text=(i>=0?model.season.areas[i]:area || model.season.areas[0]).text;
      else text=model.intro+" "+(work?"함께 일한 날에 내 방식이 드러난 대목을 한 줄 적어 보세요.":"최근의 한 장면을 떠올려 이 설명과 닿는 부분을 한 줄 적어 보세요.");
    } else {
      text="이 질문에 답할 정보는 현재 풀이에 충분하지 않아요. 여기서는 "+ev.term+"의 근거, 일상에서 해볼 행동, 원국과 운의 차이를 물을 수 있어요.";
    }
    return title+"에서 보면, "+text+basis;
  }
  globalThis.Story=Object.freeze({build,ask});
})();
