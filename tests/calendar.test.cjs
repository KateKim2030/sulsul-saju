const test = require('node:test');
const assert = require('node:assert/strict');
require('../dist/calendar-data.js');
require('../dist/calendar.js');
const { calculate, months2027 } = globalThis.CalendarEngine;
const at = (date,time) => calculate({date,time}).pillars;
const lunar = (date,leap=false) => calculate({date,calendar:'lunar',leap,time:'12:00'});

test('양력·음력과 윤달 대응', () => {
  for (const [ld,leap,sd] of [
    ['2023-02-01',true,'2023-03-22'], ['2023-02-01',false,'2023-02-20'],
    ['2025-06-01',true,'2025-07-25'], ['2027-01-01',false,'2027-02-07']
  ]) {
    assert.equal(lunar(ld,leap).solarDate,sd);
    assert.deepEqual(lunar(ld,leap).pillars,at(sd,'12:00'));
  }
});

test('한국천문연구원 2027 달력자료의 각 음력 월초 일진', () => {
  const stems=[3,2,2,1,1,0,9,9,8,7,7,7], branches=[5,10,4,9,3,8,1,7,0,5,11,5];
  for(let i=0;i<12;i++) {
    const result=lunar('2027-'+String(i+1).padStart(2,'0')+'-01');
    assert.deepEqual(result.pillars.day,{stem:stems[i],branch:branches[i]});
  }
});

test('야자시: 23시대는 일주를 당일로, 시간은 다음 날 자시 천간으로', () => {
  // 甲子일 23시대 → 일주 甲子, 시주 丙子 (다음 날 乙일의 자시)
  assert.deepEqual(at('2000-01-07','23:00').day,{stem:0,branch:0});
  assert.deepEqual(at('2000-01-07','23:00').hour,{stem:2,branch:0});
  assert.deepEqual(at('2000-01-07','23:59').day,{stem:0,branch:0});
  assert.deepEqual(at('2000-01-07','23:59').hour,{stem:2,branch:0});
  // 22:59는 그날 亥시 (甲일 → 乙亥)
  assert.deepEqual(at('2000-01-07','22:59').hour,{stem:1,branch:11});
  // 癸일 23시대는 다음 날 甲일의 자시 → 甲子
  assert.deepEqual(at('2000-01-16','23:30').day,{stem:9,branch:9});
  assert.deepEqual(at('2000-01-16','23:30').hour,{stem:0,branch:0});
  assert.deepEqual(at('2000-01-08','00:00').day,{stem:1,branch:1});
  assert.deepEqual(at('2000-01-08','00:00').hour,{stem:2,branch:0});
});

test('입춘 분 경계에서 연주와 월주 전환', () => {
  const before=at('2027-02-04','10:45'), after=at('2027-02-04','10:46');
  assert.deepEqual(before.month,{stem:7,branch:1});
  assert.deepEqual(before.year,{stem:2,branch:6});
  assert.deepEqual(after.month,{stem:8,branch:2});
  assert.deepEqual(after.year,{stem:3,branch:7});
});

test('시각 미상 및 절입일 미확정 기둥', () => {
  const chart=calculate({date:'2027-02-04',time:null});
  assert.equal(chart.pillars.hour,null);
  assert.equal(chart.pillars.month,null);
  assert.equal(chart.pillars.year,null);
  assert.equal(chart.alternatives.length,2);
  assert.deepEqual(chart.pillars.day,{stem:0,branch:2});
  assert.deepEqual(at('2027-03-06',null).year,{stem:3,branch:7});
  assert.equal(at('2027-03-06',null).month,null);
  assert.deepEqual(at('2027-03-07',null).month,{stem:9,branch:3});
});

test('1월 첫날부터 연말까지 연속 24구간과 12절입 전후', () => {
  const season=months2027();
  assert.equal(season.length,12);
  const spans=season.flatMap(m=>m.segments);
  assert.equal(spans[0].start,'2027-01-01T00:00');
  assert.deepEqual(spans[0].month,{stem:6,branch:0});
  assert.equal(spans.at(-1).end,'2028-01-01T00:00');
  spans.forEach((s,i)=>{
    if(i) assert.equal(s.start,spans[i-1].end);
    assert.ok(s.start<s.end);
    const result=at(...s.start.split('T'));
    assert.deepEqual(s.year,result.year);
    assert.deepEqual(s.month,result.month);
    if(i%2) {
      const minuteBefore=new Date(Date.parse(s.start+'Z')-60000).toISOString().slice(0,16);
      assert.deepEqual(at(...minuteBefore.split('T')).month,spans[i-1].month);
    }
  });
});

test('입력 범위·없는 윤달·잘못된 날짜·시각·표준시 건너뛰기 검증', () => {
  assert.throws(()=>lunar('2027-01-01',true));
  assert.throws(()=>lunar('2027-01-30'));
  for (const date of ['1908-12-31','2028-01-01','1999-02-29','2027-04-31','2027-13-10'])
    assert.throws(()=>at(date,'12:00'));
  assert.throws(()=>at('2000-01-01','24:00'));
  assert.throws(()=>at('1961-08-10','00:29'));
  assert.doesNotThrow(()=>at('1961-08-10','00:30'));
  assert.doesNotThrow(()=>at('1909-01-01','00:00'));
  assert.doesNotThrow(()=>at('2027-12-31','23:59'));
});
