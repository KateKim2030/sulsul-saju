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
  const sortedTerms = [...termStamps.values()].sort();

  // 'YYYY-MM-DDTHH:MM' 문자열과 분 단위 숫자 사이의 변환 (시간대 없이 달력 계산용)
  const toMinutes = stamp => Date.parse(stamp + ':00Z') / 60000;
  const fromMinutes = minutes => new Date(minutes * 60000).toISOString().slice(0,16);

  // 대한민국 서머타임 기간 (IANA tz database, Rule ROK). 시계 기준 [시작, 끝).
  // 시작 시각은 표준시 0시(1987·88년은 2시)가 시계로 1시간 앞당겨진 시점입니다.
  const daylightSaving = [
    ['1948-06-01T01:00','1948-09-13T00:00'], ['1949-04-03T01:00','1949-09-11T00:00'],
    ['1950-04-01T01:00','1950-09-10T00:00'], ['1951-05-06T01:00','1951-09-09T00:00'],
    ['1955-05-05T01:00','1955-09-09T00:00'], ['1956-05-20T01:00','1956-09-30T00:00'],
    ['1957-05-05T01:00','1957-09-22T00:00'], ['1958-05-04T01:00','1958-09-21T00:00'],
    ['1959-05-03T01:00','1959-09-20T00:00'], ['1960-05-01T01:00','1960-09-18T00:00'],
    ['1987-05-10T03:00','1987-10-11T03:00'], ['1988-05-08T03:00','1988-10-09T03:00']
  ];
  function inDaylightSaving(stamp) {
    return daylightSaving.find(([start,end]) => stamp >= start && stamp < end) || null;
  }
  // 당시 표준시의 UTC 오프셋(분). 1912-01-01 전과 1954-03-21~1961-08-09는 UTC+8:30입니다.
  function offsetMinutes(date) {
    return date < '1912-01-01' || (date >= '1954-03-21' && date < '1961-08-10') ? 510 : 540;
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
  const dayPillar = date => cycle((stampDate(date) - dayZero)/dayMillis);
  const nextDate = date => new Date(stampDate(date) + dayMillis).toISOString().slice(0,10);

  /**
   * options
   *  zasi: 'ya'(야자시, 기본) | 'jeong'(정자시: 23시부터 다음 날 일주)
   *  offset30: true면 동경 127.5° 기준으로 시계를 30분 늦춰 일주·시주를 정합니다(UTC+9 시기만).
   *  dst: true(기본)면 서머타임 기간의 시각을 1시간 빼서 표준시로 바꿉니다.
   */
  function calculate({date, calendar='solar', leap=false, time=null, zasi='ya', offset30=false, dst=true}) {
    const converted = solarDate(date,calendar,leap);
    const unknown = time == null || time === '';
    if (!unknown && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error('시각을 00:00부터 23:59 사이로 입력해 주세요.');
    if (!unknown && (converted === '1912-01-01' || converted === '1961-08-10') && time < '00:30') {
      throw Error('표준시를 30분 앞당긴 날의 건너뛴 시각이에요. 기록된 시각을 확인해 주세요.');
    }
    const adjustments = [];
    let standard = converted + 'T' + (unknown ? '12:00' : time);
    if (!unknown && dst) {
      const period = inDaylightSaving(standard);
      if (period) {
        standard = fromMinutes(toMinutes(standard) - 60);
        adjustments.push('서머타임 기간('+period[0].slice(0,10)+' ~ '+period[1].slice(0,10)+')이라 시계 시각에서 1시간을 빼 표준시 '+standard.replace('T',' ')+'로 계산했어요.');
      }
    }
    // 일주·시주에 쓰는 시각. 30분 보정을 고르면 UTC+9 시기에만 30분을 뺍니다.
    let local = standard;
    if (!unknown && offset30 && offsetMinutes(standard.slice(0,10)) === 540) {
      local = fromMinutes(toMinutes(standard) - 30);
      adjustments.push('동경 127.5° 기준 30분 보정으로 일주·시주는 '+local.replace('T',' ')+' 기준이에요.');
    }
    const localDate = local.slice(0,10);
    let day = dayPillar(localDate);
    const start = seasonAt(unknown ? converted + 'T00:00' : standard);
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
      const clock = Number(local.slice(11,13));
      const branch = Math.floor((clock+1)/2)%12;
      let hourDay = day.stem;
      if (clock === 23) {
        // 야자시: 일주는 그날, 시간 천간은 다음 날 자시. 정자시: 일주부터 다음 날로 넘깁니다.
        const next = dayPillar(nextDate(localDate));
        hourDay = next.stem;
        if (zasi === 'jeong') {
          day = next;
          adjustments.push('정자시 기준으로 23시부터 다음 날 일주를 써요.');
        }
      }
      hour = {stem:(hourDay*2+branch)%10,branch};
    }
    return {solarDate:converted,pillars:{hour,day,month,year},alternatives,note,
      standard:unknown?null:standard,adjustments,options:{zasi,offset30,dst}};
  }

  // 출생 시각 직전·직후의 12절입. 자료가 끝난 뒤(2028년 소한)는 추정값을 씁니다.
  function jieAround(stamp) {
    let i = sortedTerms.findIndex(t => t > stamp);
    const previous = i === 0 ? null : sortedTerms[(i < 0 ? sortedTerms.length : i) - 1];
    if (i < 0) return {previous, next:'2028-01-06T05:00', estimated:true};
    return {previous, next:sortedTerms[i], estimated:false};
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
  return {calculate,months2027,year2027:cycle(2027-4),firstDate,lastDate,
    seasonAt,dayPillar,jieAround,inDaylightSaving,offsetMinutes,toMinutes,fromMinutes,cycle};
})();
