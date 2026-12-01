/* 사주해설 판정 규칙. 인덱스는 甲·子를 0으로 센다. */
(() => {
  "use strict";
  const stems = "甲乙丙丁戊己庚辛壬癸", branches = "子丑寅卯辰巳午未申酉戌亥";
  const stemNames = "갑을병정무기경신임계", branchNames = "자축인묘진사오미신유술해";
  const elements = ["목","화","토","금","수"];
  const principalStems = [9,5,0,1,4,2,3,5,6,7,4,8]; // 子부터 亥까지 각 지지의 본기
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
    const stem=part==="stem"?index:principalStems[index];
    const day=chart.pillars.day.stem;
    const meaning=part==="stem"?names[pillar]+"의 천간은 "+stemLabel(stem)+"입니다.":m.han+"("+m.ko+")의 본기, 곧 이 지지를 대표하는 천간은 "+stemLabel(stem)+"입니다.";
    if(pillar==="day" && part==="stem") return {meaning,reason:"일간은 십신을 정하는 기준입니다. 다른 글자가 나를 돕는지, 내가 생하거나 극하는지, 두 글자의 음양이 같은지를 이 천간과 비교합니다."};
    const k=kin(chart,{stem});
    return {meaning,reason:"일간 "+stemLabel(day)+"을 기준으로 "+k.reason+" 따라서 "+m.name+"의 "+(part==="stem"?"십신":"본기 십신")+"은 "+k.name+"입니다."};

  }
  const ref = (pillar,part) => ({pillar,part});
  function label(chart,r) { const m=meta(chart,r.pillar,r.part); return m.name+" "+m.han+"("+m.ko+")"; }
  function evidence(chart,term,reason,refs,extra=[]) {
    const unique = refs.filter((r,i) => refs.findIndex(o=>o.pillar===r.pillar && o.part===r.part)===i);
    return {term,reason,letters:[...unique.map(r=>label(chart,r)),...new Set(extra)],refs:unique};
  }
  const pairRules = [
    {name:"천간합",part:"stem",pairs:[[0,5],[1,6],[2,7],[3,8],[4,9]],meaning:"천간 열 글자 가운데 정해진 두 글자가 만나면 천간합입니다.",reading:"합에 든 두 천간의 십신을 함께 읽습니다. 합의 짝이 성립한 것만으로 두 오행이 다른 오행으로 변하는 합화까지 확정하지 않습니다."},
    {name:"지지육합",part:"branch",pairs:[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],meaning:"열두 지지 중 정해진 여섯 쌍이 짝을 이루는 관계입니다.",reading:"육합은 두 지지가 서로 묶이는 관계입니다. 해당 기둥이 나타내는 생활 영역 사이의 결속이나 얽힘으로 풀이합니다."},
    {name:"지지충",part:"branch",pairs:[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]],meaning:"열두 지지를 순서대로 놓았을 때 여섯 칸 떨어진 두 글자가 만나는 관계입니다.",reading:"충은 두 지지가 부딪혀 기존 상태가 움직이는 관계입니다. 충이 닿는 기둥의 영역에서 자리나 역할의 변동을 읽습니다."}
  ];
  const stars = [
    {name:"도화살",targets:[9,3,6,0],meaning:"도화는 함지라고도 하며 대인 인연과 매력을 상징하는 신살입니다.",reading:"사람의 눈에 띄는 성질, 교제와 표현력을 뜻합니다. 도화 한 글자로 연애 여부를 정하지 않습니다."},
    {name:"역마살",targets:[2,8,11,5],meaning:"역마는 이동·왕래·활동 범위의 변화를 뜻하는 신살입니다.",reading:"전통적으로 한곳에 머무르는 일보다 오가며 처리하는 일, 외부와의 교류로 풀이합니다. 특정한 이사나 이직 시점을 정하는 규칙은 아닙니다."},
    {name:"화개살",targets:[4,10,1,7],meaning:"화개는 삼합의 묘고지에 해당하며 수렴·학문·예술과 관련지어 읽는 신살입니다.",reading:"혼자 깊이 파고드는 연구와 기예, 종교적 관심을 상징합니다. 일지 자체는 중복해서 세지 않고 다른 지지에서 해당 글자를 찾습니다."}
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
      const domains={year:"가족 배경과 바깥 인연",month:"사회생활과 일터",day:"일상과 가까운 관계",hour:"후배·자녀와 장기 계획"};
      const positions=[...new Set(hits.flatMap(h=>h.refs.map(r=>r.pillar)))];
      const context=positions.map(k=>names[k]+"("+domains[k]+")").join(", ");
      const placement=incoming?"이 관계는 "+incoming.scope+"의 글자가 "+context+"에 작용할 때 성립합니다.":"원국에서 이 관계에 참여하는 자리는 "+context+"입니다.";
      result.push({name,scope:incoming?.scope || "원국",status,meaning,rule,basis,reading:hits.length ? placement+" "+reading : "현재 확인된 글자만으로 이 특징을 풀이에 넣지 않아요.",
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
      reading:repeated.length?"이 기둥은 천간과 지지 본기가 같은 오행이어서 천간이 아래 지지에 같은 오행의 뿌리를 둡니다. 이것만으로 일간 전체의 강약을 정하지 않습니다.":available.length<4?"미확정 기둥에서 추가로 성립할 수 있어요.":"이 원국의 특징으로 채택하지 않아요.",
      evidence:evidence(chart,"간여지동",sameText,sameRefs)
    },...relations(chart)];
  }
  function pillarName(p) {return stems[p.stem]+branches[p.branch];}
  function stemLabel(i) {return stems[i]+"("+stemNames[i]+elements[element(i,"stem")]+")";}
  function kin(chart,p) {
    const day=chart.pillars.day.stem;
    const d=element(day,"stem"), t=element(p.stem,"stem");
    const delta=(t-d+5)%5;
    const names=[["비견","겁재"],["식신","상관"],["편재","정재"],["편관","정관"],["편인","정인"]];
    const parity=day%2===p.stem%2?0:1;
    const reason=["두 글자는 같은 "+elements[d]+"입니다","오행의 상생 관계는 "+elements[d]+"생"+elements[t]+"입니다","오행의 상극 관계는 "+elements[d]+"극"+elements[t]+"입니다","오행의 상극 관계는 "+elements[t]+"극"+elements[d]+"입니다","오행의 상생 관계는 "+elements[t]+"생"+elements[d]+"입니다"][delta];
    return {group:delta,parity,name:names[delta][parity],reason:reason+". 일간은 "+(day%2?"음":"양")+", 비교하는 천간은 "+(p.stem%2?"음":"양")+"입니다."};

  }
  globalThis.Rules=Object.freeze({principalStems,stemLabel,meta,describe,natal,relations,evidence,kin,pillarName,element,stems,branches,stemNames,branchNames,elements,images,keys,names});
})();
