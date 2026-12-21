// beyond4/js/miniatures.js の陸上隊列から抜粋。投影の縦横比と色、キャッシュを検証用に統一。
function formation(heading, enemy, phase) {
    const color=enemy?'#c63325':'#215dba', S=.5, TAU=2*Math.PI;
    const {round,abs,max}=Math;
    const el=document.createElement('canvas');
    el.width=102; el.height=104;
    const g=el.getContext('2d');
    const ink='#211f2b',gilt='#ffd274',paper='#fff2c4';
    const c=Math.cos(heading),s=Math.sin(heading);
    const side=c>=0?1:-1,front=s>-.38,step=[0,1,0,-1][phase];
    const tall=abs(s)>.72;
    function rect(x,y,w,h,col){
      g.fillStyle=col;
      g.fillRect(round(x),round(y),w,h);
    }
    const stroke = (x, y, u, v, col, width = 1) => {
      const n = max(abs(u - x), abs(v - y), 1);
      for (let k = 0; k <= n; k++) rect(x + (u - x) * k / n, y + (v - y) * k / n, width, width, col);
    };
    function banner(x, y, size) {
      rect(x, y, 2, size + 10, ink);
      rect(x - 1, y, 4, 2, gilt);
      for (let k = 0; k < 13; k++) {
        const t = y + round(Math.sin(k * .38 + step));
        rect(x - k, t + 2, 1, size, ink);
        rect(x - k, t + 3, 1, size - 2, color);
        rect(x - k, t + 4, 1, 1, paper);
        rect(x - k, t + size - 1, 1, 1, paper);
      }
      rect(x - 9, y + 9, 5, 4, paper);
      rect(x - 8, y + 8, 3, 6, paper);
      rect(x - 7, y + 10, 1, 2, color);
    }
    function rider() {
      const w = tall ? 7 : 10;
      const brown = '#925132';
      for (const i of [-1, 1]) {
        const x = (w - 3) * i;
        stroke(x, -8, x + step * i - 2, -2, ink, 3);
        stroke(x, -9, x - step * i, -3, brown, 2);
        rect(x - step * i, -2, 3, 2, ink);
      }
      rect(-w, -15, w * 2, 10, ink);
      rect(-w + 1, -14, w * 2 - 2, 8, brown);
      rect(-w + 1, -14, w * 2 - 4, 2, '#e39849');
      rect(-w, -10, w * 2 - 3, 4, '#73351f');
      stroke(-w + 1, -14, -w - 4, -8 + step, ink, 3);
      rect(-6, -15, 11, 8, ink);
      rect(-5, -14, 9, 6, color);
      rect(-3, -14, 4, 6, gilt);
      const nose = tall ? 3 : w;
      stroke(w - 5, -11, nose - 3, -22, ink, 6);
      stroke(w - 4, -12, nose - 2, -20, brown, 4);
      rect(nose - 3, -23, 7, 7, ink);
      rect(nose + 1, -21, 6, 7, ink);
      rect(nose - 1, -22, 4, 6, brown);
      rect(nose, -21, 1, 6, paper);
      rect(nose + 2, -20, 4, 5, brown);
      rect(nose + 2, -21, 2, 2, ink);
      rect(nose + 4, -17, 2, 1, paper);
      stroke(-3, -20, nose + 3, -16, gilt);
    }
    function soldier(type, leftFoot) {
      const mounted = type === 0;
      const gunner = type === 2;
      const k = leftFoot ? step : -step;
      if (mounted) rider();
      const y = mounted ? -13 : 0;
      g.translate(0, y);
      rect(-4 + k, -7, 3, 7, ink);
      rect(1 - k, -7, 3, 7, ink);
      rect(-4 + k, -3, 3, 1, paper);
      rect(1 - k, -3, 3, 1, paper);
      if (mounted) banner(-5, -40, 19);
      rect(-5, -13, 10, 10, ink);
      rect(-6, -13, 12, 6, ink);
      rect(-5, -12, 10, 3, color);
      rect(-3, -10, 6, 6, color);
      rect(-4, -8, 8, 1, gilt);
      rect(-4, -6, 8, 1, ink);
      rect(-2, -18, 6, 6, ink);
      if (front) {
        rect(-1, -16, 4, 3, '#f8ae69');
        rect(2, -16, 1, 1, ink);
      }
      rect(-3, -20, 6, 5, ink);
      rect(-5, -17, 10, 2, ink);
      rect(-2, -19, 3, 2, '#607288');
      rect(-4, -17, 8, 1, mounted ? gilt : gunner ? '#cad2d5' : '#8e8b85');
      if (mounted) {
        stroke(1, -18, -3, -23, gilt);
        stroke(1, -18, 5, -23, gilt);
        rect(-1, -20, 4, 2, gilt);
      } else if (gunner) {
        stroke(-3, -8, 11, -16, '#6b311c', 3);
        stroke(-1, -9, 14, -19, ink, 2);
        stroke(5, -14, 13, -19, '#b2c5c7');
        rect(4, -12, 2, 3, '#ffbf86');
      } else {
        stroke(3, -3, 9, -25, ink, 2);
        stroke(9, -25, 11, -29, paper, 2);
        rect(7, -22, 5, 2, color);
        rect(4, -10, 3, 2, '#ffbf86');
      }
    }

    g.translate(51,70);
      const party = [[0, 0, 0], [-16, -16, 2], [-16, 16, 2], [17, -16, 1], [17, 16, 1]];
      const order = party.map(([u, v, type]) => [round(c * u - s * v), round((s * u + c * v) * S), type]);
      order.sort((a, b) => a[1] - b[1]);
      for (const [x, y, t] of order) {
        g.save();
        g.translate(x, y);
        g.fillStyle = '#18242280';
        g.beginPath();
        g.ellipse(0, 0, t === 0 ? 12 : 7, 3, 0, 0, TAU);
        g.fill();
        g.scale(side, 1);
        soldier(t, y < 0);
        g.restore();
      }

    return {canvas:el,x:51,y:70};
}
