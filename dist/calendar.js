/* Korean standard-time civil dates. Dependencies: calendar-data.js. */
globalThis.CalendarEngine = (() => {
  'use strict';
  const {lunar, terms} = globalThis.PaljaCalendarData;
  const names = ['소한','입춘','경칩','청명','입하','망종','소서','입추','백로','한로','입동','대설'];
  const termStamps = new Map();
  const dayMillis = 86400000;
  const pad = value => String(value).padStart(2,'0');
  const mod = (n, d) => ((n % d) + d) % d;
  const cycle = index => ({stem:mod(index,10), branch:mod(index,12)});
  const firstDate = '1909-01-01';
  const lastDate = '2027-12-31';
  const dayZero = Date.UTC(2000,0,7); // 甲子
  for (const [year, dates] of Object.entries(terms)) {
    dates.forEach((value,i) => {
      const prefix = year + '-' + pad(i+1);
      termStamps.set(prefix,prefix + '-' + value.slice(0,2) + 'T' + value.slice(2,4) + ':' + value.slice(4));
    });
  }

  function solarDate(input, calendar, leap) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) throw Error('생년월일을 연·월·일 순서로 입력해 주세요.');
    const [year, month, day] = input.split('-').map(Number);
    if (month < 1 || month > 12 || day < 1) throw Error('월과 일을 확인해 주세요.');
    let result = input;
    if (calendar === 'lunar') {
      if (!lunar[year]) throw Error('지원하는 음력 연도를 확인해 주세요.');
      const [epoch, repeated, lengths] = lunar[year];
      if (leap && month !== repeated) throw Error('이 해에는 선택한 달의 윤달이 없어요. 평달·윤달을 확인해 주세요.');
      const position = month - 1 + Number(repeated > 0 && (month > repeated || leap));
      if (day > 29 + Number(lengths[position])) throw Error('선택한 음력 달에 없는 날짜예요.');
      let days = epoch + day - 1;
      for (let i = 0; i < position; i++) days += 29 + Number(lengths[i]);
      result = new Date(days * dayMillis).toISOString().slice(0,10);
    } else if (calendar === 'solar') {
      if (new Date(Date.UTC(year,month-1,day)).toISOString().slice(0,10) !== input) throw Error('선택한 양력 달에 없는 날짜예요.');
    } else throw Error('양력 또는 음력을 선택해 주세요.');
    if (result < firstDate || result > lastDate) throw Error('양력으로 환산한 1909년부터 2027년까지 지원해요.');
    return result;
  }

  // A solar month begins at the relevant one of the twelve jie boundaries.
  // Index zero is the tiger month; the ox month in January belongs to the prior year.
  function seasonAt(stamp) {
    const year = Number(stamp.slice(0,4));
    const month = Number(stamp.slice(5,7));
    const prefix = stamp.slice(0,7);
    const after = stamp >= termStamps.get(prefix);
    const termMonth = month - Number(!after);
    const solarYear = year - Number(termMonth < 2);
    const annual = cycle(solarYear-4);
    const index = mod(termMonth-2,12);
    const monthStem = (annual.stem * 2 + 2 + index) % 10;
    return {year:annual, month:{stem:monthStem,branch:(2+index)%12}, term:names[mod(termMonth-1,12)]};
  }
  const stampDate = date => new Date(date + 'T00:00:00Z').getTime();

  function calculate({date, calendar='solar', leap=false, time=null}) {
    const converted = solarDate(date,calendar,leap);
    const unknown = time == null || time === '';
    if (!unknown && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error('시각을 00:00부터 23:59 사이로 입력해 주세요.');
    if (!unknown && (converted === '1912-01-01' || converted === '1961-08-10') && time < '00:30') {
      throw Error('표준시를 30분 앞당긴 날의 건너뛴 시각이에요. 기록된 시각을 확인해 주세요.');
    }
    const day = cycle((stampDate(converted) - dayZero)/dayMillis);
    const stamp = converted + 'T' + (unknown ? '00:00' : time);
    const start = seasonAt(stamp);
    let {year, month} = start;
    let hour = null;
    let note = '';
    const alternatives = [];
    if (unknown) {
      const end = seasonAt(converted+'T23:59');
      if (end.month.branch !== month.branch) {
        const boundary = termStamps.get(converted.slice(0,7)).slice(11);
        alternatives.push({label:end.term+' '+boundary+' 전',year,month},{label:end.term+' '+boundary+'부터',year:end.year,month:end.month});
        month = null;
        if (year.stem !== end.year.stem) year = null;
        note = '이날 '+boundary+'에 '+end.term+' 절입이 있어요. 출생 시각에 따라 달라지는 기둥은 확인을 보류했어요.';
      }
    } else {
      const branch = Math.floor((Number(time.slice(0,2))+1)/2)%12;
      hour = {stem:(day.stem*2+branch)%10,branch};
    }
    return {solarDate:converted,pillars:{hour,day,month,year},alternatives,note};
  }

  function months2027() {
    return names.map((name,i) => {
      const prefix = '2027-' + pad(i+1);
      const start = prefix+'-01T00:00';
      const boundary = termStamps.get(prefix);
      const end = (i === 11 ? '2028-01' : '2027-'+pad(i+2))+'-01T00:00';
      return {month:i+1,segments:[
        {start,end:boundary,...seasonAt(start)},
        {start:boundary,end,...seasonAt(boundary)}
      ]};
    });
  }
  return {calculate,months2027,year2027:cycle(2027-4),firstDate,lastDate};
})();
