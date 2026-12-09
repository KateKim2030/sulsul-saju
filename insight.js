/* 술술사주 깊이 풀이: 십신 개수, 기운 세기(신강·신약), 필요한 기운(용신), 오행 많음·없음, 궁합 보완 */
(() => {
  "use strict";
  const R = globalThis.Rules;
  const KINS = ["비견","겁재","식신","상관","편재","정재","편관","정관","편인","정인"];
  const GROUPS = ["비겁","식상","재성","관성","인성"];
  const GROUP = {비견:"비겁",겁재:"비겁",식신:"식상",상관:"식상",편재:"재성",정재:"재성",편관:"관성",정관:"관성",편인:"인성",정인:"인성"};
  const dayElement = chart => R.element(chart.pillars.day.stem, "stem");
  // 묶음(비겁·식상·재성·관성·인성)에 해당하는 오행: 내 오행에서 생(生)하는 순서대로 한 칸씩
  const groupElement = (chart, g) => (dayElement(chart) + GROUPS.indexOf(g)) % 5;
  const elementGroup = (chart, e) => GROUPS[(e - dayElement(chart) + 5) % 5];

  // 일간을 뺀 나머지 글자. 지지는 대표 글자(본기)로 십신을 정한다.
  function letters(chart) {
    const out = [];
    for (const key of R.keys) {
      const p = chart.pillars[key];
      if (!p) continue;
      if (key !== "day") out.push({key, part:"stem", stem:p.stem, kin:R.kin(chart, {stem:p.stem}).name});
      const root = R.principalStems[p.branch];
      out.push({key, part:"branch", stem:root, kin:R.kin(chart, {stem:root}).name});
    }
    return out;
  }
  function kinCounts(chart) {
    const counts = Object.fromEntries(KINS.map(k => [k, 0]));
    letters(chart).forEach(l => counts[l.kin]++);
    const groups = Object.fromEntries(GROUPS.map(g => [g, 0]));
    KINS.forEach(k => groups[GROUP[k]] += counts[k]);
    return {counts, groups};
  }
  // 기운 세기: 나를 돕는 글자(비겁·인성)가 차지하는 몫. 태어난 달의 아래 글자(월지)는 두 배로 센다.
  function strength(chart) {
    let help = 0, total = 0;
    for (const l of letters(chart)) {
      const w = l.key === "month" && l.part === "branch" ? 2 : 1;
      total += w;
      if (GROUP[l.kin] === "비겁" || GROUP[l.kin] === "인성") help += w;
    }
    const ratio = total ? help / total : 0;
    const level = ratio >= 0.55 ? "strong" : ratio <= 0.35 ? "weak" : "balanced";
    return {help, total, level, monthHelps: !!chart.pillars.month && ["비겁","인성"].includes(GROUP[R.kin(chart, {stem:R.principalStems[chart.pillars.month.branch]}).name])};
  }
  // 필요한 기운(억부 용신): 세면 힘을 빼 주는 쪽, 여리면 힘을 보태 주는 쪽
  function helpful(chart) {
    const s = strength(chart);
    const groups = s.level === "strong" ? ["식상","재성","관성"] : s.level === "weak" ? ["인성","비겁"] : [];
    return {level:s.level, groups, elements:groups.map(g => groupElement(chart, g))};
  }
  // 오행이 많다: 3개 이상, 또는 월지가 그 오행이면 2개 이상
  function elementLoad(chart, counts) {
    const monthEl = chart.pillars.month ? R.element(chart.pillars.month.branch, "branch") : -1;
    const many = [], none = [];
    counts.forEach((n, e) => {
      if (n >= 3 || (n >= 2 && e === monthEl)) many.push(e);
      if (!n) none.push(e);
    });
    return {many, none, monthEl};
  }
  // 궁합: 두 사람 글자를 합친 오행 수, 상대가 채워 주는 오행과 그 묶음
  function blend(a, b) {
    const ca = R.natal(a)[0].counts, cb = R.natal(b)[0].counts;
    const sum = ca.map((n, i) => n + cb[i]);
    const present = sum.filter(Boolean).length;
    const fillsA = ca.map((n, i) => !n && cb[i] ? i : null).filter(i => i !== null);
    const fillsB = cb.map((n, i) => !n && ca[i] ? i : null).filter(i => i !== null);
    return {sum, present, fillsA:fillsA.map(e => ({element:e, group:elementGroup(a, e)})), fillsB:fillsB.map(e => ({element:e, group:elementGroup(b, e)}))};
  }
  // 운으로 들어온 십신이 어떤 일과 이어지는지
  function themes(kin, gender) {
    const g = GROUP[kin], out = [];
    if (g === "재성") out.push("money");
    if (g === "재성" && gender === "male") out.push("loveM");
    if (g === "관성" && gender === "female") out.push("loveF");
    if (g === "관성") out.push("job");
    if (g === "인성") out.push("exam");
    if (g === "식상") out.push("romance");
    return out;
  }
  // 운 한 기둥을 내 사주와 엮어 읽기
  // help: 1 = 필요한 기운(순풍), -1 = 이미 넘치는 쪽을 더하는 기운, 0 = 기운이 고른 사주라 따로 가리지 않음
  // layers: 함께 겹쳐 보는 다른 운 [{label, pillar}] (예: 2027년을 볼 때 대운)
  function flow(chart, p, opts = {}) {
    const hp = helpful(chart), counts = R.natal(chart)[0].counts, load = elementLoad(chart, counts), kc = kinCounts(chart);
    const part = kind => {
      const stem = kind === "stem" ? p.stem : R.principalStems[p.branch];
      const el = kind === "stem" ? R.element(p.stem, "stem") : R.element(p.branch, "branch");
      const kin = R.kin(chart, {stem}).name, group = GROUP[kin];
      const help = hp.level === "balanced" ? 0 : hp.groups.includes(group) ? 1 : -1;
      return {kind, stem, el, kin, group, help, isNew: !counts[el], isMany: load.many.includes(el), kinNew: !kc.counts[kin]};
    };
    const top = part("stem"), bottom = part("branch");
    const sum = top.help + bottom.help;
    const tone = hp.level === "balanced" ? "even" : sum === 2 ? "tail" : sum === -2 ? "head" : "mixed";
    const echo = [];
    for (const layer of opts.layers || []) {
      if (!layer.pillar) continue;
      const lt = R.kin(chart, {stem: layer.pillar.stem}).name, lb = R.kin(chart, {stem: R.principalStems[layer.pillar.branch]}).name;
      const lEls = [R.element(layer.pillar.stem, "stem"), R.element(layer.pillar.branch, "branch")];
      if (lt === top.kin || lb === top.kin) echo.push({label: layer.label, kind: "kin", kin: top.kin});
      else if (lt === bottom.kin || lb === bottom.kin) echo.push({label: layer.label, kind: "kin", kin: bottom.kin});
      else if (lEls.includes(top.el) || lEls.includes(bottom.el)) echo.push({label: layer.label, kind: "element", el: lEls.includes(top.el) ? top.el : bottom.el});
    }
    const topics = [...new Set([...themes(top.kin, opts.gender), ...themes(bottom.kin, opts.gender)])];
    return {level: hp.level, tone, top, bottom, echo, topics, bogeum: R.keys.filter(k => chart.pillars[k] && chart.pillars[k].stem === p.stem && chart.pillars[k].branch === p.branch)};
  }
  globalThis.Insight = Object.freeze({KINS, GROUPS, GROUP, groupElement, elementGroup, letters, kinCounts, strength, helpful, elementLoad, blend, themes, flow});
})();
