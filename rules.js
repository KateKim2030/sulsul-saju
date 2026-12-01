/* 사주해설 판정 규칙. 인덱스는 甲·子를 0으로 센다. */
(() => {
  "use strict";
  const stems = "甲乙丙丁戊己庚辛壬癸", branches = "子丑寅卯辰巳午未申酉戌亥";
  const stemNames = "갑을병정무기경신임계", branchNames = "자축인묘진사오미신유술해";
  const elements = ["목","화","토","금","수"];
  const branchElements = [4,2,0,0,2,1,1,2,3,3,2,4];
  const keys = ["hour","day","month","year"];
  const names = {hour:"시주",day:"일주",month:"월주",year:"년주"};
  const partNames = {stem:"천간",branch:"지지"};
  const images = ["곧게 자라는 나무","담장을 따라 뻗는 덩굴","멀리까지 비추는 햇빛","가까운 곳을 비추는 등불","넓게 받쳐 주는 언덕","씨앗을 품는 밭","단단하게 벼리는 쇠","섬세하게 다듬은 금속","여러 물길을 모으는 강","조용히 스며드는 빗물"];
  const branchImages = ["한겨울의 물","겨울 끝의 흙","봄을 여는 나무","한봄의 나무","봄 끝의 흙","여름을 여는 불","한여름의 불","여름 끝의 흙","가을을 여는 금속","한가을의 금속","가을 끝의 흙","겨울을 여는 물"];
  function element(i, part) { return part === "stem" ? Math.floor(i/2) : branchElements[i]; }
  function glyph(i, part) { return (part === "stem" ? stems : branches)[i]; }
  function meta(chart,pillar,part) {
    const p = chart.pillars[pillar];
    if (!p) return null;
    const i = p[part];
    return {han:glyph(i,part),ko:(part === "stem" ? stemNames : branchNames)[i],element:elements[element(i,part)],name:names[pillar]+" "+partNames[part]};
  }
  function describe(chart,pillar,part) {
    const m = meta(chart,pillar,part);
    if (!m) return {meaning:"확인 보류",reason:"이 기둥을 확정할 출생 정보가 필요해요."};
    const index = chart.pillars[pillar][part];
    const image = (part === "stem" ? images : branchImages)[index];
    let reason = part === "stem" ? "원국의 오행 분포에 넣고 다른 천간과 합을 이루는지 살펴요." : "본기 오행을 세고 다른 지지와 육합·충을 이루는지 살펴요.";
    if (pillar === "day" && part === "stem") reason = "나를 나타내는 글자예요. 연운·월운의 천간을 이 글자와 비교해 어떤 주제로 읽을지 정해요.";
    if (pillar === "day" && part === "branch") reason += " 이 앱에서 도화·역마·화개를 찾는 기준 글자이기도 해요.";
    return {meaning:m.han+"("+m.ko+")은 ‘"+image+"’에 빗대는 "+m.element+"의 글자예요.",reason};
  }
  const ref = (pillar,part) => ({pillar,part});
  function label(chart,r) { const m=meta(chart,r.pillar,r.part); return m.name+" "+m.han+"("+m.ko+")"; }
  function evidence(chart,term,reason,refs,extra=[]) {
    const unique = refs.filter((r,i) => refs.findIndex(o=>o.pillar===r.pillar && o.part===r.part)===i);
    return {term,reason,letters:[...unique.map(r=>label(chart,r)),...new Set(extra)],refs:unique};
  }
  const pairRules = [
    {name:"천간합",part:"stem",pairs:[[0,5],[1,6],[2,7],[3,8],[4,9]],meaning:"서로 다른 표현이 한 방향으로 모이는 짝이에요.",reading:"서로의 일을 이어 줄 공통분모를 찾아보는 경향으로 읽어요."},
    {name:"지지육합",part:"branch",pairs:[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],meaning:"두 지지가 서로 짝을 이루는 관계예요.",reading:"함께 움직이기 쉬운 접점을 찾는 경향으로 읽어요."},
    {name:"지지충",part:"branch",pairs:[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]],meaning:"서로 마주 보는 두 지지가 만나는 관계예요.",reading:"익숙한 순서와 새로운 요구 사이에서 조율할 부분을 살펴요."}
  ];
  const stars = [
    {name:"도화살",targets:[9,3,6,0],meaning:"눈에 띄는 표현과 사람의 시선을 상징해요.",reading:"사람에게 어떻게 말을 건넬지 돌아보는 단서로 읽어요."},
    {name:"역마살",targets:[2,8,11,5],meaning:"움직이면서 관점을 바꾸는 모습을 상징해요.",reading:"자리나 방법을 조금 바꾸어 상황을 바라보는 습관을 살펴보세요."},
    {name:"화개살",targets:[4,10,1,7],meaning:"한 걸음 물러나 몰두하는 시간을 상징해요.",reading:"생각을 혼자 정리하고 하나의 결과물로 다듬는 습관을 살펴보세요."}
  ];
  const groups = [[8,0,4],[2,6,10],[5,9,1],[11,3,7]];
  function matches(a,b,pairs) { return pairs.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x)); }
  function pairRuleText(rule) {
    return "두 글자가 "+rule.pairs.map(pair=>pair.map(i=>glyph(i,rule.part)).join("")).join("·")+" 중 한 짝이면 표시해요. 거리는 따지지 않아요."+(rule.part==="stem" ? " 합화 여부는 별도로 판단해야 해요." : "");
  }
  function pairHits(chart,rule,incoming) {
    const hits=[];
    const available=keys.filter(k=>chart.pillars[k]);
    for (const [i,key] of available.entries()) {
      const a=chart.pillars[key][rule.part];
      if (incoming) {
        const b=incoming.value[rule.part];
        if (matches(a,b,rule.pairs)) hits.push({refs:[ref(key,rule.part)],extra:[incoming.name+" "+glyph(b,rule.part)]});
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
        (incomplete ? "확인된 기둥에는 이 짝이 없어요. 미확정 기둥에 따라 달라져요." : "원국 네 기둥에서 이 짝이 발견되지 않았어요.");
      result.push({name,scope:incoming?.scope || "원국",status,meaning,rule,basis,reading:hits.length ? reading : "현재 확인된 글자만으로 이 특징을 풀이에 넣지 않아요.",
        evidence:evidence(chart,name,basis,hits.flatMap(h=>h.refs),hits.flatMap(h=>h.extra))});
    }
    for (const rule of pairRules) add(rule.name,rule.meaning,pairRuleText(rule),rule.reading,pairHits(chart,rule,incoming));
    const day=chart.pillars.day.branch;
    for(const star of stars) {
      const target=star.targets[groups.findIndex(g=>g.includes(day))];
      const dr=ref("day","branch");
      const hits=[];
      if(incoming) {
        if(incoming.value.branch===target) hits.push({refs:[dr],extra:[incoming.name+" "+branches[target]]});
      } else {
        for(const key of keys.filter(k=>k!=="day" && chart.pillars[k]?.branch===target)) hits.push({refs:[dr,ref(key,"branch")],extra:[]});
      }
      add(star.name,star.meaning,"일지 기준. "+groups.map((g,i)=>g.map(j=>branches[j]).join("")+"→"+branches[star.targets[i]]).join(", ")+". 일지 "+branches[day]+"를 기준으로 "+branches[target]+"가 "+(incoming?"운의 지지":"일지를 제외한 다른 기둥")+"에 있는지 찾아요.",star.reading,hits);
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
    const sameText=repeated.map(k=>names[k]+" "+pillarName(chart.pillars[k])).join(", ") || "확정된 기둥에서 천간과 지지의 오행이 서로 달라요.";
    return [{
      name:"오행 분포",scope:"원국",status:available.length<4?"일부 확인":"확인",meaning:"겉에 드러난 글자에 어떤 오행이 얼마나 있는지 세어 봐요.",
      basis:distribution,rule:"천간과 지지 본기를 각각 한 글자로 세어요. 지장간·계절 가중치는 제외해요.",
      reading:"확정된 "+all.length+"글자에서 본 분포예요. 개수만으로 신강·신약이나 용신을 판단하지 않아요.",
      evidence:evidence(chart,"표면 오행 분포",distribution,all),counts
    },{
      name:"간여지동",scope:"원국",status:repeated.length?"해당":available.length<4?"확인 보류":"해당 없음",meaning:"한 기둥의 위아래 글자가 같은 오행을 가리켜요.",
      basis:sameText,rule:"각 기둥의 천간 오행과 지지 본기 오행이 같으면 해당해요. 음양은 따지지 않아요.",
      reading:repeated.length?"겉으로 보이는 표현과 그 밑의 기질에서 같은 주제가 반복되는 대목이에요.":available.length<4?"미확정 기둥에서 추가로 성립할 수 있어요.":"이 원국의 특징으로 채택하지 않아요.",
      evidence:evidence(chart,"간여지동",sameText,sameRefs)
    },...relations(chart)];
  }
  function pillarName(p) {return stems[p.stem]+branches[p.branch];}
  function kin(chart,p) {
    const day=chart.pillars.day.stem;
    const d=element(day,"stem"), t=element(p.stem,"stem");
    const delta=(t-d+5)%5;
    const names=[["비견","겁재"],["식신","상관"],["편재","정재"],["편관","정관"],["편인","정인"]];
    const parity=day%2===p.stem%2?0:1;
    const reason=["같은 오행이에요","일간이 운의 오행을 생해요","일간이 운의 오행을 극해요","운의 오행이 일간을 극해요","운의 오행이 일간을 생해요"][delta];
    return {group:delta,parity,name:names[delta][parity],reason:elements[d]+" 일간과 "+elements[t]+" 운을 비교하면 "+reason+". 두 천간의 음양은 "+(parity?"달라요.":"같아요.")};
  }
  globalThis.Rules=Object.freeze({meta,describe,natal,relations,evidence,kin,pillarName,element,stems,branches,stemNames,branchNames,elements,images,keys,names});
})();
