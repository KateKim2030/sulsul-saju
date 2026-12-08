/* 술술사주 판정 규칙. 인덱스는 甲(갑)·子(자)를 0으로 센다. 화면에 나가는 한자는 늘 한글 읽기와 함께 쓴다. */
(() => {
  "use strict";
  const stems = "甲乙丙丁戊己庚辛壬癸", branches = "子丑寅卯辰巳午未申酉戌亥";
  const stemNames = "갑을병정무기경신임계", branchNames = "자축인묘진사오미신유술해";
  const elements = ["목","화","토","금","수"];
  const elementWords = ["나무","불","흙","쇠","물"];
  const principalStems = [9,5,0,1,4,2,3,5,6,7,4,8]; // 子(자)부터 亥(해)까지 각 지지의 본기
  const branchElements = [4,2,0,0,2,1,1,2,3,3,2,4];
  const keys = ["hour","day","month","year"];
  const names = {hour:"시주",day:"일주",month:"월주",year:"년주"};
  const partNames = {stem:"천간",branch:"지지"};
  const partWords = {stem:"위 글자(천간)",branch:"아래 글자(지지)"};
  const images = ["곧게 자라는 나무","담장을 따라 뻗는 덩굴","멀리까지 비추는 햇빛","가까운 곳을 비추는 등불","넓게 받쳐 주는 언덕","씨앗을 품는 밭","단단하게 벼리는 쇠","섬세하게 다듬은 보석","여러 물길을 모으는 강","조용히 스며드는 빗물"];
  // 받침이 있으면 a, 없으면 b (예: 금이/화가)
  // 괄호·따옴표로 끝나면 읽는 낱말을 찾아요: 庚(경)→경, 금(쇠)→금, '비견(나와 닮은 친구)'→견
  const isHangul = ch => { const c=ch.charCodeAt(0); return c>=0xac00 && c<=0xd7a3; };
  const hasFinal = w => {
    let s=String(w).replace(/['"’]+$/,"");
    if(s.endsWith(")")){ const open=s.lastIndexOf("("); const before=s[open-1]; s=before&&isHangul(before)?s.slice(0,open):s.slice(0,-1); }
    const c=s.charCodeAt(s.length-1)-0xac00; return c>=0 && c<=11171 && c%28>0; };
  const josa = (w,a,b) => w+(hasFinal(w)?a:b);
  function element(i, part) { return part === "stem" ? Math.floor(i/2) : branchElements[i]; }
  function glyph(i, part) { return (part === "stem" ? stems : branches)[i]; }
  // 한자 + (한글): 庚(경), 辰(진), 庚辰(경진)
  const stemHk = i => stems[i]+"("+stemNames[i]+")";
  const branchHk = i => branches[i]+"("+branchNames[i]+")";
  const glyphHk = (i,part) => part==="stem"?stemHk(i):branchHk(i);
  function pillarName(p) {return stems[p.stem]+branches[p.branch];}
  function pillarLabel(p) {return pillarName(p)+"("+stemNames[p.stem]+branchNames[p.branch]+")";}
  // 천간 설명: 庚(경)·금
  function stemLabel(i) {return stemHk(i)+"·"+elements[element(i,"stem")];}
  function meta(chart,pillar,part) {
    const p = chart.pillars[pillar];
    if (!p) return null;
    const i = p[part];
    return {han:glyph(i,part),ko:(part === "stem" ? stemNames : branchNames)[i],element:elements[element(i,part)],name:names[pillar]+" "+partNames[part]};
  }
  function describe(chart,pillar,part) {
    const m = meta(chart,pillar,part);
    if (!m) return {meaning:"아직 정할 수 없어요",reason:"이 기둥을 정하려면 태어난 시간 같은 정보가 더 필요해요."};
    const index = chart.pillars[pillar][part];
    const stem=part==="stem"?index:principalStems[index];
    const day=chart.pillars.day.stem;
    const meaning=part==="stem"?names[pillar]+"의 위 글자(천간)는 "+josa(stemLabel(stem),"이에요.","예요."):m.han+"("+josa(m.ko,")은",")는")+" "+m.element+"("+elementWords[elements.indexOf(m.element)]+") 기운의 글자예요. 이 글자 속 대표 글자(본기)는 "+josa(stemLabel(stem),"이에요.","예요.");
    if(pillar==="day" && part==="stem") return {meaning:"일간(태어난 날의 위 글자)은 사주에서 '나'를 나타내요. "+meaning,reason:"다른 글자는 모두 이 글자와 비교해서 읽어요. 나를 도와주는지, 내가 도와주거나 누르는지, 성질(음양)이 같은지를 보고 관계 이름(십신)을 붙여요."};
    const k=kin(chart,{stem});
    return {meaning,reason:"내 일간 "+josa(stemLabel(day),"과","와")+" 비교하면, "+k.reason+" 그래서 이 글자의 관계 이름(십신)은 "+josa("'"+k.name+"'","이에요.","예요.")};
  }
  const ref = (pillar,part) => ({pillar,part});
  function label(chart,r) { const m=meta(chart,r.pillar,r.part); return names[r.pillar]+" "+(r.part==="stem"?"위":"아래")+" 글자 "+m.han+"("+m.ko+")"; }
  function evidence(chart,term,reason,refs,extra=[]) {
    const unique = refs.filter((r,i) => refs.findIndex(o=>o.pillar===r.pillar && o.part===r.part)===i);
    return {term,reason,letters:[...unique.map(r=>label(chart,r)),...new Set(extra)],refs:unique};
  }
  const pairRules = [
    {name:"천간합",part:"stem",pairs:[[0,5],[1,6],[2,7],[3,8],[4,9]],meaning:"위 글자(천간) 열 개 가운데 서로 짝이 정해진 두 글자가 만나는 것을 천간합이라고 해요. 두 글자가 손을 잡는 사이예요.",reading:"짝이 된 두 글자의 관계 이름(십신)을 함께 읽어요. 짝이 있다고 해서 두 글자가 다른 오행으로 바뀐다고까지 보지는 않아요."},
    {name:"지지육합",part:"branch",pairs:[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],meaning:"아래 글자(지지) 열두 개 가운데 정해진 여섯 쌍이 만나 서로 묶이는 것을 육합이라고 해요.",reading:"두 글자가 묶이듯, 그 기둥이 보여 주는 생활 영역끼리 서로 이어지거나 얽히는 것으로 읽어요."},
    {name:"지지충",part:"branch",pairs:[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]],meaning:"아래 글자(지지) 열두 개를 동그랗게 놓았을 때 정반대에 있는 두 글자가 만나는 것을 충이라고 해요. 서로 부딪히는 사이예요.",reading:"부딪히면 있던 것이 움직이듯, 그 기둥이 보여 주는 영역에서 자리나 역할이 바뀌기 쉬운 것으로 읽어요."}
  ];
  const stars = [
    {name:"도화살",targets:[9,3,6,0],meaning:"도화(복숭아꽃)는 사람의 눈길을 끄는 매력을 뜻하는 표시예요.",reading:"눈에 잘 띄고 사람을 사귀거나 자신을 표현하는 힘으로 읽어요. 이 글자 하나로 연애를 하는지 마는지를 정하지는 않아요."},
    {name:"역마살",targets:[2,8,11,5],meaning:"역마(역참의 말)는 이곳저곳 움직이고 활동 범위가 넓어지는 것을 뜻하는 표시예요.",reading:"한곳에 머무르기보다 오가며 일하고 바깥 사람과 많이 만나는 것으로 읽어요. 이사나 이직 날짜를 정해 주는 규칙은 아니에요."},
    {name:"화개살",targets:[4,10,1,7],meaning:"화개(꽃 덮개)는 혼자 깊이 파고드는 공부·예술·종교적 관심을 뜻하는 표시예요.",reading:"한 가지를 오래 깊게 파고드는 성향으로 읽어요. 일지 글자 자체는 세지 않고 다른 기둥에서 해당 글자를 찾아요."}
  ];
  const groups = [[8,0,4],[2,6,10],[5,9,1],[11,3,7]];
  function matches(a,b,pairs) { return pairs.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x)); }
  function pairRuleText(rule) {
    return "두 글자가 "+rule.pairs.map(pair=>pair.map(i=>glyph(i,rule.part)).join("")+"("+pair.map(i=>(rule.part==="stem"?stemNames:branchNames)[i]).join("")+")").join(", ")+" 가운데 한 짝이면 표시해요. 두 글자가 얼마나 떨어져 있는지는 따지지 않아요.";
  }
  function pairHits(chart,rule,incoming) {
    const hits=[];
    const available=keys.filter(k=>chart.pillars[k]);
    for (const [i,key] of available.entries()) {
      const a=chart.pillars[key][rule.part];
      if (incoming) {
        const b=incoming.value[rule.part];
        if (matches(a,b,rule.pairs)) hits.push({refs:[ref(key,rule.part)],extra:[incoming.name+" "+glyphHk(b,rule.part)]});
      } else {
        for (const other of available.slice(i+1)) {
          if(matches(a,chart.pillars[other][rule.part],rule.pairs)) hits.push({refs:[ref(key,rule.part),ref(other,rule.part)],extra:[]});
        }
      }
    }
    return hits;
  }
  function relations(chart,incoming=null) {
    const result=[];
    const incomplete=keys.some(k=>!chart.pillars[k]);
    function add(name,meaning,rule,reading,hits) {
      if(incoming && !hits.length) return;
      const status=hits.length ? "해당" : incomplete ? "확인 보류" : "해당 없음";
      const basis=hits.map(hit=>[...hit.refs.map(r=>label(chart,r)),...hit.extra].join(" ↔ ")).join(" / ") ||
        (incomplete ? "확인된 글자에는 이 짝이 없어요. 아직 정하지 못한 기둥에 따라 달라질 수 있어요." : "내 사주 네 기둥에서 이 짝을 찾지 못했어요.");
      const domains={year:"집안과 바깥 인연",month:"학교·일터 같은 사회생활",day:"나의 일상과 가까운 사람",hour:"자녀·후배와 앞날의 계획"};
      const positions=[...new Set(hits.flatMap(h=>h.refs.map(r=>r.pillar)))];
      const context=positions.map(k=>names[k]+"("+domains[k]+")").join(", ");
      const placement=incoming?incoming.scope+"에 들어온 글자가 내 사주의 "+context+" 자리에 닿아서 생기는 관계예요.":"내 사주에서 이 관계가 생기는 자리는 "+context+"예요.";
      result.push({name,scope:incoming?.scope || "원국",status,meaning,rule,basis,reading:hits.length ? placement+" "+reading : "지금 확인된 글자만으로는 이 특징을 풀이에 넣지 않아요.",
        evidence:evidence(chart,name,basis,hits.flatMap(h=>h.refs),hits.flatMap(h=>h.extra))});
    }
    for (const rule of pairRules) add(rule.name,rule.meaning,pairRuleText(rule),rule.reading,pairHits(chart,rule,incoming));
    const day=chart.pillars.day.branch;
    for(const star of stars) {
      const target=star.targets[groups.findIndex(g=>g.includes(day))];
      const dr=ref("day","branch");
      const hits=[];
      if(incoming) {
        if(incoming.value.branch===target) hits.push({refs:[dr],extra:[incoming.name+" "+branchHk(target)]});
      } else {
        for(const key of keys.filter(k=>k!=="day" && chart.pillars[k]?.branch===target)) hits.push({refs:[dr,ref(key,"branch")],extra:[]});
      }
      add(star.name,star.meaning,"일지(태어난 날의 아래 글자)를 기준으로 찾아요. "+groups.map((g,i)=>g.map(j=>branches[j]).join("")+"("+g.map(j=>branchNames[j]).join("")+") → "+branchHk(star.targets[i])).join(", ")+". 내 일지는 "+josa(branchHk(day),"이라서","라서")+" "+josa(branchHk(target),"이","가")+" "+(incoming?"들어온 운의 아래 글자":"다른 기둥")+"에 있는지 봐요.",star.reading,hits);
    }
    return result;
  }
  function natal(chart) {
    const available=keys.filter(k=>chart.pillars[k]);
    const all=available.flatMap(k=>[ref(k,"stem"),ref(k,"branch")]);
    const counts=elements.map((_,i)=>all.filter(r=>element(chart.pillars[r.pillar][r.part],r.part)===i).length);
    const distribution=counts.map((n,i)=>elements[i]+" "+n).join(" · ");
    const repeated=available.filter(k=>element(chart.pillars[k].stem,"stem")===element(chart.pillars[k].branch,"branch"));
    const sameRefs=repeated.flatMap(k=>[ref(k,"stem"),ref(k,"branch")]);
    const sameText=repeated.map(k=>names[k]+" "+pillarLabel(chart.pillars[k])).join(", ") || "확인된 기둥마다 위아래 글자의 오행이 서로 달라요.";
    return [{
      name:"오행 분포",scope:"원국",status:available.length<4?"일부 확인":"확인",meaning:"겉에 보이는 글자에 목·화·토·금·수가 각각 몇 개 있는지 세어 봐요.",
      basis:distribution,rule:"위 글자(천간)와 아래 글자(지지)를 한 글자씩 세어요. 지지 속에 숨은 글자나 계절의 힘은 넣지 않았어요.",
      reading:"확인된 "+all.length+"글자로 센 결과예요. 개수만 보고 사주가 강하다·약하다, 어떤 오행이 꼭 필요하다고 정하지는 않아요.",
      evidence:evidence(chart,"겉글자 오행 개수",distribution,all),counts
    },{
      name:"간여지동",scope:"원국",status:repeated.length?"해당":available.length<4?"확인 보류":"해당 없음",meaning:"한 기둥의 위 글자와 아래 글자가 같은 오행인 경우예요.",
      basis:sameText,rule:"기둥마다 위 글자의 오행과 아래 글자 속 대표 글자(본기)의 오행이 같으면 표시해요. 음양은 따지지 않아요.",
      reading:repeated.length?"이 기둥은 위아래가 같은 오행이라, 위 글자가 아래 글자에 같은 기운의 뿌리를 내린 모양이에요. 이것만으로 사주 전체가 강하다고 정하지는 않아요.":available.length<4?"아직 정하지 못한 기둥에서 생길 수도 있어요.":"내 사주의 특징으로 넣지 않아요.",
      evidence:evidence(chart,"간여지동",sameText,sameRefs)
    },...relations(chart)];
  }
  // 십신(관계 이름) 정하기: 오행이 어떤 사이인지 + 음양이 같은지
  function kin(chart,p) {
    const day=chart.pillars.day.stem;
    const d=element(day,"stem"), t=element(p.stem,"stem");
    const delta=(t-d+5)%5;
    const kinNames=[["비견","겁재"],["식신","상관"],["편재","정재"],["편관","정관"],["편인","정인"]];
    const parity=day%2===p.stem%2?0:1;
    const ed=elements[d]+"("+elementWords[d]+")", et=elements[t]+"("+elementWords[t]+")";
    const reason=["나와 이 글자는 둘 다 "+ed+" 기운이에요",
      "나는 "+ed+", 이 글자는 "+et+(hasFinal(elements[t])?"이에요":"예요")+". 내가 이 글자를 도와주는(생하는) 사이예요",
      "나는 "+ed+", 이 글자는 "+et+(hasFinal(elements[t])?"이에요":"예요")+". 내가 이 글자를 누르는(극하는) 사이예요",
      "나는 "+ed+", 이 글자는 "+et+(hasFinal(elements[t])?"이에요":"예요")+". 이 글자가 나를 누르는(극하는) 사이예요",
      "나는 "+ed+", 이 글자는 "+et+(hasFinal(elements[t])?"이에요":"예요")+". 이 글자가 나를 도와주는(생하는) 사이예요"][delta];
    return {group:delta,parity,name:kinNames[delta][parity],reason:reason+". 그리고 두 글자의 성질(음양)이 "+(parity?"서로 달라요":"같아요")+"."};
  }
  globalThis.Rules=Object.freeze({principalStems,stemLabel,stemHk,branchHk,glyphHk,pillarLabel,meta,describe,natal,relations,evidence,kin,pillarName,element,stems,branches,stemNames,branchNames,elements,elementWords,images,keys,names,partWords,josa,hasFinal});
})();
