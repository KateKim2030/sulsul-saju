const assert = require("node:assert/strict");
const test = require("node:test");
require("../dist/rules.js");
require("../dist/story.js");
const chart={pillars:{year:{stem:5,branch:1},month:{stem:3,branch:3},day:{stem:0,branch:4},hour:{stem:0,branch:0}}};
const fixtureMonths=Array.from({length:12},(_,i)=>{
  const m=i+1, pad=n=>String(n).padStart(2,"0");
  const segments=[0,1].map(j=>({
    start:"2027-"+pad(m)+"-"+(j?"06":"01")+"T00:00",
    end:j ? (m===12?"2028-01":"2027-"+pad(m+1))+"-01T00:00" : "2027-"+pad(m)+"-06T00:00",
    year:m<2||m===2&&!j?{stem:2,branch:6}:{stem:3,branch:7},
    month:{stem:(m+j)%10,branch:(m+j-1)%12},term:"테스트 절기"
  }));
  return {month:m,segments};
});
test("displayed rules retain the exact participating pillars",()=>{
  const fs=Rules.natal(chart);
  const f=n=>fs.find(x=>x.name===n);
  assert.deepEqual(f("오행 분포").counts,[3,1,3,0,1]);
  assert.equal(f("간여지동").status,"해당");
  assert.match(f("천간합").basis,/甲.*己/);
  assert.match(f("지지육합").basis,/子.*丑/);
  assert.equal(f("화개살").status,"해당 없음"); // 일지 자체는 표적으로 세지 않는다.
  const timeMissing={pillars:{...chart.pillars,hour:null}};
  assert.equal(Rules.natal(timeMissing).find(x=>x.name==="지지육합").status,"확인 보류");
  assert.equal(Rules.natal(timeMissing).find(x=>x.name==="천간합").status,"해당");
});
test("incoming stars use the day branch; clashes and transit scope are explicit",()=>{
  for (const [name,branch] of [["도화살",9],["역마살",2],["화개살",4],["지지충",10]]) {
    const f=Rules.relations(chart,{value:{stem:2,branch},name:"시험 월운",scope:"3월 월운"}).find(x=>x.name===name);
    assert.equal(f.scope,"3월 월운");
    assert.ok(f.evidence.refs.some(r=>r.pillar==="day" && r.part==="branch"));
  }
});
test("monthly scopes, free questions, unknown boundary pillars, detailed natal explanations and refreshed chart",()=>{
  const model=Story.build(chart,fixtureMonths), copy=JSON.stringify(chart);
  assert.equal(model.months.length,12);
  assert.ok(model.season.highlights.length<=3);
  for(const m of model.months){
    assert.equal(m.periods.length,2);
    assert.ok(m.evidence.letters.some(s=>s.includes("월운")));
    for(const j of [0,1]) {
      const reply=Story.ask(model,{type:"month",month:m.month,period:j},"왜 이때야?");
      assert.ok(reply.startsWith(m.month+"월"));
      assert.ok(reply.includes(m.periods[j].label));
    }
  }
  assert.ok(model.sections.some(x=>x.title.includes("십신")));
  assert.doesNotMatch(JSON.stringify(model),/드라마|예고편|주인공|장면|무대|극장|시즌|상영|대사|에피소드/);
  assert.equal(copy,JSON.stringify(chart));
  const other=Story.build({pillars:{day:{stem:2,branch:2},hour:null,year:null,month:null}},fixtureMonths);
  assert.notEqual(model.months[2].summary,other.months[2].summary);
  assert.notDeepEqual(model.months[2].evidence,other.months[2].evidence);
  assert.match(Story.ask(other,{type:"month",month:7},"점심 메뉴 추천"),/충분하지 않아요/);
});
test("real 2027 solar-term data flow through every period and seasonal reading",()=>{
  require("../dist/calendar-data.js");
  require("../dist/calendar.js");
  const actual=CalendarEngine.months2027();
  const first=CalendarEngine.calculate({date:"1990-03-12",time:"13:30"});
  const second=CalendarEngine.calculate({date:"1996-11-25",time:null});
  const a=Story.build(first,actual), b=Story.build(second,actual);
  assert.notDeepEqual(a.months.map(m=>m.title),b.months.map(m=>m.title));
  assert.notDeepEqual(a.season.evidence,b.season.evidence);
  assert.match(a.months[0].evidence.reason,/丙午/);
  assert.match(a.months[1].periods[0].evidence.reason,/丙午/);
  assert.match(a.months[1].periods[1].evidence.reason,/丁未/);
  for(const model of [a,b]){
    for(const m of model.months){
      for(const [period,p] of m.periods.entries()){
        const reply=Story.ask(model,{type:"month",month:m.month,period},"이게 직장에서는 어떻게 나타나?");
        assert.ok(reply.includes(p.title));
        assert.ok(reply.includes(p.mode.work));
        assert.ok(reply.includes(p.evidence.letters[0]));
      }
    }
  }
  const boundary=actual[1].segments[1].start.slice(0,10);
  const partial=Story.build(CalendarEngine.calculate({date:boundary,time:null}),actual);
  assert.equal(partial.features[0].counts.reduce((x,y)=>x+y),2);
  assert.ok(partial.features.some(f=>f.status==="확인 보류"));
});
