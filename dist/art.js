/* 술술사주 그림: 붓자국·지그재그·점 장식과 오행 캐릭터 (모두 자체 제작 SVG) */
(function(){
  "use strict";
  const NICK=['나무','불꽃','흙','쇠','물방울'];
  // 붓자국: 가장자리가 고르지 않은 띠 + 결 자국
  const brush=(color,opacity=1)=>'<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 20C26 8 64 12 104 9c40-3 70-6 92 4-6 8 3 15-2 24 2 6-2 9-4 13-26 6-70 4-110 7-32 2-58 4-76-4 4-7-5-13-2-21-3-5-2-8 2-12z" fill="'+color+'" opacity="'+opacity+'"/><path d="M14 26h60M90 22h70M30 40h90M130 44h50" fill="none" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/></svg>';
  const blob=color=>'<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M18 22C48 4 120 2 170 12c24 6 30 30 26 52-4 26-18 44-60 50-44 6-96 4-118-14C-2 104 2 72 4 50 6 36 8 30 18 22z" fill="'+color+'"/></svg>';
  const zig=color=>'<svg viewBox="0 0 90 30" aria-hidden="true"><path d="M2 20l8-12 8 12 8-12 8 12 8-12 8 12 8-12 8 12 8-12 8 12" fill="none" stroke="'+color+'" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const dots=color=>'<svg viewBox="0 0 46 40" aria-hidden="true">'+[[5,6],[17,3],[29,8],[41,4],[9,18],[22,16],[35,20],[4,30],[16,29],[28,32],[40,28]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.6" fill="'+color+'"/>').join('')+'</svg>';
  const star=color=>'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c2 9 6 13 17 17-11 4-15 8-17 17-2-9-6-13-17-17 11-4 15-8 17-17z" fill="'+color+'"/></svg>';
  const deco=(html,css)=>'<div class="deco" style="'+css+'">'+html+'</div>';

  // 오행 캐릭터: 외곽선 + 점 눈 + 볼터치. mood: smile·wow·sleep
  function face(y,mood){
    const eyes=mood==='sleep'?'<path d="M36 '+y+'q5 4 10 0M54 '+y+'q5 4 10 0" stroke="#24212f" stroke-width="3" fill="none" stroke-linecap="round"/>':'<ellipse cx="40" cy="'+y+'" rx="4" ry="5" fill="#24212f"/><ellipse cx="60" cy="'+y+'" rx="4" ry="5" fill="#24212f"/><circle cx="41.5" cy="'+(y-2)+'" r="1.4" fill="#fff"/><circle cx="61.5" cy="'+(y-2)+'" r="1.4" fill="#fff"/>';
    const mouth=mood==='wow'?'<ellipse cx="50" cy="'+(y+11)+'" rx="5" ry="6" fill="#24212f"/>':mood==='sleep'?'<path d="M45 '+(y+11)+'h10" stroke="#24212f" stroke-width="3" stroke-linecap="round"/>':'<path d="M42 '+(y+8)+'q8 9 16 0" stroke="#24212f" stroke-width="3" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/>';
    return eyes+mouth+'<ellipse cx="31" cy="'+(y+8)+'" rx="5" ry="3" fill="#ff8f8f" opacity=".75"/><ellipse cx="69" cy="'+(y+8)+'" rx="5" ry="3" fill="#ff8f8f" opacity=".75"/>';
  }
  function actor(e,size=64,mood='smile'){
    const s='stroke="#24212f" stroke-width="3" stroke-linejoin="round"';let body='',y=62;
    if(e===0)body='<path d="M50 36V18" '+s+' fill="none" stroke-linecap="round"/><path d="M50 22C44 8 30 8 25 16c8 8 17 9 25 6z" fill="#5fb24a" '+s+'/><path d="M50 22c6-14 20-14 25-6-8 8-17 9-25 6z" fill="#a6e08a" '+s+'/><rect x="17" y="34" width="66" height="60" rx="30" fill="#8fd07a" '+s+'/>';
    if(e===1){body='<path d="M50 6c12 18 32 30 32 56 0 20-14 32-32 32S18 82 18 62c0-16 9-24 16-36 4 8 8 11 12 12-2-12 0-22 4-32z" fill="#f2937a" '+s+'/><path d="M50 52c6 8 14 12 14 22 0 8-6 13-14 13s-14-5-14-13c0-9 9-13 14-22z" fill="#ffd36b" opacity=".9"/>';y=64}
    if(e===2){body='<path d="M8 92c0-34 18-58 42-58s42 24 42 58z" fill="#f2c46b" '+s+'/><path d="M26 82c6-2 10 2 16 0M58 86c6-2 10 2 16 0" stroke="#b77d22" stroke-width="3" fill="none" stroke-linecap="round"/>';y=60}
    if(e===3)body='<circle cx="50" cy="60" r="35" fill="#cfd5e2" '+s+'/><circle cx="50" cy="60" r="26" fill="none" stroke="#a3abbb" stroke-width="3"/><path d="M28 40c4-6 10-10 16-11" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if(e===4){body='<path d="M50 6c14 24 34 40 34 60 0 18-15 28-34 28S16 84 16 66C16 46 36 30 50 6z" fill="#8ec5f2" '+s+'/><path d="M30 60c0-8 4-14 9-19" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>';y=64}
    return '<svg class="actor" viewBox="0 0 100 100" style="width:'+size+'px;height:'+size+'px" role="img" aria-label="'+NICK[e]+' 캐릭터">'+body+face(y,mood)+'</svg>';
  }
  // 받침이 있으면 a, 없으면 b
  const hasFinal=w=>{const s=String(w),c=s.charCodeAt(s.length-1)-0xac00;return c>=0&&c<=11171&&c%28>0};
  const josa=(w,a,b)=>w+(hasFinal(w)?a:b);
  globalThis.Art=Object.freeze({brush,blob,zig,dots,star,deco,actor,NICK,hasFinal,josa});
})();
