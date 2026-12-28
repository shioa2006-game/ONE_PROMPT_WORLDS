/* 扉絵。人物は本編の絵筆を使い、扉の間だけ独立した座標で並べる。 */
(function () {
  'use strict';
  const H = window.HV, P = H.pen;
  // 本を開くと飛び立つ羽根と、インクの軌跡を描いた題字
  H.coverLogo = `<h1 aria-label="言葉の魔法使いフィン">
    <svg aria-hidden="true" viewBox="0 0 600 122" class="quill">
      <defs>
        <linearGradient id="brass" x2="0" y2="1"><stop stop-color="#fff9cd"/><stop offset=".52" stop-color="#ffc16c"/><stop offset="1" stop-color="#ad5734"/></linearGradient>
        <linearGradient id="ink" x2=".68" y2=".8"><stop stop-color="#fffbe0"/><stop offset=".45" stop-color="#9ff7ed"/><stop offset="1" stop-color="#47c9cd"/></linearGradient>
        <path id="page" d="M300 111Q277 91 231 94L226 85 242 87 233 68Q268 62 300 91" />
        <g id="half" stroke-linejoin="round">
          <path d="M227 95Q194 89 186 71T198 58Q210 63 202 71Q199 62 193 67Q191 75 208 84C163 61 134 93 50 82Q151 101 178 87Q204 86 227 95" fill="url(#brass)"/>
          <path d="M164 76q-31-5-64-3m74 17Q152 100 122 98" fill="none" stroke="#ffce77" stroke-width="1.7"/>
          <path d="M300 115Q268 97 226 100L215 81L299 98" fill="#28738e" stroke="#e8ae5a" stroke-width="3"/>
          <use href="#page" fill="#ffdea2" stroke="#ffe791" stroke-width="2"/>
          <path d="M297 102Q281 86 244 85L237 69Q277 70 297 92" fill="#fffbee"/>
          <path d="M294 106Q269 89 235 92M283 90Q270 81 248 80" stroke="#d88a53" stroke-width="2" fill="none"/>
        </g>
      </defs>
      <use href="#half"/><use href="#half" transform="translate(600)scale(-1 1)"/>
      <path d="M293 88Q285 66 292 49L297 57 296 43Q316 12 369 7Q354 21 350 32L330 39 344 40Q329 64 314 66L306 65 311 69Z" fill="url(#ink)" stroke="#ffda84" stroke-width="2.3"/>
      <path d="M289 100Q307 46 351 19Q307 53 294 102Z" fill="#fff7ca"/>
      <path d="M300 95l10 12-10 12-10-12Z" fill="#43c8cc" stroke="#ffdc80" stroke-width="3"/>
      <path d="M266 21Q268 41 284 44Q268 46 266 65Q264 46 248 44Q264 41 266 21M377 40l3 10 9 3-9 3-3 10-3-10-9-3 9-3ZM218 33l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#fff0ab"/>
    </svg>
    <span>言葉<small>の</small>魔法使い</span>
    <svg aria-hidden="true" viewBox="0 0 600 211" class="finn">
      <defs>
        <linearGradient id="foil" x2=".13" y2="1">
          <stop stop-color="#fffcdc"/><stop offset=".37" stop-color="#fff9cb"/><stop offset=".6" stop-color="#ffd481"/><stop offset=".86" stop-color="#ffb54e"/><stop offset="1" stop-color="#ffeb9e"/>
        </linearGradient>
        <g id="letters" stroke-linejoin="round">
          <path d="M57 35Q78 48 111 43L198 30 214 19 250 43 233 57C199 134 134 174 44 182C129 152 176 95 188 50Q99 66 79 81Q62 73 57 35Z"/>
          <path d="M265 53Q301 50 324 74L308 84Q294 98 273 111L282 119 280 169 265 186 245 166Q252 149 249 123Q225 135 185 141Q275 96 265 53Z"/>
          <path d="M360 43C407 39 457 53 441 83Q428 104 406 76Q389 55 360 43ZM346 122Q373 145 412 127C472 101 526 55 555 19C538 87 478 136 404 168L383 180Q352 161 346 122Z"/>
        </g>
      </defs>
      <use href="#letters" transform="translate(0 6)" fill="#803846" stroke="#321d40" stroke-width="10"/>
      <use href="#letters" fill="url(#foil)" stroke="#fff0a2" stroke-width="3"/>
      <path d="M53 202Q162 165 313 185T557 155Q474 218 310 195T53 202" fill="url(#brass)"/>
      <path d="M58 137Q66 109 73 129M320 165l6 16 15 6-15 6-6 17-6-17-15-6 15-6Z" fill="url(#ink)"/>
      <path d="M70 92Q73 118 91 121Q73 124 70 149Q67 124 49 121Q67 118 70 92M485 11l5 16 15 5-15 5-5 16-5-16-15-5 15-5ZM525 119l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#ffffd9"/>
    </svg>
  </h1><div class="chapter">第一章　塔は六つ、影は七つ</div>`;
  const friends = [
    ['lotta', 883, 772, 1.62, 'laugh', -.3, -1],
    ['nils', 1360, 780, 1.65, 'smile', -.45, 1],
    ['fin', 1138, 839, 1.78, 'smile', .1, 1]
  ];
  H.paintCover = (c, time, aspect) => {
    const t = H.opts.calm ? 1.2 : time;
    c.save();
    const k = Math.min(1, aspect);
    // 背景だけを縦に収める。足元を地面に合わせて頭身は固定。
    for (const [, x, y, s] of friends) {
      P.e(c, x, y + 5, s * 61, s * 13, 'rgba(21,13,50,.38)');
      P.e(c, x, y + 3, s * 34, s * 7, 'rgba(21,13,50,.42)');
    }
    for (const [id, x, y, s, mood, look, flip] of friends) {
      P.at(c, x, y, [s * k * flip, s * k / aspect], 0, () => {
        H.chars[id](c, { t:t+x*.017, mood, look, robe:'cape', staff:'plain', cover:true, s:{} });
      });
    }
    for (let i = 0; i < 17; ++i) {
      const a = t * .28 + i * 2.4, x = 1134 + 403 * Math.cos(a), y = 607 + 213 * Math.sin(a) + 45 * Math.cos(i);
      const alpha = .36 + .25 * Math.cos(3 * a + i);
      P.glow(c,x,y,27,'#ffe389',alpha);
      if (i % 4 === 1) P.glyph(c, ['ruf','ig','ak'][i % 3], x, y, 29, '#fff7b0', 2, alpha+.22);
      else P.star(c, x, y, 5 + 6 * alpha, '#fff4bc', a * .3);
    }
    c.restore();
  };
})();
