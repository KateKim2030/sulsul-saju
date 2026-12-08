const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['calendar-data','calendar','rules','story','luck']) require('../dist/'+f+'.js');
const {calculate, jieAround, inDaylightSaving} = globalThis.CalendarEngine;
const name = p => p ? '甲乙丙丁戊己庚辛壬癸'[p.stem]+'子丑寅卯辰巳午未申酉戌亥'[p.branch] : null;
const pillars = o => Object.fromEntries(Object.entries(calculate(o).pillars).map(([k,v]) => [k,name(v)]));

test('정자시는 23시부터 다음 날 일주, 야자시는 그날 일주', () => {
  assert.deepEqual(pillars({date:'2000-01-07',time:'23:30'}), {hour:'丙子',day:'甲子',month:'丁丑',year:'己卯'});
  assert.deepEqual(pillars({date:'2000-01-07',time:'23:30',zasi:'jeong'}), {hour:'丙子',day:'乙丑',month:'丁丑',year:'己卯'});
  assert.equal(pillars({date:'2000-01-07',time:'22:59',zasi:'jeong'}).day, '甲子');
});

test('30분 보정은 UTC+9 시기에만 일주·시주 경계를 30분 미룸', () => {
  assert.equal(pillars({date:'2000-01-07',time:'23:20',offset30:true}).hour, '乙亥');
  assert.equal(pillars({date:'2000-01-07',time:'23:40',offset30:true}).hour, '丙子');
  // 00:20 → 전날 23:50: 일주가 전날로 돌아가고 야자시 시주
  assert.deepEqual(pillars({date:'2000-01-08',time:'00:20',offset30:true}), {hour:'丙子',day:'甲子',month:'丁丑',year:'己卯'});
  // 1954~1961년(UTC+8:30)에는 보정하지 않음
  const r = calculate({date:'1958-02-10',time:'00:10',offset30:true});
  assert.equal(r.adjustments.length, 0);
});

test('서머타임 기간은 1시간을 빼고, 끄면 그대로', () => {
  assert.ok(inDaylightSaving('1987-07-01T00:30'));
  assert.equal(inDaylightSaving('1987-05-10T02:59'), null);
  assert.ok(inDaylightSaving('1987-05-10T03:00'));
  assert.equal(inDaylightSaving('1988-10-09T03:00'), null);
  assert.equal(inDaylightSaving('1970-07-01T12:00'), null);
  const on = calculate({date:'1987-07-01',time:'00:30'});
  assert.equal(on.standard, '1987-06-30T23:30');
  assert.equal(name(on.pillars.day), '庚戌');
  assert.equal(name(calculate({date:'1987-07-01',time:'00:30',dst:false}).pillars.day), '辛亥');
});

test('절입 앞뒤 찾기와 자료 범위 밖 추정', () => {
  assert.deepEqual(jieAround('1990-05-15T14:30'), {previous:'1990-05-06T03:36', next:'1990-06-06T07:46', estimated:false});
  assert.equal(jieAround('2027-12-20T10:00').estimated, true);
});

test('대운: 양년 남성 순행, 여성 역행, 대운수와 간지', () => {
  const chart = calculate({date:'1990-05-15',time:'14:30'}); // 庚午년 辛巳월
  const male = Luck.daewoon(chart,'male');
  assert.equal(male.forward, true);
  assert.equal(male.startAge, 7); // 다음 절입(망종)까지 21.7일 ÷ 3
  assert.deepEqual(male.list.slice(0,3).map(d=>d.name), ['壬午','癸未','甲申']);
  assert.equal(male.current2027.name, '乙酉'); // 2027년에 만 37세
  const female = Luck.daewoon(chart,'female');
  assert.equal(female.forward, false);
  assert.equal(female.startAge, 3); // 이전 절입(입하)까지 9.5일 ÷ 3
  assert.deepEqual(female.list.slice(0,2).map(d=>d.name), ['庚辰','己卯']);
  assert.equal(Luck.daewoon(chart,'').status, '성별 필요');
  assert.equal(Luck.daewoon(calculate({date:'2027-02-04'}),'male').status, '보류');
});

test('오늘의 일진과 궁합', () => {
  const chart = calculate({date:'1990-05-15',time:'14:30'});
  const day = Luck.dayReading(chart,'2000-01-07');
  assert.equal(day.name, '甲子');
  assert.equal(day.kin, '편재'); // 庚 일간에 甲
  const other = calculate({date:'1995-03-10',time:'10:00'});
  const r = Luck.compatibility(chart, other, '민수', '지영');
  assert.ok(r.items.length >= 1);
  assert.equal(r.items[0].title, '일간의 관계');
  assert.match(r.summary, /^민수와 지영의/);
  assert.ok(!/\(과\)|\(가\)/.test(JSON.stringify(r)));
});
