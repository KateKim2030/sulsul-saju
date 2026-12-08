/* 대운·오늘의 일진·두 사람 궁합. 의존: calendar.js, rules.js, story.js */
(() => {
  "use strict";
  const R = globalThis.Rules, C = globalThis.CalendarEngine;
  const notes = () => globalThis.Story.notes;
  const pillarIndex = p => { for (let i = 0; i < 60; i++) if (i % 10 === p.stem && i % 12 === p.branch) return i; return 0; };
  const fromIndex = i => ({stem: ((i % 60) + 60) % 60 % 10, branch: ((i % 60) + 60) % 60 % 12});
  const elementOf = stem => Math.floor(stem / 2);
  // 받침에 따라 조사를 고릅니다 (예: 민수와 / 지영과).
  const josa = (word, withFinal, without) => {
    const code = String(word).charCodeAt(String(word).length - 1) - 0xac00;
    return word + (code >= 0 && code <= 11171 && code % 28 ? withFinal : without);
  };

  // 원국 글자와 들어오는 운 글자 사이의 합·충·신살 이름만 짧게 모읍니다.
  function linkNames(chart, value, name, scope) {
    return R.relations(chart, {value, name, scope}).map(l => ({name: l.name, basis: l.basis, reading: l.reading}));
  }
  function describePillar(chart, p) {
    const kin = R.kin(chart, p), root = R.principalStems[p.branch], rootKin = R.kin(chart, {stem: root});
    return {kin: kin.name, rootKin: rootKin.name, title: notes()[kin.name].title, rootTitle: notes()[rootKin.name].title};
  }

  /**
   * 대운: 연간 음양과 성별로 순행·역행을 정하고, 출생에서 다음(순행) 또는 이전(역행) 절입까지의
   * 날수를 3으로 나눠 대운수를 구합니다(3일 = 1년, 1일 = 4개월).
   */
  function daewoon(chart, gender, count = 10) {
    if (gender !== "male" && gender !== "female") return {status: "성별 필요", reason: "대운이 앞으로 흐를지(순행) 거꾸로 흐를지(역행)는 성별과 태어난 해의 성질(음양)로 정해요. 출생 정보에서 성별을 골라 주세요."};
    const {year, month} = chart.pillars;
    if (!year || !month) return {status: "보류", reason: "절기가 바뀌는 날에 태어났는데 태어난 시간을 몰라서, 태어난 달의 글자(월주)를 정하지 못했어요. 대운은 월주에서 출발하기 때문에 계산을 미뤘어요."};
    const yang = year.stem % 2 === 0;
    const forward = (yang && gender === "male") || (!yang && gender === "female");
    const birth = chart.standard || chart.solarDate + "T12:00";
    const around = C.jieAround(birth);
    const target = forward ? around.next : around.previous;
    const days = Math.abs(C.toMinutes(target) - C.toMinutes(birth)) / 1440;
    const exactYears = days / 3;
    const startAge = Math.max(1, Math.round(exactYears));
    const birthYear = Number(chart.solarDate.slice(0, 4));
    const base = pillarIndex(month);
    const list = [];
    for (let k = 1; k <= count; k++) {
      const p = fromIndex(base + (forward ? k : -k));
      const age = startAge + 10 * (k - 1);
      list.push({order: k, pillar: p, name: R.pillarName(p), age, endAge: age + 9, fromYear: birthYear + age, toYear: birthYear + age + 9,
        ...describePillar(chart, p), links: linkNames(chart, p, k + "번째 대운", "대운")});
    }
    const ageIn = y => y - birthYear;
    const currentOf = y => list.find(d => ageIn(y) >= d.age && ageIn(y) <= d.endAge) || null;
    const months = Math.round((exactYears - Math.floor(exactYears)) * 12);
    return {status: "확인", forward, startAge, exact: Math.floor(exactYears) + "년 " + months + "개월", days: Math.round(days * 10) / 10,
      target, estimated: around.estimated, timeUnknown: !chart.standard, list, current2027: currentOf(2027), currentOf,
      rule: "태어난 해의 위 글자 " + R.josa(R.stemHk(year.stem), "은", "는") + " " + (yang ? "양" : "음") + "이고 " + (gender === "male" ? "남성" : "여성") + "이라서, 대운이 " + (forward ? "앞으로 흘러요(순행)" : "거꾸로 흘러요(역행)") + ". " +
        "태어난 때부터 " + (forward ? "다음" : "바로 앞") + " 절기(" + target.replace("T", " ") + (around.estimated ? ", 추정" : "") + ")까지 " + (Math.round(days * 10) / 10) + "일이에요. 3일을 1년으로 바꿔 계산하면 첫 대운은 " + startAge + "살 무렵에 시작해요(대운수 " + startAge + ")."};
  }

  // 특정 날짜의 일진(그날의 일주)과 원국의 관계
  function dayReading(chart, date) {
    const info = C.calculate({date, time: "12:00"});
    const day = info.pillars.day, d = describePillar(chart, day), n = notes()[d.kin];
    const links = linkNames(chart, day, "일진", date + " 일진");
    return {date, pillar: day, name: R.pillarName(day), month: info.pillars.month, year: info.pillars.year, ...d,
      text: "이날의 글자(일진)는 " + R.josa(R.pillarLabel(day), "이에요.", "예요.") + " 위 글자 " + R.josa(R.stemHk(day.stem), "은", "는") + " 나에게 '" + d.kin + "(" + d.title + ")', 아래 글자 " + R.branchHk(day.branch) + " 속 대표 글자는 '" + d.rootKin + "(" + d.rootTitle + ")'의 성질이에요. " + n.life,
      people: n.people, work: n.work, links};
  }

  const elementNames = ["목", "화", "토", "금", "수"];
  function elementRelation(a, b) {
    const delta = (b - a + 5) % 5;
    return ["서로 같은 오행인", "내가 상대를 도와주는(" + elementNames[a] + "생" + elementNames[b] + ")", "내가 상대를 누르는(" + elementNames[a] + "극" + elementNames[b] + ")",
      "상대가 나를 누르는(" + elementNames[b] + "극" + elementNames[a] + ")", "상대가 나를 도와주는(" + elementNames[b] + "생" + elementNames[a] + ")"][delta];
  }
  const stemPairs = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];
  const sixPairs = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const isPair = (a, b, pairs) => pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  const clash = (a, b) => (a - b + 12) % 12 === 6;

  /** 두 사람의 원국을 일간·일지·년지·오행 분포로 비교합니다. 점수나 길흉 판정은 하지 않습니다. */
  function compatibility(a, b, nameA = "나", nameB = "상대") {
    const items = [];
    const A = a.pillars, B = b.pillars;
    const ea = elementOf(A.day.stem), eb = elementOf(B.day.stem);
    const kAB = R.kin(a, {stem: B.day.stem}).name, kBA = R.kin(b, {stem: A.day.stem}).name;
    items.push({title: "일간의 관계", tone: "기본", basis: nameA + " " + R.stemHk(A.day.stem) + " · " + nameB + " " + R.stemHk(B.day.stem),
      text: "일간은 각자를 나타내는 글자예요. 두 사람의 일간은 " + elementRelation(ea, eb) + " 사이예요. " + nameA + "에게 " + nameB + "의 일간은 '" + kAB + "(" + notes()[kAB].title + ")', " + nameB + "에게 " + nameA + "의 일간은 '" + kBA + "(" + notes()[kBA].title + ")'로 읽혀요. " + notes()[kAB].people});
    if (isPair(A.day.stem, B.day.stem, stemPairs))
      items.push({title: "일간 천간합", tone: "맞물림", basis: R.stemHk(A.day.stem) + " · " + R.stemHk(B.day.stem), text: "두 사람의 일간이 서로 손을 잡는 짝(천간합)이에요. 옛 풀이에서는 서로 끌리고 묶이는 관계로 봐요."});
    for (const [key, label] of [["day", "일지"], ["year", "년지"]]) {
      if (!A[key] || !B[key]) continue;
      const x = A[key].branch, y = B[key].branch, pair = R.branchHk(x) + " · " + R.branchHk(y);
      if (isPair(x, y, sixPairs)) items.push({title: label + " 육합", tone: "맞물림", basis: pair, text: label === "일지" ? "일지(태어난 날의 아래 글자)는 일상과 가까운 관계를 보여 줘요. 두 사람의 일지가 서로 묶이는 짝(육합)이라, 생활 속에서 서로 맞춰 가는 사이로 읽어요." : "년지(태어난 해의 아래 글자)가 서로 묶이는 짝(육합)이라, 집안 배경이나 바깥 인연에서 이어지는 면이 있어요."});
      if (clash(x, y)) items.push({title: label + " 충", tone: "부딪힘", basis: pair, text: label === "일지" ? "두 사람의 일지(태어난 날의 아래 글자)가 서로 부딪히는 짝(충)이에요. 생활 방식이 달라 부딪힐 수 있으니, 서로의 속도를 확인하며 맞춰 가면 좋아요." : "두 사람의 년지(태어난 해의 아래 글자)가 서로 부딪히는 짝(충)이에요. 자라 온 배경이나 환경이 달라서 그 차이를 느끼기 쉬워요."});
      if (x === y) items.push({title: label + " 같은 글자", tone: "기본", basis: pair, text: "두 사람의 " + label + "가 같은 글자예요. 비슷한 자리에서 같은 기운을 쓰는 사이로 읽어요."});
    }
    const ca = R.natal(a)[0].counts, cb = R.natal(b)[0].counts;
    const fills = elementNames.filter((_, i) => !ca[i] && cb[i]), fillsBack = elementNames.filter((_, i) => !cb[i] && ca[i]);
    if (fills.length || fillsBack.length)
      items.push({title: "오행의 보완", tone: "맞물림", basis: nameA + " " + ca.join("·") + " / " + nameB + " " + cb.join("·") + " (목·화·토·금·수)",
        text: [fills.length ? nameA + "의 겉글자에 없는 " + josa(fills.join("·"), "이", "가") + " " + nameB + "에게 있어요." : "", fillsBack.length ? nameB + "의 겉글자에 없는 " + josa(fillsBack.join("·"), "이", "가") + " " + nameA + "에게 있어요." : ""].filter(Boolean).join(" ") + " 내게 없는 성질을 서로 채워 주는 사이로 읽어요."});
    const meet = items.filter(i => i.tone === "맞물림").length, hit = items.filter(i => i.tone === "부딪힘").length;
    return {items, meet, hit, summary: josa(nameA, "과", "와") + " " + nameB + "의 원국에서 맞물리는 점 " + meet + "개, 부딪히는 점 " + hit + "개를 찾았어요. 이 개수는 좋다·나쁘다 점수가 아니라, 살펴볼 곳이 몇 군데인지예요."};
  }

  globalThis.Luck = Object.freeze({daewoon, dayReading, compatibility, elementRelation});
})();
