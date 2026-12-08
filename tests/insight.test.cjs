const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['calendar-data', 'calendar', 'rules', 'story', 'luck', 'insight']) require('../dist/' + f + '.js');

const chart = date => CalendarEngine.calculate({date, time: '12:00', calendar: 'solar'});

test('십신 개수는 일간을 뺀 일곱 글자를 센다', () => {
  const c = chart('1980-06-02');
  const {counts, groups} = Insight.kinCounts(c);
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 7);
  assert.equal(Object.values(groups).reduce((a, b) => a + b, 0), 7);
  assert.deepEqual(groups, {비겁: 3, 식상: 0, 재성: 3, 관성: 0, 인성: 1});
});

test('월지를 두 배로 세어 기운 세기를 정한다', () => {
  const s = Insight.strength(chart('1980-06-02'));
  assert.deepEqual([s.help, s.total, s.level, s.monthHelps], [5, 8, 'strong', true]);
  const h = Insight.helpful(chart('1980-06-02'));
  assert.deepEqual(h.groups, ['식상', '재성', '관성']);
  assert.deepEqual(h.elements, [2, 3, 4]);
});

test('오행 많음은 3개 이상 또는 월지 포함 2개 이상', () => {
  const c = chart('1980-06-02');
  const load = Insight.elementLoad(c, Rules.natal(c)[0].counts);
  assert.deepEqual(load.many, [1, 3]);
  assert.deepEqual(load.none, [2, 4]);
});

test('궁합은 상대가 채워 주는 오행을 내 십신 묶음으로 읽는다', () => {
  const b = Insight.blend(chart('1980-06-02'), CalendarEngine.calculate({date: '1990-05-15', time: '14:30', calendar: 'solar'}));
  assert.equal(b.present, 5);
  assert.deepEqual(b.fillsA, [{element: 2, group: '식상'}, {element: 4, group: '관성'}]);
});

test('운의 십신을 재물·연애·직장·합격 주제로 잇는다', () => {
  assert.deepEqual(Insight.themes('정재', 'male'), ['money', 'loveM']);
  assert.deepEqual(Insight.themes('정관', 'female'), ['loveF', 'job']);
  assert.deepEqual(Insight.themes('정인', 'female'), ['exam']);
  assert.deepEqual(Insight.themes('상관'), ['romance']);
});
