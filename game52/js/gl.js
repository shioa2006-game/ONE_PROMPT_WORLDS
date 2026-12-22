'use strict';
/* ほねおこし ― WebGL2 の描画。空と地層はシェーダー、骨や人物は atlas の絵を灯りの中に置く。 */
(function (root) {
  const HO = root.HO, U = HO.U, W = HO.W;

  const VS_FULL = `#version 300 es
  in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;

  const COMMON = `
  uniform vec2 uCam; uniform vec2 uView; uniform float uTime; uniform float uWind; uniform float uDawn;
  uniform sampler2D uField; uniform sampler2D uNoise; uniform sampler2D uLight; uniform sampler2D uLayer;
  const vec2 GSZ=vec2(${W.GW}.,${W.GH}.); const float GY0=${W.GY0}.;
  vec2 fuv(vec2 p){ return (vec2(p.x,p.y-GY0)/10.+.5)/GSZ; }
  vec2 field(vec2 p){ return texture(uField,fuv(p)).rg; }
  float surfY(float x){ float a=(x-1500.)/330.,b=(x-560.)/300.,c=(x-2950.)/420.; return -150.*exp(-a*a)-70.*exp(-b*b)-60.*exp(-c*c)-12.*sin(x/170.)+6.*sin(x/61.); }
  vec4 nz(vec2 p){ return texture(uNoise,p); }
  vec3 soilA[7]=vec3[7](vec3(.46,.30,.20),vec3(.62,.27,.18),vec3(.27,.32,.42),vec3(.17,.36,.41),vec3(.50,.60,.40),vec3(.30,.17,.18),vec3(.36,.25,.17));
  vec3 soilB[7]=vec3[7](vec3(.60,.42,.27),vec3(.80,.45,.28),vec3(.40,.46,.57),vec3(.28,.50,.53),vec3(.78,.82,.54),vec3(.46,.24,.21),vec3(.52,.38,.24));
  vec3 soilC[7]=vec3[7](vec3(.31,.20,.15),vec3(.44,.16,.13),vec3(.17,.20,.29),vec3(.11,.24,.31),vec3(.31,.42,.33),vec3(.19,.10,.13),vec3(.24,.16,.13));
  vec3 wallA[7]=vec3[7](vec3(.155,.098,.092),vec3(.200,.082,.088),vec3(.085,.105,.170),vec3(.055,.110,.180),vec3(.105,.190,.165),vec3(.120,.050,.072),vec3(.130,.085,.075));
  vec3 rimC[7]=vec3[7](vec3(.88,.70,.42),vec3(1.,.66,.42),vec3(.62,.74,.92),vec3(.50,.88,.86),vec3(.98,.97,.80),vec3(1.,.52,.30),vec3(.96,.78,.48));
  vec3 soft(vec3 l){ float m=max(l.r,max(l.g,l.b)); return l/(1.+m*.62); }
  int layerOf(vec2 p){ return int(texture(uLayer,fuv(p)).r*255.+.5); }
  `;

  const FS_BACK = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; ${COMMON}
  float hill(float x,float s){ return nz(vec2(x*s,.13)).r*.62+nz(vec2(x*s*2.7,.57)).r*.26+nz(vec2(x*s*7.,.81)).g*.12; }
  void main(){
    vec2 p=uCam+(v-.5)*vec2(1.,-1.)*uView;
    float sy=surfY(p.x);
    vec3 c;
    if(p.y<sy+60.){
      // 夕空
      vec2 q=(v-.5)*vec2(uView.x/uView.y,1.);
      float par=(uCam.y+150.)*.0006;
      float h=clamp(v.y+par*.9,0.,1.5);
      vec3 dusk=mix(vec3(.99,.63,.36),vec3(.86,.38,.36),smoothstep(.25,.52,h));
      dusk=mix(dusk,vec3(.42,.24,.42),smoothstep(.42,.80,h)); dusk=mix(dusk,vec3(.13,.13,.31),smoothstep(.70,1.15,h));
      vec3 dawn=mix(vec3(1.25,.92,.52),vec3(.62,.98,1.16),smoothstep(.22,.55,h)); dawn=mix(dawn,vec3(.14,.52,1.06),smoothstep(.48,1.1,h));
      c=mix(dusk,dawn,uDawn);
      vec2 sun=vec2(.34-uCam.x*.00006,-.16+par+uDawn*.22); float d=length(q-sun);
      c+=vec3(1.,.62,.30)*(.55*exp(-d*3.4))+vec3(1.,.86,.62)*smoothstep(.062,.055,d)*.9;
      // 雲
      float px=uCam.x*.00004;
      float cl=nz(vec2(q.x*.21+px+uTime*.0006*(1.+uWind*2.),q.y*.72-par*.7)).r*.7+nz(vec2(q.x*.63+px+uTime*.0011*(1.+uWind*2.),q.y*2.1-par*2.)).r*.3;
      float cb=smoothstep(.52+uDawn*.08,.74+uDawn*.10,cl+.10*(1.-abs(h-.62)*2.2));
      vec3 cc=mix(mix(vec3(1.,.66,.48),vec3(.52,.28,.42),smoothstep(.3,.85,h)),mix(vec3(1.40,1.06,.80),vec3(1.16,1.18,1.20),smoothstep(.3,.8,h)),uDawn);
      c=mix(c,cc,cb*(.62-uDawn*.24));
      // 星
      float st=nz(q*1.7+vec2(px,0.)).b; c+=vec3(.9,.9,1.)*smoothstep(.985,1.,st)*smoothstep(.75,1.05,h)*(1.-uDawn)*.8;
      // とおくの丘
      for(int i=0;i<3;i++){ float fi=float(i); float pf=.10+.13*fi; float x=(p.x-uCam.x)+uCam.x*pf; float base=-52.+fi*34.+(uCam.y+120.)*(1.-pf)*.85; float hh=base-hill(x+fi*777.,.00022+.0001*fi)*(300.-62.*fi)+100.;
        float m=smoothstep(-2.,2.,p.y-hh); vec3 hc=mix(vec3(.62,.32,.40),vec3(.27,.15,.27),fi/2.); hc=mix(hc,mix(vec3(.48,.80,.92),vec3(.16,.48,.34),fi/2.),uDawn);
        hc+=vec3(.42,.20,.08)*(1.-uDawn)*smoothstep(26.,0.,p.y-hh)*.35; c=mix(c,hc,m); }
    }
    if(p.y>sy-6.){
      vec4 n=nz(p/980.); vec4 n2=nz(p/310.+.3);
      vec2 wp=p+(n2.rg-.5)*90.; vec3 wc=vec3(0.); for(int i=0;i<8;i++){ float an=float(i)*.785; int q=layerOf(wp+vec2(cos(an),sin(an))*(i%2==0?26.:62.)); wc+=wallA[q>6?0:q]; }
      vec3 w=wc*.125*(.72+.62*n.r+.30*(n2.g-.5));
      float st=sin((p.y+n.r*150.+p.x*.06)*.075)*.5+.5; w*=.88+.20*smoothstep(.55,.9,st);
      w*=1.-.35*smoothstep(.60,.75,n2.b);
      float near=textureLod(uField,fuv(p),1.6).r; near=max(near,textureLod(uField,fuv(p+vec2(0.,-26.)),1.6).r*.9);
      float ao=1.-.62*smoothstep(.05,.62,near);
      vec3 lt=soft(texture(uLight,v).rgb);
      float sky=1.-smoothstep(-10.,300.,p.y-sy);
      vec3 amb=mix(vec3(.50,.52,.66),vec3(1.15,.90,.76),sky);
      vec3 u=w*ao*(amb+lt*2.6);
      float a=smoothstep(sy-4.,sy+3.,p.y); c=mix(c,u,a);
    }
    o=vec4(c,1.);
  }`;

  const FS_SOIL = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; ${COMMON}
  uniform vec3 uLampP; uniform float uXray;
  void main(){
    vec2 p=uCam+(v-.5)*vec2(1.,-1.)*uView;
    vec2 warp=(nz(p/150.).rg-.5)*9.+(nz(p/46.).rg-.5)*4.;
    vec2 f=field(p+warp); vec2 f0=field(p);
    f=mix(f,f0,.35);
    float px=uView.y/900.;
    float soil=f.r, bed=f.g; float d=max(soil,bed);
    float aw=max(.018,.045*px*1.4);
    float al=smoothstep(.5-aw,.5+aw,d);
    if(al<=0.003){ o=vec4(0.); return; }
    int L=layerOf(p+(nz(p/130.).rg-.5)*46.); if(L>6) L=0;
    float isBed=smoothstep(.47,.53,bed);
    vec4 n=nz(p/760.); vec4 n2=nz(p/240.+vec2(.2,.7)); vec4 n3=nz(p/92.);
    // 地層のしま
    float yy=p.y+ (n.r-.5)*190.+p.x*.05;
    float band=nz(vec2(.37,yy/620.)).r; float band2=nz(vec2(.11+p.x*.00005,yy/170.)).g;
    vec3 c=mix(soilA[L],soilB[L],smoothstep(.30,.72,band*.55+band2*.45));
    c=mix(c,soilC[L],smoothstep(.56,.72,nz(vec2(.71,yy/330.)).r)*.75);
    float ln=abs(fract(yy/58.)-.5); c*=1.-.22*smoothstep(.06,.0,ln)*step(.45,nz(vec2(.9,floor(yy/58.)*.13)).b+.2);
    c*=.86+.30*(n2.r-.5)+.24*(n3.g-.5)+.10*(nz(p/23.).a-.5)*1.6;
    // 小石
    float cell=n2.a; float ped=smoothstep(.80,.84,cell); c=mix(c,mix(soilB[L],rimC[L],.28)*1.05,ped*.65); c*=1.-.35*smoothstep(.74,.80,cell)*(1.-ped);
    if(L==5){ float ve=smoothstep(.035,.0,abs(n.g-.5))*smoothstep(.42,.6,n2.r); c+=vec3(1.,.34,.10)*ve*(.55+.30*sin(uTime*1.3+n.r*20.)); }
    if(L==3){ c+=vec3(.25,.75,.85)*smoothstep(.955,.985,nz(p/310.).b)*.6; }
    if(L==0){ float rt=smoothstep(.028,.0,abs(nz(vec2(p.x/420.,p.y/1100.)).g-.5))*smoothstep(230.,20.,p.y-surfY(p.x)); c=mix(c,vec3(.52,.44,.26),rt*.6); }
    // 岩盤
    vec3 bc=vec3(.062,.066,.098); vec2 bp=p/vec2(330.,210.); float cr=nz(bp).a; float fac=nz(bp*.7+.4).r;
    bc*=.8+1.1*fac; bc+=vec3(.05,.06,.10)*smoothstep(.70,.76,cr); float hat=abs(fract((p.x+p.y*.8+n2.r*60.)/34.)-.5); bc*=1.-.24*smoothstep(.10,.02,hat);
    c=mix(c,bc,isBed);
    // ふち
    float e=6.; vec2 fd=vec2(max(field(p+vec2(e,0.)).r,field(p+vec2(e,0.)).g)-max(field(p-vec2(e,0.)).r,field(p-vec2(e,0.)).g), max(field(p+vec2(0.,e)).r,field(p+vec2(0.,e)).g)-max(field(p-vec2(0.,e)).r,field(p-vec2(0.,e)).g));
    vec2 nn=-fd/(length(fd)+.0001);                         // 空いている方を向く
    float edge=1.-smoothstep(.5,.97,d); float top=max(0.,-nn.y);
    float inside=smoothstep(.45,1.,textureLod(uField,fuv(p),3.4).r);
    float deep=smoothstep(.5,1.,textureLod(uField,fuv(p),4.6).r);
    vec3 lt=soft(texture(uLight,v).rgb);
    vec2 lp=1./vec2(textureSize(uLight,0)); float l0=dot(lt,vec3(.4));
    vec2 lg=vec2(dot(texture(uLight,v+vec2(lp.x*3.,0.)).rgb-texture(uLight,v-vec2(lp.x*3.,0.)).rgb,vec3(.4)),-dot(texture(uLight,v+vec2(0.,lp.y*3.)).rgb-texture(uLight,v-vec2(0.,lp.y*3.)).rgb,vec3(.4)));
    float facing=clamp(dot(normalize(lg+1e-5),nn),-1.,1.)*smoothstep(.0,.05,length(lg));
    vec3 rim=mix(rimC[L],vec3(.42,.46,.66),isBed);
    float sy=surfY(p.x); float sky=1.-smoothstep(-20.,260.,p.y-sy);
    vec3 amb=mix(vec3(.42,.43,.55),mix(vec3(1.02,.76,.62),vec3(1.05,1.05,1.),uDawn),sky);
    vec3 col=c*(amb*(1.-.42*deep*(1.-sky*.6))+lt*(1.7-.9*inside));
    col+=rim*edge*(.08+.42*top*(sky*.8+l0*1.1)+max(0.,facing)*l0*.95)*(1.-.35*isBed);
    col*=1.-.55*smoothstep(.62,.5,d)*(1.-top*.75);
    // 地表の草
    float gd=p.y-sy; float gr=nz(vec2(p.x/70.,.4)).a*.5+nz(vec2(p.x/19.,.8)).a*.6;
    float g=smoothstep(3.,0.,gd-9.-gr*15.)*smoothstep(.45,.55,soil)*step(gd,60.); vec3 gc=mix(vec3(.36,.40,.16),vec3(.80,.66,.26),smoothstep(12.,-2.,gd))*(.8+.4*gr); gc=mix(gc,gc*vec3(.75,1.25,.8),uDawn);
    col=mix(col,gc*(amb+lt*.8),g*(1.-isBed));
    float dl=length(p-uLampP.xy);
    o=vec4(col*al,al);
  }`;

  const VS_SPR = `#version 300 es
  layout(location=0) in vec2 aP; layout(location=1) in vec2 aT; layout(location=2) in vec4 aC; layout(location=3) in vec2 aM;
  uniform vec2 uCam; uniform vec2 uView; out vec2 t; out vec4 c; out vec2 m; out vec2 s; out vec2 w;
  void main(){ t=aT; c=aC; m=aM; w=aP; vec2 q=(aP-uCam)/uView*2.; gl_Position=vec4(q.x,-q.y,0.,1.); s=gl_Position.xy*.5+.5; }`;
  /* m.x : 灯りの効き（0=自分で光る 1=まわりの灯りに従う） m.y : 加算の割合 */
  const FS_SPR = `#version 300 es
  precision mediump float; in vec2 t; in vec4 c; in vec2 m; in vec2 s; in vec2 w; out vec4 o;
  uniform sampler2D uTex; uniform sampler2D uLight; uniform vec3 uAmb0; uniform vec3 uAmb1; uniform float uUnder;
  float surfY(float x){ float a=(x-1500.)/330.,b=(x-560.)/300.,cc=(x-2950.)/420.; return -150.*exp(-a*a)-70.*exp(-b*b)-60.*exp(-cc*cc)-12.*sin(x/170.)+6.*sin(x/61.); }
  void main(){
    vec4 q=texture(uTex,t); if(q.a<.004&&q.r+q.g+q.b<.004) discard;
    vec3 lt=texture(uLight,s).rgb; { float mm=max(lt.r,max(lt.g,lt.b)); lt/=(1.+mm*.75); } float sky=1.-smoothstep(0.,280.,w.y-surfY(w.x));
    vec3 l=mix(vec3(1.),mix(uAmb1,uAmb0,sky)+lt*1.5,m.x);
    vec4 r=vec4(q.rgb*c.rgb*l,q.a)*c.a; r.a*=1.-m.y; o=r;
  }`;

  const VS_LIT = `#version 300 es
  layout(location=0) in vec2 aP; layout(location=1) in vec3 aQ; layout(location=2) in vec3 aC; uniform vec2 uCam; uniform vec2 uView; out vec3 q; out vec3 c;
  void main(){ q=aQ; c=aC; vec2 z=(aP-uCam)/uView*2.; gl_Position=vec4(z.x,-z.y,0.,1.); }`;
  const FS_LIT = `#version 300 es
  precision highp float; in vec3 q; in vec3 c; out vec4 o; void main(){ float d=length(q.xy); float a=max(0.,1.-d); a=a*a*(1.+1.4*a)*q.z; o=vec4(c*a,1.); }`;

  const FS_BLOOM = `#version 300 es
  precision mediump float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform float uTh;
  void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float g=exp(-float(i*i)/9.); vec3 c=texture(uT,v+uD*float(i)).rgb; if(uTh>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh,uTh+.45,l); } s+=c*g; w+=g; } o=vec4(s/w,1.); }`;
  const FS_POST = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform sampler2D uB1; uniform sampler2D uB2; uniform sampler2D uNoise; uniform float uTime; uniform float uFade; uniform vec3 uFadeC; uniform float uVig; uniform vec3 uGrade; uniform float uFlash;
  void main(){
    vec3 c=texture(uT,v).rgb; c+=texture(uB1,v).rgb*.42+texture(uB2,v).rgb*.55;
    c=c*uGrade; c=1.-exp(-c*1.18); c=pow(c,vec3(.93)); float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,1.14);
    vec2 q=v-.5; c*=1.-uVig*dot(q,q)*1.25; c+=(texture(uNoise,v*vec2(2.5,1.4)+fract(uTime*7.1)).b-.5)*.022;
    c+=uFlash*vec3(1.,.93,.78); c=mix(c,uFadeC,uFade); o=vec4(c,1.);
  }`;

  class GL {
    constructor(canvas) {
      this.canvas = canvas;
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error('WebGL2 が使えません');
      this.hdr = !!gl.getExtension('EXT_color_buffer_float');
      gl.getExtension('OES_texture_float_linear');
      this.pBack = this.prog(VS_FULL, FS_BACK); this.pSoil = this.prog(VS_FULL, FS_SOIL);
      this.pSpr = this.prog(VS_SPR, FS_SPR); this.pLit = this.prog(VS_LIT, FS_LIT);
      this.pBloom = this.prog(VS_FULL, FS_BLOOM); this.pPost = this.prog(VS_FULL, FS_POST);
      this.full = gl.createVertexArray(); gl.bindVertexArray(this.full);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      // スプライト
      this.MAXQ = 6000; this.sv = new Float32Array(this.MAXQ * 4 * 10); this.sn = 0;
      this.vaoS = gl.createVertexArray(); gl.bindVertexArray(this.vaoS);
      this.vbS = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbS); gl.bufferData(gl.ARRAY_BUFFER, this.sv.byteLength, gl.DYNAMIC_DRAW);
      const st = 40; [[0, 2, 0], [1, 2, 8], [2, 4, 16], [3, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); });
      const ix = new Uint16Array(this.MAXQ * 6); for (let i = 0; i < this.MAXQ; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      // 灯り
      this.lv = new Float32Array(9000 * 8); this.ln = 0;
      this.vaoL = gl.createVertexArray(); gl.bindVertexArray(this.vaoL);
      this.vbL = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbL); gl.bufferData(gl.ARRAY_BUFFER, this.lv.byteLength, gl.DYNAMIC_DRAW);
      [[0, 2, 0], [1, 3, 8], [2, 3, 20]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
      gl.bindVertexArray(null);
      this.fieldBuf = new Uint8Array(W.GW * W.GH * 2);
      this.tField = this.tex(W.GW, W.GH, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, null, { mip: true });
      this.tLayer = this.tex(W.GW, W.GH, gl.R8, gl.RED, gl.UNSIGNED_BYTE, null, { near: true });
      this.tNoise = this.noise();
      this.dyn = null;
    }
    prog(vs, fs) {
      const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(o)); return o; };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
      if (vs === VS_FULL) gl.bindAttribLocation(p, 0, 'a');
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    }
    tex(w, h, ifmt, fmt, type, data, o) {
      const gl = this.gl; o = o || {};
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
      const wr = o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, o.near ? gl.NEAREST : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.near ? gl.NEAREST : o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (o.mip && data) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    }
    /* くり返し使えるノイズ：r,g なめらか b 粒 a 石ころ模様 */
    noise() {
      const N = 512, d = new Uint8Array(N * N * 4), rnd = U.rng(77);
      const lat = {};
      const vn = (x, y, f, k) => { const key = f + '_' + k; let L = lat[key]; if (!L) { L = lat[key] = new Float32Array(f * f); for (let i = 0; i < f * f; i++) L[i] = rnd(); } x *= f; y *= f; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (p, q) => L[((q % f + f) % f) * f + ((p % f + f) % f)]; return (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - v) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * v; };
      const C = 14, pts = []; for (let i = 0; i < C * C; i++) pts.push([rnd(), rnd(), rnd()]);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N, v = y / N; let a = 0, b = 0, w = 0;
        for (let o = 0, f = 4, m = 1; o < 5; o++, f *= 2, m *= 0.52) { a += vn(u, v, f, 1) * m; b += vn(u, v, f, 2) * m; w += m; }
        const cx = Math.floor(u * C), cy = Math.floor(v * C); let d1 = 9, r1 = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = pts[((cy + j + C) % C) * C + (cx + i + C) % C]; const dx = (cx + i + q[0]) - u * C, dy = (cy + j + q[1]) - v * C, dd = Math.hypot(dx, dy * 1.25); const rr = 0.16 + q[2] * 0.30; const e = dd / rr; if (e < d1) { d1 = e; r1 = q[2]; } }
        const i = (y * N + x) * 4;
        const st = (z) => U.clamp((z / w - 0.5) * 1.7 + 0.5, 0, 1) * 255;
        d[i] = st(a); d[i + 1] = st(b); d[i + 2] = rnd() * 255; d[i + 3] = r1 > 0.45 ? U.clamp(1.5 - d1 * 0.68, 0, 1) * 255 : U.clamp(vn(u, v, 128, 3), 0, 1) * 170;
      }
      return this.tex(N, N, this.gl.RGBA8, this.gl.RGBA, this.gl.UNSIGNED_BYTE, d, { repeat: true, mip: true });
    }
    canvasTex(cv, old) {
      const gl = this.gl; const t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (!old) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
      return t;
    }
    staticTex(cv) { const gl = this.gl, t = this.canvasTex(cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t; }
    setLayer(g) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tLayer); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W.GW, W.GH, 0, gl.RED, gl.UNSIGNED_BYTE, g.layer); }
    setField(g) {
      const gl = this.gl, f = this.fieldBuf, n = W.GW * W.GH; for (let i = 0; i < n; i++) { f[i * 2] = g.soil[i]; f[i * 2 + 1] = g.bed[i]; }
      gl.bindTexture(gl.TEXTURE_2D, this.tField); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, W.GW, W.GH, 0, gl.RG, gl.UNSIGNED_BYTE, f); gl.generateMipmap(gl.TEXTURE_2D);
    }
    fbo(w, h, hdr) {
      const gl = this.gl; const t = hdr && this.hdr ? this.tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null) : this.tex(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { f, t, w, h };
    }
    resize(w, h) {
      if (this.w === w && this.h === h) return; this.w = w; this.h = h; const gl = this.gl;
      for (const k of ['fS', 'fL', 'b1', 'b1b', 'b2', 'b2b']) if (this[k]) { gl.deleteFramebuffer(this[k].f); gl.deleteTexture(this[k].t); }
      this.fS = this.fbo(w, h, true); const q = (n) => [Math.max(2, Math.ceil(w / n)), Math.max(2, Math.ceil(h / n))];
      this.fL = this.fbo(...q(4), true); this.b1 = this.fbo(...q(4)); this.b1b = this.fbo(...q(4)); this.b2 = this.fbo(...q(12)); this.b2b = this.fbo(...q(12));
    }
    /* ---- 1こま ---- */
    begin(cam) { this.cam = cam; this.ln = 0; this.sn = 0; }
    light(x, y, r, col, a) {
      const c = this.cam; if (x + r < c.x - c.w / 2 || x - r > c.x + c.w / 2 || y + r < c.y - c.h / 2 || y - r > c.y + c.h / 2) return;
      if (this.ln + 6 > 8900) return;
      const P = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; const v = this.lv;
      for (const q of P) { const k = this.ln++ * 8; v[k] = x + q[0] * r; v[k + 1] = y + q[1] * r; v[k + 2] = q[0]; v[k + 3] = q[1]; v[k + 4] = a; v[k + 5] = col[0]; v[k + 6] = col[1]; v[k + 7] = col[2]; }
    }
    /* 影のできる灯り（掘り手のランプ） */
    lamp(x, y, r, col, a, solid) { for (let i = 0; i < 5; i++) { const t = i / 5 * U.TAU; this.lamp1(x + Math.cos(t) * 13, y + Math.sin(t) * 13, r, col, a / 5, solid); } }
    lamp1(x, y, r, col, a, solid) {
      const N = 96, v = this.lv; let px = 0, py = 0, fx = 0, fy = 0, prev = null;
      const ds = this.lampD || (this.lampD = new Float32Array(N));
      for (let i = 0; i < N; i++) { const t = i / N * U.TAU, c = Math.cos(t), s = Math.sin(t); let d = 6; while (d < r && solid(x + c * d, y + s * d) < 128) d += 9; ds[i] = Math.min(r, d + 44); }
      const put = (wx, wy) => { const k = this.ln++ * 8; v[k] = wx; v[k + 1] = wy; v[k + 2] = (wx - x) / r; v[k + 3] = (wy - y) / r; v[k + 4] = a; v[k + 5] = col[0]; v[k + 6] = col[1]; v[k + 7] = col[2]; };
      for (let i = 0; i < N; i++) { const j = (i + 1) % N, t = i / N * U.TAU, u = (i + 1) / N * U.TAU; put(x, y); put(x + Math.cos(t) * ds[i], y + Math.sin(t) * ds[i]); put(x + Math.cos(u) * ds[j], y + Math.sin(u) * ds[j]); }
    }
    flushLights() {
      const gl = this.gl, c = this.cam;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fL.f); gl.viewport(0, 0, this.fL.w, this.fL.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(this.pLit.p);
      gl.uniform2f(this.pLit.u.uCam, c.x, c.y); gl.uniform2f(this.pLit.u.uView, c.w, c.h);
      gl.bindVertexArray(this.vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbL); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lv, 0, this.ln * 8); gl.drawArrays(gl.TRIANGLES, 0, this.ln);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fS.f); gl.viewport(0, 0, this.w, this.h);
    }
    bind(i, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(gl.TEXTURE0); }
    world(P, env) {
      const gl = this.gl, u = P.u, c = this.cam; gl.useProgram(P.p);
      gl.uniform2f(u.uCam, c.x, c.y); gl.uniform2f(u.uView, c.w, c.h); gl.uniform1f(u.uTime, env.time); gl.uniform1f(u.uWind, env.wind); gl.uniform1f(u.uDawn, env.dawn);
      this.bind(0, this.tField); this.bind(1, this.tNoise); this.bind(2, this.fL.t); this.bind(3, this.tLayer);
      gl.uniform1i(u.uField, 0); gl.uniform1i(u.uNoise, 1); gl.uniform1i(u.uLight, 2); gl.uniform1i(u.uLayer, 3);
      if (u.uLampP) gl.uniform3f(u.uLampP, env.lx, env.ly, 0);
      gl.bindVertexArray(this.full); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    back(env) { this.gl.disable(this.gl.BLEND); this.env = env; this.world(this.pBack, env); }
    soil(env) { const gl = this.gl; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.world(this.pSoil, env); }
    /* 絵を1枚。uv=[u0,v0,u1,v1] 中心x,y 幅w高さh 角度 色 灯りの効き 加算 */
    quad(uv, x, y, w, h, ang, r, g, b, a, lit, add, fx, fy) {
      const cm = this.cam, R = Math.abs(w) + Math.abs(h);
      if (x + R < cm.x - cm.w / 2 || x - R > cm.x + cm.w / 2 || y + R < cm.y - cm.h / 2 || y - R > cm.y + cm.h / 2) return;
      if (this.sn >= this.MAXQ) return;
      const c = Math.cos(ang), s = Math.sin(ang), ox = (fx === undefined ? 0.5 : fx) * w, oy = (fy === undefined ? 0.5 : fy) * h; const v = this.sv; let k = this.sn++ * 40;
      const X = [-ox, w - ox, w - ox, -ox], Y = [-oy, -oy, h - oy, h - oy], Uu = [uv[0], uv[2], uv[2], uv[0]], V = [uv[1], uv[1], uv[3], uv[3]];
      for (let i = 0; i < 4; i++) { v[k] = x + X[i] * c - Y[i] * s; v[k + 1] = y + X[i] * s + Y[i] * c; v[k + 2] = Uu[i]; v[k + 3] = V[i]; v[k + 4] = r; v[k + 5] = g; v[k + 6] = b; v[k + 7] = a; v[k + 8] = lit; v[k + 9] = add; k += 10; }
    }
    /* 帯（しっぽ・風など）：4点と色 */
    poly(uv, p, r, g, b, a, a2, lit, add) {
      if (this.sn >= this.MAXQ) return; const v = this.sv; let k = this.sn++ * 40; const Uu = [uv[0], uv[2], uv[2], uv[0]], V = [uv[1], uv[1], uv[3], uv[3]];
      for (let i = 0; i < 4; i++) { v[k] = p[i * 2]; v[k + 1] = p[i * 2 + 1]; v[k + 2] = Uu[i]; v[k + 3] = V[i]; v[k + 4] = r; v[k + 5] = g; v[k + 6] = b; v[k + 7] = i === 0 || i === 3 ? a : a2; v[k + 8] = lit; v[k + 9] = add; k += 10; }
    }
    sprites(tex) {
      if (!this.sn) return; const gl = this.gl, P = this.pSpr, c = this.cam, e = this.env;
      gl.useProgram(P.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(P.u.uCam, c.x, c.y); gl.uniform2f(P.u.uView, c.w, c.h); this.bind(0, tex); this.bind(1, this.fL.t); gl.uniform1i(P.u.uTex, 0); gl.uniform1i(P.u.uLight, 1);
      const D = e.dawn; gl.uniform3f(P.u.uAmb0, 1.0 + 0.05 * D, 0.80 + 0.24 * D, 0.70 + 0.30 * D); gl.uniform3f(P.u.uAmb1, 0.40, 0.41, 0.52);
      gl.bindVertexArray(this.vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbS); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sv, 0, this.sn * 40);
      gl.drawElements(gl.TRIANGLES, this.sn * 6, gl.UNSIGNED_SHORT, 0); this.sn = 0;
    }
    post(o) {
      const gl = this.gl; gl.disable(gl.BLEND); gl.bindVertexArray(this.full);
      const blur = (src, dst, dx, dy, th) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h); gl.useProgram(this.pBloom.p); this.bind(0, src.t); gl.uniform1i(this.pBloom.u.uT, 0); gl.uniform2f(this.pBloom.u.uD, dx, dy); gl.uniform1f(this.pBloom.u.uTh, th); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      blur(this.fS, this.b1b, 1.2 / this.b1.w, 0, 0.92); blur(this.b1b, this.b1, 0, 1.2 / this.b1.h, 0);
      blur(this.b1, this.b2b, 1.4 / this.b2.w, 0, 0); blur(this.b2b, this.b2, 0, 1.4 / this.b2.h, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); const P = this.pPost; gl.useProgram(P.p);
      this.bind(0, this.fS.t); this.bind(1, this.b1.t); this.bind(2, this.b2.t); this.bind(3, this.tNoise); gl.uniform1i(P.u.uT, 0); gl.uniform1i(P.u.uB1, 1); gl.uniform1i(P.u.uB2, 2); gl.uniform1i(P.u.uNoise, 3);
      gl.uniform1f(P.u.uTime, o.time); gl.uniform1f(P.u.uFade, o.fade || 0); gl.uniform3fv(P.u.uFadeC, o.fadeC || [0, 0, 0]); gl.uniform1f(P.u.uVig, o.vig); gl.uniform3fv(P.u.uGrade, o.grade || [1, 1, 1]); gl.uniform1f(P.u.uFlash, o.flash || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  HO.GL = GL;
})(window);
