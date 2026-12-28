/* 魔法書と店の挿絵。札を開き直したときだけ描き、ショップと装備の処理は book.js に残す。 */
(function () {
  'use strict';
  const H = window.HV, P = H.pen, { p, e, lg, at, star } = P;
  function draw(c, k) {
    const item = H.gear.EQ[k] || {}, gold = lg(c,-31,-27,30,29,'#ffb244','#fff69e','#c16835');
    c.translate(64,64);
    e(c,0,0,59,59,'#f2dbac','#ad774d',3);
    e(c,0,0,51,51,P.rg(c,0,-12,6,63,'#58667a','#302541'),'#fff3b0',3);
    star(c,-34,-20,6,'#fff1a5');star(c,32,23,5,'#fff1a5');
    if (item.slot==='staff') {
      at(c,-8,9,1,.73,()=>H.chars.staff(c,{t:.3},item.look));
    } else if (item.slot==='robe') {
      const col={cape:'#b93552',tabi:'#366e97',moss:'#60854a',seven:'#584796'}[item.look];
      p(c,'M-27-24Q0-43 27-24Q27 1 43 29Q10 46-39 30Q-27 2-27-24Z',
        lg(c,-31,-22,37,12,P.mix(col,'#ffcd7e',.6),col,P.mix(col,'#34194a',.5)),1,4);
      p(c,'M-32 25Q0 33 36 24M-16-23L-5-9L-15 28M3-12L18 27',null,'#ffcc73',3);
      p(c,'M-28-24L-21-35L-4-17L12-38L24-27L7-7L-4-12L-17-6Z','#fff2ca',1,3);
      e(c,-5,-11,7,7,gold,1,2);
      star(c,14,9,10,'#ffdf89');
    } else if(k==='pan'){
      at(c,0,4,1,-.4,()=>{
        p(c,'M-40 8Q-37-27 0-31Q41-31 41 13C40 32-43 31-40 8Z',lg(c,0,-26,0,23,'#fff192','#d68a36','#924222'),1,4);
        p(c,'M-23-17Q-18-11-16 1M-7-24Q3-16 3-5M11-24Q22-18 22-8',null,'#ffebac',6);
        p(c,'M-34 10Q-2 20 35 9',null,'#f3b863',3);
      });
    } else if (k==='ame'||k==='kona'){
      const honey=k==='ame';
      p(c,'M-13-39H14V-13C49 7 33 38 16 38H-16C-41 36-41 6-13-13Z',
        lg(c,-28,1,32,2,'#819bc6','#f7fdff','#8ebdce'),1,4);
      p(c,'M-23 5Q-5-1 23 4C34 32 4 39-15 30Q-26 24-23 5',honey?'#df7c2b':'#ac6bb7');
      P.rr(c,-16,-40,32,13,4,gold,1,3);
      e(c,-15,9,3,8,'white');star(c,8,14,10,'#fff8b2');
    } else if(k==='drop'){
      at(c,0,0,1,.65,()=>{
        p(c,'M-14-16L-22-36H22L14-16M-14 16L-22 36H22L14 16',gold,1,4);
        e(c,0,0,25,25,lg(c,-23,-21,19,16,'#e7feff','#5ccfd2','#2952ab'),'#ffeda5',3);
        p(c,'M-17-4Q-15-15-5-16',null,'white',4);star(c,8,4,10,'#e8fff6');
      });
    } else if(k==='muffler'){
      p(c,'M-24-23Q0-39 28-18L18 38L-2 31L0 9L-10 22L-29 12L-16-4Z','#d04048',1,4);
      p(c,'M-20-17Q-6-4 21-16M-3 3Q4-6 23-6M1 21L19 27M-20 4L-9 10',null,'#fff3b9',5);
    } else if(k==='tategami'){
      for(let i=0;i<12;i++)at(c,0,0,1,i*Math.PI/6,()=>p(c,'M-11-16Q-11-28 8-42L8-18Z',gold,1,3));
      e(c,0,0,24,24,'#b44b33',1,3); P.crest(c,0,-3,1.55);
    } else {
      for(const [x,clr] of [[-11,'#f47771'],[11,'#71d5dc']]) e(c,x,-1,20,30,null,clr,7,x*.028);
      star(c,0,15,17,gold);star(c,0,14,7,'#fff8d5');
    }
  }
  H.paintItems = root => root.querySelectorAll('.it[data-e],.it[data-i],.it[data-stock]').forEach(card=>{
    const k=card.dataset.e||card.dataset.i||card.dataset.stock;
    if(k==='none') return;
    const icon=P.canvas(128,128);
    icon.className='goods'; icon.setAttribute('aria-hidden','true');
    draw(icon.getContext('2d'),k);
    card.prepend(icon);
  });
})();
