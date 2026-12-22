/* 名残火 NAGORIBI — three.js r172 (MIT) を含む。元のソースは src/ */
(()=>{var Va="172";var Bh=0,Jl=1,kh=2;var Kl=1,Ga=2,Dn=3,wn=0,ke=1,Fe=2,Jn=0,Ci=1,zi=2,Ql=3,jl=4,dr=5,ci=100,Fh=101,zh=102,Hh=103,Vh=104,Wa=200,ms=201,Gh=202,Wh=203,oa=204,Pi=205,qh=206,Xh=207,Yh=208,Zh=209,$h=210,Jh=211,Kh=212,Qh=213,jh=214,qa=0,Xa=1,Ya=2,Ii=3,Za=4,$a=5,Ja=6,Ka=7,tc=0,tu=1,eu=2,Kn=0,nu=1,iu=2,su=3,ru=4,au=5,ou=6,lu=7,zl="attached",cu="detached",ec=300,Hi=301,Vi=302,Qa=303,ja=304,pr=306,la=1e3,li=1001,ca=1002,Qe=1003,hu=1004;var mr=1005;var je=1006,to=1007;var Un=1008;var Nn=1009,nc=1010,ic=1011,gs=1012,eo=1013,pi=1014,vn=1015,mi=1016,no=1017,io=1018,Gi=1020,sc=35902,rc=1021,ac=1022,an=1023,oc=1024,lc=1025,Ri=1026,Li=1027,so=1028,ro=1029,cc=1030,ao=1031;var oo=1033,gr=33776,vr=33777,xr=33778,_r=33779,lo=35840,co=35841,ho=35842,uo=35843,fo=36196,po=37492,mo=37496,go=37808,vo=37809,xo=37810,_o=37811,yo=37812,Mo=37813,bo=37814,So=37815,wo=37816,To=37817,Eo=37818,Ao=37819,Ro=37820,Co=37821,yr=36492,Po=36494,Io=36495,hc=36283,Lo=36284,Do=36285,Uo=36286;var zs=2300,ha=2301,aa=2302,Hl=2400,Vl=2401,Gl=2402;var uu=3200,fu=3201;var du=0,pu=1,Rn="",rn="srgb",Wn="srgb-linear",Hs="linear",ue="srgb";var Ai=7680;var Wl=519,mu=512,gu=513,vu=514,uc=515,xu=516,_u=517,yu=518,Mu=519,ql=35044,Qn=35048;var fc="300 es",Ln=2e3,Vs=2001,qn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let i=this._listeners[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},Ge=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ul=Math.PI/180,ua=180/Math.PI;function vs(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ge[s&255]+Ge[s>>8&255]+Ge[s>>16&255]+Ge[s>>24&255]+"-"+Ge[t&255]+Ge[t>>8&255]+"-"+Ge[t>>16&15|64]+Ge[t>>24&255]+"-"+Ge[e&63|128]+Ge[e>>8&255]+"-"+Ge[e>>16&255]+Ge[e>>24&255]+Ge[n&255]+Ge[n>>8&255]+Ge[n>>16&255]+Ge[n>>24&255]).toLowerCase()}function qt(s,t,e){return Math.max(t,Math.min(e,s))}function Nf(s,t){return(s%t+t)%t}function fl(s,t,e){return(1-e)*s+e*t}function Ps(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Ke(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var xt=class s{constructor(t=0,e=0){s.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Dt=class s{constructor(t,e,n,i,r,a,o,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],m=n[8],v=i[0],g=i[3],p=i[6],b=i[1],_=i[4],x=i[7],E=i[2],T=i[5],R=i[8];return r[0]=a*v+o*b+l*E,r[3]=a*g+o*_+l*T,r[6]=a*p+o*x+l*R,r[1]=c*v+h*b+u*E,r[4]=c*g+h*_+u*T,r[7]=c*p+h*x+u*R,r[2]=f*v+d*b+m*E,r[5]=f*g+d*_+m*T,r[8]=f*p+d*x+m*R,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,m=e*u+n*f+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return t[0]=u*v,t[1]=(i*c-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=f*v,t[4]=(h*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(dl.makeScale(t,e)),this}rotate(t){return this.premultiply(dl.makeRotation(-t)),this}translate(t,e){return this.premultiply(dl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},dl=new Dt;function dc(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Gs(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function bu(){let s=Gs("canvas");return s.style.display="block",s}var ih={};function Wi(s){s in ih||(ih[s]=!0,console.warn(s))}function Su(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function wu(s){let t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Tu(s){let t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var sh=new Dt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),rh=new Dt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Of(){let s={enabled:!0,workingColorSpace:Wn,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ue&&(i.r=Gn(i.r),i.g=Gn(i.g),i.b=Gn(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ue&&(i.r=us(i.r),i.g=us(i.g),i.b=us(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Rn?Hs:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Wn]:{primaries:t,whitePoint:n,transfer:Hs,toXYZ:sh,fromXYZ:rh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:t,whitePoint:n,transfer:ue,toXYZ:sh,fromXYZ:rh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),s}var ne=Of();function Gn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function us(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Qi,fa=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Qi===void 0&&(Qi=Gs("canvas")),Qi.width=t.width,Qi.height=t.height;let n=Qi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Qi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gs("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Gn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Gn(e[n]/255)*255):e[n]=Gn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Bf=0,Ws=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Bf++}),this.uuid=vs(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(pl(i[a].image)):r.push(pl(i[a]))}else r=pl(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function pl(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?fa.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var kf=0,$e=class s extends qn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=li,i=li,r=je,a=Un,o=an,l=Nn,c=s.DEFAULT_ANISOTROPY,h=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kf++}),this.uuid=vs(),this.name="",this.source=new Ws(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Dt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ec)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case la:t.x=t.x-Math.floor(t.x);break;case li:t.x=t.x<0?0:1;break;case ca:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case la:t.y=t.y-Math.floor(t.y);break;case li:t.y=t.y<0?0:1;break;case ca:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};$e.DEFAULT_IMAGE=null;$e.DEFAULT_MAPPING=ec;$e.DEFAULT_ANISOTROPY=1;var se=class s{constructor(t=0,e=0,n=0,i=1){s.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(c+1)/2,x=(d+1)/2,E=(p+1)/2,T=(h+f)/4,R=(u+v)/4,C=(m+g)/4;return _>x&&_>E?_<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(_),i=T/n,r=R/n):x>E?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=T/i,r=C/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=R/r,i=C/r),this.set(n,i,r,e),this}let b=Math.sqrt((g-m)*(g-m)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(b)<.001&&(b=1),this.x=(g-m)/b,this.y=(u-v)/b,this.z=(f-h)/b,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this.w=qt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this.w=qt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},da=class extends qn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new se(0,0,t,e),this.scissorTest=!1,this.viewport=new se(0,0,t,e);let i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:je,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new $e(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let e=Object.assign({},t.texture.image);return this.texture.source=new Ws(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},dn=class extends da{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},qs=class extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var pa=class extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Qe,this.minFilter=Qe,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Tn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=r[a+0],d=r[a+1],m=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=v;return}if(u!==v||l!==f||c!==d||h!==m){let g=1-o,p=l*f+c*d+h*m+u*v,b=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let E=Math.sqrt(_),T=Math.atan2(E,p*b);g=Math.sin(g*T)/E,o=Math.sin(o*T)/E}let x=o*b;if(l=l*g+f*x,c=c*g+d*x,h=h*g+m*x,u=u*g+v*x,g===1-o){let E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],f=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*d-c*f,t[e+1]=l*m+h*f+c*u-o*d,t[e+2]=c*m+h*d+o*f-l*u,t[e+3]=h*m-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),f=l(n/2),d=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"YZX":this._x=f*h*u+c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u-f*d*m;break;case"XZY":this._x=f*h*u-c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>u){let d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(qt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,a=this._w,o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-e;return this._w=d*a+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class s{constructor(t=0,e=0,n=0){s.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ah.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ah.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ml.copy(this).projectOnVector(t),this.sub(ml)}reflect(t){return this.sub(ml.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ml=new L,ah=new Tn,En=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Mn):Mn.fromBufferAttribute(r,a),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Nr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Nr.copy(n.boundingBox)),Nr.applyMatrix4(t.matrixWorld),this.union(Nr)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Is),Or.subVectors(this.max,Is),ji.subVectors(t.a,Is),ts.subVectors(t.b,Is),es.subVectors(t.c,Is),ei.subVectors(ts,ji),ni.subVectors(es,ts),Si.subVectors(ji,es);let e=[0,-ei.z,ei.y,0,-ni.z,ni.y,0,-Si.z,Si.y,ei.z,0,-ei.x,ni.z,0,-ni.x,Si.z,0,-Si.x,-ei.y,ei.x,0,-ni.y,ni.x,0,-Si.y,Si.x,0];return!gl(e,ji,ts,es,Or)||(e=[1,0,0,0,1,0,0,0,1],!gl(e,ji,ts,es,Or))?!1:(Br.crossVectors(ei,ni),e=[Br.x,Br.y,Br.z],gl(e,ji,ts,es,Or))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},kn=[new L,new L,new L,new L,new L,new L,new L,new L],Mn=new L,Nr=new En,ji=new L,ts=new L,es=new L,ei=new L,ni=new L,Si=new L,Is=new L,Or=new L,Br=new L,wi=new L;function gl(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){wi.fromArray(s,r);let o=i.x*Math.abs(wi.x)+i.y*Math.abs(wi.y)+i.z*Math.abs(wi.z),l=t.dot(wi),c=e.dot(wi),h=n.dot(wi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ff=new En,Ls=new L,vl=new L,tn=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Ff.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ls.subVectors(t,this.center);let e=Ls.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(Ls,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(vl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ls.copy(t.center).add(vl)),this.expandByPoint(Ls.copy(t.center).sub(vl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Fn=new L,xl=new L,kr=new L,ii=new L,_l=new L,Fr=new L,yl=new L,Di=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Fn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Fn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Fn.copy(this.origin).addScaledVector(this.direction,e),Fn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){xl.copy(t).add(e).multiplyScalar(.5),kr.copy(e).sub(t).normalize(),ii.copy(this.origin).sub(xl);let r=t.distanceTo(e)*.5,a=-this.direction.dot(kr),o=ii.dot(this.direction),l=-ii.dot(kr),c=ii.lengthSq(),h=Math.abs(1-a*a),u,f,d,m;if(h>0)if(u=a*l-o,f=a*o-l,m=r*h,u>=0)if(f>=-m)if(f<=m){let v=1/h;u*=v,f*=v,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-m?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=m?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(xl).addScaledVector(kr,f),d}intersectSphere(t,e){Fn.subVectors(t.center,this.origin);let n=Fn.dot(this.direction),i=Fn.dot(Fn)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Fn)!==null}intersectTriangle(t,e,n,i,r){_l.subVectors(e,t),Fr.subVectors(n,t),yl.crossVectors(_l,Fr);let a=this.direction.dot(yl),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ii.subVectors(this.origin,t);let l=o*this.direction.dot(Fr.crossVectors(ii,Fr));if(l<0)return null;let c=o*this.direction.dot(_l.cross(ii));if(c<0||l+c>a)return null;let h=-o*ii.dot(yl);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Bt=class s{constructor(t,e,n,i,r,a,o,l,c,h,u,f,d,m,v,g){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,f,d,m,v,g)}set(t,e,n,i,r,a,o,l,c,h,u,f,d,m,v,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/ns.setFromMatrixColumn(t,0).length(),r=1/ns.setFromMatrixColumn(t,1).length(),a=1/ns.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=a*h,d=a*u,m=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+m*c,e[5]=f-v*c,e[9]=-o*l,e[2]=v-f*c,e[6]=m+d*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,m=c*h,v=c*u;e[0]=f+v*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-m,e[6]=v+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,m=c*h,v=c*u;e[0]=f-v*o,e[4]=-a*u,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*h,e[9]=v-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,d=a*u,m=o*h,v=o*u;e[0]=l*h,e[4]=m*c-d,e[8]=f*c+v,e[1]=l*u,e[5]=v*c+f,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,d=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=v-f*u,e[8]=m*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+m,e[10]=f-v*u}else if(t.order==="XZY"){let f=a*l,d=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+v,e[5]=a*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=o*h,e[10]=v*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(zf,t,Hf)}lookAt(t,e,n){let i=this.elements;return nn.subVectors(t,e),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),si.crossVectors(n,nn),si.lengthSq()===0&&(Math.abs(n.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),si.crossVectors(n,nn)),si.normalize(),zr.crossVectors(nn,si),i[0]=si.x,i[4]=zr.x,i[8]=nn.x,i[1]=si.y,i[5]=zr.y,i[9]=nn.y,i[2]=si.z,i[6]=zr.z,i[10]=nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],m=n[2],v=n[6],g=n[10],p=n[14],b=n[3],_=n[7],x=n[11],E=n[15],T=i[0],R=i[4],C=i[8],S=i[12],y=i[1],I=i[5],P=i[9],D=i[13],B=i[2],V=i[6],F=i[10],q=i[14],z=i[3],tt=i[7],ht=i[11],Mt=i[15];return r[0]=a*T+o*y+l*B+c*z,r[4]=a*R+o*I+l*V+c*tt,r[8]=a*C+o*P+l*F+c*ht,r[12]=a*S+o*D+l*q+c*Mt,r[1]=h*T+u*y+f*B+d*z,r[5]=h*R+u*I+f*V+d*tt,r[9]=h*C+u*P+f*F+d*ht,r[13]=h*S+u*D+f*q+d*Mt,r[2]=m*T+v*y+g*B+p*z,r[6]=m*R+v*I+g*V+p*tt,r[10]=m*C+v*P+g*F+p*ht,r[14]=m*S+v*D+g*q+p*Mt,r[3]=b*T+_*y+x*B+E*z,r[7]=b*R+_*I+x*V+E*tt,r[11]=b*C+_*P+x*F+E*ht,r[15]=b*S+_*D+x*q+E*Mt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],m=t[3],v=t[7],g=t[11],p=t[15];return m*(+r*l*u-i*c*u-r*o*f+n*c*f+i*o*d-n*l*d)+v*(+e*l*d-e*c*f+r*a*f-i*a*d+i*c*h-r*l*h)+g*(+e*c*u-e*o*d-r*a*u+n*a*d+r*o*h-n*c*h)+p*(-i*o*h-e*l*u+e*o*f+i*a*u-n*a*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],m=t[12],v=t[13],g=t[14],p=t[15],b=u*g*c-v*f*c+v*l*d-o*g*d-u*l*p+o*f*p,_=m*f*c-h*g*c-m*l*d+a*g*d+h*l*p-a*f*p,x=h*v*c-m*u*c+m*o*d-a*v*d-h*o*p+a*u*p,E=m*u*l-h*v*l-m*o*f+a*v*f+h*o*g-a*u*g,T=e*b+n*_+i*x+r*E;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/T;return t[0]=b*R,t[1]=(v*f*r-u*g*r-v*i*d+n*g*d+u*i*p-n*f*p)*R,t[2]=(o*g*r-v*l*r+v*i*c-n*g*c-o*i*p+n*l*p)*R,t[3]=(u*l*r-o*f*r-u*i*c+n*f*c+o*i*d-n*l*d)*R,t[4]=_*R,t[5]=(h*g*r-m*f*r+m*i*d-e*g*d-h*i*p+e*f*p)*R,t[6]=(m*l*r-a*g*r-m*i*c+e*g*c+a*i*p-e*l*p)*R,t[7]=(a*f*r-h*l*r+h*i*c-e*f*c-a*i*d+e*l*d)*R,t[8]=x*R,t[9]=(m*u*r-h*v*r-m*n*d+e*v*d+h*n*p-e*u*p)*R,t[10]=(a*v*r-m*o*r+m*n*c-e*v*c-a*n*p+e*o*p)*R,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*d-e*o*d)*R,t[12]=E*R,t[13]=(h*v*i-m*u*i+m*n*f-e*v*f-h*n*g+e*u*g)*R,t[14]=(m*o*i-a*v*i-m*n*l+e*v*l+a*n*g-e*o*g)*R,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*f+e*o*f)*R,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,m=r*u,v=a*h,g=a*u,p=o*u,b=l*c,_=l*h,x=l*u,E=n.x,T=n.y,R=n.z;return i[0]=(1-(v+p))*E,i[1]=(d+x)*E,i[2]=(m-_)*E,i[3]=0,i[4]=(d-x)*T,i[5]=(1-(f+p))*T,i[6]=(g+b)*T,i[7]=0,i[8]=(m+_)*R,i[9]=(g-b)*R,i[10]=(1-(f+v))*R,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=ns.set(i[0],i[1],i[2]).length(),a=ns.set(i[4],i[5],i[6]).length(),o=ns.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],bn.copy(this);let c=1/r,h=1/a,u=1/o;return bn.elements[0]*=c,bn.elements[1]*=c,bn.elements[2]*=c,bn.elements[4]*=h,bn.elements[5]*=h,bn.elements[6]*=h,bn.elements[8]*=u,bn.elements[9]*=u,bn.elements[10]*=u,e.setFromRotationMatrix(bn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Ln){let l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i),d,m;if(o===Ln)d=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===Vs)d=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Ln){let l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(a-r),f=(e+t)*c,d=(n+i)*h,m,v;if(o===Ln)m=(a+r)*u,v=-2*u;else if(o===Vs)m=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=v,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ns=new L,bn=new Bt,zf=new L(0,0,0),Hf=new L(1,1,1),si=new L,zr=new L,nn=new L,oh=new Bt,lh=new Tn,pn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(qt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-qt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(qt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-qt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(qt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return oh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(oh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return lh.setFromEuler(this),this.setFromQuaternion(lh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};pn.DEFAULT_ORDER="XYZ";var Xs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Vf=0,ch=new L,is=new Tn,zn=new Bt,Hr=new L,Ds=new L,Gf=new L,Wf=new Tn,hh=new L(1,0,0),uh=new L(0,1,0),fh=new L(0,0,1),dh={type:"added"},qf={type:"removed"},ss={type:"childadded",child:null},Ml={type:"childremoved",child:null},Oe=class s extends qn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Vf++}),this.uuid=vs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new L,e=new pn,n=new Tn,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Bt},normalMatrix:{value:new Dt}}),this.matrix=new Bt,this.matrixWorld=new Bt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Xs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return is.setFromAxisAngle(t,e),this.quaternion.multiply(is),this}rotateOnWorldAxis(t,e){return is.setFromAxisAngle(t,e),this.quaternion.premultiply(is),this}rotateX(t){return this.rotateOnAxis(hh,t)}rotateY(t){return this.rotateOnAxis(uh,t)}rotateZ(t){return this.rotateOnAxis(fh,t)}translateOnAxis(t,e){return ch.copy(t).applyQuaternion(this.quaternion),this.position.add(ch.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(hh,t)}translateY(t){return this.translateOnAxis(uh,t)}translateZ(t){return this.translateOnAxis(fh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(zn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Hr.copy(t):Hr.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Ds.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zn.lookAt(Ds,Hr,this.up):zn.lookAt(Hr,Ds,this.up),this.quaternion.setFromRotationMatrix(zn),i&&(zn.extractRotation(i.matrixWorld),is.setFromRotationMatrix(zn),this.quaternion.premultiply(is.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(dh),ss.child=t,this.dispatchEvent(ss),ss.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qf),Ml.child=t,this.dispatchEvent(Ml),Ml.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),zn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),zn.multiply(t.parent.matrixWorld)),t.applyMatrix4(zn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(dh),ss.child=t,this.dispatchEvent(ss),ss.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,t,Gf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ds,Wf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};Oe.DEFAULT_UP=new L(0,1,0);Oe.DEFAULT_MATRIX_AUTO_UPDATE=!0;Oe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Sn=new L,Hn=new L,bl=new L,Vn=new L,rs=new L,as=new L,ph=new L,Sl=new L,wl=new L,Tl=new L,El=new se,Al=new se,Rl=new se,oi=class s{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Sn.subVectors(t,e),i.cross(Sn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Sn.subVectors(i,e),Hn.subVectors(n,e),bl.subVectors(t,e);let a=Sn.dot(Sn),o=Sn.dot(Hn),l=Sn.dot(bl),c=Hn.dot(Hn),h=Hn.dot(bl),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,m=(a*h-o*l)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Vn)===null?!1:Vn.x>=0&&Vn.y>=0&&Vn.x+Vn.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Vn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Vn.x),l.addScaledVector(a,Vn.y),l.addScaledVector(o,Vn.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return El.setScalar(0),Al.setScalar(0),Rl.setScalar(0),El.fromBufferAttribute(t,e),Al.fromBufferAttribute(t,n),Rl.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(El,r.x),a.addScaledVector(Al,r.y),a.addScaledVector(Rl,r.z),a}static isFrontFacing(t,e,n,i){return Sn.subVectors(n,e),Hn.subVectors(t,e),Sn.cross(Hn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Sn.subVectors(this.c,this.b),Hn.subVectors(this.a,this.b),Sn.cross(Hn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;rs.subVectors(i,n),as.subVectors(r,n),Sl.subVectors(t,n);let l=rs.dot(Sl),c=as.dot(Sl);if(l<=0&&c<=0)return e.copy(n);wl.subVectors(t,i);let h=rs.dot(wl),u=as.dot(wl);if(h>=0&&u<=h)return e.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(rs,a);Tl.subVectors(t,r);let d=rs.dot(Tl),m=as.dot(Tl);if(m>=0&&d<=m)return e.copy(r);let v=d*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(as,o);let g=h*m-d*u;if(g<=0&&u-h>=0&&d-m>=0)return ph.subVectors(r,i),o=(u-h)/(u-h+(d-m)),e.copy(i).addScaledVector(ph,o);let p=1/(g+v+f);return a=v*p,o=f*p,e.copy(n).addScaledVector(rs,a).addScaledVector(as,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Eu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ri={h:0,s:0,l:0},Vr={h:0,s:0,l:0};function Cl(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Ct=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=rn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=ne.workingColorSpace){if(t=Nf(t,1),e=qt(e,0,1),n=qt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Cl(a,r,t+1/3),this.g=Cl(a,r,t),this.b=Cl(a,r,t-1/3)}return ne.toWorkingColorSpace(this,i),this}setStyle(t,e=rn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=rn){let n=Eu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Gn(t.r),this.g=Gn(t.g),this.b=Gn(t.b),this}copyLinearToSRGB(t){return this.r=us(t.r),this.g=us(t.g),this.b=us(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=rn){return ne.fromWorkingColorSpace(We.copy(this),t),Math.round(qt(We.r*255,0,255))*65536+Math.round(qt(We.g*255,0,255))*256+Math.round(qt(We.b*255,0,255))}getHexString(t=rn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(We.copy(this),e);let n=We.r,i=We.g,r=We.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(We.copy(this),e),t.r=We.r,t.g=We.g,t.b=We.b,t}getStyle(t=rn){ne.fromWorkingColorSpace(We.copy(this),t);let e=We.r,n=We.g,i=We.b;return t!==rn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ri),this.setHSL(ri.h+t,ri.s+e,ri.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ri),t.getHSL(Vr);let n=fl(ri.h,Vr.h,e),i=fl(ri.s,Vr.s,e),r=fl(ri.l,Vr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},We=new Ct;Ct.NAMES=Eu;var Xf=0,Xn=class extends qn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xf++}),this.uuid=vs(),this.name="",this.type="Material",this.blending=Ci,this.side=wn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=oa,this.blendDst=Pi,this.blendEquation=ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=Ii,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Wl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ai,this.stencilZFail=Ai,this.stencilZPass=Ai,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ci&&(n.blending=this.blending),this.side!==wn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==oa&&(n.blendSrc=this.blendSrc),this.blendDst!==Pi&&(n.blendDst=this.blendDst),this.blendEquation!==ci&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ii&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Wl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ai&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ai&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ai&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Ys=class extends Xn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new pn,this.combine=tc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ce=new L,Gr=new xt,Kt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ql,this.updateRanges=[],this.gpuType=vn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Gr.fromBufferAttribute(this,e),Gr.applyMatrix3(t),this.setXY(e,Gr.x,Gr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.applyMatrix3(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.applyMatrix4(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.applyNormalMatrix(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ce.fromBufferAttribute(this,e),Ce.transformDirection(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Ps(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ke(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Ps(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ke(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Ps(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ke(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Ps(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ke(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Ps(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ke(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ke(e,this.array),n=Ke(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Ke(e,this.array),n=Ke(n,this.array),i=Ke(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Ke(e,this.array),n=Ke(n,this.array),i=Ke(i,this.array),r=Ke(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ql&&(t.usage=this.usage),t}};var Zs=class extends Kt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var $s=class extends Kt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Yt=class extends Kt{constructor(t,e,n){super(new Float32Array(t),e,n)}},Yf=0,fn=new Bt,Pl=new Oe,os=new L,sn=new En,Us=new En,Ne=new L,ge=class s extends qn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Yf++}),this.uuid=vs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(dc(t)?$s:Zs)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Dt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return fn.makeRotationFromQuaternion(t),this.applyMatrix4(fn),this}rotateX(t){return fn.makeRotationX(t),this.applyMatrix4(fn),this}rotateY(t){return fn.makeRotationY(t),this.applyMatrix4(fn),this}rotateZ(t){return fn.makeRotationZ(t),this.applyMatrix4(fn),this}translate(t,e,n){return fn.makeTranslation(t,e,n),this.applyMatrix4(fn),this}scale(t,e,n){return fn.makeScale(t,e,n),this.applyMatrix4(fn),this}lookAt(t){return Pl.lookAt(t),Pl.updateMatrix(),this.applyMatrix4(Pl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(os).negate(),this.translate(os.x,os.y,os.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Yt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new En);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ne.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(Ne),Ne.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(Ne)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new tn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(sn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Us.setFromBufferAttribute(o),this.morphTargetsRelative?(Ne.addVectors(sn.min,Us.min),sn.expandByPoint(Ne),Ne.addVectors(sn.max,Us.max),sn.expandByPoint(Ne)):(sn.expandByPoint(Us.min),sn.expandByPoint(Us.max))}sn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ne.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ne));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ne.fromBufferAttribute(o,c),l&&(os.fromBufferAttribute(t,c),Ne.add(os)),i=Math.max(i,n.distanceToSquared(Ne))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Kt(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let C=0;C<n.count;C++)o[C]=new L,l[C]=new L;let c=new L,h=new L,u=new L,f=new xt,d=new xt,m=new xt,v=new L,g=new L;function p(C,S,y){c.fromBufferAttribute(n,C),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,y),f.fromBufferAttribute(r,C),d.fromBufferAttribute(r,S),m.fromBufferAttribute(r,y),h.sub(c),u.sub(c),d.sub(f),m.sub(f);let I=1/(d.x*m.y-m.x*d.y);isFinite(I)&&(v.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(I),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(I),o[C].add(v),o[S].add(v),o[y].add(v),l[C].add(g),l[S].add(g),l[y].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let C=0,S=b.length;C<S;++C){let y=b[C],I=y.start,P=y.count;for(let D=I,B=I+P;D<B;D+=3)p(t.getX(D+0),t.getX(D+1),t.getX(D+2))}let _=new L,x=new L,E=new L,T=new L;function R(C){E.fromBufferAttribute(i,C),T.copy(E);let S=o[C];_.copy(S),_.sub(E.multiplyScalar(E.dot(S))).normalize(),x.crossVectors(T,S);let I=x.dot(l[C])<0?-1:1;a.setXYZW(C,_.x,_.y,_.z,I)}for(let C=0,S=b.length;C<S;++C){let y=b[C],I=y.start,P=y.count;for(let D=I,B=I+P;D<B;D+=3)R(t.getX(D+0)),R(t.getX(D+1)),R(t.getX(D+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Kt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let f=0,d=t.count;f<d;f+=3){let m=t.getX(f+0),v=t.getX(f+1),g=t.getX(f+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ne.fromBufferAttribute(t,e),Ne.normalize(),t.setXYZ(e,Ne.x,Ne.y,Ne.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let p=0;p<h;p++)f[m++]=c[d++]}return new Kt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},mh=new Bt,Ti=new Di,Wr=new tn,gh=new L,qr=new L,Xr=new L,Yr=new L,Il=new L,Zr=new L,vh=new L,$r=new L,fe=class extends Oe{constructor(t=new ge,e=new Ys){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(r&&o){Zr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=o[l],u=r[l];h!==0&&(Il.fromBufferAttribute(u,t),a?Zr.addScaledVector(Il,h):Zr.addScaledVector(Il.sub(e),h))}e.add(Zr)}return e}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Wr.copy(n.boundingSphere),Wr.applyMatrix4(r),Ti.copy(t.ray).recast(t.near),!(Wr.containsPoint(Ti.origin)===!1&&(Ti.intersectSphere(Wr,gh)===null||Ti.origin.distanceToSquared(gh)>(t.far-t.near)**2))&&(mh.copy(r).invert(),Ti.copy(t.ray).applyMatrix4(mh),!(n.boundingBox!==null&&Ti.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ti)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let g=f[m],p=a[g.materialIndex],b=Math.max(g.start,d.start),_=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let x=b,E=_;x<E;x+=3){let T=o.getX(x),R=o.getX(x+1),C=o.getX(x+2);i=Jr(this,p,t,n,c,h,u,T,R,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let g=m,p=v;g<p;g+=3){let b=o.getX(g),_=o.getX(g+1),x=o.getX(g+2);i=Jr(this,a,t,n,c,h,u,b,_,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let g=f[m],p=a[g.materialIndex],b=Math.max(g.start,d.start),_=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let x=b,E=_;x<E;x+=3){let T=x,R=x+1,C=x+2;i=Jr(this,p,t,n,c,h,u,T,R,C),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let g=m,p=v;g<p;g+=3){let b=g,_=g+1,x=g+2;i=Jr(this,a,t,n,c,h,u,b,_,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Zf(s,t,e,n,i,r,a,o){let l;if(t.side===ke?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===wn,o),l===null)return null;$r.copy(o),$r.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo($r);return c<e.near||c>e.far?null:{distance:c,point:$r.clone(),object:s}}function Jr(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,qr),s.getVertexPosition(l,Xr),s.getVertexPosition(c,Yr);let h=Zf(s,t,e,n,qr,Xr,Yr,vh);if(h){let u=new L;oi.getBarycoord(vh,qr,Xr,Yr,u),i&&(h.uv=oi.getInterpolatedAttribute(i,o,l,c,u,new xt)),r&&(h.uv1=oi.getInterpolatedAttribute(r,o,l,c,u,new xt)),a&&(h.normal=oi.getInterpolatedAttribute(a,o,l,c,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new L,materialIndex:0};oi.getNormal(qr,Xr,Yr,f.normal),h.face=f,h.barycoord=u}return h}var hi=class s extends ge{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Yt(c,3)),this.setAttribute("normal",new Yt(h,3)),this.setAttribute("uv",new Yt(u,2));function m(v,g,p,b,_,x,E,T,R,C,S){let y=x/R,I=E/C,P=x/2,D=E/2,B=T/2,V=R+1,F=C+1,q=0,z=0,tt=new L;for(let ht=0;ht<F;ht++){let Mt=ht*I-D;for(let Wt=0;Wt<V;Wt++){let ae=Wt*y-P;tt[v]=ae*b,tt[g]=Mt*_,tt[p]=B,c.push(tt.x,tt.y,tt.z),tt[v]=0,tt[g]=0,tt[p]=T>0?1:-1,h.push(tt.x,tt.y,tt.z),u.push(Wt/R),u.push(1-ht/C),q+=1}}for(let ht=0;ht<C;ht++)for(let Mt=0;Mt<R;Mt++){let Wt=f+Mt+V*ht,ae=f+Mt+V*(ht+1),Y=f+(Mt+1)+V*(ht+1),it=f+(Mt+1)+V*ht;l.push(Wt,ae,it),l.push(ae,Y,it),z+=6}o.addGroup(d,z,S),d+=z,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function qi(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Xe(s){let t={};for(let e=0;e<s.length;e++){let n=qi(s[e]);for(let i in n)t[i]=n[i]}return t}function $f(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function pc(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ne.workingColorSpace}var Xi={clone:qi,merge:Xe},Jf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,de=class extends Xn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Jf,this.fragmentShader=Kf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=qi(t.uniforms),this.uniformsGroups=$f(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Js=class extends Oe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Bt,this.projectionMatrix=new Bt,this.projectionMatrixInverse=new Bt,this.coordinateSystem=Ln}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ai=new L,xh=new xt,_h=new xt,qe=class extends Js{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ua*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ul*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ua*2*Math.atan(Math.tan(ul*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ai.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ai.x,ai.y).multiplyScalar(-t/ai.z),ai.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ai.x,ai.y).multiplyScalar(-t/ai.z)}getViewSize(t,e){return this.getViewBounds(t,xh,_h),e.subVectors(_h,xh)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ul*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ls=-90,cs=1,ma=class extends Oe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new qe(ls,cs,t,e);i.layers=this.layers,this.add(i);let r=new qe(ls,cs,t,e);r.layers=this.layers,this.add(r);let a=new qe(ls,cs,t,e);a.layers=this.layers,this.add(a);let o=new qe(ls,cs,t,e);o.layers=this.layers,this.add(o);let l=new qe(ls,cs,t,e);l.layers=this.layers,this.add(l);let c=new qe(ls,cs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Vs)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Ks=class extends $e{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Hi,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ga=class extends dn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Ks(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:je}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new hi(5,5,5),r=new de({name:"CubemapFromEquirect",uniforms:qi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:ke,blending:Jn});r.uniforms.tEquirect.value=e;let a=new fe(i,r),o=e.minFilter;return e.minFilter===Un&&(e.minFilter=je),new ma(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}};var ui=class extends Oe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new pn,this.environmentIntensity=1,this.environmentRotation=new pn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var yh=new L,Mh=new se,bh=new se,Qf=new L,Sh=new Bt,Kr=new L,Ll=new tn,wh=new Bt,Dl=new Di,Qs=class extends fe{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=zl,this.bindMatrix=new Bt,this.bindMatrixInverse=new Bt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new En),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Kr),this.boundingBox.expandByPoint(Kr)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new tn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Kr),this.boundingSphere.expandByPoint(Kr)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ll.copy(this.boundingSphere),Ll.applyMatrix4(i),t.ray.intersectsSphere(Ll)!==!1&&(wh.copy(i).invert(),Dl.copy(t.ray).applyMatrix4(wh),!(this.boundingBox!==null&&Dl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Dl)))}getVertexPosition(t,e){return super.getVertexPosition(t,e),this.applyBoneTransform(t,e),e}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new se,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===zl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===cu?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Mh.fromBufferAttribute(i.attributes.skinIndex,t),bh.fromBufferAttribute(i.attributes.skinWeight,t),yh.copy(e).applyMatrix4(this.bindMatrix),e.set(0,0,0);for(let r=0;r<4;r++){let a=bh.getComponent(r);if(a!==0){let o=Mh.getComponent(r);Sh.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),e.addScaledVector(Qf.copy(yh).applyMatrix4(Sh),a)}}return e.applyMatrix4(this.bindMatrixInverse)}},fs=class extends Oe{constructor(){super(),this.isBone=!0,this.type="Bone"}},js=class extends $e{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Qe,h=Qe,u,f){super(null,a,o,l,c,h,i,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Th=new Bt,jf=new Bt,tr=class s{constructor(t=[],e=[]){this.uuid=vs(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Bt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Bt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:jf;Th.multiplyMatrices(o,e[r]),Th.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new js(e,t,t,an,vn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new fs),this.bones.push(a),this.boneInverses.push(new Bt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Yn=class extends Kt{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},hs=new Bt,Eh=new Bt,Qr=[],Ah=new En,td=new Bt,Ns=new fe,Os=new tn,er=class extends fe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Yn(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,td)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new En),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,hs),Ah.copy(t.boundingBox).applyMatrix4(hs),this.boundingBox.union(Ah)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new tn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,hs),Os.copy(t.boundingSphere).applyMatrix4(hs),this.boundingSphere.union(Os)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Ns.geometry=this.geometry,Ns.material=this.material,Ns.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Os.copy(this.boundingSphere),Os.applyMatrix4(n),t.ray.intersectsSphere(Os)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,hs),Eh.multiplyMatrices(n,hs),Ns.matrixWorld=Eh,Ns.raycast(t,Qr);for(let a=0,o=Qr.length;a<o;a++){let l=Qr[a];l.instanceId=r,l.object=this,e.push(l)}Qr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Yn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new js(new Float32Array(i*this.count),i,this.count,so,vn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}},Ul=new L,ed=new L,nd=new Dt,In=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Ul.subVectors(n,e).cross(ed.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(Ul),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||nd.getNormalMatrix(t),i=this.coplanarPoint(Ul).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ei=new tn,jr=new L,ds=class{constructor(t=new In,e=new In,n=new In,i=new In,r=new In,a=new In){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ln){let n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],f=i[7],d=i[8],m=i[9],v=i[10],g=i[11],p=i[12],b=i[13],_=i[14],x=i[15];if(n[0].setComponents(l-r,f-c,g-d,x-p).normalize(),n[1].setComponents(l+r,f+c,g+d,x+p).normalize(),n[2].setComponents(l+a,f+h,g+m,x+b).normalize(),n[3].setComponents(l-a,f-h,g-m,x-b).normalize(),n[4].setComponents(l-o,f-u,g-v,x-_).normalize(),e===Ln)n[5].setComponents(l+o,f+u,g+v,x+_).normalize();else if(e===Vs)n[5].setComponents(o,u,v,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ei.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ei.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ei)}intersectsSprite(t){return Ei.center.set(0,0,0),Ei.radius=.7071067811865476,Ei.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ei)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(jr.x=i.normal.x>0?t.max.x:t.min.x,jr.y=i.normal.y>0?t.max.y:t.min.y,jr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(jr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var va=class extends Xn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ct(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},xa=new L,_a=new L,Rh=new Bt,Bs=new Di,ta=new tn,Nl=new L,Ch=new L,ya=class extends Oe{constructor(t=new ge,e=new va){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)xa.fromBufferAttribute(e,i-1),_a.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=xa.distanceTo(_a);t.setAttribute("lineDistance",new Yt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ta.copy(n.boundingSphere),ta.applyMatrix4(i),ta.radius+=r,t.ray.intersectsSphere(ta)===!1)return;Rh.copy(i).invert(),Bs.copy(t.ray).applyMatrix4(Rh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let v=d,g=m-1;v<g;v+=c){let p=h.getX(v),b=h.getX(v+1),_=ea(this,t,Bs,l,p,b);_&&e.push(_)}if(this.isLineLoop){let v=h.getX(m-1),g=h.getX(d),p=ea(this,t,Bs,l,v,g);p&&e.push(p)}}else{let d=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let v=d,g=m-1;v<g;v+=c){let p=ea(this,t,Bs,l,v,v+1);p&&e.push(p)}if(this.isLineLoop){let v=ea(this,t,Bs,l,m-1,d);v&&e.push(v)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ea(s,t,e,n,i,r){let a=s.geometry.attributes.position;if(xa.fromBufferAttribute(a,i),_a.fromBufferAttribute(a,r),e.distanceSqToSegment(xa,_a,Nl,Ch)>n)return;Nl.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(Nl);if(!(l<t.near||l>t.far))return{distance:l,point:Ch.clone().applyMatrix4(s.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:s}}var Ph=new L,Ih=new L,nr=class extends ya{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Ph.fromBufferAttribute(e,i),Ih.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Ph.distanceTo(Ih);t.setAttribute("lineDistance",new Yt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ma=class extends Xn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Lh=new Bt,Xl=new Di,na=new tn,ia=new L,ir=class extends Oe{constructor(t=new ge,e=new Ma){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),na.copy(n.boundingSphere),na.applyMatrix4(i),na.radius+=r,t.ray.intersectsSphere(na)===!1)return;Lh.copy(i).invert(),Xl.copy(t.ray).applyMatrix4(Lh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=f,v=d;m<v;m++){let g=c.getX(m);ia.fromBufferAttribute(u,g),Dh(ia,g,l,i,t,e,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=f,v=d;m<v;m++)ia.fromBufferAttribute(u,m),Dh(ia,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Dh(s,t,e,n,i,r,a){let o=Xl.distanceSqToPoint(s);if(o<e){let l=new L;Xl.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var An=class extends Oe{constructor(){super(),this.isGroup=!0,this.type="Group"}};var sr=class extends $e{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},rr=class extends $e{constructor(t,e,n,i,r,a,o,l,c,h=Ri){if(h!==Ri&&h!==Li)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ri&&(n=pi),n===void 0&&h===Li&&(n=Gi),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Qe,this.minFilter=l!==void 0?l:Qe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},mn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],f=n[i+1]-h,d=(a-h)/f;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new xt:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new L,i=[],r=[],a=[],o=new L,l=new Bt;for(let d=0;d<=t;d++){let m=d/t;i[d]=this.getTangentAt(m,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(qt(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,m))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(qt(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],d*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ar=class extends mn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new xt){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ba=class extends ar{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function mc(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,i(a,o,f,d)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var sa=new L,Ol=new mc,Bl=new mc,kl=new mc,Ui=class extends mn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new L){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(sa.subVectors(i[0],i[1]).add(i[0]),c=sa);let u=i[o%r],f=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(sa.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=sa),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),d),v=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),Ol.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,m,v,g),Bl.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,m,v,g),kl.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,m,v,g)}else this.curveType==="catmullrom"&&(Ol.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Bl.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),kl.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Ol.calc(l),Bl.calc(l),kl.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new L().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Uh(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function id(s,t){let e=1-s;return e*e*t}function sd(s,t){return 2*(1-s)*s*t}function rd(s,t){return s*s*t}function ks(s,t,e,n){return id(s,t)+sd(s,e)+rd(s,n)}function ad(s,t){let e=1-s;return e*e*e*t}function od(s,t){let e=1-s;return 3*e*e*s*t}function ld(s,t){return 3*(1-s)*s*s*t}function cd(s,t){return s*s*s*t}function Fs(s,t,e,n,i){return ad(s,t)+od(s,e)+ld(s,n)+cd(s,i)}var Sa=class extends mn{constructor(t=new xt,e=new xt,n=new xt,i=new xt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new xt){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Fs(t,i.x,r.x,a.x,o.x),Fs(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},wa=class extends mn{constructor(t=new L,e=new L,n=new L,i=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new L){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Fs(t,i.x,r.x,a.x,o.x),Fs(t,i.y,r.y,a.y,o.y),Fs(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ta=class extends mn{constructor(t=new xt,e=new xt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new xt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new xt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ea=class extends mn{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Aa=class extends mn{constructor(t=new xt,e=new xt,n=new xt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new xt){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ks(t,i.x,r.x,a.x),ks(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},or=class extends mn{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ks(t,i.x,r.x,a.x),ks(t,i.y,r.y,a.y),ks(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ra=class extends mn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new xt){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(Uh(o,l.x,c.x,h.x,u.x),Uh(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new xt().fromArray(i))}return this}},hd=Object.freeze({__proto__:null,ArcCurve:ba,CatmullRomCurve3:Ui,CubicBezierCurve:Sa,CubicBezierCurve3:wa,EllipseCurve:ar,LineCurve:Ta,LineCurve3:Ea,QuadraticBezierCurve:Aa,QuadraticBezierCurve3:or,SplineCurve:Ra});var lr=class s extends ge{constructor(t=[new xt(0,-.5),new xt(.5,0),new xt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=qt(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new L,f=new xt,d=new L,m=new L,v=new L,g=0,p=0;for(let b=0;b<=t.length-1;b++)switch(b){case 0:g=t[b+1].x-t[b].x,p=t[b+1].y-t[b].y,d.x=p*1,d.y=-g,d.z=p*0,v.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:l.push(v.x,v.y,v.z);break;default:g=t[b+1].x-t[b].x,p=t[b+1].y-t[b].y,d.x=p*1,d.y=-g,d.z=p*0,m.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),l.push(d.x,d.y,d.z),v.copy(m)}for(let b=0;b<=e;b++){let _=n+b*h*i,x=Math.sin(_),E=Math.cos(_);for(let T=0;T<=t.length-1;T++){u.x=t[T].x*x,u.y=t[T].y,u.z=t[T].x*E,a.push(u.x,u.y,u.z),f.x=b/e,f.y=T/(t.length-1),o.push(f.x,f.y);let R=l[3*T+0]*x,C=l[3*T+1],S=l[3*T+0]*E;c.push(R,C,S)}}for(let b=0;b<e;b++)for(let _=0;_<t.length-1;_++){let x=_+b*t.length,E=x,T=x+t.length,R=x+t.length+1,C=x+1;r.push(E,T,C),r.push(R,C,T)}this.setIndex(r),this.setAttribute("position",new Yt(a,3)),this.setAttribute("uv",new Yt(o,2)),this.setAttribute("normal",new Yt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}};var cr=class s extends ge{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new L,h=new xt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Yt(a,3)),this.setAttribute("normal",new Yt(o,3)),this.setAttribute("uv",new Yt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Ni=class s extends ge{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],f=[],d=[],m=0,v=[],g=n/2,p=0;b(),a===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new Yt(u,3)),this.setAttribute("normal",new Yt(f,3)),this.setAttribute("uv",new Yt(d,2));function b(){let x=new L,E=new L,T=0,R=(e-t)/n;for(let C=0;C<=r;C++){let S=[],y=C/r,I=y*(e-t)+t;for(let P=0;P<=i;P++){let D=P/i,B=D*l+o,V=Math.sin(B),F=Math.cos(B);E.x=I*V,E.y=-y*n+g,E.z=I*F,u.push(E.x,E.y,E.z),x.set(V,R,F).normalize(),f.push(x.x,x.y,x.z),d.push(D,1-y),S.push(m++)}v.push(S)}for(let C=0;C<i;C++)for(let S=0;S<r;S++){let y=v[S][C],I=v[S+1][C],P=v[S+1][C+1],D=v[S][C+1];(t>0||S!==0)&&(h.push(y,I,D),T+=3),(e>0||S!==r-1)&&(h.push(I,P,D),T+=3)}c.addGroup(p,T,0),p+=T}function _(x){let E=m,T=new xt,R=new L,C=0,S=x===!0?t:e,y=x===!0?1:-1;for(let P=1;P<=i;P++)u.push(0,g*y,0),f.push(0,y,0),d.push(.5,.5),m++;let I=m;for(let P=0;P<=i;P++){let B=P/i*l+o,V=Math.cos(B),F=Math.sin(B);R.x=S*F,R.y=g*y,R.z=S*V,u.push(R.x,R.y,R.z),f.push(0,y,0),T.x=V*.5+.5,T.y=F*.5*y+.5,d.push(T.x,T.y),m++}for(let P=0;P<i;P++){let D=E+P,B=I+P;x===!0?h.push(B,B+1,D):h.push(B+1,B,D),C+=3}c.addGroup(p,C,x===!0?1:2),p+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Oi=class s extends Ni{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Zn=class s extends ge{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,f=e/l,d=[],m=[],v=[],g=[];for(let p=0;p<h;p++){let b=p*f-a;for(let _=0;_<c;_++){let x=_*u-r;m.push(x,-b,0),v.push(0,0,1),g.push(_/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){let _=b+c*p,x=b+c*(p+1),E=b+1+c*(p+1),T=b+1+c*p;d.push(_,x,T),d.push(x,E,T)}this.setIndex(d),this.setAttribute("position",new Yt(m,3)),this.setAttribute("normal",new Yt(v,3)),this.setAttribute("uv",new Yt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var $n=class s extends ge{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new L,f=new L,d=[],m=[],v=[],g=[];for(let p=0;p<=n;p++){let b=[],_=p/n,x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let E=0;E<=e;E++){let T=E/e;u.x=-t*Math.cos(i+T*r)*Math.sin(a+_*o),u.y=t*Math.cos(a+_*o),u.z=t*Math.sin(i+T*r)*Math.sin(a+_*o),m.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),g.push(T+x,1-_),b.push(c++)}h.push(b)}for(let p=0;p<n;p++)for(let b=0;b<e;b++){let _=h[p][b+1],x=h[p][b],E=h[p+1][b],T=h[p+1][b+1];(p!==0||a>0)&&d.push(_,x,T),(p!==n-1||l<Math.PI)&&d.push(x,E,T)}this.setIndex(d),this.setAttribute("position",new Yt(m,3)),this.setAttribute("normal",new Yt(v,3)),this.setAttribute("uv",new Yt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Bi=class s extends ge{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);let a=[],o=[],l=[],c=[],h=new L,u=new L,f=new L;for(let d=0;d<=n;d++)for(let m=0;m<=i;m++){let v=m/i*r,g=d/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(v),u.y=(t+e*Math.cos(g))*Math.sin(v),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(m/i),c.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=i;m++){let v=(i+1)*d+m-1,g=(i+1)*(d-1)+m-1,p=(i+1)*(d-1)+m,b=(i+1)*d+m;a.push(v,g,b),a.push(g,p,b)}this.setIndex(a),this.setAttribute("position",new Yt(o,3)),this.setAttribute("normal",new Yt(l,3)),this.setAttribute("uv",new Yt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var ps=class s extends ge{constructor(t=new or(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new L,l=new L,c=new xt,h=new L,u=[],f=[],d=[],m=[];v(),this.setIndex(m),this.setAttribute("position",new Yt(u,3)),this.setAttribute("normal",new Yt(f,3)),this.setAttribute("uv",new Yt(d,2));function v(){for(let _=0;_<e;_++)g(_);g(r===!1?e:0),b(),p()}function g(_){h=t.getPointAt(_/e,h);let x=a.normals[_],E=a.binormals[_];for(let T=0;T<=i;T++){let R=T/i*Math.PI*2,C=Math.sin(R),S=-Math.cos(R);l.x=S*x.x+C*E.x,l.y=S*x.y+C*E.y,l.z=S*x.z+C*E.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let _=1;_<=e;_++)for(let x=1;x<=i;x++){let E=(i+1)*(_-1)+(x-1),T=(i+1)*_+(x-1),R=(i+1)*_+x,C=(i+1)*(_-1)+x;m.push(E,T,C),m.push(T,R,C)}}function b(){for(let _=0;_<=e;_++)for(let x=0;x<=i;x++)c.x=_/e,c.y=x/i,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new hd[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var Ca=class extends Xn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=uu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Pa=class extends Xn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ra(s,t,e){return!s||!e&&s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function ud(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}var ki=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Ia=class extends ki{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Hl,endingEnd:Hl}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case Vl:r=t,o=2*e-n;break;case Gl:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Vl:a=t,l=2*n-e;break;case Gl:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(n-e)/(i-e),v=m*m,g=v*m,p=-f*g+2*f*v-f*m,b=(1+f)*g+(-1.5-2*f)*v+(-.5+f)*m+1,_=(-1-d)*g+(1.5+d)*v+.5*m,x=d*g-d*v;for(let E=0;E!==o;++E)r[E]=p*a[h+E]+b*a[c+E]+_*a[l+E]+x*a[u+E];return r}},La=class extends ki{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==o;++f)r[f]=a[c+f]*u+a[l+f]*h;return r}},Da=class extends ki{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},gn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ra(e,this.TimeBufferType),this.values=ra(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ra(t.times,Array),values:ra(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Da(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new La(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ia(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case zs:e=this.InterpolantFactoryMethodDiscrete;break;case ha:e=this.InterpolantFactoryMethodLinear;break;case aa:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return zs;case this.InterpolantFactoryMethodLinear:return ha;case this.InterpolantFactoryMethodSmooth:return aa}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&ud(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===aa,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,f=u-n,d=u+n;for(let m=0;m!==n;++m){let v=e[u+m];if(v!==e[f+m]||v!==e[d+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,f=a*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};gn.prototype.TimeBufferType=Float32Array;gn.prototype.ValueBufferType=Float32Array;gn.prototype.DefaultInterpolation=ha;var fi=class extends gn{constructor(t,e,n){super(t,e,n)}};fi.prototype.ValueTypeName="bool";fi.prototype.ValueBufferType=Array;fi.prototype.DefaultInterpolation=zs;fi.prototype.InterpolantFactoryMethodLinear=void 0;fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ua=class extends gn{};Ua.prototype.ValueTypeName="color";var Na=class extends gn{};Na.prototype.ValueTypeName="number";var Oa=class extends ki{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)Tn.slerpFlat(r,0,a,c-o,a,c,l);return r}},hr=class extends gn{InterpolantFactoryMethodLinear(t){return new Oa(this.times,this.values,this.getValueSize(),t)}};hr.prototype.ValueTypeName="quaternion";hr.prototype.InterpolantFactoryMethodSmooth=void 0;var di=class extends gn{constructor(t,e,n){super(t,e,n)}};di.prototype.ValueTypeName="string";di.prototype.ValueBufferType=Array;di.prototype.DefaultInterpolation=zs;di.prototype.InterpolantFactoryMethodLinear=void 0;di.prototype.InterpolantFactoryMethodSmooth=void 0;var Ba=class extends gn{};Ba.prototype.ValueTypeName="vector";var ka=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],m=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null}}},Au=new ka,Fa=class{constructor(t){this.manager=t!==void 0?t:Au,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Fa.DEFAULT_MATERIAL_NAME="__DEFAULT";var za=class extends Oe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ct(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}};var Fl=new Bt,Nh=new L,Oh=new L,Yl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xt(512,512),this.map=null,this.mapPass=null,this.matrix=new Bt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ds,this._frameExtents=new xt(1,1),this._viewportCount=1,this._viewports=[new se(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Nh.setFromMatrixPosition(t.matrixWorld),e.position.copy(Nh),Oh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Oh),e.updateMatrixWorld(),Fl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Fl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Fi=class extends Js{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Zl=class extends Yl{constructor(){super(new Fi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ur=class extends za{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Oe.DEFAULT_UP),this.updateMatrix(),this.target=new Oe,this.shadow=new Zl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var fr=class extends ge{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Ha=class extends qe{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}};var gc="\\[\\]\\.:\\/",fd=new RegExp("["+gc+"]","g"),vc="[^"+gc+"]",dd="[^"+gc.replace("\\.","")+"]",pd=/((?:WC+[\/:])*)/.source.replace("WC",vc),md=/(WCOD+)?/.source.replace("WCOD",dd),gd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",vc),vd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",vc),xd=new RegExp("^"+pd+md+gd+vd+"$"),_d=["material","materials","bones","map"],$l=class{constructor(t,e,n){let i=n||_e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},_e=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(fd,"")}static parseTrackName(t){let e=xd.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);_d.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_e.Composite=$l;_e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_e.prototype.GetterByBindingType=[_e.prototype._getValue_direct,_e.prototype._getValue_array,_e.prototype._getValue_arrayElement,_e.prototype._getValue_toArray];_e.prototype.SetterByBindingTypeAndVersioning=[[_e.prototype._setValue_direct,_e.prototype._setValue_direct_setNeedsUpdate,_e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_array,_e.prototype._setValue_array_setNeedsUpdate,_e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_arrayElement,_e.prototype._setValue_arrayElement_setNeedsUpdate,_e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_fromArray,_e.prototype._setValue_fromArray_setNeedsUpdate,_e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var R1=new Float32Array(1);function xc(s,t,e,n){let i=yd(n);switch(e){case rc:return s*t;case oc:return s*t;case lc:return s*t*2;case so:return s*t/i.components*i.byteLength;case ro:return s*t/i.components*i.byteLength;case cc:return s*t*2/i.components*i.byteLength;case ao:return s*t*2/i.components*i.byteLength;case ac:return s*t*3/i.components*i.byteLength;case an:return s*t*4/i.components*i.byteLength;case oo:return s*t*4/i.components*i.byteLength;case gr:case vr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case xr:case _r:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case co:case uo:return Math.max(s,16)*Math.max(t,8)/4;case lo:case ho:return Math.max(s,8)*Math.max(t,8)/2;case fo:case po:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case mo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case go:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case vo:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case xo:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case _o:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case yo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Mo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case bo:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case So:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case wo:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case To:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Eo:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Ao:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Ro:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Co:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case yr:case Po:case Io:return Math.ceil(s/4)*Math.ceil(t/4)*16;case hc:case Lo:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Do:case Uo:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function yd(s){switch(s){case Nn:case nc:return{byteLength:1,components:1};case gs:case ic:case mi:return{byteLength:2,components:1};case no:case io:return{byteLength:2,components:4};case pi:case eo:case vn:return{byteLength:4,components:1};case sc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Va}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Va);function Ku(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Md(s){let t=new WeakMap;function e(o,l){let c=o.array,h=o.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){let m=u[f],v=u[d];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++f,u[f]=v)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){let v=u[d];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}var bd=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,wd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Td=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ed=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ad=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Cd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Id=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ld=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ud=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Nd=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Od=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Bd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Fd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Vd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Gd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Wd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,qd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Xd=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Yd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Zd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,$d=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Jd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Kd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Qd="gl_FragColor = linearToOutputTexel( gl_FragColor );",jd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,t0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,e0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,n0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,i0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,s0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,r0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,a0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,o0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,l0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,c0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,h0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,u0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,f0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,d0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,p0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,m0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,g0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,v0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,x0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,y0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,M0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,b0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,S0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,w0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,T0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,E0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,A0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,R0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,C0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,P0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,I0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,D0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,U0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,N0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,O0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,B0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,k0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,F0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,z0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,H0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,V0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,G0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,W0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,q0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,X0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Y0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Z0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,J0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,K0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Q0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,j0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,tp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ep=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,np=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ip=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,sp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,rp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ap=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,op=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,cp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,up=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,fp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,dp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,mp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,gp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_p=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,yp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Mp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,bp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,wp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ep=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ap=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Rp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Pp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Ip=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Lp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Up=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Np=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Op=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,zp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Vp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Yp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$p=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Jp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Kp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,jp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,tm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Vt={alphahash_fragment:bd,alphahash_pars_fragment:Sd,alphamap_fragment:wd,alphamap_pars_fragment:Td,alphatest_fragment:Ed,alphatest_pars_fragment:Ad,aomap_fragment:Rd,aomap_pars_fragment:Cd,batching_pars_vertex:Pd,batching_vertex:Id,begin_vertex:Ld,beginnormal_vertex:Dd,bsdfs:Ud,iridescence_fragment:Nd,bumpmap_pars_fragment:Od,clipping_planes_fragment:Bd,clipping_planes_pars_fragment:kd,clipping_planes_pars_vertex:Fd,clipping_planes_vertex:zd,color_fragment:Hd,color_pars_fragment:Vd,color_pars_vertex:Gd,color_vertex:Wd,common:qd,cube_uv_reflection_fragment:Xd,defaultnormal_vertex:Yd,displacementmap_pars_vertex:Zd,displacementmap_vertex:$d,emissivemap_fragment:Jd,emissivemap_pars_fragment:Kd,colorspace_fragment:Qd,colorspace_pars_fragment:jd,envmap_fragment:t0,envmap_common_pars_fragment:e0,envmap_pars_fragment:n0,envmap_pars_vertex:i0,envmap_physical_pars_fragment:p0,envmap_vertex:s0,fog_vertex:r0,fog_pars_vertex:a0,fog_fragment:o0,fog_pars_fragment:l0,gradientmap_pars_fragment:c0,lightmap_pars_fragment:h0,lights_lambert_fragment:u0,lights_lambert_pars_fragment:f0,lights_pars_begin:d0,lights_toon_fragment:m0,lights_toon_pars_fragment:g0,lights_phong_fragment:v0,lights_phong_pars_fragment:x0,lights_physical_fragment:_0,lights_physical_pars_fragment:y0,lights_fragment_begin:M0,lights_fragment_maps:b0,lights_fragment_end:S0,logdepthbuf_fragment:w0,logdepthbuf_pars_fragment:T0,logdepthbuf_pars_vertex:E0,logdepthbuf_vertex:A0,map_fragment:R0,map_pars_fragment:C0,map_particle_fragment:P0,map_particle_pars_fragment:I0,metalnessmap_fragment:L0,metalnessmap_pars_fragment:D0,morphinstance_vertex:U0,morphcolor_vertex:N0,morphnormal_vertex:O0,morphtarget_pars_vertex:B0,morphtarget_vertex:k0,normal_fragment_begin:F0,normal_fragment_maps:z0,normal_pars_fragment:H0,normal_pars_vertex:V0,normal_vertex:G0,normalmap_pars_fragment:W0,clearcoat_normal_fragment_begin:q0,clearcoat_normal_fragment_maps:X0,clearcoat_pars_fragment:Y0,iridescence_pars_fragment:Z0,opaque_fragment:$0,packing:J0,premultiplied_alpha_fragment:K0,project_vertex:Q0,dithering_fragment:j0,dithering_pars_fragment:tp,roughnessmap_fragment:ep,roughnessmap_pars_fragment:np,shadowmap_pars_fragment:ip,shadowmap_pars_vertex:sp,shadowmap_vertex:rp,shadowmask_pars_fragment:ap,skinbase_vertex:op,skinning_pars_vertex:lp,skinning_vertex:cp,skinnormal_vertex:hp,specularmap_fragment:up,specularmap_pars_fragment:fp,tonemapping_fragment:dp,tonemapping_pars_fragment:pp,transmission_fragment:mp,transmission_pars_fragment:gp,uv_pars_fragment:vp,uv_pars_vertex:xp,uv_vertex:_p,worldpos_vertex:yp,background_vert:Mp,background_frag:bp,backgroundCube_vert:Sp,backgroundCube_frag:wp,cube_vert:Tp,cube_frag:Ep,depth_vert:Ap,depth_frag:Rp,distanceRGBA_vert:Cp,distanceRGBA_frag:Pp,equirect_vert:Ip,equirect_frag:Lp,linedashed_vert:Dp,linedashed_frag:Up,meshbasic_vert:Np,meshbasic_frag:Op,meshlambert_vert:Bp,meshlambert_frag:kp,meshmatcap_vert:Fp,meshmatcap_frag:zp,meshnormal_vert:Hp,meshnormal_frag:Vp,meshphong_vert:Gp,meshphong_frag:Wp,meshphysical_vert:qp,meshphysical_frag:Xp,meshtoon_vert:Yp,meshtoon_frag:Zp,points_vert:$p,points_frag:Jp,shadow_vert:Kp,shadow_frag:Qp,sprite_vert:jp,sprite_frag:tm},st={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Dt},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Dt}},envmap:{envMap:{value:null},envMapRotation:{value:new Dt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Dt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Dt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Dt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Dt},normalScale:{value:new xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Dt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Dt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Dt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Dt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0},uvTransform:{value:new Dt}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Dt},alphaMap:{value:null},alphaMapTransform:{value:new Dt},alphaTest:{value:0}}},On={basic:{uniforms:Xe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:Xe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Ct(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:Xe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:Xe([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:Xe([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new Ct(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:Xe([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:Xe([st.points,st.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:Xe([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:Xe([st.common,st.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:Xe([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:Xe([st.sprite,st.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Dt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Dt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:Xe([st.common,st.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:Xe([st.lights,st.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};On.physical={uniforms:Xe([On.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Dt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Dt},clearcoatNormalScale:{value:new xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Dt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Dt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Dt},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Dt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Dt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Dt},transmissionSamplerSize:{value:new xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Dt},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Dt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Dt},anisotropyVector:{value:new xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Dt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};var No={r:0,b:0,g:0},Yi=new pn,em=new Bt;function nm(s,t,e,n,i,r,a){let o=new Ct(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function m(_){let x=_.isScene===!0?_.background:null;return x&&x.isTexture&&(x=(_.backgroundBlurriness>0?e:t).get(x)),x}function v(_){let x=!1,E=m(_);E===null?p(o,l):E&&E.isColor&&(p(E,1),x=!0);let T=s.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(_,x){let E=m(x);E&&(E.isCubeTexture||E.mapping===pr)?(h===void 0&&(h=new fe(new hi(1,1,1),new de({name:"BackgroundCubeMaterial",uniforms:qi(On.backgroundCube.uniforms),vertexShader:On.backgroundCube.vertexShader,fragmentShader:On.backgroundCube.fragmentShader,side:ke,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,R,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Yi.copy(x.backgroundRotation),Yi.x*=-1,Yi.y*=-1,Yi.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(Yi.y*=-1,Yi.z*=-1),h.material.uniforms.envMap.value=E,h.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(em.makeRotationFromEuler(Yi)),h.material.toneMapped=ne.getTransfer(E.colorSpace)!==ue,(u!==E||f!==E.version||d!==s.toneMapping)&&(h.material.needsUpdate=!0,u=E,f=E.version,d=s.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):E&&E.isTexture&&(c===void 0&&(c=new fe(new Zn(2,2),new de({name:"BackgroundMaterial",uniforms:qi(On.background.uniforms),vertexShader:On.background.vertexShader,fragmentShader:On.background.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=E,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=ne.getTransfer(E.colorSpace)!==ue,E.matrixAutoUpdate===!0&&E.updateMatrix(),c.material.uniforms.uvTransform.value.copy(E.matrix),(u!==E||f!==E.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=E,f=E.version,d=s.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function p(_,x){_.getRGB(No,pc(s)),n.buffers.color.setClear(No.r,No.g,No.b,x,a)}function b(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),c!==void 0&&(c.geometry.dispose(),c.material.dispose())}return{getClearColor:function(){return o},setClearColor:function(_,x=1){o.set(_),l=x,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(o,l)},render:v,addToRenderList:g,dispose:b}}function im(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null),r=i,a=!1;function o(y,I,P,D,B){let V=!1,F=u(D,P,I);r!==F&&(r=F,c(r.object)),V=d(y,D,P,B),V&&m(y,D,P,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(V||a)&&(a=!1,x(y,I,P,D),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(y){return s.bindVertexArray(y)}function h(y){return s.deleteVertexArray(y)}function u(y,I,P){let D=P.wireframe===!0,B=n[y.id];B===void 0&&(B={},n[y.id]=B);let V=B[I.id];V===void 0&&(V={},B[I.id]=V);let F=V[D];return F===void 0&&(F=f(l()),V[D]=F),F}function f(y){let I=[],P=[],D=[];for(let B=0;B<e;B++)I[B]=0,P[B]=0,D[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:P,attributeDivisors:D,object:y,attributes:{},index:null}}function d(y,I,P,D){let B=r.attributes,V=I.attributes,F=0,q=P.getAttributes();for(let z in q)if(q[z].location>=0){let ht=B[z],Mt=V[z];if(Mt===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(Mt=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(Mt=y.instanceColor)),ht===void 0||ht.attribute!==Mt||Mt&&ht.data!==Mt.data)return!0;F++}return r.attributesNum!==F||r.index!==D}function m(y,I,P,D){let B={},V=I.attributes,F=0,q=P.getAttributes();for(let z in q)if(q[z].location>=0){let ht=V[z];ht===void 0&&(z==="instanceMatrix"&&y.instanceMatrix&&(ht=y.instanceMatrix),z==="instanceColor"&&y.instanceColor&&(ht=y.instanceColor));let Mt={};Mt.attribute=ht,ht&&ht.data&&(Mt.data=ht.data),B[z]=Mt,F++}r.attributes=B,r.attributesNum=F,r.index=D}function v(){let y=r.newAttributes;for(let I=0,P=y.length;I<P;I++)y[I]=0}function g(y){p(y,0)}function p(y,I){let P=r.newAttributes,D=r.enabledAttributes,B=r.attributeDivisors;P[y]=1,D[y]===0&&(s.enableVertexAttribArray(y),D[y]=1),B[y]!==I&&(s.vertexAttribDivisor(y,I),B[y]=I)}function b(){let y=r.newAttributes,I=r.enabledAttributes;for(let P=0,D=I.length;P<D;P++)I[P]!==y[P]&&(s.disableVertexAttribArray(P),I[P]=0)}function _(y,I,P,D,B,V,F){F===!0?s.vertexAttribIPointer(y,I,P,B,V):s.vertexAttribPointer(y,I,P,D,B,V)}function x(y,I,P,D){v();let B=D.attributes,V=P.getAttributes(),F=I.defaultAttributeValues;for(let q in V){let z=V[q];if(z.location>=0){let tt=B[q];if(tt===void 0&&(q==="instanceMatrix"&&y.instanceMatrix&&(tt=y.instanceMatrix),q==="instanceColor"&&y.instanceColor&&(tt=y.instanceColor)),tt!==void 0){let ht=tt.normalized,Mt=tt.itemSize,Wt=t.get(tt);if(Wt===void 0)continue;let ae=Wt.buffer,Y=Wt.type,it=Wt.bytesPerElement,vt=Y===s.INT||Y===s.UNSIGNED_INT||tt.gpuType===eo;if(tt.isInterleavedBufferAttribute){let rt=tt.data,wt=rt.stride,Lt=tt.offset;if(rt.isInstancedInterleavedBuffer){for(let Xt=0;Xt<z.locationSize;Xt++)p(z.location+Xt,rt.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let Xt=0;Xt<z.locationSize;Xt++)g(z.location+Xt);s.bindBuffer(s.ARRAY_BUFFER,ae);for(let Xt=0;Xt<z.locationSize;Xt++)_(z.location+Xt,Mt/z.locationSize,Y,ht,wt*it,(Lt+Mt/z.locationSize*Xt)*it,vt)}else{if(tt.isInstancedBufferAttribute){for(let rt=0;rt<z.locationSize;rt++)p(z.location+rt,tt.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let rt=0;rt<z.locationSize;rt++)g(z.location+rt);s.bindBuffer(s.ARRAY_BUFFER,ae);for(let rt=0;rt<z.locationSize;rt++)_(z.location+rt,Mt/z.locationSize,Y,ht,Mt*it,Mt/z.locationSize*rt*it,vt)}}else if(F!==void 0){let ht=F[q];if(ht!==void 0)switch(ht.length){case 2:s.vertexAttrib2fv(z.location,ht);break;case 3:s.vertexAttrib3fv(z.location,ht);break;case 4:s.vertexAttrib4fv(z.location,ht);break;default:s.vertexAttrib1fv(z.location,ht)}}}}b()}function E(){C();for(let y in n){let I=n[y];for(let P in I){let D=I[P];for(let B in D)h(D[B].object),delete D[B];delete I[P]}delete n[y]}}function T(y){if(n[y.id]===void 0)return;let I=n[y.id];for(let P in I){let D=I[P];for(let B in D)h(D[B].object),delete D[B];delete I[P]}delete n[y.id]}function R(y){for(let I in n){let P=n[I];if(P[y.id]===void 0)continue;let D=P[y.id];for(let B in D)h(D[B].object),delete D[B];delete P[y.id]}}function C(){S(),a=!0,r!==i&&(r=i,c(r.object))}function S(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:C,resetDefaultState:S,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfProgram:R,initAttributes:v,enableAttribute:g,disableUnusedAttributes:b}}function sm(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let m=0;m<u;m++)d+=h[m];e.update(d,n,1)}function l(c,h,u,f){if(u===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<c.length;m++)a(c[m],h[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let m=0;for(let v=0;v<u;v++)m+=h[v]*f[v];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function rm(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let R=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(R){return!(R!==an&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){let C=R===mi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==Nn&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==vn&&!C)}function l(R){if(R==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),b=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),_=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=m>0,T=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:b,maxVaryings:_,maxFragmentUniforms:x,vertexTextures:E,maxSamples:T}}function am(s){let t=this,e=null,n=0,i=!1,r=!1,a=new In,o=new Dt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let m=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,p=s.get(u);if(!i||m===null||m.length===0||r&&!g)r?h(null):c();else{let b=r?0:n,_=b*4,x=p.clippingState||null;l.value=x,x=h(m,f,_,d);for(let E=0;E!==_;++E)x[E]=e[E];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,m){let v=u!==null?u.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let p=d+v*4,b=f.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<p)&&(g=new Float32Array(p));for(let _=0,x=d;_!==v;++_,x+=4)a.copy(u[_]).applyMatrix4(b,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}function om(s){let t=new WeakMap;function e(a,o){return o===Qa?a.mapping=Hi:o===ja&&(a.mapping=Vi),a}function n(a){if(a&&a.isTexture){let o=a.mapping;if(o===Qa||o===ja)if(t.has(a)){let l=t.get(a).texture;return e(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new ga(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){let o=a.target;o.removeEventListener("dispose",i);let l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var _s=4,Ru=[.125,.215,.35,.446,.526,.582],Ji=20,_c=new Fi,Cu=new Ct,yc=null,Mc=0,bc=0,Sc=!1,$i=(1+Math.sqrt(5))/2,xs=1/$i,Pu=[new L(-$i,xs,0),new L($i,xs,0),new L(-xs,0,$i),new L(xs,0,$i),new L(0,$i,-xs),new L(0,$i,xs),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],ko=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){yc=this._renderer.getRenderTarget(),Mc=this._renderer.getActiveCubeFace(),bc=this._renderer.getActiveMipmapLevel(),Sc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Du(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(yc,Mc,bc),this._renderer.xr.enabled=Sc,t.scissorTest=!1,Oo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Hi||t.mapping===Vi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),yc=this._renderer.getRenderTarget(),Mc=this._renderer.getActiveCubeFace(),bc=this._renderer.getActiveMipmapLevel(),Sc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:je,minFilter:je,generateMipmaps:!1,type:mi,format:an,colorSpace:Wn,depthBuffer:!1},i=Iu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Iu(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=lm(r)),this._blurMaterial=cm(r,t,e)}return i}_compileMaterial(t){let e=new fe(this._lodPlanes[0],t);this._renderer.compile(e,_c)}_sceneToCubeUV(t,e,n,i){let o=new qe(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Cu),h.toneMapping=Kn,h.autoClear=!1;let d=new Ys({name:"PMREM.Background",side:ke,depthWrite:!1,depthTest:!1}),m=new fe(new hi,d),v=!1,g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,v=!0):(d.color.copy(Cu),v=!0);for(let p=0;p<6;p++){let b=p%3;b===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):b===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));let _=this._cubeSize;Oo(i,b*_,p>2?_:0,_,_),h.setRenderTarget(i),v&&h.render(m,o),h.render(t,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===Hi||t.mapping===Vi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Du()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Lu());let r=i?this._cubemapMaterial:this._equirectMaterial,a=new fe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Oo(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,_c)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let i=this._lodPlanes.length;for(let r=1;r<i;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Pu[(i-r-1)%Pu.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new fe(this._lodPlanes[i],c),f=c.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Ji-1),v=r/m,g=isFinite(r)?1+Math.floor(h*v):Ji;g>Ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Ji}`);let p=[],b=0;for(let R=0;R<Ji;++R){let C=R/v,S=Math.exp(-C*C/2);p.push(S),R===0?b+=S:R<g&&(b+=2*S)}for(let R=0;R<p.length;R++)p[R]=p[R]/b;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:_}=this;f.dTheta.value=m,f.mipInt.value=_-n;let x=this._sizeLods[i],E=3*x*(i>_-_s?i-_+_s:0),T=4*(this._cubeSize-x);Oo(e,E,T,3*x,2*x),l.setRenderTarget(e),l.render(u,_c)}};function lm(s){let t=[],e=[],n=[],i=s,r=s-_s+1+Ru.length;for(let a=0;a<r;a++){let o=Math.pow(2,i);e.push(o);let l=1/o;a>s-_s?l=Ru[a-s+_s-1]:a===0&&(l=0),n.push(l);let c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,m=6,v=3,g=2,p=1,b=new Float32Array(v*m*d),_=new Float32Array(g*m*d),x=new Float32Array(p*m*d);for(let T=0;T<d;T++){let R=T%3*2/3-1,C=T>2?0:-1,S=[R,C,0,R+2/3,C,0,R+2/3,C+1,0,R,C,0,R+2/3,C+1,0,R,C+1,0];b.set(S,v*m*T),_.set(f,g*m*T);let y=[T,T,T,T,T,T];x.set(y,p*m*T)}let E=new ge;E.setAttribute("position",new Kt(b,v)),E.setAttribute("uv",new Kt(_,g)),E.setAttribute("faceIndex",new Kt(x,p)),t.push(E),i>_s&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Iu(s,t,e){let n=new dn(s,t,e);return n.texture.mapping=pr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Oo(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function cm(s,t,e){let n=new Float32Array(Ji),i=new L(0,1,0);return new de({name:"SphericalGaussianBlur",defines:{n:Ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Dc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Lu(){return new de({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Dc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Du(){return new de({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Dc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Dc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function hm(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){let l=o.mapping,c=l===Qa||l===ja,h=l===Hi||l===Vi;if(c||h){let u=t.get(o),f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new ko(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{let d=o.image;return c&&d&&d.height>0||h&&d&&i(d)?(e===null&&(e=new ko(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0,c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function um(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&Wi("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function fm(s,t,e,n){let i={},r=new WeakMap;function a(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let m in f.attributes)t.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete i[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return i[f.id]===!0||(f.addEventListener("dispose",a),i[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)t.update(f[d],s.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,m=u.attributes.position,v=0;if(d!==null){let b=d.array;v=d.version;for(let _=0,x=b.length;_<x;_+=3){let E=b[_+0],T=b[_+1],R=b[_+2];f.push(E,T,T,R,R,E)}}else if(m!==void 0){let b=m.array;v=m.version;for(let _=0,x=b.length/3-1;_<x;_+=3){let E=_+0,T=_+1,R=_+2;f.push(E,T,T,R,R,E)}}else return;let g=new(dc(f)?$s:Zs)(f,1);g.version=v;let p=r.get(u);p&&t.remove(p),r.set(u,g)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function dm(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){s.drawElements(n,d,r,f*a),e.update(d,n,1)}function c(f,d,m){m!==0&&(s.drawElementsInstanced(n,d,r,f*a,m),e.update(d,n,m))}function h(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,m);let g=0;for(let p=0;p<m;p++)g+=d[p];e.update(g,n,1)}function u(f,d,m,v){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<f.length;p++)c(f[p]/a,d[p],v[p]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,v,0,m);let p=0;for(let b=0;b<m;b++)p+=d[b]*v[b];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function pm(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function mm(s,t,e){let n=new WeakMap,i=new se;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(o);if(f===void 0||f.count!==u){let S=function(){R.dispose(),n.delete(o),o.removeEventListener("dispose",S)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],_=0;d===!0&&(_=1),m===!0&&(_=2),v===!0&&(_=3);let x=o.attributes.position.count*_,E=1;x>t.maxTextureSize&&(E=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let T=new Float32Array(x*E*4*u),R=new qs(T,x,E,u);R.type=vn,R.needsUpdate=!0;let C=_*4;for(let y=0;y<u;y++){let I=g[y],P=p[y],D=b[y],B=x*E*4*y;for(let V=0;V<I.count;V++){let F=V*C;d===!0&&(i.fromBufferAttribute(I,V),T[B+F+0]=i.x,T[B+F+1]=i.y,T[B+F+2]=i.z,T[B+F+3]=0),m===!0&&(i.fromBufferAttribute(P,V),T[B+F+4]=i.x,T[B+F+5]=i.y,T[B+F+6]=i.z,T[B+F+7]=0),v===!0&&(i.fromBufferAttribute(D,V),T[B+F+8]=i.x,T[B+F+9]=i.y,T[B+F+10]=i.z,T[B+F+11]=D.itemSize===4?i.w:1)}}f={count:u,texture:R,size:new xt(x,E)},n.set(o,f),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let v=0;v<c.length;v++)d+=c[v];let m=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function gm(s,t,e,n){let i=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;i.get(f)!==c&&(f.update(),i.set(f,c))}return u}function a(){i=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}var Qu=new $e,Uu=new rr(1,1),ju=new qs,tf=new pa,ef=new Ks,Nu=[],Ou=[],Bu=new Float32Array(16),ku=new Float32Array(9),Fu=new Float32Array(4);function Ms(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=Nu[i];if(r===void 0&&(r=new Float32Array(i),Nu[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ie(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Le(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function zo(s,t){let e=Ou[t];e===void 0&&(e=new Int32Array(t),Ou[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function vm(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function xm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;s.uniform2fv(this.addr,t),Le(e,t)}}function _m(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ie(e,t))return;s.uniform3fv(this.addr,t),Le(e,t)}}function ym(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;s.uniform4fv(this.addr,t),Le(e,t)}}function Mm(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ie(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,n))return;Fu.set(n),s.uniformMatrix2fv(this.addr,!1,Fu),Le(e,n)}}function bm(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ie(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,n))return;ku.set(n),s.uniformMatrix3fv(this.addr,!1,ku),Le(e,n)}}function Sm(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ie(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Le(e,t)}else{if(Ie(e,n))return;Bu.set(n),s.uniformMatrix4fv(this.addr,!1,Bu),Le(e,n)}}function wm(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Tm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;s.uniform2iv(this.addr,t),Le(e,t)}}function Em(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ie(e,t))return;s.uniform3iv(this.addr,t),Le(e,t)}}function Am(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;s.uniform4iv(this.addr,t),Le(e,t)}}function Rm(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Cm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ie(e,t))return;s.uniform2uiv(this.addr,t),Le(e,t)}}function Pm(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ie(e,t))return;s.uniform3uiv(this.addr,t),Le(e,t)}}function Im(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ie(e,t))return;s.uniform4uiv(this.addr,t),Le(e,t)}}function Lm(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Uu.compareFunction=uc,r=Uu):r=Qu,e.setTexture2D(t||r,i)}function Dm(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||tf,i)}function Um(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||ef,i)}function Nm(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||ju,i)}function Om(s){switch(s){case 5126:return vm;case 35664:return xm;case 35665:return _m;case 35666:return ym;case 35674:return Mm;case 35675:return bm;case 35676:return Sm;case 5124:case 35670:return wm;case 35667:case 35671:return Tm;case 35668:case 35672:return Em;case 35669:case 35673:return Am;case 5125:return Rm;case 36294:return Cm;case 36295:return Pm;case 36296:return Im;case 35678:case 36198:case 36298:case 36306:case 35682:return Lm;case 35679:case 36299:case 36307:return Dm;case 35680:case 36300:case 36308:case 36293:return Um;case 36289:case 36303:case 36311:case 36292:return Nm}}function Bm(s,t){s.uniform1fv(this.addr,t)}function km(s,t){let e=Ms(t,this.size,2);s.uniform2fv(this.addr,e)}function Fm(s,t){let e=Ms(t,this.size,3);s.uniform3fv(this.addr,e)}function zm(s,t){let e=Ms(t,this.size,4);s.uniform4fv(this.addr,e)}function Hm(s,t){let e=Ms(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Vm(s,t){let e=Ms(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Gm(s,t){let e=Ms(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Wm(s,t){s.uniform1iv(this.addr,t)}function qm(s,t){s.uniform2iv(this.addr,t)}function Xm(s,t){s.uniform3iv(this.addr,t)}function Ym(s,t){s.uniform4iv(this.addr,t)}function Zm(s,t){s.uniform1uiv(this.addr,t)}function $m(s,t){s.uniform2uiv(this.addr,t)}function Jm(s,t){s.uniform3uiv(this.addr,t)}function Km(s,t){s.uniform4uiv(this.addr,t)}function Qm(s,t,e){let n=this.cache,i=t.length,r=zo(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||Qu,r[a])}function jm(s,t,e){let n=this.cache,i=t.length,r=zo(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||tf,r[a])}function tg(s,t,e){let n=this.cache,i=t.length,r=zo(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||ef,r[a])}function eg(s,t,e){let n=this.cache,i=t.length,r=zo(e,i);Ie(n,r)||(s.uniform1iv(this.addr,r),Le(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||ju,r[a])}function ng(s){switch(s){case 5126:return Bm;case 35664:return km;case 35665:return Fm;case 35666:return zm;case 35674:return Hm;case 35675:return Vm;case 35676:return Gm;case 5124:case 35670:return Wm;case 35667:case 35671:return qm;case 35668:case 35672:return Xm;case 35669:case 35673:return Ym;case 5125:return Zm;case 36294:return $m;case 36295:return Jm;case 36296:return Km;case 35678:case 36198:case 36298:case 36306:case 35682:return Qm;case 35679:case 36299:case 36307:return jm;case 35680:case 36300:case 36308:case 36293:return tg;case 36289:case 36303:case 36311:case 36292:return eg}}var Tc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Om(e.type)}},Ec=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ng(e.type)}},Ac=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},wc=/(\w+)(\])?(\[|\.)?/g;function zu(s,t){s.seq.push(t),s.map[t.id]=t}function ig(s,t,e){let n=s.name,i=n.length;for(wc.lastIndex=0;;){let r=wc.exec(n),a=wc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){zu(e,c===void 0?new Tc(o,s,t):new Ec(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Ac(o),zu(e,u)),e=u}}}var ys=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);ig(r,a,this)}}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Hu(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var sg=37297,rg=0;function ag(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Vu=new Dt;function og(s){ne._getMatrix(Vu,ne.workingColorSpace,s);let t=`mat3( ${Vu.elements.map(e=>e.toFixed(4))} )`;switch(ne.getTransfer(s)){case Hs:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Gu(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";let r=/ERROR: 0:(\d+)/.exec(i);if(r){let a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+ag(s.getShaderSource(t),a)}else return i}function lg(s,t){let e=og(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function cg(s,t){let e;switch(t){case nu:e="Linear";break;case iu:e="Reinhard";break;case su:e="Cineon";break;case ru:e="ACESFilmic";break;case ou:e="AgX";break;case lu:e="Neutral";break;case au:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Bo=new L;function hg(){ne.getLuminanceCoefficients(Bo);let s=Bo.x.toFixed(4),t=Bo.y.toFixed(4),e=Bo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ug(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Mr).join(`
`)}function fg(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function dg(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Mr(s){return s!==""}function Wu(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function qu(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var pg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Rc(s){return s.replace(pg,gg)}var mg=new Map;function gg(s,t){let e=Vt[t];if(e===void 0){let n=mg.get(t);if(n!==void 0)e=Vt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Rc(e)}var vg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Xu(s){return s.replace(vg,xg)}function xg(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Yu(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function _g(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Kl?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Ga?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Dn&&(t="SHADOWMAP_TYPE_VSM"),t}function yg(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Hi:case Vi:t="ENVMAP_TYPE_CUBE";break;case pr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Mg(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Vi:t="ENVMAP_MODE_REFRACTION";break}return t}function bg(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case tc:t="ENVMAP_BLENDING_MULTIPLY";break;case tu:t="ENVMAP_BLENDING_MIX";break;case eu:t="ENVMAP_BLENDING_ADD";break}return t}function Sg(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function wg(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=_g(e),c=yg(e),h=Mg(e),u=bg(e),f=Sg(e),d=ug(e),m=fg(r),v=i.createProgram(),g,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Mr).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Mr).join(`
`),p.length>0&&(p+=`
`)):(g=[Yu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Mr).join(`
`),p=[Yu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Kn?"#define TONE_MAPPING":"",e.toneMapping!==Kn?Vt.tonemapping_pars_fragment:"",e.toneMapping!==Kn?cg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,lg("linearToOutputTexel",e.outputColorSpace),hg(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Mr).join(`
`)),a=Rc(a),a=Wu(a,e),a=qu(a,e),o=Rc(o),o=Wu(o,e),o=qu(o,e),a=Xu(a),o=Xu(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===fc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===fc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=b+g+a,x=b+p+o,E=Hu(i,i.VERTEX_SHADER,_),T=Hu(i,i.FRAGMENT_SHADER,x);i.attachShader(v,E),i.attachShader(v,T),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function R(I){if(s.debug.checkShaderErrors){let P=i.getProgramInfoLog(v).trim(),D=i.getShaderInfoLog(E).trim(),B=i.getShaderInfoLog(T).trim(),V=!0,F=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(V=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,E,T);else{let q=Gu(i,E,"vertex"),z=Gu(i,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+P+`
`+q+`
`+z)}else P!==""?console.warn("THREE.WebGLProgram: Program Info Log:",P):(D===""||B==="")&&(F=!1);F&&(I.diagnostics={runnable:V,programLog:P,vertexShader:{log:D,prefix:g},fragmentShader:{log:B,prefix:p}})}i.deleteShader(E),i.deleteShader(T),C=new ys(i,v),S=dg(i,v)}let C;this.getUniforms=function(){return C===void 0&&R(this),C};let S;this.getAttributes=function(){return S===void 0&&R(this),S};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(v,sg)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=rg++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=E,this.fragmentShader=T,this}var Tg=0,Cc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Pc(t),e.set(t,n)),n}},Pc=class{constructor(t){this.id=Tg++,this.code=t,this.usedTimes=0}};function Eg(s,t,e,n,i,r,a){let o=new Xs,l=new Cc,c=new Set,h=[],u=i.logarithmicDepthBuffer,f=i.vertexTextures,d=i.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(S){return c.add(S),S===0?"uv":`uv${S}`}function g(S,y,I,P,D){let B=P.fog,V=D.geometry,F=S.isMeshStandardMaterial?P.environment:null,q=(S.isMeshStandardMaterial?e:t).get(S.envMap||F),z=q&&q.mapping===pr?q.image.height:null,tt=m[S.type];S.precision!==null&&(d=i.getMaxPrecision(S.precision),d!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",d,"instead."));let ht=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Mt=ht!==void 0?ht.length:0,Wt=0;V.morphAttributes.position!==void 0&&(Wt=1),V.morphAttributes.normal!==void 0&&(Wt=2),V.morphAttributes.color!==void 0&&(Wt=3);let ae,Y,it,vt;if(tt){let he=On[tt];ae=he.vertexShader,Y=he.fragmentShader}else ae=S.vertexShader,Y=S.fragmentShader,l.update(S),it=l.getVertexShaderID(S),vt=l.getFragmentShaderID(S);let rt=s.getRenderTarget(),wt=s.state.buffers.depth.getReversed(),Lt=D.isInstancedMesh===!0,Xt=D.isBatchedMesh===!0,be=!!S.map,jt=!!S.matcap,Ae=!!q,U=!!S.aoMap,cn=!!S.lightMap,Zt=!!S.bumpMap,$t=!!S.normalMap,Tt=!!S.displacementMap,xe=!!S.emissiveMap,bt=!!S.metalnessMap,A=!!S.roughnessMap,M=S.anisotropy>0,H=S.clearcoat>0,$=S.dispersion>0,K=S.iridescence>0,Z=S.sheen>0,yt=S.transmission>0,lt=M&&!!S.anisotropyMap,dt=H&&!!S.clearcoatMap,te=H&&!!S.clearcoatNormalMap,nt=H&&!!S.clearcoatRoughnessMap,pt=K&&!!S.iridescenceMap,It=K&&!!S.iridescenceThicknessMap,Ut=Z&&!!S.sheenColorMap,mt=Z&&!!S.sheenRoughnessMap,Jt=!!S.specularMap,Ht=!!S.specularColorMap,me=!!S.specularIntensityMap,N=yt&&!!S.transmissionMap,at=yt&&!!S.thicknessMap,X=!!S.gradientMap,J=!!S.alphaMap,ut=S.alphaTest>0,ct=!!S.alphaHash,zt=!!S.extensions,we=Kn;S.toneMapped&&(rt===null||rt.isXRRenderTarget===!0)&&(we=s.toneMapping);let Ve={shaderID:tt,shaderType:S.type,shaderName:S.name,vertexShader:ae,fragmentShader:Y,defines:S.defines,customVertexShaderID:it,customFragmentShaderID:vt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:d,batching:Xt,batchingColor:Xt&&D._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&D.instanceColor!==null,instancingMorph:Lt&&D.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:rt===null?s.outputColorSpace:rt.isXRRenderTarget===!0?rt.texture.colorSpace:Wn,alphaToCoverage:!!S.alphaToCoverage,map:be,matcap:jt,envMap:Ae,envMapMode:Ae&&q.mapping,envMapCubeUVHeight:z,aoMap:U,lightMap:cn,bumpMap:Zt,normalMap:$t,displacementMap:f&&Tt,emissiveMap:xe,normalMapObjectSpace:$t&&S.normalMapType===pu,normalMapTangentSpace:$t&&S.normalMapType===du,metalnessMap:bt,roughnessMap:A,anisotropy:M,anisotropyMap:lt,clearcoat:H,clearcoatMap:dt,clearcoatNormalMap:te,clearcoatRoughnessMap:nt,dispersion:$,iridescence:K,iridescenceMap:pt,iridescenceThicknessMap:It,sheen:Z,sheenColorMap:Ut,sheenRoughnessMap:mt,specularMap:Jt,specularColorMap:Ht,specularIntensityMap:me,transmission:yt,transmissionMap:N,thicknessMap:at,gradientMap:X,opaque:S.transparent===!1&&S.blending===Ci&&S.alphaToCoverage===!1,alphaMap:J,alphaTest:ut,alphaHash:ct,combine:S.combine,mapUv:be&&v(S.map.channel),aoMapUv:U&&v(S.aoMap.channel),lightMapUv:cn&&v(S.lightMap.channel),bumpMapUv:Zt&&v(S.bumpMap.channel),normalMapUv:$t&&v(S.normalMap.channel),displacementMapUv:Tt&&v(S.displacementMap.channel),emissiveMapUv:xe&&v(S.emissiveMap.channel),metalnessMapUv:bt&&v(S.metalnessMap.channel),roughnessMapUv:A&&v(S.roughnessMap.channel),anisotropyMapUv:lt&&v(S.anisotropyMap.channel),clearcoatMapUv:dt&&v(S.clearcoatMap.channel),clearcoatNormalMapUv:te&&v(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&v(S.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&v(S.iridescenceMap.channel),iridescenceThicknessMapUv:It&&v(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ut&&v(S.sheenColorMap.channel),sheenRoughnessMapUv:mt&&v(S.sheenRoughnessMap.channel),specularMapUv:Jt&&v(S.specularMap.channel),specularColorMapUv:Ht&&v(S.specularColorMap.channel),specularIntensityMapUv:me&&v(S.specularIntensityMap.channel),transmissionMapUv:N&&v(S.transmissionMap.channel),thicknessMapUv:at&&v(S.thicknessMap.channel),alphaMapUv:J&&v(S.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&($t||M),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!V.attributes.uv&&(be||J),fog:!!B,useFog:S.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:wt,skinning:D.isSkinnedMesh===!0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:Mt,morphTextureStride:Wt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&I.length>0,shadowMapType:s.shadowMap.type,toneMapping:we,decodeVideoTexture:be&&S.map.isVideoTexture===!0&&ne.getTransfer(S.map.colorSpace)===ue,decodeVideoTextureEmissive:xe&&S.emissiveMap.isVideoTexture===!0&&ne.getTransfer(S.emissiveMap.colorSpace)===ue,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Fe,flipSided:S.side===ke,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:zt&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(zt&&S.extensions.multiDraw===!0||Xt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Ve.vertexUv1s=c.has(1),Ve.vertexUv2s=c.has(2),Ve.vertexUv3s=c.has(3),c.clear(),Ve}function p(S){let y=[];if(S.shaderID?y.push(S.shaderID):(y.push(S.customVertexShaderID),y.push(S.customFragmentShaderID)),S.defines!==void 0)for(let I in S.defines)y.push(I),y.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(b(y,S),_(y,S),y.push(s.outputColorSpace)),y.push(S.customProgramCacheKey),y.join()}function b(S,y){S.push(y.precision),S.push(y.outputColorSpace),S.push(y.envMapMode),S.push(y.envMapCubeUVHeight),S.push(y.mapUv),S.push(y.alphaMapUv),S.push(y.lightMapUv),S.push(y.aoMapUv),S.push(y.bumpMapUv),S.push(y.normalMapUv),S.push(y.displacementMapUv),S.push(y.emissiveMapUv),S.push(y.metalnessMapUv),S.push(y.roughnessMapUv),S.push(y.anisotropyMapUv),S.push(y.clearcoatMapUv),S.push(y.clearcoatNormalMapUv),S.push(y.clearcoatRoughnessMapUv),S.push(y.iridescenceMapUv),S.push(y.iridescenceThicknessMapUv),S.push(y.sheenColorMapUv),S.push(y.sheenRoughnessMapUv),S.push(y.specularMapUv),S.push(y.specularColorMapUv),S.push(y.specularIntensityMapUv),S.push(y.transmissionMapUv),S.push(y.thicknessMapUv),S.push(y.combine),S.push(y.fogExp2),S.push(y.sizeAttenuation),S.push(y.morphTargetsCount),S.push(y.morphAttributeCount),S.push(y.numDirLights),S.push(y.numPointLights),S.push(y.numSpotLights),S.push(y.numSpotLightMaps),S.push(y.numHemiLights),S.push(y.numRectAreaLights),S.push(y.numDirLightShadows),S.push(y.numPointLightShadows),S.push(y.numSpotLightShadows),S.push(y.numSpotLightShadowsWithMaps),S.push(y.numLightProbes),S.push(y.shadowMapType),S.push(y.toneMapping),S.push(y.numClippingPlanes),S.push(y.numClipIntersection),S.push(y.depthPacking)}function _(S,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),S.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),S.push(o.mask)}function x(S){let y=m[S.type],I;if(y){let P=On[y];I=Xi.clone(P.uniforms)}else I=S.uniforms;return I}function E(S,y){let I;for(let P=0,D=h.length;P<D;P++){let B=h[P];if(B.cacheKey===y){I=B,++I.usedTimes;break}}return I===void 0&&(I=new wg(s,y,S,r),h.push(I)),I}function T(S){if(--S.usedTimes===0){let y=h.indexOf(S);h[y]=h[h.length-1],h.pop(),S.destroy()}}function R(S){l.remove(S)}function C(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:x,acquireProgram:E,releaseProgram:T,releaseShaderCache:R,programs:h,dispose:C}}function Ag(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function Rg(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Zu(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function $u(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,f,d,m,v,g){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:v,group:g},s[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=v,p.group=g),t++,p}function o(u,f,d,m,v,g){let p=a(u,f,d,m,v,g);d.transmission>0?n.push(p):d.transparent===!0?i.push(p):e.push(p)}function l(u,f,d,m,v,g){let p=a(u,f,d,m,v,g);d.transmission>0?n.unshift(p):d.transparent===!0?i.unshift(p):e.unshift(p)}function c(u,f){e.length>1&&e.sort(u||Rg),n.length>1&&n.sort(f||Zu),i.length>1&&i.sort(f||Zu)}function h(){for(let u=t,f=s.length;u<f;u++){let d=s[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function Cg(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new $u,s.set(n,[a])):i>=r.length?(a=new $u,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function Pg(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Ct};break;case"SpotLight":e={position:new L,direction:new L,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":e={color:new Ct,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function Ig(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var Lg=0;function Dg(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Ug(s){let t=new Pg,e=Ig(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new L);let i=new L,r=new Bt,a=new Bt;function o(c){let h=0,u=0,f=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let d=0,m=0,v=0,g=0,p=0,b=0,_=0,x=0,E=0,T=0,R=0;c.sort(Dg);for(let S=0,y=c.length;S<y;S++){let I=c[S],P=I.color,D=I.intensity,B=I.distance,V=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)h+=P.r*D,u+=P.g*D,f+=P.b*D;else if(I.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(I.sh.coefficients[F],D);R++}else if(I.isDirectionalLight){let F=t.get(I);if(F.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let q=I.shadow,z=e.get(I);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,n.directionalShadow[d]=z,n.directionalShadowMap[d]=V,n.directionalShadowMatrix[d]=I.shadow.matrix,b++}n.directional[d]=F,d++}else if(I.isSpotLight){let F=t.get(I);F.position.setFromMatrixPosition(I.matrixWorld),F.color.copy(P).multiplyScalar(D),F.distance=B,F.coneCos=Math.cos(I.angle),F.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),F.decay=I.decay,n.spot[v]=F;let q=I.shadow;if(I.map&&(n.spotLightMap[E]=I.map,E++,q.updateMatrices(I),I.castShadow&&T++),n.spotLightMatrix[v]=q.matrix,I.castShadow){let z=e.get(I);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,n.spotShadow[v]=z,n.spotShadowMap[v]=V,x++}v++}else if(I.isRectAreaLight){let F=t.get(I);F.color.copy(P).multiplyScalar(D),F.halfWidth.set(I.width*.5,0,0),F.halfHeight.set(0,I.height*.5,0),n.rectArea[g]=F,g++}else if(I.isPointLight){let F=t.get(I);if(F.color.copy(I.color).multiplyScalar(I.intensity),F.distance=I.distance,F.decay=I.decay,I.castShadow){let q=I.shadow,z=e.get(I);z.shadowIntensity=q.intensity,z.shadowBias=q.bias,z.shadowNormalBias=q.normalBias,z.shadowRadius=q.radius,z.shadowMapSize=q.mapSize,z.shadowCameraNear=q.camera.near,z.shadowCameraFar=q.camera.far,n.pointShadow[m]=z,n.pointShadowMap[m]=V,n.pointShadowMatrix[m]=I.shadow.matrix,_++}n.point[m]=F,m++}else if(I.isHemisphereLight){let F=t.get(I);F.skyColor.copy(I.color).multiplyScalar(D),F.groundColor.copy(I.groundColor).multiplyScalar(D),n.hemi[p]=F,p++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=st.LTC_FLOAT_1,n.rectAreaLTC2=st.LTC_FLOAT_2):(n.rectAreaLTC1=st.LTC_HALF_1,n.rectAreaLTC2=st.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let C=n.hash;(C.directionalLength!==d||C.pointLength!==m||C.spotLength!==v||C.rectAreaLength!==g||C.hemiLength!==p||C.numDirectionalShadows!==b||C.numPointShadows!==_||C.numSpotShadows!==x||C.numSpotMaps!==E||C.numLightProbes!==R)&&(n.directional.length=d,n.spot.length=v,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=x+E-T,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=R,C.directionalLength=d,C.pointLength=m,C.spotLength=v,C.rectAreaLength=g,C.hemiLength=p,C.numDirectionalShadows=b,C.numPointShadows=_,C.numSpotShadows=x,C.numSpotMaps=E,C.numLightProbes=R,n.version=Lg++)}function l(c,h){let u=0,f=0,d=0,m=0,v=0,g=h.matrixWorldInverse;for(let p=0,b=c.length;p<b;p++){let _=c[p];if(_.isDirectionalLight){let x=n.directional[u];x.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),u++}else if(_.isSpotLight){let x=n.spot[d];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),d++}else if(_.isRectAreaLight){let x=n.rectArea[m];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(g),a.identity(),r.copy(_.matrixWorld),r.premultiply(g),a.extractRotation(r),x.halfWidth.set(_.width*.5,0,0),x.halfHeight.set(0,_.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),m++}else if(_.isPointLight){let x=n.point[f];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(g),f++}else if(_.isHemisphereLight){let x=n.hemi[v];x.direction.setFromMatrixPosition(_.matrixWorld),x.direction.transformDirection(g),v++}}}return{setup:o,setupView:l,state:n}}function Ju(s){let t=new Ug(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}let c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Ng(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new Ju(s),t.set(i,[o])):r>=a.length?(o=new Ju(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Og=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Bg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function kg(s,t,e){let n=new ds,i=new xt,r=new xt,a=new se,o=new Ca({depthPacking:fu}),l=new Pa,c={},h=e.maxTextureSize,u={[wn]:ke,[ke]:wn,[Fe]:Fe},f=new de({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xt},radius:{value:4}},vertexShader:Og,fragmentShader:Bg}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new ge;m.setAttribute("position",new Kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new fe(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Kl;let p=this.type;this.render=function(T,R,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;let S=s.getRenderTarget(),y=s.getActiveCubeFace(),I=s.getActiveMipmapLevel(),P=s.state;P.setBlending(Jn),P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);let D=p!==Dn&&this.type===Dn,B=p===Dn&&this.type!==Dn;for(let V=0,F=T.length;V<F;V++){let q=T[V],z=q.shadow;if(z===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);let tt=z.getFrameExtents();if(i.multiply(tt),r.copy(z.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/tt.x),i.x=r.x*tt.x,z.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/tt.y),i.y=r.y*tt.y,z.mapSize.y=r.y)),z.map===null||D===!0||B===!0){let Mt=this.type!==Dn?{minFilter:Qe,magFilter:Qe}:{};z.map!==null&&z.map.dispose(),z.map=new dn(i.x,i.y,Mt),z.map.texture.name=q.name+".shadowMap",z.camera.updateProjectionMatrix()}s.setRenderTarget(z.map),s.clear();let ht=z.getViewportCount();for(let Mt=0;Mt<ht;Mt++){let Wt=z.getViewport(Mt);a.set(r.x*Wt.x,r.y*Wt.y,r.x*Wt.z,r.y*Wt.w),P.viewport(a),z.updateMatrices(q,Mt),n=z.getFrustum(),x(R,C,z.camera,q,this.type)}z.isPointLightShadow!==!0&&this.type===Dn&&b(z,C),z.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(S,y,I)};function b(T,R){let C=t.update(v);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,d.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new dn(i.x,i.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(R,null,C,f,v,null),d.uniforms.shadow_pass.value=T.mapPass.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(R,null,C,d,v,null)}function _(T,R,C,S){let y=null,I=C.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(I!==void 0)y=I;else if(y=C.isPointLight===!0?l:o,s.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){let P=y.uuid,D=R.uuid,B=c[P];B===void 0&&(B={},c[P]=B);let V=B[D];V===void 0&&(V=y.clone(),B[D]=V,R.addEventListener("dispose",E)),y=V}if(y.visible=R.visible,y.wireframe=R.wireframe,S===Dn?y.side=R.shadowSide!==null?R.shadowSide:R.side:y.side=R.shadowSide!==null?R.shadowSide:u[R.side],y.alphaMap=R.alphaMap,y.alphaTest=R.alphaTest,y.map=R.map,y.clipShadows=R.clipShadows,y.clippingPlanes=R.clippingPlanes,y.clipIntersection=R.clipIntersection,y.displacementMap=R.displacementMap,y.displacementScale=R.displacementScale,y.displacementBias=R.displacementBias,y.wireframeLinewidth=R.wireframeLinewidth,y.linewidth=R.linewidth,C.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let P=s.properties.get(y);P.light=C}return y}function x(T,R,C,S,y){if(T.visible===!1)return;if(T.layers.test(R.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&y===Dn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,T.matrixWorld);let D=t.update(T),B=T.material;if(Array.isArray(B)){let V=D.groups;for(let F=0,q=V.length;F<q;F++){let z=V[F],tt=B[z.materialIndex];if(tt&&tt.visible){let ht=_(T,tt,S,y);T.onBeforeShadow(s,T,R,C,D,ht,z),s.renderBufferDirect(C,null,D,ht,T,z),T.onAfterShadow(s,T,R,C,D,ht,z)}}}else if(B.visible){let V=_(T,B,S,y);T.onBeforeShadow(s,T,R,C,D,V,null),s.renderBufferDirect(C,null,D,V,T,null),T.onAfterShadow(s,T,R,C,D,V,null)}}let P=T.children;for(let D=0,B=P.length;D<B;D++)x(P[D],R,C,S,y)}function E(T){T.target.removeEventListener("dispose",E);for(let C in c){let S=c[C],y=T.target.uuid;y in S&&(S[y].dispose(),delete S[y])}}}var Fg={[qa]:Xa,[Ya]:Ja,[Za]:Ka,[Ii]:$a,[Xa]:qa,[Ja]:Ya,[Ka]:Za,[$a]:Ii};function zg(s,t){function e(){let N=!1,at=new se,X=null,J=new se(0,0,0,0);return{setMask:function(ut){X!==ut&&!N&&(s.colorMask(ut,ut,ut,ut),X=ut)},setLocked:function(ut){N=ut},setClear:function(ut,ct,zt,we,Ve){Ve===!0&&(ut*=we,ct*=we,zt*=we),at.set(ut,ct,zt,we),J.equals(at)===!1&&(s.clearColor(ut,ct,zt,we),J.copy(at))},reset:function(){N=!1,X=null,J.set(-1,0,0,0)}}}function n(){let N=!1,at=!1,X=null,J=null,ut=null;return{setReversed:function(ct){if(at!==ct){let zt=t.get("EXT_clip_control");at?zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.ZERO_TO_ONE_EXT):zt.clipControlEXT(zt.LOWER_LEFT_EXT,zt.NEGATIVE_ONE_TO_ONE_EXT);let we=ut;ut=null,this.setClear(we)}at=ct},getReversed:function(){return at},setTest:function(ct){ct?rt(s.DEPTH_TEST):wt(s.DEPTH_TEST)},setMask:function(ct){X!==ct&&!N&&(s.depthMask(ct),X=ct)},setFunc:function(ct){if(at&&(ct=Fg[ct]),J!==ct){switch(ct){case qa:s.depthFunc(s.NEVER);break;case Xa:s.depthFunc(s.ALWAYS);break;case Ya:s.depthFunc(s.LESS);break;case Ii:s.depthFunc(s.LEQUAL);break;case Za:s.depthFunc(s.EQUAL);break;case $a:s.depthFunc(s.GEQUAL);break;case Ja:s.depthFunc(s.GREATER);break;case Ka:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}J=ct}},setLocked:function(ct){N=ct},setClear:function(ct){ut!==ct&&(at&&(ct=1-ct),s.clearDepth(ct),ut=ct)},reset:function(){N=!1,X=null,J=null,ut=null,at=!1}}}function i(){let N=!1,at=null,X=null,J=null,ut=null,ct=null,zt=null,we=null,Ve=null;return{setTest:function(he){N||(he?rt(s.STENCIL_TEST):wt(s.STENCIL_TEST))},setMask:function(he){at!==he&&!N&&(s.stencilMask(he),at=he)},setFunc:function(he,_n,Bn){(X!==he||J!==_n||ut!==Bn)&&(s.stencilFunc(he,_n,Bn),X=he,J=_n,ut=Bn)},setOp:function(he,_n,Bn){(ct!==he||zt!==_n||we!==Bn)&&(s.stencilOp(he,_n,Bn),ct=he,zt=_n,we=Bn)},setLocked:function(he){N=he},setClear:function(he){Ve!==he&&(s.clearStencil(he),Ve=he)},reset:function(){N=!1,at=null,X=null,J=null,ut=null,ct=null,zt=null,we=null,Ve=null}}}let r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],m=null,v=!1,g=null,p=null,b=null,_=null,x=null,E=null,T=null,R=new Ct(0,0,0),C=0,S=!1,y=null,I=null,P=null,D=null,B=null,V=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,q=0,z=s.getParameter(s.VERSION);z.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(z)[1]),F=q>=1):z.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(z)[1]),F=q>=2);let tt=null,ht={},Mt=s.getParameter(s.SCISSOR_BOX),Wt=s.getParameter(s.VIEWPORT),ae=new se().fromArray(Mt),Y=new se().fromArray(Wt);function it(N,at,X,J){let ut=new Uint8Array(4),ct=s.createTexture();s.bindTexture(N,ct),s.texParameteri(N,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(N,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let zt=0;zt<X;zt++)N===s.TEXTURE_3D||N===s.TEXTURE_2D_ARRAY?s.texImage3D(at,0,s.RGBA,1,1,J,0,s.RGBA,s.UNSIGNED_BYTE,ut):s.texImage2D(at+zt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ut);return ct}let vt={};vt[s.TEXTURE_2D]=it(s.TEXTURE_2D,s.TEXTURE_2D,1),vt[s.TEXTURE_CUBE_MAP]=it(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),vt[s.TEXTURE_2D_ARRAY]=it(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),vt[s.TEXTURE_3D]=it(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),rt(s.DEPTH_TEST),a.setFunc(Ii),Zt(!1),$t(Jl),rt(s.CULL_FACE),U(Jn);function rt(N){h[N]!==!0&&(s.enable(N),h[N]=!0)}function wt(N){h[N]!==!1&&(s.disable(N),h[N]=!1)}function Lt(N,at){return u[N]!==at?(s.bindFramebuffer(N,at),u[N]=at,N===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=at),N===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=at),!0):!1}function Xt(N,at){let X=d,J=!1;if(N){X=f.get(at),X===void 0&&(X=[],f.set(at,X));let ut=N.textures;if(X.length!==ut.length||X[0]!==s.COLOR_ATTACHMENT0){for(let ct=0,zt=ut.length;ct<zt;ct++)X[ct]=s.COLOR_ATTACHMENT0+ct;X.length=ut.length,J=!0}}else X[0]!==s.BACK&&(X[0]=s.BACK,J=!0);J&&s.drawBuffers(X)}function be(N){return m!==N?(s.useProgram(N),m=N,!0):!1}let jt={[ci]:s.FUNC_ADD,[Fh]:s.FUNC_SUBTRACT,[zh]:s.FUNC_REVERSE_SUBTRACT};jt[Hh]=s.MIN,jt[Vh]=s.MAX;let Ae={[Wa]:s.ZERO,[ms]:s.ONE,[Gh]:s.SRC_COLOR,[oa]:s.SRC_ALPHA,[$h]:s.SRC_ALPHA_SATURATE,[Yh]:s.DST_COLOR,[qh]:s.DST_ALPHA,[Wh]:s.ONE_MINUS_SRC_COLOR,[Pi]:s.ONE_MINUS_SRC_ALPHA,[Zh]:s.ONE_MINUS_DST_COLOR,[Xh]:s.ONE_MINUS_DST_ALPHA,[Jh]:s.CONSTANT_COLOR,[Kh]:s.ONE_MINUS_CONSTANT_COLOR,[Qh]:s.CONSTANT_ALPHA,[jh]:s.ONE_MINUS_CONSTANT_ALPHA};function U(N,at,X,J,ut,ct,zt,we,Ve,he){if(N===Jn){v===!0&&(wt(s.BLEND),v=!1);return}if(v===!1&&(rt(s.BLEND),v=!0),N!==dr){if(N!==g||he!==S){if((p!==ci||x!==ci)&&(s.blendEquation(s.FUNC_ADD),p=ci,x=ci),he)switch(N){case Ci:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case zi:s.blendFunc(s.ONE,s.ONE);break;case Ql:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case jl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Ci:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case zi:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case Ql:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case jl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}b=null,_=null,E=null,T=null,R.set(0,0,0),C=0,g=N,S=he}return}ut=ut||at,ct=ct||X,zt=zt||J,(at!==p||ut!==x)&&(s.blendEquationSeparate(jt[at],jt[ut]),p=at,x=ut),(X!==b||J!==_||ct!==E||zt!==T)&&(s.blendFuncSeparate(Ae[X],Ae[J],Ae[ct],Ae[zt]),b=X,_=J,E=ct,T=zt),(we.equals(R)===!1||Ve!==C)&&(s.blendColor(we.r,we.g,we.b,Ve),R.copy(we),C=Ve),g=N,S=!1}function cn(N,at){N.side===Fe?wt(s.CULL_FACE):rt(s.CULL_FACE);let X=N.side===ke;at&&(X=!X),Zt(X),N.blending===Ci&&N.transparent===!1?U(Jn):U(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let J=N.stencilWrite;o.setTest(J),J&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),xe(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?rt(s.SAMPLE_ALPHA_TO_COVERAGE):wt(s.SAMPLE_ALPHA_TO_COVERAGE)}function Zt(N){y!==N&&(N?s.frontFace(s.CW):s.frontFace(s.CCW),y=N)}function $t(N){N!==Bh?(rt(s.CULL_FACE),N!==I&&(N===Jl?s.cullFace(s.BACK):N===kh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):wt(s.CULL_FACE),I=N}function Tt(N){N!==P&&(F&&s.lineWidth(N),P=N)}function xe(N,at,X){N?(rt(s.POLYGON_OFFSET_FILL),(D!==at||B!==X)&&(s.polygonOffset(at,X),D=at,B=X)):wt(s.POLYGON_OFFSET_FILL)}function bt(N){N?rt(s.SCISSOR_TEST):wt(s.SCISSOR_TEST)}function A(N){N===void 0&&(N=s.TEXTURE0+V-1),tt!==N&&(s.activeTexture(N),tt=N)}function M(N,at,X){X===void 0&&(tt===null?X=s.TEXTURE0+V-1:X=tt);let J=ht[X];J===void 0&&(J={type:void 0,texture:void 0},ht[X]=J),(J.type!==N||J.texture!==at)&&(tt!==X&&(s.activeTexture(X),tt=X),s.bindTexture(N,at||vt[N]),J.type=N,J.texture=at)}function H(){let N=ht[tt];N!==void 0&&N.type!==void 0&&(s.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function $(){try{s.compressedTexImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function K(){try{s.compressedTexImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Z(){try{s.texSubImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function yt(){try{s.texSubImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function lt(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function dt(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function te(){try{s.texStorage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function nt(){try{s.texStorage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function pt(){try{s.texImage2D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function It(){try{s.texImage3D.apply(s,arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ut(N){ae.equals(N)===!1&&(s.scissor(N.x,N.y,N.z,N.w),ae.copy(N))}function mt(N){Y.equals(N)===!1&&(s.viewport(N.x,N.y,N.z,N.w),Y.copy(N))}function Jt(N,at){let X=c.get(at);X===void 0&&(X=new WeakMap,c.set(at,X));let J=X.get(N);J===void 0&&(J=s.getUniformBlockIndex(at,N.name),X.set(N,J))}function Ht(N,at){let J=c.get(at).get(N);l.get(at)!==J&&(s.uniformBlockBinding(at,J,N.__bindingPointIndex),l.set(at,J))}function me(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},tt=null,ht={},u={},f=new WeakMap,d=[],m=null,v=!1,g=null,p=null,b=null,_=null,x=null,E=null,T=null,R=new Ct(0,0,0),C=0,S=!1,y=null,I=null,P=null,D=null,B=null,ae.set(0,0,s.canvas.width,s.canvas.height),Y.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:rt,disable:wt,bindFramebuffer:Lt,drawBuffers:Xt,useProgram:be,setBlending:U,setMaterial:cn,setFlipSided:Zt,setCullFace:$t,setLineWidth:Tt,setPolygonOffset:xe,setScissorTest:bt,activeTexture:A,bindTexture:M,unbindTexture:H,compressedTexImage2D:$,compressedTexImage3D:K,texImage2D:pt,texImage3D:It,updateUBOMapping:Jt,uniformBlockBinding:Ht,texStorage2D:te,texStorage3D:nt,texSubImage2D:Z,texSubImage3D:yt,compressedTexSubImage2D:lt,compressedTexSubImage3D:dt,scissor:Ut,viewport:mt,reset:me}}function Hg(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new xt,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,M){return d?new OffscreenCanvas(A,M):Gs("canvas")}function v(A,M,H){let $=1,K=bt(A);if((K.width>H||K.height>H)&&($=H/Math.max(K.width,K.height)),$<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let Z=Math.floor($*K.width),yt=Math.floor($*K.height);u===void 0&&(u=m(Z,yt));let lt=M?m(Z,yt):u;return lt.width=Z,lt.height=yt,lt.getContext("2d").drawImage(A,0,0,Z,yt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+Z+"x"+yt+")."),lt}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),A;return A}function g(A){return A.generateMipmaps}function p(A){s.generateMipmap(A)}function b(A){return A.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?s.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function _(A,M,H,$,K=!1){if(A!==null){if(s[A]!==void 0)return s[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Z=M;if(M===s.RED&&(H===s.FLOAT&&(Z=s.R32F),H===s.HALF_FLOAT&&(Z=s.R16F),H===s.UNSIGNED_BYTE&&(Z=s.R8)),M===s.RED_INTEGER&&(H===s.UNSIGNED_BYTE&&(Z=s.R8UI),H===s.UNSIGNED_SHORT&&(Z=s.R16UI),H===s.UNSIGNED_INT&&(Z=s.R32UI),H===s.BYTE&&(Z=s.R8I),H===s.SHORT&&(Z=s.R16I),H===s.INT&&(Z=s.R32I)),M===s.RG&&(H===s.FLOAT&&(Z=s.RG32F),H===s.HALF_FLOAT&&(Z=s.RG16F),H===s.UNSIGNED_BYTE&&(Z=s.RG8)),M===s.RG_INTEGER&&(H===s.UNSIGNED_BYTE&&(Z=s.RG8UI),H===s.UNSIGNED_SHORT&&(Z=s.RG16UI),H===s.UNSIGNED_INT&&(Z=s.RG32UI),H===s.BYTE&&(Z=s.RG8I),H===s.SHORT&&(Z=s.RG16I),H===s.INT&&(Z=s.RG32I)),M===s.RGB_INTEGER&&(H===s.UNSIGNED_BYTE&&(Z=s.RGB8UI),H===s.UNSIGNED_SHORT&&(Z=s.RGB16UI),H===s.UNSIGNED_INT&&(Z=s.RGB32UI),H===s.BYTE&&(Z=s.RGB8I),H===s.SHORT&&(Z=s.RGB16I),H===s.INT&&(Z=s.RGB32I)),M===s.RGBA_INTEGER&&(H===s.UNSIGNED_BYTE&&(Z=s.RGBA8UI),H===s.UNSIGNED_SHORT&&(Z=s.RGBA16UI),H===s.UNSIGNED_INT&&(Z=s.RGBA32UI),H===s.BYTE&&(Z=s.RGBA8I),H===s.SHORT&&(Z=s.RGBA16I),H===s.INT&&(Z=s.RGBA32I)),M===s.RGB&&H===s.UNSIGNED_INT_5_9_9_9_REV&&(Z=s.RGB9_E5),M===s.RGBA){let yt=K?Hs:ne.getTransfer($);H===s.FLOAT&&(Z=s.RGBA32F),H===s.HALF_FLOAT&&(Z=s.RGBA16F),H===s.UNSIGNED_BYTE&&(Z=yt===ue?s.SRGB8_ALPHA8:s.RGBA8),H===s.UNSIGNED_SHORT_4_4_4_4&&(Z=s.RGBA4),H===s.UNSIGNED_SHORT_5_5_5_1&&(Z=s.RGB5_A1)}return(Z===s.R16F||Z===s.R32F||Z===s.RG16F||Z===s.RG32F||Z===s.RGBA16F||Z===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function x(A,M){let H;return A?M===null||M===pi||M===Gi?H=s.DEPTH24_STENCIL8:M===vn?H=s.DEPTH32F_STENCIL8:M===gs&&(H=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===pi||M===Gi?H=s.DEPTH_COMPONENT24:M===vn?H=s.DEPTH_COMPONENT32F:M===gs&&(H=s.DEPTH_COMPONENT16),H}function E(A,M){return g(A)===!0||A.isFramebufferTexture&&A.minFilter!==Qe&&A.minFilter!==je?Math.log2(Math.max(M.width,M.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?M.mipmaps.length:1}function T(A){let M=A.target;M.removeEventListener("dispose",T),C(M),M.isVideoTexture&&h.delete(M)}function R(A){let M=A.target;M.removeEventListener("dispose",R),y(M)}function C(A){let M=n.get(A);if(M.__webglInit===void 0)return;let H=A.source,$=f.get(H);if($){let K=$[M.__cacheKey];K.usedTimes--,K.usedTimes===0&&S(A),Object.keys($).length===0&&f.delete(H)}n.remove(A)}function S(A){let M=n.get(A);s.deleteTexture(M.__webglTexture);let H=A.source,$=f.get(H);delete $[M.__cacheKey],a.memory.textures--}function y(A){let M=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(M.__webglFramebuffer[$]))for(let K=0;K<M.__webglFramebuffer[$].length;K++)s.deleteFramebuffer(M.__webglFramebuffer[$][K]);else s.deleteFramebuffer(M.__webglFramebuffer[$]);M.__webglDepthbuffer&&s.deleteRenderbuffer(M.__webglDepthbuffer[$])}else{if(Array.isArray(M.__webglFramebuffer))for(let $=0;$<M.__webglFramebuffer.length;$++)s.deleteFramebuffer(M.__webglFramebuffer[$]);else s.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&s.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&s.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let $=0;$<M.__webglColorRenderbuffer.length;$++)M.__webglColorRenderbuffer[$]&&s.deleteRenderbuffer(M.__webglColorRenderbuffer[$]);M.__webglDepthRenderbuffer&&s.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let H=A.textures;for(let $=0,K=H.length;$<K;$++){let Z=n.get(H[$]);Z.__webglTexture&&(s.deleteTexture(Z.__webglTexture),a.memory.textures--),n.remove(H[$])}n.remove(A)}let I=0;function P(){I=0}function D(){let A=I;return A>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+i.maxTextures),I+=1,A}function B(A){let M=[];return M.push(A.wrapS),M.push(A.wrapT),M.push(A.wrapR||0),M.push(A.magFilter),M.push(A.minFilter),M.push(A.anisotropy),M.push(A.internalFormat),M.push(A.format),M.push(A.type),M.push(A.generateMipmaps),M.push(A.premultiplyAlpha),M.push(A.flipY),M.push(A.unpackAlignment),M.push(A.colorSpace),M.join()}function V(A,M){let H=n.get(A);if(A.isVideoTexture&&Tt(A),A.isRenderTargetTexture===!1&&A.version>0&&H.__version!==A.version){let $=A.image;if($===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(H,A,M);return}}e.bindTexture(s.TEXTURE_2D,H.__webglTexture,s.TEXTURE0+M)}function F(A,M){let H=n.get(A);if(A.version>0&&H.__version!==A.version){Y(H,A,M);return}e.bindTexture(s.TEXTURE_2D_ARRAY,H.__webglTexture,s.TEXTURE0+M)}function q(A,M){let H=n.get(A);if(A.version>0&&H.__version!==A.version){Y(H,A,M);return}e.bindTexture(s.TEXTURE_3D,H.__webglTexture,s.TEXTURE0+M)}function z(A,M){let H=n.get(A);if(A.version>0&&H.__version!==A.version){it(H,A,M);return}e.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture,s.TEXTURE0+M)}let tt={[la]:s.REPEAT,[li]:s.CLAMP_TO_EDGE,[ca]:s.MIRRORED_REPEAT},ht={[Qe]:s.NEAREST,[hu]:s.NEAREST_MIPMAP_NEAREST,[mr]:s.NEAREST_MIPMAP_LINEAR,[je]:s.LINEAR,[to]:s.LINEAR_MIPMAP_NEAREST,[Un]:s.LINEAR_MIPMAP_LINEAR},Mt={[mu]:s.NEVER,[Mu]:s.ALWAYS,[gu]:s.LESS,[uc]:s.LEQUAL,[vu]:s.EQUAL,[yu]:s.GEQUAL,[xu]:s.GREATER,[_u]:s.NOTEQUAL};function Wt(A,M){if(M.type===vn&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===je||M.magFilter===to||M.magFilter===mr||M.magFilter===Un||M.minFilter===je||M.minFilter===to||M.minFilter===mr||M.minFilter===Un)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(A,s.TEXTURE_WRAP_S,tt[M.wrapS]),s.texParameteri(A,s.TEXTURE_WRAP_T,tt[M.wrapT]),(A===s.TEXTURE_3D||A===s.TEXTURE_2D_ARRAY)&&s.texParameteri(A,s.TEXTURE_WRAP_R,tt[M.wrapR]),s.texParameteri(A,s.TEXTURE_MAG_FILTER,ht[M.magFilter]),s.texParameteri(A,s.TEXTURE_MIN_FILTER,ht[M.minFilter]),M.compareFunction&&(s.texParameteri(A,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(A,s.TEXTURE_COMPARE_FUNC,Mt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Qe||M.minFilter!==mr&&M.minFilter!==Un||M.type===vn&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");s.texParameterf(A,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,i.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function ae(A,M){let H=!1;A.__webglInit===void 0&&(A.__webglInit=!0,M.addEventListener("dispose",T));let $=M.source,K=f.get($);K===void 0&&(K={},f.set($,K));let Z=B(M);if(Z!==A.__cacheKey){K[Z]===void 0&&(K[Z]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,H=!0),K[Z].usedTimes++;let yt=K[A.__cacheKey];yt!==void 0&&(K[A.__cacheKey].usedTimes--,yt.usedTimes===0&&S(M)),A.__cacheKey=Z,A.__webglTexture=K[Z].texture}return H}function Y(A,M,H){let $=s.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&($=s.TEXTURE_2D_ARRAY),M.isData3DTexture&&($=s.TEXTURE_3D);let K=ae(A,M),Z=M.source;e.bindTexture($,A.__webglTexture,s.TEXTURE0+H);let yt=n.get(Z);if(Z.version!==yt.__version||K===!0){e.activeTexture(s.TEXTURE0+H);let lt=ne.getPrimaries(ne.workingColorSpace),dt=M.colorSpace===Rn?null:ne.getPrimaries(M.colorSpace),te=M.colorSpace===Rn||lt===dt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,M.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,M.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,te);let nt=v(M.image,!1,i.maxTextureSize);nt=xe(M,nt);let pt=r.convert(M.format,M.colorSpace),It=r.convert(M.type),Ut=_(M.internalFormat,pt,It,M.colorSpace,M.isVideoTexture);Wt($,M);let mt,Jt=M.mipmaps,Ht=M.isVideoTexture!==!0,me=yt.__version===void 0||K===!0,N=Z.dataReady,at=E(M,nt);if(M.isDepthTexture)Ut=x(M.format===Li,M.type),me&&(Ht?e.texStorage2D(s.TEXTURE_2D,1,Ut,nt.width,nt.height):e.texImage2D(s.TEXTURE_2D,0,Ut,nt.width,nt.height,0,pt,It,null));else if(M.isDataTexture)if(Jt.length>0){Ht&&me&&e.texStorage2D(s.TEXTURE_2D,at,Ut,Jt[0].width,Jt[0].height);for(let X=0,J=Jt.length;X<J;X++)mt=Jt[X],Ht?N&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,mt.width,mt.height,pt,It,mt.data):e.texImage2D(s.TEXTURE_2D,X,Ut,mt.width,mt.height,0,pt,It,mt.data);M.generateMipmaps=!1}else Ht?(me&&e.texStorage2D(s.TEXTURE_2D,at,Ut,nt.width,nt.height),N&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,nt.width,nt.height,pt,It,nt.data)):e.texImage2D(s.TEXTURE_2D,0,Ut,nt.width,nt.height,0,pt,It,nt.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){Ht&&me&&e.texStorage3D(s.TEXTURE_2D_ARRAY,at,Ut,Jt[0].width,Jt[0].height,nt.depth);for(let X=0,J=Jt.length;X<J;X++)if(mt=Jt[X],M.format!==an)if(pt!==null)if(Ht){if(N)if(M.layerUpdates.size>0){let ut=xc(mt.width,mt.height,M.format,M.type);for(let ct of M.layerUpdates){let zt=mt.data.subarray(ct*ut/mt.data.BYTES_PER_ELEMENT,(ct+1)*ut/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,ct,mt.width,mt.height,1,pt,zt)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,mt.width,mt.height,nt.depth,pt,mt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,X,Ut,mt.width,mt.height,nt.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ht?N&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,X,0,0,0,mt.width,mt.height,nt.depth,pt,It,mt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,X,Ut,mt.width,mt.height,nt.depth,0,pt,It,mt.data)}else{Ht&&me&&e.texStorage2D(s.TEXTURE_2D,at,Ut,Jt[0].width,Jt[0].height);for(let X=0,J=Jt.length;X<J;X++)mt=Jt[X],M.format!==an?pt!==null?Ht?N&&e.compressedTexSubImage2D(s.TEXTURE_2D,X,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(s.TEXTURE_2D,X,Ut,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ht?N&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,mt.width,mt.height,pt,It,mt.data):e.texImage2D(s.TEXTURE_2D,X,Ut,mt.width,mt.height,0,pt,It,mt.data)}else if(M.isDataArrayTexture)if(Ht){if(me&&e.texStorage3D(s.TEXTURE_2D_ARRAY,at,Ut,nt.width,nt.height,nt.depth),N)if(M.layerUpdates.size>0){let X=xc(nt.width,nt.height,M.format,M.type);for(let J of M.layerUpdates){let ut=nt.data.subarray(J*X/nt.data.BYTES_PER_ELEMENT,(J+1)*X/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,J,nt.width,nt.height,1,pt,It,ut)}M.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,pt,It,nt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ut,nt.width,nt.height,nt.depth,0,pt,It,nt.data);else if(M.isData3DTexture)Ht?(me&&e.texStorage3D(s.TEXTURE_3D,at,Ut,nt.width,nt.height,nt.depth),N&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,pt,It,nt.data)):e.texImage3D(s.TEXTURE_3D,0,Ut,nt.width,nt.height,nt.depth,0,pt,It,nt.data);else if(M.isFramebufferTexture){if(me)if(Ht)e.texStorage2D(s.TEXTURE_2D,at,Ut,nt.width,nt.height);else{let X=nt.width,J=nt.height;for(let ut=0;ut<at;ut++)e.texImage2D(s.TEXTURE_2D,ut,Ut,X,J,0,pt,It,null),X>>=1,J>>=1}}else if(Jt.length>0){if(Ht&&me){let X=bt(Jt[0]);e.texStorage2D(s.TEXTURE_2D,at,Ut,X.width,X.height)}for(let X=0,J=Jt.length;X<J;X++)mt=Jt[X],Ht?N&&e.texSubImage2D(s.TEXTURE_2D,X,0,0,pt,It,mt):e.texImage2D(s.TEXTURE_2D,X,Ut,pt,It,mt);M.generateMipmaps=!1}else if(Ht){if(me){let X=bt(nt);e.texStorage2D(s.TEXTURE_2D,at,Ut,X.width,X.height)}N&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,pt,It,nt)}else e.texImage2D(s.TEXTURE_2D,0,Ut,pt,It,nt);g(M)&&p($),yt.__version=Z.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function it(A,M,H){if(M.image.length!==6)return;let $=ae(A,M),K=M.source;e.bindTexture(s.TEXTURE_CUBE_MAP,A.__webglTexture,s.TEXTURE0+H);let Z=n.get(K);if(K.version!==Z.__version||$===!0){e.activeTexture(s.TEXTURE0+H);let yt=ne.getPrimaries(ne.workingColorSpace),lt=M.colorSpace===Rn?null:ne.getPrimaries(M.colorSpace),dt=M.colorSpace===Rn||yt===lt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,M.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,M.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,dt);let te=M.isCompressedTexture||M.image[0].isCompressedTexture,nt=M.image[0]&&M.image[0].isDataTexture,pt=[];for(let J=0;J<6;J++)!te&&!nt?pt[J]=v(M.image[J],!0,i.maxCubemapSize):pt[J]=nt?M.image[J].image:M.image[J],pt[J]=xe(M,pt[J]);let It=pt[0],Ut=r.convert(M.format,M.colorSpace),mt=r.convert(M.type),Jt=_(M.internalFormat,Ut,mt,M.colorSpace),Ht=M.isVideoTexture!==!0,me=Z.__version===void 0||$===!0,N=K.dataReady,at=E(M,It);Wt(s.TEXTURE_CUBE_MAP,M);let X;if(te){Ht&&me&&e.texStorage2D(s.TEXTURE_CUBE_MAP,at,Jt,It.width,It.height);for(let J=0;J<6;J++){X=pt[J].mipmaps;for(let ut=0;ut<X.length;ut++){let ct=X[ut];M.format!==an?Ut!==null?Ht?N&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut,0,0,ct.width,ct.height,Ut,ct.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut,Jt,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut,0,0,ct.width,ct.height,Ut,mt,ct.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut,Jt,ct.width,ct.height,0,Ut,mt,ct.data)}}}else{if(X=M.mipmaps,Ht&&me){X.length>0&&at++;let J=bt(pt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,at,Jt,J.width,J.height)}for(let J=0;J<6;J++)if(nt){Ht?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,pt[J].width,pt[J].height,Ut,mt,pt[J].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Jt,pt[J].width,pt[J].height,0,Ut,mt,pt[J].data);for(let ut=0;ut<X.length;ut++){let zt=X[ut].image[J].image;Ht?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut+1,0,0,zt.width,zt.height,Ut,mt,zt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut+1,Jt,zt.width,zt.height,0,Ut,mt,zt.data)}}else{Ht?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Ut,mt,pt[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,Jt,Ut,mt,pt[J]);for(let ut=0;ut<X.length;ut++){let ct=X[ut];Ht?N&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut+1,0,0,Ut,mt,ct.image[J]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+J,ut+1,Jt,Ut,mt,ct.image[J])}}}g(M)&&p(s.TEXTURE_CUBE_MAP),Z.__version=K.version,M.onUpdate&&M.onUpdate(M)}A.__version=M.version}function vt(A,M,H,$,K,Z){let yt=r.convert(H.format,H.colorSpace),lt=r.convert(H.type),dt=_(H.internalFormat,yt,lt,H.colorSpace),te=n.get(M),nt=n.get(H);if(nt.__renderTarget=M,!te.__hasExternalTextures){let pt=Math.max(1,M.width>>Z),It=Math.max(1,M.height>>Z);K===s.TEXTURE_3D||K===s.TEXTURE_2D_ARRAY?e.texImage3D(K,Z,dt,pt,It,M.depth,0,yt,lt,null):e.texImage2D(K,Z,dt,pt,It,0,yt,lt,null)}e.bindFramebuffer(s.FRAMEBUFFER,A),$t(M)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,$,K,nt.__webglTexture,0,Zt(M)):(K===s.TEXTURE_2D||K>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,$,K,nt.__webglTexture,Z),e.bindFramebuffer(s.FRAMEBUFFER,null)}function rt(A,M,H){if(s.bindRenderbuffer(s.RENDERBUFFER,A),M.depthBuffer){let $=M.depthTexture,K=$&&$.isDepthTexture?$.type:null,Z=x(M.stencilBuffer,K),yt=M.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,lt=Zt(M);$t(M)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,lt,Z,M.width,M.height):H?s.renderbufferStorageMultisample(s.RENDERBUFFER,lt,Z,M.width,M.height):s.renderbufferStorage(s.RENDERBUFFER,Z,M.width,M.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,yt,s.RENDERBUFFER,A)}else{let $=M.textures;for(let K=0;K<$.length;K++){let Z=$[K],yt=r.convert(Z.format,Z.colorSpace),lt=r.convert(Z.type),dt=_(Z.internalFormat,yt,lt,Z.colorSpace),te=Zt(M);H&&$t(M)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,te,dt,M.width,M.height):$t(M)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,te,dt,M.width,M.height):s.renderbufferStorage(s.RENDERBUFFER,dt,M.width,M.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function wt(A,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,A),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let $=n.get(M.depthTexture);$.__renderTarget=M,(!$.__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),V(M.depthTexture,0);let K=$.__webglTexture,Z=Zt(M);if(M.depthTexture.format===Ri)$t(M)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,K,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,K,0);else if(M.depthTexture.format===Li)$t(M)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,K,0,Z):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Lt(A){let M=n.get(A),H=A.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==A.depthTexture){let $=A.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),$){let K=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,$.removeEventListener("dispose",K)};$.addEventListener("dispose",K),M.__depthDisposeCallback=K}M.__boundDepthTexture=$}if(A.depthTexture&&!M.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");wt(M.__webglFramebuffer,A)}else if(H){M.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer[$]),M.__webglDepthbuffer[$]===void 0)M.__webglDepthbuffer[$]=s.createRenderbuffer(),rt(M.__webglDepthbuffer[$],A,!1);else{let K=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Z=M.__webglDepthbuffer[$];s.bindRenderbuffer(s.RENDERBUFFER,Z),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=s.createRenderbuffer(),rt(M.__webglDepthbuffer,A,!1);else{let $=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,K=M.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,K),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,K)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Xt(A,M,H){let $=n.get(A);M!==void 0&&vt($.__webglFramebuffer,A,A.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),H!==void 0&&Lt(A)}function be(A){let M=A.texture,H=n.get(A),$=n.get(M);A.addEventListener("dispose",R);let K=A.textures,Z=A.isWebGLCubeRenderTarget===!0,yt=K.length>1;if(yt||($.__webglTexture===void 0&&($.__webglTexture=s.createTexture()),$.__version=M.version,a.memory.textures++),Z){H.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(M.mipmaps&&M.mipmaps.length>0){H.__webglFramebuffer[lt]=[];for(let dt=0;dt<M.mipmaps.length;dt++)H.__webglFramebuffer[lt][dt]=s.createFramebuffer()}else H.__webglFramebuffer[lt]=s.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){H.__webglFramebuffer=[];for(let lt=0;lt<M.mipmaps.length;lt++)H.__webglFramebuffer[lt]=s.createFramebuffer()}else H.__webglFramebuffer=s.createFramebuffer();if(yt)for(let lt=0,dt=K.length;lt<dt;lt++){let te=n.get(K[lt]);te.__webglTexture===void 0&&(te.__webglTexture=s.createTexture(),a.memory.textures++)}if(A.samples>0&&$t(A)===!1){H.__webglMultisampledFramebuffer=s.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let lt=0;lt<K.length;lt++){let dt=K[lt];H.__webglColorRenderbuffer[lt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,H.__webglColorRenderbuffer[lt]);let te=r.convert(dt.format,dt.colorSpace),nt=r.convert(dt.type),pt=_(dt.internalFormat,te,nt,dt.colorSpace,A.isXRRenderTarget===!0),It=Zt(A);s.renderbufferStorageMultisample(s.RENDERBUFFER,It,pt,A.width,A.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+lt,s.RENDERBUFFER,H.__webglColorRenderbuffer[lt])}s.bindRenderbuffer(s.RENDERBUFFER,null),A.depthBuffer&&(H.__webglDepthRenderbuffer=s.createRenderbuffer(),rt(H.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Z){e.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture),Wt(s.TEXTURE_CUBE_MAP,M);for(let lt=0;lt<6;lt++)if(M.mipmaps&&M.mipmaps.length>0)for(let dt=0;dt<M.mipmaps.length;dt++)vt(H.__webglFramebuffer[lt][dt],A,M,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,dt);else vt(H.__webglFramebuffer[lt],A,M,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);g(M)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(yt){for(let lt=0,dt=K.length;lt<dt;lt++){let te=K[lt],nt=n.get(te);e.bindTexture(s.TEXTURE_2D,nt.__webglTexture),Wt(s.TEXTURE_2D,te),vt(H.__webglFramebuffer,A,te,s.COLOR_ATTACHMENT0+lt,s.TEXTURE_2D,0),g(te)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let lt=s.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(lt=A.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(lt,$.__webglTexture),Wt(lt,M),M.mipmaps&&M.mipmaps.length>0)for(let dt=0;dt<M.mipmaps.length;dt++)vt(H.__webglFramebuffer[dt],A,M,s.COLOR_ATTACHMENT0,lt,dt);else vt(H.__webglFramebuffer,A,M,s.COLOR_ATTACHMENT0,lt,0);g(M)&&p(lt),e.unbindTexture()}A.depthBuffer&&Lt(A)}function jt(A){let M=A.textures;for(let H=0,$=M.length;H<$;H++){let K=M[H];if(g(K)){let Z=b(A),yt=n.get(K).__webglTexture;e.bindTexture(Z,yt),p(Z),e.unbindTexture()}}}let Ae=[],U=[];function cn(A){if(A.samples>0){if($t(A)===!1){let M=A.textures,H=A.width,$=A.height,K=s.COLOR_BUFFER_BIT,Z=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,yt=n.get(A),lt=M.length>1;if(lt)for(let dt=0;dt<M.length;dt++)e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,yt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let dt=0;dt<M.length;dt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(K|=s.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(K|=s.STENCIL_BUFFER_BIT)),lt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,yt.__webglColorRenderbuffer[dt]);let te=n.get(M[dt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,te,0)}s.blitFramebuffer(0,0,H,$,0,0,H,$,K,s.NEAREST),l===!0&&(Ae.length=0,U.length=0,Ae.push(s.COLOR_ATTACHMENT0+dt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Ae.push(Z),U.push(Z),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,U)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ae))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),lt)for(let dt=0;dt<M.length;dt++){e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.RENDERBUFFER,yt.__webglColorRenderbuffer[dt]);let te=n.get(M[dt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,yt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+dt,s.TEXTURE_2D,te,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,yt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let M=A.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[M])}}}function Zt(A){return Math.min(i.maxSamples,A.samples)}function $t(A){let M=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function Tt(A){let M=a.render.frame;h.get(A)!==M&&(h.set(A,M),A.update())}function xe(A,M){let H=A.colorSpace,$=A.format,K=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||H!==Wn&&H!==Rn&&(ne.getTransfer(H)===ue?($!==an||K!==Nn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),M}function bt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(c.width=A.displayWidth,c.height=A.displayHeight):(c.width=A.width,c.height=A.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=P,this.setTexture2D=V,this.setTexture2DArray=F,this.setTexture3D=q,this.setTextureCube=z,this.rebindTextures=Xt,this.setupRenderTarget=be,this.updateRenderTargetMipmap=jt,this.updateMultisampleRenderTarget=cn,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=vt,this.useMultisampledRTT=$t}function Vg(s,t){function e(n,i=Rn){let r,a=ne.getTransfer(i);if(n===Nn)return s.UNSIGNED_BYTE;if(n===no)return s.UNSIGNED_SHORT_4_4_4_4;if(n===io)return s.UNSIGNED_SHORT_5_5_5_1;if(n===sc)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===nc)return s.BYTE;if(n===ic)return s.SHORT;if(n===gs)return s.UNSIGNED_SHORT;if(n===eo)return s.INT;if(n===pi)return s.UNSIGNED_INT;if(n===vn)return s.FLOAT;if(n===mi)return s.HALF_FLOAT;if(n===rc)return s.ALPHA;if(n===ac)return s.RGB;if(n===an)return s.RGBA;if(n===oc)return s.LUMINANCE;if(n===lc)return s.LUMINANCE_ALPHA;if(n===Ri)return s.DEPTH_COMPONENT;if(n===Li)return s.DEPTH_STENCIL;if(n===so)return s.RED;if(n===ro)return s.RED_INTEGER;if(n===cc)return s.RG;if(n===ao)return s.RG_INTEGER;if(n===oo)return s.RGBA_INTEGER;if(n===gr||n===vr||n===xr||n===_r)if(a===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===gr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===gr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===vr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===lo||n===co||n===ho||n===uo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===lo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===co)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ho)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===uo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===fo||n===po||n===mo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===fo||n===po)return a===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===mo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===go||n===vo||n===xo||n===_o||n===yo||n===Mo||n===bo||n===So||n===wo||n===To||n===Eo||n===Ao||n===Ro||n===Co)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===go)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===vo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===xo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===_o)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===yo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Mo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===bo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===So)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===To)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Eo)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ao)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ro)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Co)return a===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===yr||n===Po||n===Io)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===yr)return a===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Po)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Io)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===hc||n===Lo||n===Do||n===Uo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===yr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Lo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Do)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Uo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Gi?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var Gg={type:"move"},br=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new An,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new An,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new An,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,n),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&f>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Gg)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new An;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Wg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,qg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Ic=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let i=new $e,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!==n.depthNear||e.depthFar!==n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new de({vertexShader:Wg,fragmentShader:qg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new fe(new Zn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Lc=class extends qn{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,m=null,v=new Ic,g=e.getContextAttributes(),p=null,b=null,_=[],x=[],E=new xt,T=null,R=new qe;R.viewport=new se;let C=new qe;C.viewport=new se;let S=[R,C],y=new Ha,I=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let it=_[Y];return it===void 0&&(it=new br,_[Y]=it),it.getTargetRaySpace()},this.getControllerGrip=function(Y){let it=_[Y];return it===void 0&&(it=new br,_[Y]=it),it.getGripSpace()},this.getHand=function(Y){let it=_[Y];return it===void 0&&(it=new br,_[Y]=it),it.getHandSpace()};function D(Y){let it=x.indexOf(Y.inputSource);if(it===-1)return;let vt=_[it];vt!==void 0&&(vt.update(Y.inputSource,Y.frame,c||a),vt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function B(){i.removeEventListener("select",D),i.removeEventListener("selectstart",D),i.removeEventListener("selectend",D),i.removeEventListener("squeeze",D),i.removeEventListener("squeezestart",D),i.removeEventListener("squeezeend",D),i.removeEventListener("end",B),i.removeEventListener("inputsourceschange",V);for(let Y=0;Y<_.length;Y++){let it=x[Y];it!==null&&(x[Y]=null,_[Y].disconnect(it))}I=null,P=null,v.reset(),t.setRenderTarget(p),d=null,f=null,u=null,i=null,b=null,ae.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(Y){if(i=Y,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",D),i.addEventListener("selectstart",D),i.addEventListener("selectend",D),i.addEventListener("squeeze",D),i.addEventListener("squeezestart",D),i.addEventListener("squeezeend",D),i.addEventListener("end",B),i.addEventListener("inputsourceschange",V),g.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(E),i.enabledFeatures!==void 0&&i.enabledFeatures.includes("layers")){let vt=null,rt=null,wt=null;g.depth&&(wt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,vt=g.stencil?Li:Ri,rt=g.stencil?Gi:pi);let Lt={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:r};u=new XRWebGLBinding(i,e),f=u.createProjectionLayer(Lt),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),b=new dn(f.textureWidth,f.textureHeight,{format:an,type:Nn,depthTexture:new rr(f.textureWidth,f.textureHeight,rt,void 0,void 0,void 0,void 0,void 0,void 0,vt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}else{let vt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,vt),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new dn(d.framebufferWidth,d.framebufferHeight,{format:an,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),ae.setContext(i),ae.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function V(Y){for(let it=0;it<Y.removed.length;it++){let vt=Y.removed[it],rt=x.indexOf(vt);rt>=0&&(x[rt]=null,_[rt].disconnect(vt))}for(let it=0;it<Y.added.length;it++){let vt=Y.added[it],rt=x.indexOf(vt);if(rt===-1){for(let Lt=0;Lt<_.length;Lt++)if(Lt>=x.length){x.push(vt),rt=Lt;break}else if(x[Lt]===null){x[Lt]=vt,rt=Lt;break}if(rt===-1)break}let wt=_[rt];wt&&wt.connect(vt)}}let F=new L,q=new L;function z(Y,it,vt){F.setFromMatrixPosition(it.matrixWorld),q.setFromMatrixPosition(vt.matrixWorld);let rt=F.distanceTo(q),wt=it.projectionMatrix.elements,Lt=vt.projectionMatrix.elements,Xt=wt[14]/(wt[10]-1),be=wt[14]/(wt[10]+1),jt=(wt[9]+1)/wt[5],Ae=(wt[9]-1)/wt[5],U=(wt[8]-1)/wt[0],cn=(Lt[8]+1)/Lt[0],Zt=Xt*U,$t=Xt*cn,Tt=rt/(-U+cn),xe=Tt*-U;if(it.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(xe),Y.translateZ(Tt),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),wt[10]===-1)Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{let bt=Xt+Tt,A=be+Tt,M=Zt-xe,H=$t+(rt-xe),$=jt*be/A*bt,K=Ae*be/A*bt;Y.projectionMatrix.makePerspective(M,H,$,K,bt,A),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function tt(Y,it){it===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(it.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(i===null)return;let it=Y.near,vt=Y.far;v.texture!==null&&(v.depthNear>0&&(it=v.depthNear),v.depthFar>0&&(vt=v.depthFar)),y.near=C.near=R.near=it,y.far=C.far=R.far=vt,(I!==y.near||P!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),I=y.near,P=y.far),R.layers.mask=Y.layers.mask|2,C.layers.mask=Y.layers.mask|4,y.layers.mask=R.layers.mask|C.layers.mask;let rt=Y.parent,wt=y.cameras;tt(y,rt);for(let Lt=0;Lt<wt.length;Lt++)tt(wt[Lt],rt);wt.length===2?z(y,R,C):y.projectionMatrix.copy(R.projectionMatrix),ht(Y,y,rt)};function ht(Y,it,vt){vt===null?Y.matrix.copy(it.matrixWorld):(Y.matrix.copy(vt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(it.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(it.projectionMatrix),Y.projectionMatrixInverse.copy(it.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ua*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(Y){l=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(y)};let Mt=null;function Wt(Y,it){if(h=it.getViewerPose(c||a),m=it,h!==null){let vt=h.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let rt=!1;vt.length!==y.cameras.length&&(y.cameras.length=0,rt=!0);for(let Lt=0;Lt<vt.length;Lt++){let Xt=vt[Lt],be=null;if(d!==null)be=d.getViewport(Xt);else{let Ae=u.getViewSubImage(f,Xt);be=Ae.viewport,Lt===0&&(t.setRenderTargetTextures(b,Ae.colorTexture,f.ignoreDepthValues?void 0:Ae.depthStencilTexture),t.setRenderTarget(b))}let jt=S[Lt];jt===void 0&&(jt=new qe,jt.layers.enable(Lt),jt.viewport=new se,S[Lt]=jt),jt.matrix.fromArray(Xt.transform.matrix),jt.matrix.decompose(jt.position,jt.quaternion,jt.scale),jt.projectionMatrix.fromArray(Xt.projectionMatrix),jt.projectionMatrixInverse.copy(jt.projectionMatrix).invert(),jt.viewport.set(be.x,be.y,be.width,be.height),Lt===0&&(y.matrix.copy(jt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),rt===!0&&y.cameras.push(jt)}let wt=i.enabledFeatures;if(wt&&wt.includes("depth-sensing")){let Lt=u.getDepthInformation(vt[0]);Lt&&Lt.isValid&&Lt.texture&&v.init(t,Lt,i.renderState)}}for(let vt=0;vt<_.length;vt++){let rt=x[vt],wt=_[vt];rt!==null&&wt!==void 0&&wt.update(rt,it,c||a)}Mt&&Mt(Y,it),it.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:it}),m=null}let ae=new Ku;ae.setAnimationLoop(Wt),this.setAnimationLoop=function(Y){Mt=Y},this.dispose=function(){}}},Zi=new pn,Xg=new Bt;function Yg(s,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,pc(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,b,_,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,x)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,b,_):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===ke&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===ke&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let b=t.get(p),_=b.envMap,x=b.envMapRotation;_&&(g.envMap.value=_,Zi.copy(x),Zi.x*=-1,Zi.y*=-1,Zi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Zi.y*=-1,Zi.z*=-1),g.envMapRotation.value.setFromMatrix4(Xg.makeRotationFromEuler(Zi)),g.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,b,_){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*b,g.scale.value=_*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,b){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===ke&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){let b=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Zg(s,t,e,n){let i={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,_){let x=_.program;n.uniformBlockBinding(b,x)}function c(b,_){let x=i[b.id];x===void 0&&(m(b),x=h(b),i[b.id]=x,b.addEventListener("dispose",g));let E=_.program;n.updateUBOMapping(b,E);let T=t.render.frame;r[b.id]!==T&&(f(b),r[b.id]=T)}function h(b){let _=u();b.__bindingPointIndex=_;let x=s.createBuffer(),E=b.__size,T=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,E,T),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,_,x),x}function u(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(b){let _=i[b.id],x=b.uniforms,E=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,_);for(let T=0,R=x.length;T<R;T++){let C=Array.isArray(x[T])?x[T]:[x[T]];for(let S=0,y=C.length;S<y;S++){let I=C[S];if(d(I,T,S,E)===!0){let P=I.__offset,D=Array.isArray(I.value)?I.value:[I.value],B=0;for(let V=0;V<D.length;V++){let F=D[V],q=v(F);typeof F=="number"||typeof F=="boolean"?(I.__data[0]=F,s.bufferSubData(s.UNIFORM_BUFFER,P+B,I.__data)):F.isMatrix3?(I.__data[0]=F.elements[0],I.__data[1]=F.elements[1],I.__data[2]=F.elements[2],I.__data[3]=0,I.__data[4]=F.elements[3],I.__data[5]=F.elements[4],I.__data[6]=F.elements[5],I.__data[7]=0,I.__data[8]=F.elements[6],I.__data[9]=F.elements[7],I.__data[10]=F.elements[8],I.__data[11]=0):(F.toArray(I.__data,B),B+=q.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,P,I.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(b,_,x,E){let T=b.value,R=_+"_"+x;if(E[R]===void 0)return typeof T=="number"||typeof T=="boolean"?E[R]=T:E[R]=T.clone(),!0;{let C=E[R];if(typeof T=="number"||typeof T=="boolean"){if(C!==T)return E[R]=T,!0}else if(C.equals(T)===!1)return C.copy(T),!0}return!1}function m(b){let _=b.uniforms,x=0,E=16;for(let R=0,C=_.length;R<C;R++){let S=Array.isArray(_[R])?_[R]:[_[R]];for(let y=0,I=S.length;y<I;y++){let P=S[y],D=Array.isArray(P.value)?P.value:[P.value];for(let B=0,V=D.length;B<V;B++){let F=D[B],q=v(F),z=x%E,tt=z%q.boundary,ht=z+tt;x+=tt,ht!==0&&E-ht<q.storage&&(x+=E-ht),P.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=x,x+=q.storage}}}let T=x%E;return T>0&&(x+=E-T),b.__size=x,b.__cache={},this}function v(b){let _={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(_.boundary=4,_.storage=4):b.isVector2?(_.boundary=8,_.storage=8):b.isVector3||b.isColor?(_.boundary=16,_.storage=12):b.isVector4?(_.boundary=16,_.storage=16):b.isMatrix3?(_.boundary=48,_.storage=48):b.isMatrix4?(_.boundary=64,_.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),_}function g(b){let _=b.target;_.removeEventListener("dispose",g);let x=a.indexOf(_.__bindingPointIndex);a.splice(x,1),s.deleteBuffer(i[_.id]),delete i[_.id],delete r[_.id]}function p(){for(let b in i)s.deleteBuffer(i[b]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}var Fo=class{constructor(t={}){let{canvas:e=bu(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;let m=new Uint32Array(4),v=new Int32Array(4),g=null,p=null,b=[],_=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=rn,this.toneMapping=Kn,this.toneMappingExposure=1;let x=this,E=!1,T=0,R=0,C=null,S=-1,y=null,I=new se,P=new se,D=null,B=new Ct(0),V=0,F=e.width,q=e.height,z=1,tt=null,ht=null,Mt=new se(0,0,F,q),Wt=new se(0,0,F,q),ae=!1,Y=new ds,it=!1,vt=!1;this.transmissionResolutionScale=1;let rt=new Bt,wt=new Bt,Lt=new L,Xt=new se,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},jt=!1;function Ae(){return C===null?z:1}let U=n;function cn(w,O){return e.getContext(w,O)}try{let w={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Va}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",ut,!1),e.addEventListener("webglcontextcreationerror",ct,!1),U===null){let O="webgl2";if(U=cn(O,w),U===null)throw cn(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Zt,$t,Tt,xe,bt,A,M,H,$,K,Z,yt,lt,dt,te,nt,pt,It,Ut,mt,Jt,Ht,me,N;function at(){Zt=new um(U),Zt.init(),Ht=new Vg(U,Zt),$t=new rm(U,Zt,t,Ht),Tt=new zg(U,Zt),$t.reverseDepthBuffer&&f&&Tt.buffers.depth.setReversed(!0),xe=new pm(U),bt=new Ag,A=new Hg(U,Zt,Tt,bt,$t,Ht,xe),M=new om(x),H=new hm(x),$=new Md(U),me=new im(U,$),K=new fm(U,$,xe,me),Z=new gm(U,K,$,xe),Ut=new mm(U,$t,A),nt=new am(bt),yt=new Eg(x,M,H,Zt,$t,me,nt),lt=new Yg(x,bt),dt=new Cg,te=new Ng(Zt),It=new nm(x,M,H,Tt,Z,d,l),pt=new kg(x,Z,$t),N=new Zg(U,xe,$t,Tt),mt=new sm(U,Zt,xe),Jt=new dm(U,Zt,xe),xe.programs=yt.programs,x.capabilities=$t,x.extensions=Zt,x.properties=bt,x.renderLists=dt,x.shadowMap=pt,x.state=Tt,x.info=xe}at();let X=new Lc(x,U);this.xr=X,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let w=Zt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Zt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return z},this.setPixelRatio=function(w){w!==void 0&&(z=w,this.setSize(F,q,!1))},this.getSize=function(w){return w.set(F,q)},this.setSize=function(w,O,G=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=w,q=O,e.width=Math.floor(w*z),e.height=Math.floor(O*z),G===!0&&(e.style.width=w+"px",e.style.height=O+"px"),this.setViewport(0,0,w,O)},this.getDrawingBufferSize=function(w){return w.set(F*z,q*z).floor()},this.setDrawingBufferSize=function(w,O,G){F=w,q=O,z=G,e.width=Math.floor(w*G),e.height=Math.floor(O*G),this.setViewport(0,0,w,O)},this.getCurrentViewport=function(w){return w.copy(I)},this.getViewport=function(w){return w.copy(Mt)},this.setViewport=function(w,O,G,W){w.isVector4?Mt.set(w.x,w.y,w.z,w.w):Mt.set(w,O,G,W),Tt.viewport(I.copy(Mt).multiplyScalar(z).round())},this.getScissor=function(w){return w.copy(Wt)},this.setScissor=function(w,O,G,W){w.isVector4?Wt.set(w.x,w.y,w.z,w.w):Wt.set(w,O,G,W),Tt.scissor(P.copy(Wt).multiplyScalar(z).round())},this.getScissorTest=function(){return ae},this.setScissorTest=function(w){Tt.setScissorTest(ae=w)},this.setOpaqueSort=function(w){tt=w},this.setTransparentSort=function(w){ht=w},this.getClearColor=function(w){return w.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor.apply(It,arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha.apply(It,arguments)},this.clear=function(w=!0,O=!0,G=!0){let W=0;if(w){let k=!1;if(C!==null){let et=C.texture.format;k=et===oo||et===ao||et===ro}if(k){let et=C.texture.type,ot=et===Nn||et===pi||et===gs||et===Gi||et===no||et===io,ft=It.getClearColor(),gt=It.getClearAlpha(),Nt=ft.r,Ot=ft.g,Et=ft.b;ot?(m[0]=Nt,m[1]=Ot,m[2]=Et,m[3]=gt,U.clearBufferuiv(U.COLOR,0,m)):(v[0]=Nt,v[1]=Ot,v[2]=Et,v[3]=gt,U.clearBufferiv(U.COLOR,0,v))}else W|=U.COLOR_BUFFER_BIT}O&&(W|=U.DEPTH_BUFFER_BIT),G&&(W|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",ut,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),It.dispose(),dt.dispose(),te.dispose(),bt.dispose(),M.dispose(),H.dispose(),Z.dispose(),me.dispose(),N.dispose(),yt.dispose(),X.dispose(),X.removeEventListener("sessionstart",Jc),X.removeEventListener("sessionend",Kc),Mi.stop()};function J(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function ut(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let w=xe.autoReset,O=pt.enabled,G=pt.autoUpdate,W=pt.needsUpdate,k=pt.type;at(),xe.autoReset=w,pt.enabled=O,pt.autoUpdate=G,pt.needsUpdate=W,pt.type=k}function ct(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function zt(w){let O=w.target;O.removeEventListener("dispose",zt),we(O)}function we(w){Ve(w),bt.remove(w)}function Ve(w){let O=bt.get(w).programs;O!==void 0&&(O.forEach(function(G){yt.releaseProgram(G)}),w.isShaderMaterial&&yt.releaseShaderCache(w))}this.renderBufferDirect=function(w,O,G,W,k,et){O===null&&(O=be);let ot=k.isMesh&&k.matrixWorld.determinant()<0,ft=Cf(w,O,G,W,k);Tt.setMaterial(W,ot);let gt=G.index,Nt=1;if(W.wireframe===!0){if(gt=K.getWireframeAttribute(G),gt===void 0)return;Nt=2}let Ot=G.drawRange,Et=G.attributes.position,ee=Ot.start*Nt,oe=(Ot.start+Ot.count)*Nt;et!==null&&(ee=Math.max(ee,et.start*Nt),oe=Math.min(oe,(et.start+et.count)*Nt)),gt!==null?(ee=Math.max(ee,0),oe=Math.min(oe,gt.count)):Et!=null&&(ee=Math.max(ee,0),oe=Math.min(oe,Et.count));let Re=oe-ee;if(Re<0||Re===1/0)return;me.setup(k,W,ft,G,gt);let Te,ie=mt;if(gt!==null&&(Te=$.get(gt),ie=Jt,ie.setIndex(Te)),k.isMesh)W.wireframe===!0?(Tt.setLineWidth(W.wireframeLinewidth*Ae()),ie.setMode(U.LINES)):ie.setMode(U.TRIANGLES);else if(k.isLine){let Rt=W.linewidth;Rt===void 0&&(Rt=1),Tt.setLineWidth(Rt*Ae()),k.isLineSegments?ie.setMode(U.LINES):k.isLineLoop?ie.setMode(U.LINE_LOOP):ie.setMode(U.LINE_STRIP)}else k.isPoints?ie.setMode(U.POINTS):k.isSprite&&ie.setMode(U.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)ie.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(Zt.get("WEBGL_multi_draw"))ie.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let Rt=k._multiDrawStarts,Be=k._multiDrawCounts,le=k._multiDrawCount,yn=gt?$.get(gt).bytesPerElement:1,Ki=bt.get(W).currentProgram.getUniforms();for(let en=0;en<le;en++)Ki.setValue(U,"_gl_DrawID",en),ie.render(Rt[en]/yn,Be[en])}else if(k.isInstancedMesh)ie.renderInstances(ee,Re,k.count);else if(G.isInstancedBufferGeometry){let Rt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Be=Math.min(G.instanceCount,Rt);ie.renderInstances(ee,Re,Be)}else ie.render(ee,Re)};function he(w,O,G){w.transparent===!0&&w.side===Fe&&w.forceSinglePass===!1?(w.side=ke,w.needsUpdate=!0,Ur(w,O,G),w.side=wn,w.needsUpdate=!0,Ur(w,O,G),w.side=Fe):Ur(w,O,G)}this.compile=function(w,O,G=null){G===null&&(G=w),p=te.get(G),p.init(O),_.push(p),G.traverseVisible(function(k){k.isLight&&k.layers.test(O.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),w!==G&&w.traverseVisible(function(k){k.isLight&&k.layers.test(O.layers)&&(p.pushLight(k),k.castShadow&&p.pushShadow(k))}),p.setupLights();let W=new Set;return w.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let et=k.material;if(et)if(Array.isArray(et))for(let ot=0;ot<et.length;ot++){let ft=et[ot];he(ft,G,k),W.add(ft)}else he(et,G,k),W.add(et)}),_.pop(),p=null,W},this.compileAsync=function(w,O,G=null){let W=this.compile(w,O,G);return new Promise(k=>{function et(){if(W.forEach(function(ot){bt.get(ot).currentProgram.isReady()&&W.delete(ot)}),W.size===0){k(w);return}setTimeout(et,10)}Zt.get("KHR_parallel_shader_compile")!==null?et():setTimeout(et,10)})};let _n=null;function Bn(w){_n&&_n(w)}function Jc(){Mi.stop()}function Kc(){Mi.start()}let Mi=new Ku;Mi.setAnimationLoop(Bn),typeof self<"u"&&Mi.setContext(self),this.setAnimationLoop=function(w){_n=w,X.setAnimationLoop(w),w===null?Mi.stop():Mi.start()},X.addEventListener("sessionstart",Jc),X.addEventListener("sessionend",Kc),this.render=function(w,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(O),O=X.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,O,C),p=te.get(w,_.length),p.init(O),_.push(p),wt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),Y.setFromProjectionMatrix(wt),vt=this.localClippingEnabled,it=nt.init(this.clippingPlanes,vt),g=dt.get(w,b.length),g.init(),b.push(g),X.enabled===!0&&X.isPresenting===!0){let et=x.xr.getDepthSensingMesh();et!==null&&cl(et,O,-1/0,x.sortObjects)}cl(w,O,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(tt,ht),jt=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,jt&&It.addToRenderList(g,w),this.info.render.frame++,it===!0&&nt.beginShadows();let G=p.state.shadowsArray;pt.render(G,w,O),it===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=g.opaque,k=g.transmissive;if(p.setupLights(),O.isArrayCamera){let et=O.cameras;if(k.length>0)for(let ot=0,ft=et.length;ot<ft;ot++){let gt=et[ot];jc(W,k,w,gt)}jt&&It.render(w);for(let ot=0,ft=et.length;ot<ft;ot++){let gt=et[ot];Qc(g,w,gt,gt.viewport)}}else k.length>0&&jc(W,k,w,O),jt&&It.render(w),Qc(g,w,O);C!==null&&R===0&&(A.updateMultisampleRenderTarget(C),A.updateRenderTargetMipmap(C)),w.isScene===!0&&w.onAfterRender(x,w,O),me.resetDefaultState(),S=-1,y=null,_.pop(),_.length>0?(p=_[_.length-1],it===!0&&nt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function cl(w,O,G,W){if(w.visible===!1)return;if(w.layers.test(O.layers)){if(w.isGroup)G=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(O);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||Y.intersectsSprite(w)){W&&Xt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(wt);let ot=Z.update(w),ft=w.material;ft.visible&&g.push(w,ot,ft,G,Xt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||Y.intersectsObject(w))){let ot=Z.update(w),ft=w.material;if(W&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Xt.copy(w.boundingSphere.center)):(ot.boundingSphere===null&&ot.computeBoundingSphere(),Xt.copy(ot.boundingSphere.center)),Xt.applyMatrix4(w.matrixWorld).applyMatrix4(wt)),Array.isArray(ft)){let gt=ot.groups;for(let Nt=0,Ot=gt.length;Nt<Ot;Nt++){let Et=gt[Nt],ee=ft[Et.materialIndex];ee&&ee.visible&&g.push(w,ot,ee,G,Xt.z,Et)}}else ft.visible&&g.push(w,ot,ft,G,Xt.z,null)}}let et=w.children;for(let ot=0,ft=et.length;ot<ft;ot++)cl(et[ot],O,G,W)}function Qc(w,O,G,W){let k=w.opaque,et=w.transmissive,ot=w.transparent;p.setupLightsView(G),it===!0&&nt.setGlobalState(x.clippingPlanes,G),W&&Tt.viewport(I.copy(W)),k.length>0&&Dr(k,O,G),et.length>0&&Dr(et,O,G),ot.length>0&&Dr(ot,O,G),Tt.buffers.depth.setTest(!0),Tt.buffers.depth.setMask(!0),Tt.buffers.color.setMask(!0),Tt.setPolygonOffset(!1)}function jc(w,O,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new dn(1,1,{generateMipmaps:!0,type:Zt.has("EXT_color_buffer_half_float")||Zt.has("EXT_color_buffer_float")?mi:Nn,minFilter:Un,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ne.workingColorSpace}));let et=p.state.transmissionRenderTarget[W.id],ot=W.viewport||I;et.setSize(ot.z*x.transmissionResolutionScale,ot.w*x.transmissionResolutionScale);let ft=x.getRenderTarget();x.setRenderTarget(et),x.getClearColor(B),V=x.getClearAlpha(),V<1&&x.setClearColor(16777215,.5),x.clear(),jt&&It.render(G);let gt=x.toneMapping;x.toneMapping=Kn;let Nt=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),it===!0&&nt.setGlobalState(x.clippingPlanes,W),Dr(w,G,W),A.updateMultisampleRenderTarget(et),A.updateRenderTargetMipmap(et),Zt.has("WEBGL_multisampled_render_to_texture")===!1){let Ot=!1;for(let Et=0,ee=O.length;Et<ee;Et++){let oe=O[Et],Re=oe.object,Te=oe.geometry,ie=oe.material,Rt=oe.group;if(ie.side===Fe&&Re.layers.test(W.layers)){let Be=ie.side;ie.side=ke,ie.needsUpdate=!0,th(Re,G,W,Te,ie,Rt),ie.side=Be,ie.needsUpdate=!0,Ot=!0}}Ot===!0&&(A.updateMultisampleRenderTarget(et),A.updateRenderTargetMipmap(et))}x.setRenderTarget(ft),x.setClearColor(B,V),Nt!==void 0&&(W.viewport=Nt),x.toneMapping=gt}function Dr(w,O,G){let W=O.isScene===!0?O.overrideMaterial:null;for(let k=0,et=w.length;k<et;k++){let ot=w[k],ft=ot.object,gt=ot.geometry,Nt=W===null?ot.material:W,Ot=ot.group;ft.layers.test(G.layers)&&th(ft,O,G,gt,Nt,Ot)}}function th(w,O,G,W,k,et){w.onBeforeRender(x,O,G,W,k,et),w.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),k.onBeforeRender(x,O,G,W,w,et),k.transparent===!0&&k.side===Fe&&k.forceSinglePass===!1?(k.side=ke,k.needsUpdate=!0,x.renderBufferDirect(G,O,W,k,w,et),k.side=wn,k.needsUpdate=!0,x.renderBufferDirect(G,O,W,k,w,et),k.side=Fe):x.renderBufferDirect(G,O,W,k,w,et),w.onAfterRender(x,O,G,W,k,et)}function Ur(w,O,G){O.isScene!==!0&&(O=be);let W=bt.get(w),k=p.state.lights,et=p.state.shadowsArray,ot=k.state.version,ft=yt.getParameters(w,k.state,et,O,G),gt=yt.getProgramCacheKey(ft),Nt=W.programs;W.environment=w.isMeshStandardMaterial?O.environment:null,W.fog=O.fog,W.envMap=(w.isMeshStandardMaterial?H:M).get(w.envMap||W.environment),W.envMapRotation=W.environment!==null&&w.envMap===null?O.environmentRotation:w.envMapRotation,Nt===void 0&&(w.addEventListener("dispose",zt),Nt=new Map,W.programs=Nt);let Ot=Nt.get(gt);if(Ot!==void 0){if(W.currentProgram===Ot&&W.lightsStateVersion===ot)return nh(w,ft),Ot}else ft.uniforms=yt.getUniforms(w),w.onBeforeCompile(ft,x),Ot=yt.acquireProgram(ft,gt),Nt.set(gt,Ot),W.uniforms=ft.uniforms;let Et=W.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Et.clippingPlanes=nt.uniform),nh(w,ft),W.needsLights=If(w),W.lightsStateVersion=ot,W.needsLights&&(Et.ambientLightColor.value=k.state.ambient,Et.lightProbe.value=k.state.probe,Et.directionalLights.value=k.state.directional,Et.directionalLightShadows.value=k.state.directionalShadow,Et.spotLights.value=k.state.spot,Et.spotLightShadows.value=k.state.spotShadow,Et.rectAreaLights.value=k.state.rectArea,Et.ltc_1.value=k.state.rectAreaLTC1,Et.ltc_2.value=k.state.rectAreaLTC2,Et.pointLights.value=k.state.point,Et.pointLightShadows.value=k.state.pointShadow,Et.hemisphereLights.value=k.state.hemi,Et.directionalShadowMap.value=k.state.directionalShadowMap,Et.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Et.spotShadowMap.value=k.state.spotShadowMap,Et.spotLightMatrix.value=k.state.spotLightMatrix,Et.spotLightMap.value=k.state.spotLightMap,Et.pointShadowMap.value=k.state.pointShadowMap,Et.pointShadowMatrix.value=k.state.pointShadowMatrix),W.currentProgram=Ot,W.uniformsList=null,Ot}function eh(w){if(w.uniformsList===null){let O=w.currentProgram.getUniforms();w.uniformsList=ys.seqWithValue(O.seq,w.uniforms)}return w.uniformsList}function nh(w,O){let G=bt.get(w);G.outputColorSpace=O.outputColorSpace,G.batching=O.batching,G.batchingColor=O.batchingColor,G.instancing=O.instancing,G.instancingColor=O.instancingColor,G.instancingMorph=O.instancingMorph,G.skinning=O.skinning,G.morphTargets=O.morphTargets,G.morphNormals=O.morphNormals,G.morphColors=O.morphColors,G.morphTargetsCount=O.morphTargetsCount,G.numClippingPlanes=O.numClippingPlanes,G.numIntersection=O.numClipIntersection,G.vertexAlphas=O.vertexAlphas,G.vertexTangents=O.vertexTangents,G.toneMapping=O.toneMapping}function Cf(w,O,G,W,k){O.isScene!==!0&&(O=be),A.resetTextureUnits();let et=O.fog,ot=W.isMeshStandardMaterial?O.environment:null,ft=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Wn,gt=(W.isMeshStandardMaterial?H:M).get(W.envMap||ot),Nt=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ot=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Et=!!G.morphAttributes.position,ee=!!G.morphAttributes.normal,oe=!!G.morphAttributes.color,Re=Kn;W.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Re=x.toneMapping);let Te=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ie=Te!==void 0?Te.length:0,Rt=bt.get(W),Be=p.state.lights;if(it===!0&&(vt===!0||w!==y)){let Ze=w===y&&W.id===S;nt.setState(W,w,Ze)}let le=!1;W.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==Be.state.version||Rt.outputColorSpace!==ft||k.isBatchedMesh&&Rt.batching===!1||!k.isBatchedMesh&&Rt.batching===!0||k.isBatchedMesh&&Rt.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Rt.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Rt.instancing===!1||!k.isInstancedMesh&&Rt.instancing===!0||k.isSkinnedMesh&&Rt.skinning===!1||!k.isSkinnedMesh&&Rt.skinning===!0||k.isInstancedMesh&&Rt.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Rt.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Rt.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Rt.instancingMorph===!1&&k.morphTexture!==null||Rt.envMap!==gt||W.fog===!0&&Rt.fog!==et||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==nt.numPlanes||Rt.numIntersection!==nt.numIntersection)||Rt.vertexAlphas!==Nt||Rt.vertexTangents!==Ot||Rt.morphTargets!==Et||Rt.morphNormals!==ee||Rt.morphColors!==oe||Rt.toneMapping!==Re||Rt.morphTargetsCount!==ie)&&(le=!0):(le=!0,Rt.__version=W.version);let yn=Rt.currentProgram;le===!0&&(yn=Ur(W,O,k));let Ki=!1,en=!1,Cs=!1,ye=yn.getUniforms(),hn=Rt.uniforms;if(Tt.useProgram(yn.program)&&(Ki=!0,en=!0,Cs=!0),W.id!==S&&(S=W.id,en=!0),Ki||y!==w){Tt.buffers.depth.getReversed()?(rt.copy(w.projectionMatrix),wu(rt),Tu(rt),ye.setValue(U,"projectionMatrix",rt)):ye.setValue(U,"projectionMatrix",w.projectionMatrix),ye.setValue(U,"viewMatrix",w.matrixWorldInverse);let Je=ye.map.cameraPosition;Je!==void 0&&Je.setValue(U,Lt.setFromMatrixPosition(w.matrixWorld)),$t.logarithmicDepthBuffer&&ye.setValue(U,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&ye.setValue(U,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,en=!0,Cs=!0)}if(k.isSkinnedMesh){ye.setOptional(U,k,"bindMatrix"),ye.setOptional(U,k,"bindMatrixInverse");let Ze=k.skeleton;Ze&&(Ze.boneTexture===null&&Ze.computeBoneTexture(),ye.setValue(U,"boneTexture",Ze.boneTexture,A))}k.isBatchedMesh&&(ye.setOptional(U,k,"batchingTexture"),ye.setValue(U,"batchingTexture",k._matricesTexture,A),ye.setOptional(U,k,"batchingIdTexture"),ye.setValue(U,"batchingIdTexture",k._indirectTexture,A),ye.setOptional(U,k,"batchingColorTexture"),k._colorsTexture!==null&&ye.setValue(U,"batchingColorTexture",k._colorsTexture,A));let un=G.morphAttributes;if((un.position!==void 0||un.normal!==void 0||un.color!==void 0)&&Ut.update(k,G,yn),(en||Rt.receiveShadow!==k.receiveShadow)&&(Rt.receiveShadow=k.receiveShadow,ye.setValue(U,"receiveShadow",k.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(hn.envMap.value=gt,hn.flipEnvMap.value=gt.isCubeTexture&&gt.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&O.environment!==null&&(hn.envMapIntensity.value=O.environmentIntensity),en&&(ye.setValue(U,"toneMappingExposure",x.toneMappingExposure),Rt.needsLights&&Pf(hn,Cs),et&&W.fog===!0&&lt.refreshFogUniforms(hn,et),lt.refreshMaterialUniforms(hn,W,z,q,p.state.transmissionRenderTarget[w.id]),ys.upload(U,eh(Rt),hn,A)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(ys.upload(U,eh(Rt),hn,A),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&ye.setValue(U,"center",k.center),ye.setValue(U,"modelViewMatrix",k.modelViewMatrix),ye.setValue(U,"normalMatrix",k.normalMatrix),ye.setValue(U,"modelMatrix",k.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let Ze=W.uniformsGroups;for(let Je=0,hl=Ze.length;Je<hl;Je++){let bi=Ze[Je];N.update(bi,yn),N.bind(bi,yn)}}return yn}function Pf(w,O){w.ambientLightColor.needsUpdate=O,w.lightProbe.needsUpdate=O,w.directionalLights.needsUpdate=O,w.directionalLightShadows.needsUpdate=O,w.pointLights.needsUpdate=O,w.pointLightShadows.needsUpdate=O,w.spotLights.needsUpdate=O,w.spotLightShadows.needsUpdate=O,w.rectAreaLights.needsUpdate=O,w.hemisphereLights.needsUpdate=O}function If(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(w,O,G){bt.get(w.texture).__webglTexture=O,bt.get(w.depthTexture).__webglTexture=G;let W=bt.get(w);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=G===void 0,W.__autoAllocateDepthBuffer||Zt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,O){let G=bt.get(w);G.__webglFramebuffer=O,G.__useDefaultFramebuffer=O===void 0};let Lf=U.createFramebuffer();this.setRenderTarget=function(w,O=0,G=0){C=w,T=O,R=G;let W=!0,k=null,et=!1,ot=!1;if(w){let gt=bt.get(w);if(gt.__useDefaultFramebuffer!==void 0)Tt.bindFramebuffer(U.FRAMEBUFFER,null),W=!1;else if(gt.__webglFramebuffer===void 0)A.setupRenderTarget(w);else if(gt.__hasExternalTextures)A.rebindTextures(w,bt.get(w.texture).__webglTexture,bt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Et=w.depthTexture;if(gt.__boundDepthTexture!==Et){if(Et!==null&&bt.has(Et)&&(w.width!==Et.image.width||w.height!==Et.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(w)}}let Nt=w.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(ot=!0);let Ot=bt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ot[O])?k=Ot[O][G]:k=Ot[O],et=!0):w.samples>0&&A.useMultisampledRTT(w)===!1?k=bt.get(w).__webglMultisampledFramebuffer:Array.isArray(Ot)?k=Ot[G]:k=Ot,I.copy(w.viewport),P.copy(w.scissor),D=w.scissorTest}else I.copy(Mt).multiplyScalar(z).floor(),P.copy(Wt).multiplyScalar(z).floor(),D=ae;if(G!==0&&(k=Lf),Tt.bindFramebuffer(U.FRAMEBUFFER,k)&&W&&Tt.drawBuffers(w,k),Tt.viewport(I),Tt.scissor(P),Tt.setScissorTest(D),et){let gt=bt.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+O,gt.__webglTexture,G)}else if(ot){let gt=bt.get(w.texture),Nt=O;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,gt.__webglTexture,G,Nt)}else if(w!==null&&G!==0){let gt=bt.get(w.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,gt.__webglTexture,G)}S=-1},this.readRenderTargetPixels=function(w,O,G,W,k,et,ot){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ft=bt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ot!==void 0&&(ft=ft[ot]),ft){Tt.bindFramebuffer(U.FRAMEBUFFER,ft);try{let gt=w.texture,Nt=gt.format,Ot=gt.type;if(!$t.textureFormatReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!$t.textureTypeReadable(Ot)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=w.width-W&&G>=0&&G<=w.height-k&&U.readPixels(O,G,W,k,Ht.convert(Nt),Ht.convert(Ot),et)}finally{let gt=C!==null?bt.get(C).__webglFramebuffer:null;Tt.bindFramebuffer(U.FRAMEBUFFER,gt)}}},this.readRenderTargetPixelsAsync=async function(w,O,G,W,k,et,ot){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ft=bt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ot!==void 0&&(ft=ft[ot]),ft){let gt=w.texture,Nt=gt.format,Ot=gt.type;if(!$t.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!$t.textureTypeReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=w.width-W&&G>=0&&G<=w.height-k){Tt.bindFramebuffer(U.FRAMEBUFFER,ft);let Et=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Et),U.bufferData(U.PIXEL_PACK_BUFFER,et.byteLength,U.STREAM_READ),U.readPixels(O,G,W,k,Ht.convert(Nt),Ht.convert(Ot),0);let ee=C!==null?bt.get(C).__webglFramebuffer:null;Tt.bindFramebuffer(U.FRAMEBUFFER,ee);let oe=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Su(U,oe,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Et),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,et),U.deleteBuffer(Et),U.deleteSync(oe),et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,O=null,G=0){w.isTexture!==!0&&(Wi("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,w=arguments[1]);let W=Math.pow(2,-G),k=Math.floor(w.image.width*W),et=Math.floor(w.image.height*W),ot=O!==null?O.x:0,ft=O!==null?O.y:0;A.setTexture2D(w,0),U.copyTexSubImage2D(U.TEXTURE_2D,G,0,0,ot,ft,k,et),Tt.unbindTexture()};let Df=U.createFramebuffer(),Uf=U.createFramebuffer();this.copyTextureToTexture=function(w,O,G=null,W=null,k=0,et=null){w.isTexture!==!0&&(Wi("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,w=arguments[1],O=arguments[2],et=arguments[3]||0,G=null),et===null&&(k!==0?(Wi("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),et=k,k=0):et=0);let ot,ft,gt,Nt,Ot,Et,ee,oe,Re,Te=w.isCompressedTexture?w.mipmaps[et]:w.image;if(G!==null)ot=G.max.x-G.min.x,ft=G.max.y-G.min.y,gt=G.isBox3?G.max.z-G.min.z:1,Nt=G.min.x,Ot=G.min.y,Et=G.isBox3?G.min.z:0;else{let un=Math.pow(2,-k);ot=Math.floor(Te.width*un),ft=Math.floor(Te.height*un),w.isDataArrayTexture?gt=Te.depth:w.isData3DTexture?gt=Math.floor(Te.depth*un):gt=1,Nt=0,Ot=0,Et=0}W!==null?(ee=W.x,oe=W.y,Re=W.z):(ee=0,oe=0,Re=0);let ie=Ht.convert(O.format),Rt=Ht.convert(O.type),Be;O.isData3DTexture?(A.setTexture3D(O,0),Be=U.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(A.setTexture2DArray(O,0),Be=U.TEXTURE_2D_ARRAY):(A.setTexture2D(O,0),Be=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,O.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,O.unpackAlignment);let le=U.getParameter(U.UNPACK_ROW_LENGTH),yn=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Ki=U.getParameter(U.UNPACK_SKIP_PIXELS),en=U.getParameter(U.UNPACK_SKIP_ROWS),Cs=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,Te.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Te.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Nt),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ot),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Et);let ye=w.isDataArrayTexture||w.isData3DTexture,hn=O.isDataArrayTexture||O.isData3DTexture;if(w.isDepthTexture){let un=bt.get(w),Ze=bt.get(O),Je=bt.get(un.__renderTarget),hl=bt.get(Ze.__renderTarget);Tt.bindFramebuffer(U.READ_FRAMEBUFFER,Je.__webglFramebuffer),Tt.bindFramebuffer(U.DRAW_FRAMEBUFFER,hl.__webglFramebuffer);for(let bi=0;bi<gt;bi++)ye&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,bt.get(w).__webglTexture,k,Et+bi),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,bt.get(O).__webglTexture,et,Re+bi)),U.blitFramebuffer(Nt,Ot,ot,ft,ee,oe,ot,ft,U.DEPTH_BUFFER_BIT,U.NEAREST);Tt.bindFramebuffer(U.READ_FRAMEBUFFER,null),Tt.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(k!==0||w.isRenderTargetTexture||bt.has(w)){let un=bt.get(w),Ze=bt.get(O);Tt.bindFramebuffer(U.READ_FRAMEBUFFER,Df),Tt.bindFramebuffer(U.DRAW_FRAMEBUFFER,Uf);for(let Je=0;Je<gt;Je++)ye?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,un.__webglTexture,k,Et+Je):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,un.__webglTexture,k),hn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ze.__webglTexture,et,Re+Je):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ze.__webglTexture,et),k!==0?U.blitFramebuffer(Nt,Ot,ot,ft,ee,oe,ot,ft,U.COLOR_BUFFER_BIT,U.NEAREST):hn?U.copyTexSubImage3D(Be,et,ee,oe,Re+Je,Nt,Ot,ot,ft):U.copyTexSubImage2D(Be,et,ee,oe,Nt,Ot,ot,ft);Tt.bindFramebuffer(U.READ_FRAMEBUFFER,null),Tt.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else hn?w.isDataTexture||w.isData3DTexture?U.texSubImage3D(Be,et,ee,oe,Re,ot,ft,gt,ie,Rt,Te.data):O.isCompressedArrayTexture?U.compressedTexSubImage3D(Be,et,ee,oe,Re,ot,ft,gt,ie,Te.data):U.texSubImage3D(Be,et,ee,oe,Re,ot,ft,gt,ie,Rt,Te):w.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,et,ee,oe,ot,ft,ie,Rt,Te.data):w.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,et,ee,oe,Te.width,Te.height,ie,Te.data):U.texSubImage2D(U.TEXTURE_2D,et,ee,oe,ot,ft,ie,Rt,Te);U.pixelStorei(U.UNPACK_ROW_LENGTH,le),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,yn),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Ki),U.pixelStorei(U.UNPACK_SKIP_ROWS,en),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Cs),et===0&&O.generateMipmaps&&U.generateMipmap(Be),Tt.unbindTexture()},this.copyTextureToTexture3D=function(w,O,G=null,W=null,k=0){return w.isTexture!==!0&&(Wi("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,W=arguments[1]||null,w=arguments[2],O=arguments[3],k=arguments[4]||0),Wi('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,O,G,W,k)},this.initRenderTarget=function(w){bt.get(w).__webglFramebuffer===void 0&&A.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?A.setTextureCube(w,0):w.isData3DTexture?A.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?A.setTexture2DArray(w,0):A.setTexture2D(w,0),Tt.unbindTexture()},this.resetState=function(){T=0,R=0,C=null,Tt.reset(),me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=ne._getDrawingBufferColorSpace(t),e.unpackColorSpace=ne._getUnpackColorSpace()}};var De={uKeyDir:{value:new L(-.45,.62,.64).normalize()},uKeyCol:{value:new Ct(1.42,1.17,.96)},uSky:{value:new Ct(.27,.35,.47)},uHor:{value:new Ct(.66,.46,.36)},uGnd:{value:new Ct(.17,.13,.12)},uRimA:{value:new L(.75,.35,-.75).normalize()},uRimAC:{value:new Ct(1.7,.85,.38)},uRimB:{value:new L(-.8,.45,-.6).normalize()},uRimBC:{value:new Ct(.4,.7,1)},uFill:{value:.2},uTime:{value:0},uFire:{value:1}},bs=`
uniform vec3 uKeyDir,uKeyCol,uSky,uHor,uGnd,uRimA,uRimAC,uRimB,uRimBC; uniform float uFill,uTime,uFire;
vec3 envDiffuse(vec3 n){ float y=n.y; vec3 c=mix(uHor*0.42,uSky,smoothstep(-0.1,0.9,y)); return mix(uGnd,c,smoothstep(-0.75,0.25,y)); }
// 金属・革の映り込み。粗さで帯をぼかした簡易スタジオ環境
vec3 envSpec(vec3 r,float rough){
  float b=0.06+rough*0.75, y=r.y;
  vec3 c=mix(uHor*1.15,uSky*0.95,smoothstep(0.02-b,0.35+b,y));
  c=mix(uGnd*0.55,c,smoothstep(-0.12-b,0.05+b,y));
  c+=uHor*0.55*exp(-pow((y-0.04)/(0.09+b*0.55),2.0))*(1.0-rough*0.6);
  float k=max(dot(r,uKeyDir),0.0); c+=uKeyCol*0.55*pow(k,mix(48.0,3.0,sqrt(rough)))*(1.0-rough*0.55);
  c+=uRimAC*0.35*pow(max(dot(r,uRimA),0.0),mix(24.0,3.0,rough));
  c+=uRimBC*0.30*pow(max(dot(r,uRimB),0.0),mix(24.0,3.0,rough));
  return c;
}
`;var $g="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }",Ho=class{constructor(t,{samples:e=4}={}){this.r=t;let n=(r,a,o={})=>new dn(r,a,{type:mi,minFilter:je,magFilter:je,depthBuffer:!1,...o});this.main=n(4,4,{samples:e,depthBuffer:!0}),this.b=[0,1,2].map(()=>[n(4,4),n(4,4)]),this.cam=new Fi(-1,1,1,-1,0,1),this.quad=new fe(new Zn(2,2)),this.quad.frustumCulled=!1,this.scene=new ui,this.scene.add(this.quad);let i=(r,a)=>new de({uniforms:r,vertexShader:$g,fragmentShader:a,depthTest:!1,depthWrite:!1,toneMapped:!1});this.mBright=i({t:{value:null},px:{value:new xt}},"varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.0); for(int i=-1;i<=1;i+=2) for(int j=-1;j<=1;j+=2){ vec3 s=clamp(texture2D(t,vUv+vec2(i,j)*px).rgb,vec3(0.0),vec3(12.0)); float l=max(s.r,max(s.g,s.b)); c+=s*smoothstep(1.0,2.4,l)/(1.0+l*0.12); } gl_FragColor=vec4(c*0.25,1.0); }"),this.mBlur=i({t:{value:null},d:{value:new xt}},"varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*0.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*0.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*0.0703; gl_FragColor=vec4(c,1.0); }"),this.mOut=i({t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},uBloom:{value:.5},uVig:{value:.36},uExp:{value:1},uSat:{value:1.06},uFlash:{value:0},uBlack:{value:0},uAsp:{value:1.7},uGrey:{value:0}},`varying vec2 vUv; uniform sampler2D t,b0,b1,b2; uniform float uBloom,uVig,uExp,uSat,uFlash,uBlack,uAsp,uGrey;
      vec3 tm(vec3 x){ x*=0.80; return clamp((x*(2.43*x+0.06))/(x*(2.35*x+0.62)+0.15),0.0,1.0); }
      float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; c+=(texture2D(b0,vUv).rgb*0.5+texture2D(b1,vUv).rgb*0.6+texture2D(b2,vUv).rgb*0.7)*uBloom; c*=uExp;
        vec2 q=(vUv-0.5)*vec2(min(uAsp,2.0)/1.78,1.0); float v=1.0-uVig*smoothstep(0.28,0.86,length(q)*1.35); c*=v; c=tm(c); float l=dot(c,vec3(0.2126,0.7152,0.0722)); c=mix(vec3(l),c,uSat*(1.0-uGrey)); 
        c=mix(c,c*vec3(0.965,1.0,1.045)+vec3(0.0,0.004,0.012),1.0-smoothstep(0.0,0.45,l)); c=mix(c,c*vec3(1.025,1.0,0.965),smoothstep(0.45,1.0,l)); c=mix(c,vec3(1.0,0.97,0.9),uFlash); c*=1.0-uBlack;
        c=pow(c,vec3(1.0/2.2)); c+=(hh(gl_FragCoord.xy)-0.5)/255.0; gl_FragColor=vec4(c,1.0); }`),this.bloom=!0}setSize(t,e){this.main.setSize(t,e),this.w=t,this.h=e;let n=t>>2,i=e>>2;for(let r of this.b)n=Math.max(2,n),i=Math.max(2,i),r[0].setSize(n,i),r[1].setSize(n,i),n>>=1,i>>=1;this.mOut.uniforms.uAsp.value=t/e}pass(t,e){this.quad.material=t,this.r.setRenderTarget(e),this.r.render(this.scene,this.cam)}render(t,e){let n=this.r;n.setRenderTarget(this.main),n.clear(),n.render(t,e);let i=n.shadowMap.autoUpdate;if(n.shadowMap.autoUpdate=!1,this.bloom){this.mBright.uniforms.t.value=this.main.texture,this.mBright.uniforms.px.value.set(1/this.w,1/this.h),this.pass(this.mBright,this.b[0][0]);for(let a=0;a<3;a++){let[o,l]=this.b[a];a&&(this.mBlur.uniforms.t.value=this.b[a-1][0].texture,this.mBlur.uniforms.d.value.set(.5/o.width,.5/o.height),this.pass(this.mBlur,o)),this.mBlur.uniforms.t.value=o.texture,this.mBlur.uniforms.d.value.set(1/o.width,0),this.pass(this.mBlur,l),this.mBlur.uniforms.t.value=l.texture,this.mBlur.uniforms.d.value.set(0,1/o.height),this.pass(this.mBlur,o)}}let r=this.mOut.uniforms;r.t.value=this.main.texture,r.b0.value=this.b[0][0].texture,r.b1.value=this.b[1][0].texture,r.b2.value=this.b[2][0].texture,this.pass(this.mOut,null),n.shadowMap.autoUpdate=i}};var Sr=Math.PI,nf=Sr*2,Gt=Sr/180,re=(s,t,e)=>s<t?t:s>e?e:s,gi=s=>s<0?0:s>1?1:s,Qt=(s,t,e)=>s+(t-s)*e,Uc=(s,t,e)=>{let n=gi((e-s)/(t-s));return n*n*(3-2*n)};var vi=s=>(s=(s+Sr)%nf,s<0&&(s+=nf),s-Sr);var _t=(s,t)=>[s[0]+t[0],s[1]+t[1],s[2]+t[2]],Pt=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],kt=(s,t)=>[s[0]*t,s[1]*t,s[2]*t],jn=(s,t,e)=>[s[0]+t[0]*e,s[1]+t[1]*e,s[2]+t[2]*e],ze=(s,t)=>s[0]*t[0]+s[1]*t[1]+s[2]*t[2],Se=(s,t)=>[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],He=s=>Math.sqrt(s[0]*s[0]+s[1]*s[1]+s[2]*s[2]),Ss=(s,t)=>Math.hypot(s[0]-t[0],s[1]-t[1],s[2]-t[2]),pe=s=>{let t=He(s)||1;return[s[0]/t,s[1]/t,s[2]/t]},Ye=(s,t,e)=>[s[0]+(t[0]-s[0])*e,s[1]+(t[1]-s[1])*e,s[2]+(t[2]-s[2])*e],xn=(s,t)=>{let e=ze(s,t);return pe([s[0]-t[0]*e,s[1]-t[1]*e,s[2]-t[2]*e])},on=()=>[0,0,0,1],At=(s,t)=>[s[3]*t[0]+s[0]*t[3]+s[1]*t[2]-s[2]*t[1],s[3]*t[1]-s[0]*t[2]+s[1]*t[3]+s[2]*t[0],s[3]*t[2]+s[0]*t[1]-s[1]*t[0]+s[2]*t[3],s[3]*t[3]-s[0]*t[0]-s[1]*t[1]-s[2]*t[2]],Ee=s=>[-s[0],-s[1],-s[2],s[3]],wr=s=>{let t=Math.hypot(s[0],s[1],s[2],s[3])||1;return[s[0]/t,s[1]/t,s[2]/t,s[3]/t]},Me=(s,t)=>{let e=Math.sin(t/2);return[s[0]*e,s[1]*e,s[2]*e,Math.cos(t/2)]},St=(s,t)=>{let e=s[0],n=s[1],i=s[2],r=s[3],a=t[0],o=t[1],l=t[2],c=2*(n*l-i*o),h=2*(i*a-e*l),u=2*(e*o-n*a);return[a+r*c+n*u-i*h,o+r*h+i*c-e*u,l+r*u+e*h-n*c]},Ue=(s,t,e)=>{let n=s[0]*t[0]+s[1]*t[1]+s[2]*t[2]+s[3]*t[3],i=1;n<0&&(n=-n,i=-1);let r,a;if(n>.9995)r=1-e,a=e*i;else{let o=Math.acos(n),l=Math.sin(o);r=Math.sin((1-e)*o)/l,a=Math.sin(e*o)/l*i}return wr([s[0]*r+t[0]*a,s[1]*r+t[1]*a,s[2]*r+t[2]*a,s[3]*r+t[3]*a])},ws=(s,t,e)=>At(At(Me([0,1,0],s*Gt),Me([1,0,0],t*Gt)),Me([0,0,1],e*Gt)),sf=(s,t)=>{let e=ze(s,t);if(e<-.99999){let i=Math.abs(s[0])<.9?xn([1,0,0],s):xn([0,1,0],s);return Me(i,Sr)}let n=Se(s,t);return wr([n[0],n[1],n[2],1+e])},ln=(s,t,e)=>{let n=s[0],i=s[1],r=s[2],a=t[0],o=t[1],l=t[2],c=e[0],h=e[1],u=e[2],f=n+o+u,d;return f>0?(d=.5/Math.sqrt(f+1),[(l-h)*d,(c-r)*d,(i-a)*d,.25/d]):n>o&&n>u?(d=2*Math.sqrt(1+n-o-u),[.25*d,(a+i)/d,(c+r)/d,(l-h)/d]):o>u?(d=2*Math.sqrt(1+o-n-u),[(a+i)/d,.25*d,(h+l)/d,(c-r)/d]):(d=2*Math.sqrt(1+u-n-o),[(c+r)/d,(h+l)/d,.25*d,(i-a)/d])};var Vo=(s,t)=>{let e=s[0]*t[0]+s[1]*t[1]+s[2]*t[2],n=[t[0]*e,t[1]*e,t[2]*e,s[3]],i=Math.hypot(n[0],n[1],n[2],n[3]);return i<1e-6?on():[n[0]/i,n[1]/i,n[2]/i,n[3]/i]},Go=s=>{let t=s>>>0,e=()=>{t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296};return e.state=()=>t,e.set=n=>{t=n>>>0},e};function rf(s,t){let e=s.length,n=new Array(e).fill(0);for(let i=1;i<e-1;i++){let r=s[i]-s[i-1],a=s[i+1]-s[i],o=(t[i]-t[i-1])/r,l=(t[i+1]-t[i])/a;if(o*l>0){let c=2*a+r,h=a+2*r;n[i]=(c+h)/(c/o+h/l)}}return n}var af=(s,t,e,n,i,r)=>{let a=r*r,o=a*r;return(2*o-3*a+1)*s+(o-2*a+r)*i*e+(-2*o+3*a)*t+(o-a)*i*n};function Nc(s,t,e,n,i){let r=Pt(t,s),a=Pt(n,e),o=Pt(s,e),l=ze(r,r),c=ze(a,a),h=ze(a,o),u,f;if(l<1e-9&&c<1e-9)u=f=0;else if(l<1e-9)u=0,f=gi(h/c);else{let v=ze(r,o);if(c<1e-9)f=0,u=gi(-v/l);else{let g=ze(r,a),p=l*c-g*g;u=p>1e-9?gi((g*h-v*c)/p):0,f=(g*u+h)/c,f<0?(f=0,u=gi(-v/l)):f>1&&(f=1,u=gi((g-v)/l))}}let d=[s[0]+r[0]*u,s[1]+r[1]*u,s[2]+r[2]*u],m=[e[0]+a[0]*f,e[1]+a[1]*f,e[2]+a[2]*f];return i&&(i.s=u,i.t=f,i.p=d,i.q=m),Ss(d,m)}var qo=`
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float f2(vec2 p){ return 0.5*n2(p)+0.25*n2(p*2.03+7.1)+0.125*n2(p*4.1+3.3)+0.0625*n2(p*8.2+1.7); }`,Jg=new L(.62,.075,-.78).normalize(),Kg=`
varying vec3 vD; uniform vec3 uSun; uniform float uTime,uCamY; ${qo}
vec3 sky(vec3 d){
  float e=max(d.y,0.0), az=dot(normalize(d.xz+1e-5),normalize(uSun.xz)); float s=az*0.5+0.5; float sd=max(dot(d,uSun),0.0);
  vec3 hz=mix(vec3(0.30,0.22,0.31),vec3(1.05,0.46,0.20),pow(s,2.2)); vec3 md=mix(vec3(0.17,0.20,0.33),vec3(0.52,0.33,0.33),pow(s,2.0)); vec3 zn=vec3(0.045,0.085,0.165);
  vec3 c=mix(hz,md,smoothstep(0.0,0.20,e)); c=mix(c,zn,smoothstep(0.10,0.75,e));
  vec2 q=d.xz/(e+0.16); float w=f2(q*1.15+vec2(uTime*0.004,0.0)); float cl=smoothstep(0.40,0.66,f2(q*vec2(0.75,1.7)+w*1.3+vec2(uTime*0.006,2.0)))*smoothstep(0.015,0.10,e)*(1.0-smoothstep(0.55,0.95,e));
  float th=f2(q*2.6+w*2.0+5.0); vec3 lit=mix(vec3(0.50,0.33,0.38),vec3(1.45,0.62,0.30),pow(s,1.6)); vec3 dk=mix(vec3(0.13,0.13,0.21),vec3(0.36,0.19,0.20),s); c=mix(c,mix(lit,dk,smoothstep(0.25,0.62,th)),cl*0.82);
  c+=vec3(1.0,0.50,0.22)*(pow(sd,14.0)*0.30+pow(sd,160.0)*0.9)+vec3(4.2,2.5,1.2)*smoothstep(0.99955,0.99985,sd)*(1.0-cl*0.6);
  float st=step(0.9975,h21(floor(d.xz/(e+0.4)*190.0)))*smoothstep(0.35,0.8,e)*(1.0-cl); c+=vec3(0.6,0.7,0.9)*st*0.55*(0.6+0.4*sin(uTime*2.0+q.x*50.0)); return c;
}
void main(){
  vec3 d=normalize(vD); vec3 c;
  if(d.y>-0.0015) c=sky(d); else {
    float t=(72.0+uCamY)/max(-d.y,0.0008); vec2 p=d.xz*t; float far=exp(-t*0.00055);
    vec2 u=p*0.045; float a=f2(u+vec2(uTime*0.05,uTime*0.03)),b=f2(u*2.7-vec2(uTime*0.07,0.0)),k=f2(p*0.6+uTime*0.2); vec2 g=vec2(a-0.45,b-0.45)*0.5*far+(k-0.45)*0.35*exp(-t*0.006);
    vec3 n=normalize(vec3(g.x,1.0,g.y)); vec3 r=reflect(d,n); r.y=abs(r.y)+0.01; float fr=0.05+0.95*pow(1.0-max(-d.y,0.0),5.0);
    vec3 deep=vec3(0.018,0.050,0.075); c=mix(deep,sky(normalize(r))*0.80,clamp(fr*0.9+0.10,0.0,1.0)); float gl=pow(max(dot(normalize(r),uSun),0.0),130.0); c+=vec3(3.0,1.35,0.55)*gl*(0.35+1.2*smoothstep(0.35,0.62,k));
    c+=vec3(0.45,0.42,0.42)*smoothstep(0.60,0.74,a*0.6+b*0.4)*0.22*far; vec3 hz=sky(vec3(d.x,0.002,d.z)); c=mix(c,hz,smoothstep(900.0,9000.0,t)*0.92); 
  }
  // 遠い岬
  float an=atan(d.x,-d.z); float hgt=0.0; hgt=max(hgt,(f2(vec2(an*7.0,1.0))-0.34)*0.095*smoothstep(0.35,0.75,n2(vec2(an*1.7+4.0,9.0)))); float isl=smoothstep(0.0012,-0.0012,d.y-hgt)*step(-0.004,d.y)*step(0.002,hgt); c=mix(c,mix(vec3(0.10,0.09,0.14),c,0.42),isl);
  gl_FragColor=vec4(c,1.0);
}`,Oc=`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec3 aPbr; varying vec3 vW,vN,vC,vL,vM; 
void main(){ mat4 im=modelMatrix;
#ifdef USE_INSTANCING
 im=modelMatrix*instanceMatrix;
#endif
 vec3 transformedNormal=normalMatrix*normal; vec4 worldPosition=im*vec4(position,1.0); vW=worldPosition.xyz; vN=normalize(mat3(im)*normal); vC=color; vM=aPbr; vL=position;
 gl_Position=projectionMatrix*viewMatrix*worldPosition;
 #include <shadowmap_vertex>
}`,lf=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${bs}${qo}
varying vec3 vW,vN,vC,vL,vM; uniform vec3 uLampP; uniform float uHazeK;
vec3 bump(vec3 N,float h,float s){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 r=abs(det)*N-s*g; float l=dot(r,r); return l>1e-26?r*inversesqrt(l):N; }
vec3 shade(vec3 N,vec3 V,vec3 alb,float rough,float metal,float ao,float sh){
  vec3 f0=mix(vec3(0.035),alb,metal),dc=alb*(1.0-metal); float ndl=max(dot(N,uKeyDir),0.0),ndv=max(dot(N,V),0.03); vec3 H=normalize(uKeyDir+V); float a=max(rough*rough,0.03),nh=max(dot(N,H),0.0),d=nh*nh*(a*a-1.0)+1.0,D=a*a/(3.14159*d*d+1e-5);
  vec3 lp=uLampP-vW; float ld=length(lp); vec3 ld3=lp/ld; float la=uFire*60.0/(ld*ld+30.0); vec3 lc=vec3(1.0,0.50,0.20)*la;
  vec3 c=dc*(uKeyCol*ndl*sh*0.85+envDiffuse(N)*ao*1.05+lc*(max(dot(N,ld3),0.0)*0.7+0.12)*ao); vec3 F=f0+(1.0-f0)*pow(1.0-max(dot(V,H),0.0),5.0); c+=uKeyCol*F*min(D*0.25/(ndv*0.6+0.4),6.0)*ndl*sh;
  vec3 H2=normalize(ld3+V); float n2h=max(dot(N,H2),0.0); c+=lc*f0*pow(n2h,mix(90.0,6.0,rough))*mix(7.0,1.0,rough)*step(0.0,dot(N,ld3)); vec3 Fe=f0+(max(vec3(1.0-rough),f0)-f0)*pow(1.0-ndv,5.0); c+=envSpec(reflect(-V,N),rough)*Fe*ao*(1.0-rough*0.5); return c; }
vec3 haze(vec3 c,vec3 V){ float t=length(cameraPosition-vW); return mix(c,vec3(0.50,0.34,0.36),(1.0-exp(-max(t-14.0,0.0)*0.0065))*uHazeK); }`,of=lf+`
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N; vec3 alb=vC; float rough=vM.x,metal=vM.y; float n=f2(vW.xy*3.1+vW.z*2.7),m=n2(vW.xz*11.0+vW.y*9.0); alb*=0.70+0.6*n; if(metal<0.5) N=bump(N,n*0.6+m*0.25,0.03); else { rough=clamp(rough+(n-0.45)*0.5,0.12,0.9); alb=mix(alb,alb*vec3(0.45,0.62,0.55),smoothstep(0.5,0.75,n)*0.6); }
  float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  vec3 c=shade(N,V,alb,rough,metal,1.0,sh)+vC*vM.z*uFire; gl_FragColor=vec4(haze(c,V),1.0); }`,Qg=lf+`
uniform vec4 uFeet[4]; uniform vec4 uScar[6]; uniform float uWet;
void main(){
  vec3 V=normalize(cameraPosition-vW),N=vec3(0.0,1.0,0.0); vec2 p=vW.xz; float r=length(p),th=atan(p.y,p.x); float px=fwidth(p.x)+fwidth(p.y);
  // 同心円状に敷いた石灰岩。目地・欠け・擦れ
  float ringW=1.02; float ri=floor(r/ringW),rf=fract(r/ringW); float cnt=max(1.0,floor(6.2831*(ri+0.5)*ringW/1.35)); float aa=(th/6.28318+0.5)*cnt+ri*0.37; float ti=floor(aa),tf=fract(aa); float wA=(r*6.28318/cnt);
  float jr=min(rf,1.0-rf)*ringW, jt=min(tf,1.0-tf)*wA; if(r<ringW) jt=1.0; float jn=min(jr,jt); vec2 id=vec2(ri,ti); float tone=h21(id*1.7+3.1);
  float g1=f2(p*2.3),g2=f2(p*9.0+tone*20.0),g3=n2(p*46.0); float chip=(g2-0.45)*0.030; float jo=smoothstep(0.004,0.020+px*0.7,jn+chip*0.35);
  vec3 alb=mix(vec3(0.225,0.195,0.175),vec3(0.365,0.325,0.285),tone*0.55+g1*0.6); alb*=0.74+0.42*g2; alb=mix(alb,vec3(0.21,0.215,0.19),smoothstep(0.50,0.78,g1)*0.30); float rough=0.74-0.16*g2; float hgt=jo*0.012+g2*0.010+g3*0.0022+(tone-0.5)*0.004; float metal=0.0; alb*=mix(0.34,1.0,jo);
  // 中央の真鍮象嵌：灯火の紋（同心円と十六条の光）
  float br=0.0; { float w=0.022; br=max(br,1.0-smoothstep(w,w+px,abs(r-2.36))); br=max(br,1.0-smoothstep(w*0.6,w*0.6+px,abs(r-2.48))); br=max(br,1.0-smoothstep(w,w+px,abs(r-0.62))); float k=16.0,a2=abs(fract(th/6.28318*k+0.5)-0.5)/k*6.28318*r; float len=step(0.72,r)*step(r,2.28); float tp=mix(0.050,0.006,smoothstep(0.72,2.28,r)); br=max(br,(1.0-smoothstep(tp,tp+px,a2))*len); float fl=length(p*vec2(1.0,0.8)); br=max(br,1.0-smoothstep(0.17,0.17+px,abs(length(p)-0.24)+0.10)); br=max(br,(1.0-smoothstep(w*0.8,w*0.8+px,abs(r-7.12)))); }
  float wear=smoothstep(0.30,0.62,g2+g1*0.3); br*=0.35+0.65*wear; alb=mix(alb,vec3(0.72,0.47,0.20)*(0.6+0.6*g2),br); metal=br*0.9; rough=mix(rough,0.38,br); hgt+=br*0.002;
  // 濡れた石：低い所に薄く水
  float wet=smoothstep(0.56,0.74,f2(p*0.62+11.0)+0.05*(1.0-jo))*uWet; rough=mix(rough,0.16,wet*0.85); alb*=mix(1.0,0.60,wet); hgt=mix(hgt,0.012,wet*0.8);
  // 叩きつけの跡（ひびと熾火）
  vec3 emi=vec3(0.0); for(int i=0;i<6;i++){ vec4 s=uScar[i]; if(s.w<=0.0) continue; vec2 q=p-s.xy; float d=length(q),a=atan(q.y,q.x),R=s.z; if(d<R*1.5){ float k=n2(vec2(a*2.6+s.x*9.0,d*2.2))*1.7+n2(vec2(a*7.0+s.y*5.0,d*4.0))*0.5; float cr=1.0-smoothstep(0.0,0.10+px,abs(fract(a/6.28318*7.0+k*0.35)-0.5)*d*0.9); cr*=smoothstep(R*1.35,R*0.2,d); float sc=smoothstep(R*1.2,0.0,d); alb*=1.0-0.55*sc*min(1.0,s.w*2.0); alb*=1.0-0.75*cr*min(1.0,s.w*2.0); hgt-=cr*0.012; emi+=vec3(3.0,0.75,0.13)*cr*smoothstep(0.35,1.0,s.w)*(0.6+0.4*g2); } }
  N=bump(N,hgt,1.0*(1.0-smoothstep(0.006,0.05,px))); float ao=mix(0.55,1.0,jo); 
  float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  for(int i=0;i<4;i++){ vec4 f=uFeet[i]; float d=length((p-f.xz)*vec2(1.0,1.0)); ao*=1.0-0.62*(1.0-smoothstep(0.02,f.w,d))*exp(-max(f.y,0.0)*9.0); }
  vec3 c=shade(N,V,alb,rough,metal,ao,sh)+emi; c*=mix(1.0,0.72,smoothstep(5.6,7.6,r)); gl_FragColor=vec4(haze(c,V),1.0);
}`,jg=`
${bs}${qo}
varying vec3 vW,vN,vC,vL,vM; uniform vec3 uLampP;
void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(N,V)),2.0); vec3 d=normalize(vW-uLampP); float th=pow(max(dot(-V,-d),0.0),3.0); float s=0.5+0.5*sin(vW.y*38.0); vec3 c=vec3(1.5,0.62,0.20)*uFire*(0.30+1.9*pow(abs(dot(N,V)),3.0)*(0.5+0.5*s))+envSpec(reflect(-V,N),0.1)*(0.25+f)+vec3(0.25,0.5,0.55)*f*0.6; gl_FragColor=vec4(c,0.72); }`,t1=`
varying vec2 vU; uniform float uTime,uFire,uSeed; ${qo}
void main(){ vec2 p=vec2(vU.x*2.0-1.0,vU.y); float n=f2(vec2(p.x*2.2+uSeed,p.y*2.6-uTime*1.5))*1.0+f2(vec2(p.x*5.0,p.y*5.5-uTime*2.9+uSeed))*0.5; p.x+=(n-0.42)*0.75*p.y; float w=mix(0.62,0.02,pow(p.y,0.75)); float b=1.0-smoothstep(w*0.25,w,abs(p.x)); b*=smoothstep(0.0,0.06,p.y)*(1.0-smoothstep(0.55,1.0,p.y+n*0.30)); vec3 c=mix(vec3(1.7,0.28,0.04),vec3(3.6,1.7,0.55),smoothstep(0.15,0.8,b)); c=mix(c,vec3(4.4,3.4,2.0),smoothstep(0.75,1.0,b)*(1.0-p.y)); gl_FragColor=vec4(c*b*uFire,b*0.9); }`,Tr=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.i=[]}add(t,e,n,i=[.8,0,0],r=0){t=(t.index,t);let a=t.attributes.position,o=t.attributes.normal,l=new L,c=new Dt().getNormalMatrix(e),h=this.p.length/3;for(let f=0;f<a.count;f++)l.fromBufferAttribute(a,f).applyMatrix4(e),this.p.push(l.x,l.y,l.z),l.fromBufferAttribute(o,f).applyMatrix3(c).normalize(),this.n.push(l.x,l.y,l.z),this.c.push(...n),this.m.push(...i);let u=t.index;if(u)for(let f=0;f<u.count;f++)this.i.push(h+u.getX(f));else for(let f=0;f<a.count;f++)this.i.push(h+f);return this}geo(){let t=new ge,e=(n,i)=>new Yt(n,i);return t.setAttribute("position",e(this.p,3)),t.setAttribute("normal",e(this.n,3)),t.setAttribute("color",e(this.c,3)),t.setAttribute("aPbr",e(this.m,3)),t.setIndex(this.i),t}},Ft=(s,t,e,n=0,i=0,r=0,a=1,o=1,l=1)=>new Bt().compose(new L(s,t,e),new Tn().setFromEuler(new pn(n,i,r)),new L(a,o,l)),Wo=class{constructor(t=7.5){this.g=new An;let e={uLampP:{value:new L(-1.2,6.2,-17.5)},uHazeK:{value:.8}};this.lamp=e.uLampP.value,this.u=e;let n=P=>Object.assign(Xi.merge([st.lights,{}]),De,e,P||{});this.sky=new fe(new $n(900,48,32),new de({side:ke,depthWrite:!1,uniforms:{uSun:{value:Jg},uTime:De.uTime,uCamY:{value:0}},vertexShader:"varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }",fragmentShader:Kg})),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,this.g.add(this.sky);let i=new de({uniforms:n(),vertexShader:Oc,fragmentShader:of,lights:!0,vertexColors:!0,side:Fe});this.feet=Array.from({length:4},()=>new se(0,0,0,.2)),this.scars=Array.from({length:6},()=>new se(0,0,1,0)),this.scarI=0;let r=new cr(t+.02,96).rotateX(-Math.PI/2);r.setAttribute("color",new Yt(new Float32Array(r.attributes.position.count*3).fill(1),3)),r.setAttribute("aPbr",new Yt(new Float32Array(r.attributes.position.count*3),3)),this.floor=new fe(r,new de({uniforms:n({uFeet:{value:this.feet},uScar:{value:this.scars},uWet:{value:1}}),vertexShader:Oc,fragmentShader:Qg,lights:!0,vertexColors:!0})),this.floor.receiveShadow=!0,this.g.add(this.floor);let a=[.33,.29,.26],o=[.17,.155,.15],l=[.075,.075,.085],c=[.56,.36,.15],h=new Tr,u=Go(5),f=(P,D,B,V=24,F=!1)=>new Ni(P,D,B,V,1,F),d=(P,D,B)=>new hi(P,D,B),m=40;for(let P=0;P<m;P++){let D=(P+.5)/m*Math.PI*2,B=2*Math.PI*(t+.2)/m-.025,V=.11+u()*.05;if(u()<.06)continue;let F=.8+u()*.35;h.add(d(B,V,.42),Ft(Math.sin(D)*(t+.2),V/2-.02,Math.cos(D)*(t+.2),(u()-.5)*.03,D,(u()-.5)*.03),a.map(q=>q*F),[.8,0,0])}h.add(f(t+.42,t+.3,.5,80,!0),Ft(0,-.27,0),a),h.add(f(t+.3,5.6,2.4,64,!0),Ft(0,-1.7,0),o),h.add(f(5.6,6.8,40,48,!0),Ft(0,-22.9,0),o),h.add(f(5.9,5.9,.6,48),Ft(0,-8,0),a),h.add(f(6.3,6.3,.6,48),Ft(0,-18,0),a);for(let P=0;P<24;P++){let D=P/24*Math.PI*2;h.add(d(.34,1.7,1.1),Ft(Math.sin(D)*6.75,-1.35,Math.cos(D)*6.75,.5,D,0),a.map(B=>B*.8))}let v=[];for(let P=0;P<20;P++){let D=(P+.25)/20*Math.PI*2,B=Math.sin(D)*(t+.24),V=Math.cos(D)*(t+.24);if(!(Math.abs(B)<1.3&&V<0)){h.add(f(.028,.04,.42,8),Ft(B,.3,V),l,[.5,.8,0]),h.add(new $n(.055,10,8),Ft(B,.53,V),c,[.4,.9,0]);for(let F=0;F<3;F++)v.push([B*1.006+(u()-.5)*.08,.44-u()*.05,V*1.006+(u()-.5)*.08,u()*6,.7+u()*.5])}}h.add(d(2.3,.35,7.2),Ft(this.lamp.x*.45,-.2,-11.2,0,.09,0),a);for(let P of[-1,1])h.add(d(.22,.28,7),Ft(this.lamp.x*.45+P*1.08,.08,-11.2,0,.09,0),o);let g=this.lamp.x,p=this.lamp.z;h.add(f(4.6,5,44,40,!0),Ft(g,-21.6,p),o),h.add(f(5.1,4.7,.7,48),Ft(g,.2,p),a),h.add(f(4.2,4.4,1.5,48),Ft(g,1.1,p),a),h.add(f(4.6,4.3,.28,48),Ft(g,1.95,p),a.map(P=>P*1.15));for(let P=0;P<10;P++){let D=(P+.5)/10*Math.PI*2,B=g+Math.sin(D)*3.95,V=p+Math.cos(D)*3.95;h.add(f(.1,.12,8.4,10),Ft(B,6.2,V),l,[.45,.85,0]),h.add(f(.2,.2,.18,12),Ft(B,2.2,V),c,[.35,.9,0]),h.add(f(.18,.12,.3,12),Ft(B,10.3,V),c,[.35,.9,0])}for(let P of[4.7,7.6])h.add(new Bi(3.95,.05,6,60),Ft(g,P,p,Math.PI/2),l,[.45,.85,0]);h.add(f(4.5,4.7,.5,48),Ft(g,10.6,p),l,[.5,.8,0]),h.add(new $n(4.4,40,14,0,Math.PI*2,0,Math.PI/2),Ft(g,10.8,p,0,0,0,1,.62,1),[.1,.15,.14],[.45,.7,0]);for(let P=0;P<16;P++){let D=P/16*Math.PI*2,B=new Bi(4.43,.05,5,20,Math.PI/2);h.add(B,new Bt().multiplyMatrices(Ft(g,10.8,p,0,D,0,1,.62,1),Ft(0,0,0)),c,[.4,.9,0])}h.add(f(.55,.7,.9,20),Ft(g,13.8,p),l,[.5,.8,0]),h.add(new $n(.42,16,12),Ft(g,14.6,p),c,[.3,.95,0]),h.add(f(1.5,1,.9,32),Ft(g,2.7,p),l,[.5,.8,0]);for(let P=0;P<9;P++)h.add(new Bi(2.55-Math.pow(Math.abs(P-4)/4,2)*1,.045,6,64),Ft(g,3.4+P*.75,p,Math.PI/2),c,[.3,.95,.05]);for(let P=0;P<12;P++){let D=P/12*Math.PI*2,B=[];for(let V=0;V<=16;V++){let F=-3+V*6/16,q=2.55-Math.pow(Math.abs(F)/3,2)*1;B.push(new L(Math.sin(D)*q,6.4+F,Math.cos(D)*q))}h.add(new ps(new Ui(B),18,.035,5),Ft(g,0,p),c,[.3,.95,.05])}for(let[P,D,B]of[[2.3,260,40],[3.7,340,52],[4.6,300,36],[.9,380,60]]){let V=Math.sin(P)*D,F=Math.cos(P)*D;h.add(f(4,6,B,12),Ft(V,-70+B/2,F),o),h.add(f(5.4,5.4,1.4,12),Ft(V,-70+B,F),o),h.add(f(2.6,2.6,6,10),Ft(V,-67+B,F),l),h.add(new Oi(3.6,4,12),Ft(V,-62+B,F),l),h.add(new Oi(34,26,9),Ft(V,-78,F),[.09,.09,.1])}for(let[P,D,B]of[[90,-160,1],[150,-120,.8],[-130,-190,1.1],[-60,180,1],[40,210,.8]])h.add(new Ni(2.2,1.2,14,6,1),Ft(P,-70,D,0,B*4,Math.PI/2,B,B,B),l),h.add(new Oi(4.6,13,3),Ft(P,-62,D,0,B*3,0,B,B,B*.2),[.42,.33,.28]);this.props=new fe(h.geo(),i),this.props.receiveShadow=!0,this.g.add(this.props);let b=new Tr,_=[[13.5,-9],[-14,-8],[15.5,5],[-15.5,6],[8,15.5],[-8.5,15]];for(let[P,D]of _)b.add(f(.13,.22,40,10),Ft(P,-13.4,D),o),b.add(f(.1,.1,3.2,8),Ft(P,7.8,D),l,[.5,.8,0]),b.add(new $n(.2,10,8),Ft(P,9.5,D),c,[.35,.9,0]);let x=[[[g,10.5,p+4.4],[13.5,9.2,-9]],[[g,10.5,p+4.4],[-14,9.2,-8]],[[13.5,9.2,-9],[15.5,9.2,5]],[[-14,9.2,-8],[-15.5,9.2,6]],[[15.5,9.2,5],[8,9.2,15.5]],[[-15.5,9.2,6],[-8.5,9.2,15]],[[8,9.2,15.5],[-8.5,9.2,15]]];for(let[P,D]of x){let B=[];for(let z=0;z<=20;z++){let tt=z/20;B.push(new L(P[0]+(D[0]-P[0])*tt,P[1]+(D[1]-P[1])*tt-2*4*tt*(1-tt),P[2]+(D[2]-P[2])*tt))}let F=new Ui(B);b.add(new ps(F,30,.022,4),Ft(0,0,0),l,[.5,.8,0]);let q=Math.round(F.getLength()/.34);for(let z=1;z<q;z++){let tt=F.getPoint(z/q);v.push([tt.x,tt.y-.05,tt.z,u()*6,1.5+u()*1.3])}}let E=new fe(b.geo(),i);this.g.add(E);let T=new Tr;T.add(d(.075,.15,.007),Ft(0,-.13,0),[.62,.42,.2],[.35,.9,0]),T.add(f(.004,.004,.08,4),Ft(0,-.03,0),l,[.5,.8,0]);let R=T.geo(),C=new de({uniforms:Object.assign(n(),{}),vertexShader:Oc.replace("mat4 im=modelMatrix;","mat4 im=modelMatrix; vec3 position=position;").replace("im=modelMatrix*instanceMatrix;","im=modelMatrix*instanceMatrix; { float s=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3; float a=sin(uTime*1.6+s)*0.35+sin(uTime*2.9+s*1.7)*0.15; float c=cos(a),n=sin(a); position.yz=mat2(c,n,-n,c)*position.yz; }").replace("#include <common>",`#include <common>
uniform float uTime;`),fragmentShader:of,lights:!0,vertexColors:!0});this.tags=new er(R,C,v.length),v.forEach((P,D)=>this.tags.setMatrixAt(D,Ft(P[0],P[1],P[2],0,P[3],0,P[4],P[4],P[4]))),this.tags.frustumCulled=!1,this.g.add(this.tags);let S=[];for(let P=0;P<=40;P++){let D=-3+P*6/40;S.push(new xt(2.5-Math.pow(Math.abs(D)/3,2)*1+(P%2?.07:-.05),D))}let y=new lr(S,56);y.computeVertexNormals(),this.glass=new fe(y,new de({uniforms:Object.assign({},De,e),vertexShader:"varying vec3 vW,vN,vC,vL,vM; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vC=vec3(1.0); vL=position; vM=vec3(0.0); gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:jg,transparent:!0,side:Fe,depthWrite:!1})),this.glass.position.set(g,6.4,p),this.g.add(this.glass),this.flames=[];let I=new Zn(1,1).translate(0,.5,0);for(let P=0;P<3;P++){let D=new fe(I,new de({uniforms:{uTime:De.uTime,uFire:De.uFire,uSeed:{value:P*7.3}},vertexShader:"varying vec2 vU; void main(){ vU=uv; vec4 c=modelViewMatrix*vec4(0.0,0.0,0.0,1.0); vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); gl_Position=projectionMatrix*(c+vec4(position.x*s.x,position.y*s.y,0.0,0.0)); }",fragmentShader:t1,transparent:!0,depthWrite:!1,blending:zi}));D.position.set(g+(P-1)*.5,3,p+(P===1?.3:0)),D.scale.set(P===1?3:2.1,P===1?5.4:3.6,1),this.flames.push(D),this.g.add(D)}this.g.traverse(P=>{P.isMesh&&P!==this.sky&&(P.matrixAutoUpdate=!1,P.updateMatrix())})}scar(t,e,n){let i=this.scars[this.scarI];this.scarI=(this.scarI+1)%6,i.set(t,e,n,1)}clear(){for(let t of this.scars)t.w=0}update(t,e){this.sky.material.uniforms.uCamY.value=e.position.y;let n=De.uTime.value;De.uFire.value=.92+.1*Math.sin(n*7.3)*Math.sin(n*3.1)+.06*Math.sin(n*17);for(let i of this.scars)i.w>.3&&(i.w=Math.max(.3,i.w-t*.28))}};var e1=`
attribute vec4 iP,iV,iC; varying vec2 vU; varying vec4 vCol; varying float vK;
void main(){ vU=position.xy; vCol=iC; vK=iV.w; vec4 c=viewMatrix*vec4(iP.xyz,1.0); vec3 v=(viewMatrix*vec4(iV.xyz,0.0)).xyz; float sp=length(v.xy); vec2 d=sp>1e-4?v.xy/sp:vec2(1.0,0.0); float s=iP.w; vec2 q=iV.w<0.5?d*position.x*(s+sp*0.030)+vec2(-d.y,d.x)*position.y*s*0.55:position.xy*s; c.xy+=q; c.z+=iV.w>1.5?0.35:0.02; gl_Position=projectionMatrix*c; }`,n1=`
varying vec2 vU; varying vec4 vCol; varying float vK;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float r=length(vU); vec4 c=vec4(0.0);
 if(vK<0.5){ float a=smoothstep(1.0,0.0,abs(vU.x))*smoothstep(1.0,0.1,abs(vU.y)); c=vec4(vCol.rgb*a*vCol.a,0.0); } // 火花（加算）
 else if(vK<1.5){ float a=smoothstep(1.0,0.2,r+n(vU*2.6+vCol.xy*9.0)*0.5-0.22)*vCol.a; c=vec4(vCol.rgb*a,a); } // 砂塵
 else if(vK<2.5){ float an=atan(vU.y,vU.x); float st=pow(abs(cos(an*2.0)),26.0)*0.9+pow(abs(cos(an*3.0+0.6)),40.0)*0.55; float a=smoothstep(1.0,0.0,r)*(st*smoothstep(1.0,0.0,r)+exp(-r*r*26.0)*1.6); c=vec4(vCol.rgb*a*vCol.a,0.0); } // 命中の星
 else if(vK<3.5){ float w=0.10; float a=smoothstep(w,0.0,abs(r-0.84))+smoothstep(0.84,0.2,r)*0.05; c=vec4(vCol.rgb*a*vCol.a,0.0); } // 輪
 else if(vK<4.5){ float a=exp(-abs(vU.y)*46.0)*smoothstep(1.0,0.0,abs(vU.x))+exp(-abs(vU.x)*46.0)*smoothstep(1.0,0.0,abs(vU.y))*0.55+exp(-r*r*30.0); c=vec4(vCol.rgb*a*vCol.a,0.0); } // 弾きの十字光
 else { float an=atan(vU.y,vU.x); float hx=cos(floor(0.5+an/1.0472)*1.0472-an)*r; float a=smoothstep(0.10,0.0,abs(hx-0.70))*0.9+smoothstep(0.70,0.1,hx)*0.10; c=vec4(vCol.rgb*a*vCol.a,0.0); } // 防御の六角
 gl_FragColor=c; }`,Bc=class{constructor(t,e){this.n=t,this.i=0,this.a=[];let n=new fr;n.setAttribute("position",new Yt([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),n.setIndex([0,1,2,0,2,3]),this.P=new Yn(new Float32Array(t*4),4).setUsage(Qn),this.V=new Yn(new Float32Array(t*4),4).setUsage(Qn),this.C=new Yn(new Float32Array(t*4),4).setUsage(Qn),n.setAttribute("iP",this.P),n.setAttribute("iV",this.V),n.setAttribute("iC",this.C),n.instanceCount=0,this.g=n;let i=new de({vertexShader:e1,fragmentShader:n1,transparent:!0,depthWrite:!1,blending:dr,blendSrc:ms,blendDst:Pi,blendSrcAlpha:Wa,blendDstAlpha:ms});this.m=new fe(n,i),this.m.frustumCulled=!1,this.m.renderOrder=20,e.add(this.m)}add(t){this.a.length>=this.n&&this.a.shift(),this.a.push({p:[0,0,0],v:[0,0,0],s:.02,s1:null,t:0,T:.4,c:[1,1,1],a:1,k:0,g:0,dr:0,...t})}update(t){let e=0,n=this.P.array,i=this.V.array,r=this.C.array;for(let a of this.a){if(a.t+=t,a.t>=a.T)continue;let o=a.t/a.T,l=Math.exp(-a.dr*t);a.v[0]*=l,a.v[1]=a.v[1]*l-a.g*t,a.v[2]*=l,a.p[0]+=a.v[0]*t,a.p[1]+=a.v[1]*t,a.p[2]+=a.v[2]*t,a.p[1]<.015&&a.g>0&&a.k===0&&Math.hypot(a.p[0],a.p[2])<7.6&&(a.p[1]=.015,a.v[1]=Math.abs(a.v[1])*.35,a.v[0]*=.6,a.v[2]*=.6);let c=a.s1===null?a.s*(1-o*.6):Qt(a.s,a.s1,1-(1-o)*(1-o)),h=a.a*(a.k===1?(1-o)*Math.min(1,o*8):a.k===0?Math.min(1,(1-o)*1.8):(1-o)*(1-o));n.set([a.p[0],a.p[1],a.p[2],c],e*4),i.set([a.v[0],a.v[1],a.v[2],a.k],e*4),r.set([a.c[0],a.c[1],a.c[2],h],e*4),e++}this.a=this.a.filter(a=>a.t<a.T),this.g.instanceCount=e;for(let a of[this.P,this.V,this.C])a.clearUpdateRanges(),a.addUpdateRange(0,e*4),a.needsUpdate=!0}},Xo=72,Yo=class{constructor(t,e,n){this.h=[];let i=new ge;this.p=new Kt(new Float32Array(Xo*2*3),3).setUsage(Qn),this.q=new Kt(new Float32Array(Xo*2*3),3).setUsage(Qn),i.setAttribute("position",this.p),i.setAttribute("aQ",this.q);let r=[];for(let a=0;a<Xo-1;a++)r.push(a*2,a*2+1,a*2+2,a*2+1,a*2+3,a*2+2);i.setIndex(r),this.g=i,this.u={c:{value:new L(...e)},c2:{value:new L(...n)}},this.m=new fe(i,new de({uniforms:this.u,side:Fe,transparent:!0,depthWrite:!1,blending:dr,blendSrc:ms,blendDst:Pi,vertexShader:"attribute vec3 aQ; varying vec3 q; void main(){ q=aQ; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }",fragmentShader:"varying vec3 q; uniform vec3 c,c2; void main(){ float t=q.x,s=q.y; float a=(1.0-t)*(1.0-t)*q.z; float e=smoothstep(0.0,0.75,s)*(1.0-smoothstep(0.985,1.0,s)); float ed=smoothstep(0.86,0.985,s)*(1.0-smoothstep(0.985,1.0,s)); vec3 k=mix(c2,c,smoothstep(0.25,0.95,s)*(1.0-t)); gl_FragColor=vec4(k*e*a*0.55+c*ed*a*1.7,e*a*0.22); }"})),this.m.frustumCulled=!1,this.m.renderOrder=15,t.add(this.m)}push(t,e,n){this.h.push({b:t,t:e,w:n,a:0}),this.h.length>26&&this.h.shift()}cut(){this.h=[]}update(t,e,n){let i=this.h.filter(u=>u.a<t);if(this.h=i,i.length<2){this.g.setDrawRange(0,0);return}let r=e?[...i,{b:e[0],t:e[1],w:n,a:-.5}]:i,a=r.length,o=this.p.array,l=this.q.array,c=(u,f,d)=>{let m=r[Math.max(0,f-1)][u],v=r[f][u],g=r[Math.min(a-1,f+1)][u],p=r[Math.min(a-1,f+2)][u],b=[0,0,0];for(let _=0;_<3;_++)b[_]=.5*(2*v[_]+(g[_]-m[_])*d+(2*m[_]-5*v[_]+4*g[_]-p[_])*d*d+(3*v[_]-m[_]-3*g[_]+p[_])*d*d*d);return b},h=Math.min(Xo,(a-1)*5+1);for(let u=0;u<h;u++){let f=u/(h-1)*(a-1),d=Math.min(a-2,Math.floor(f)),m=f-d,v=c("b",d,m),g=c("t",d,m),p=re(Qt(r[d].a,r[d+1].a,m)/t,0,1),b=Qt(r[d].w,r[d+1].w,m);o.set(v,u*6),o.set(g,u*6+3),l.set([p,0,b],u*6),l.set([p,1,b],u*6+3)}this.g.setDrawRange(0,(h-1)*6);for(let u of[this.p,this.q])u.needsUpdate=!0}tick(){for(let t of this.h)t.a++}},Zo=class{constructor(t){this.s=new Bc(420,t),this.tr=[new Yo(t,[2.6,1.9,1.35],[1.5,.45,.22]),new Yo(t,[2.7,1.25,.45],[.75,.2,.08])];let e=150,n=new ge,i=new Float32Array(e*3),r=new Float32Array(e);for(let a=0;a<e;a++)i[a*3]=(Math.random()-.5)*26,i[a*3+1]=Math.random()*9,i[a*3+2]=(Math.random()-.5)*26,r[a]=Math.random();n.setAttribute("position",new Kt(i,3)),n.setAttribute("r",new Kt(r,1)),this.amb=new ir(n,new de({uniforms:{uTime:De.uTime},transparent:!0,depthWrite:!1,blending:zi,vertexShader:"attribute float r; uniform float uTime; varying float a; void main(){ vec3 p=position; float t=uTime*(0.25+r*0.35); p.y=mod(p.y+t,9.0)-0.4; p.x+=sin(t*1.7+r*40.0)*0.7+uTime*0.10*0.0; p.z+=cos(t*1.3+r*70.0)*0.7; a=(0.35+0.65*sin(uTime*(3.0+r*5.0)+r*60.0))*smoothstep(-0.4,0.6,p.y)*smoothstep(8.6,6.0,p.y); vec4 v=viewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*v; gl_PointSize=clamp((5.0+r*9.0)*4.2/-v.z,1.0,14.0)*step(0.6,-v.z); }",fragmentShader:"varying float a; void main(){ float d=length(gl_PointCoord-0.5)*2.0; gl_FragColor=vec4(vec3(3.0,1.05,0.28)*a*smoothstep(1.0,0.0,d)*0.55,1.0); }"})),this.amb.frustumCulled=!1,t.add(this.amb)}sparks(t,e,n,{c:i=[3,1.7,.6],sp:r=5,w:a=1,T:o=.45,s:l=.014,g:c=9}={}){let h=pe(e);for(let u=0;u<n;u++){let f=pe([Math.random()-.5,Math.random()-.35,Math.random()-.5]),d=pe(_t(kt(h,1/a),kt(f,1.2))),m=r*(.25+Math.random()*.95),v=.7+Math.random()*.6;this.s.add({p:t.slice(),v:kt(d,m),T:o*(.4+Math.random()*.8),s:l*(.6+Math.random()*.8),c:kt(i,v),g:c,dr:2.2})}}dust(t,e,{r:n=.3,s:i=.25,sp:r=.8,a=.3,T:o=.8,c:l=[.42,.35,.31]}={}){for(let c=0;c<e;c++){let h=Math.random()*6.283,u=Math.random()*n;this.s.add({k:1,p:[t[0]+Math.sin(h)*u,.05+Math.random()*.08,t[2]+Math.cos(h)*u],v:[Math.sin(h)*r*(.4+Math.random()),.2+Math.random()*.4,Math.cos(h)*r*(.4+Math.random())],dr:2.6,T:o*(.6+Math.random()*.7),s:i*.4,s1:i*(1+Math.random()*.8),c:l,a:a*(.6+Math.random()*.5)})}}star(t,e,n,i=.16){this.s.add({k:2,p:t.slice(),s:e*.45,s1:e,c:n,T:i})}ring(t,e,n,i=.28){this.s.add({k:3,p:t.slice(),s:e*.2,s1:e,c:n,T:i})}cross(t,e,n,i=.32){this.s.add({k:4,p:t.slice(),s:e*.5,s1:e,c:n,T:i})}hex(t,e,n,i=.24){this.s.add({k:5,p:t.slice(),s:e*.7,s1:e,c:n,T:i})}hit(t){let e=t.heavy,n=He(t.v)>.01?t.v:[0,1,0];if(t.armor){this.hex(t.p,.32,[2,.8,.2]),this.sparks(t.p,n,8,{sp:3});return}this.star(t.p,e?.62:.4,t.ctr?[4.2,.9,.45]:[3.6,2.5,1.3],e?.2:.13),this.sparks(t.p,n,e?26:12,{sp:e?6.5:4.5,w:.9,c:t.ctr?[3.6,.8,.35]:[3.2,1.7,.6],s:e?.018:.013}),(e||t.ctr)&&this.ring(t.p,e?.62:.42,t.ctr?[2.4,.5,.25]:[1.5,.9,.45],.26)}guard(t){let e=t.m.heavy,n=t.g||t.p;this.hex(n,e?.44:.3,[.7,1.5,2.4]),this.sparks(n,kt(t.v,-1),e?14:8,{c:[1.4,1.9,2.6],sp:3.4,w:2.2,T:.28,s:.011})}parry(t){let e={p:t.g||t.p};this.cross(e.p,1.05,[3.4,2.7,1.5],.3),this.ring(e.p,1,[2.8,2,.9],.4),this.ring(e.p,.6,[2,2.2,2.4],.24),this.sparks(e.p,[0,1,0],46,{c:[3.8,2.8,1.3],sp:7.5,w:3,T:.7,s:.016})}clash(t){this.cross(t.p,.9,[3.6,2.6,1.5],.24),this.sparks(t.p,[0,1,0],34,{c:[3.6,2.2,.9],sp:6,w:3})}slam(t,e){this.dust(t.p,e?26:12,{r:e?.6:.35,s:e?.6:.36,sp:e?3.2:1.6,a:.36,T:e?1.1:.7}),this.sparks([t.p[0],.06,t.p[2]],[0,1,0],e?50:14,{sp:e?7:4,w:1.6,T:e?.9:.5}),e&&this.ring([t.p[0],.12,t.p[2]],1.6,[3,1,.3],.4)}crush(t){this.hex(t.p,1,[3.2,1,.3],.4),this.ring(t.p,1.2,[3,.9,.25],.42),this.sparks(t.p,[0,1,0],44,{sp:6,w:3,T:.8,c:[3.4,1,.25]})}update(t){this.s.update(t)}};var $o=class{constructor(){this.cam=new qe(32,16/9,.08,2e3),this.yaw=0,this.yv=0,this.d=5,this.mid=[0,0],this.h=1.05,this.tr=0,this.t=0,this.punch=0,this.pos=new L,this.tgt=new L,this.cut=null,this.k=1,this.roll=0}base(t,e,n,i){let r=e[0]-t[0],a=e[2]-t[2],o=Math.hypot(r,a)||1,l=Math.atan2(-a,r),c=vi(l-this.yaw);i&&(this.yaw=l,this.yv=0,c=0);let h=5.2;this.yv+=(c*h*h-2*h*this.yv)*n,this.yaw+=this.yv*n;let u=i?1:1-Math.exp(-n*7),f=Math.max(0,t[1],e[1]),d=Math.min(0,t[1],e[1]);this.mid[0]=Qt(this.mid[0],(t[0]+e[0])/2,u),this.mid[1]=Qt(this.mid[1],(t[2]+e[2])/2,u);let m=this.cam.aspect,v=Math.max(3.55,2.35+o*.62+f*.5)*(m<1.6?1.6/m:1);this.d=Qt(this.d,re(v*1.32,4.9,9.5*Math.max(1,1.6/m)),i?1:1-Math.exp(-n*4.5)),this.h=Qt(this.h,1.06+f*.3+d*.25,u);let g=Math.cos(this.yaw),b=Math.sin(this.yaw),_=g;return{p:[this.mid[0]+b*this.d,this.h+.42,this.mid[1]+_*this.d],t:[this.mid[0],this.h,this.mid[1]],fov:32}}shake(t){this.tr=Math.min(1,Math.max(this.tr,t))}set(t,e,n){let i=this.cam;this.t+=e,this.tr=Math.max(0,this.tr-e*2.6),this.punch=Math.max(0,this.punch-e*5);let r=this.tr*this.tr*.09,a=this.t*38;this.pos.set(t.p[0],t.p[1],t.p[2]),this.tgt.set(t.t[0],t.t[1],t.t[2]);let o=Math.sin(a*1.1)*r,l=Math.sin(a*1.37+2)*r;i.fov=t.fov*(1-this.punch*.06),i.updateProjectionMatrix(),i.up.set(0,1,0),i.position.copy(this.pos),i.position.y=Math.max(.12,i.position.y),i.lookAt(this.tgt),i.translateX(o),i.translateY(l),i.rotateZ((t.roll||0)+Math.sin(a*.9+1)*r*.12),i.updateMatrixWorld(),this.az=Math.atan2(i.position.x-t.t[0],i.position.z-t.t[2])}};async function i1(s){let t=atob(s),e=new Uint8Array(t.length);for(let i=0;i<e.length;i++)e[i]=t.charCodeAt(i);let n=new Blob([e]).stream().pipeThrough(new DecompressionStream("deflate-raw"));return new Response(n).arrayBuffer()}async function cf(s){let t=window.__KT_MODELS[s],e=t.json,n=await i1(t.b64);t.b64=null;let i={};for(let r in e.meshes){let a=e.meshes[r],o=a.n,l=new ge,c=a.bb,h=new Uint16Array(n,a.pos,o*3),u=new Float32Array(o*3);for(let v=0;v<o*3;v++){let g=v%3;u[v]=c[g]+(c[g+3]-c[g])*h[v]/65535}l.setAttribute("position",new Kt(u,3)),l.setAttribute("normal",new Kt(new Int16Array(n,a.nrm,o*3),3,!0)),l.setAttribute("aCol",new Kt(new Uint8Array(n,a.col,o*4),4,!0)),l.setAttribute("aMat",new Kt(new Uint8Array(n,a.mat,o*4),4,!0));let f=new Int16Array(n,a.trim,o*2),d=new Float32Array(o*2);for(let v=0;v<o*2;v++)d[v]=f[v]/2e4;l.setAttribute("aTrim",new Kt(d,2)),l.setAttribute("skinIndex",new Kt(new Uint8Array(n,a.si,o*4),4)),l.setAttribute("skinWeight",new Kt(new Uint8Array(n,a.sw,o*4),4,!0)),a.tan!==void 0&&l.setAttribute("aTan",new Kt(new Int8Array(n,a.tan,o*4),4,!0)),l.setIndex(new Kt(a.i32?new Uint32Array(n,a.idx,a.ni):new Uint16Array(n,a.idx,a.ni),1)),a.lod!==void 0&&(l.userData.lod=new Kt(a.i32?new Uint32Array(n,a.lod,a.nl):new Uint16Array(n,a.lod,a.nl),1)),l.userData.full=l.index;let m=Object.keys(a.morph);m.length&&(l.morphTargetsRelative=!0,l.morphAttributes.position=m.map(v=>{let g=a.morph[v],p=new Int16Array(n,g.o,o*3),b=new Float32Array(o*3);for(let x=0;x<o*3;x++)b[x]=p[x]/32767*g.s;let _=new Kt(b,3);return _.name=v,_}),l.userData.morphs=m,l.morphAttributes.normal=l.morphAttributes.position.map(v=>s1(l,v))),l.boundingSphere=new tn(new L(0,1,0),3),i[r]=l}return{json:e,geos:i}}function s1(s,t){let e=t.count,n=s.index.array,i=s.attributes.position.array,r=t.array,a=new Float32Array(e*3),o=new Float32Array(e*3),l=(h,u)=>{for(let f=0;f<n.length;f+=3){let d=n[f]*3,m=n[f+1]*3,v=n[f+2]*3,g=u(m)-u(d),p=u(m+1)-u(d+1),b=u(m+2)-u(d+2),_=u(v)-u(d),x=u(v+1)-u(d+1),E=u(v+2)-u(d+2),T=p*E-b*x,R=b*_-g*E,C=g*x-p*_;for(let S of[d,m,v])h[S]+=T,h[S+1]+=R,h[S+2]+=C}for(let f=0;f<e*3;f+=3){let d=Math.hypot(h[f],h[f+1],h[f+2])||1;h[f]/=d,h[f+1]/=d,h[f+2]/=d}};l(a,h=>i[h]),l(o,h=>i[h]+r[h]);let c=new Float32Array(e*3);for(let h=0;h<e*3;h++)c[h]=o[h]-a[h];return new Kt(c,3)}var Jo=class extends tr{constructor(t){super(t.bones.map(()=>new fs),t.bones.map(()=>new Bt)),this.rest=t.bones.map(e=>e.r),this.n=t.bones.length,this.identity(),this.computeBoneTexture()}identity(){for(let t=0;t<this.n;t++)this.set(t,this.rest[t],[0,0,0,1])}set(t,e,n,i=1){let r=this.boneMatrices,a=t*16,o=n[0],l=n[1],c=n[2],h=n[3],u=this.rest[t],f=1-2*(l*l+c*c),d=2*(o*l+c*h),m=2*(o*c-l*h),v=2*(o*l-c*h),g=1-2*(o*o+c*c),p=2*(l*c+o*h),b=2*(o*c+l*h),_=2*(l*c-o*h),x=1-2*(o*o+l*l);r[a]=f*i,r[a+1]=d*i,r[a+2]=m*i,r[a+3]=0,r[a+4]=v*i,r[a+5]=g*i,r[a+6]=p*i,r[a+7]=0,r[a+8]=b*i,r[a+9]=_*i,r[a+10]=x*i,r[a+11]=0,r[a+12]=e[0]-i*(f*u[0]+v*u[1]+b*u[2]),r[a+13]=e[1]-i*(d*u[0]+g*u[1]+_*u[2]),r[a+14]=e[2]-i*(m*u[0]+p*u[1]+x*u[2]),r[a+15]=1}update(){this.boneTexture&&(this.boneTexture.needsUpdate=!0)}};var hf=`
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
attribute vec4 aCol,aMat; attribute vec2 aTrim;
#ifdef HAIR
attribute vec4 aTan; varying vec3 vT; varying float vLay;
#endif
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
void main(){
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vec4 worldPosition=modelMatrix*vec4(transformed,1.0);
  #include <shadowmap_vertex>
  vP=position; vN=normalize(mat3(modelMatrix)*objectNormal); vW=worldPosition.xyz; vC=aCol; vM=aMat; vTr=aTrim;
  #ifdef HAIR
  vec3 t=aTan.xyz; 
  #ifdef USE_SKINNING
  t=(skinMatrix*vec4(t,0.0)).xyz;
  #endif
  vT=normalize(t); vLay=aTan.w;
  #endif
}`,r1=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${bs}
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
uniform vec3 uFlashC; uniform float uFlash,uCrack,uEmber,uFade,uWet;
#ifdef FACE
uniform sampler2D uPaint; uniform vec4 uHeadO; uniform float uAge;
#endif
#ifdef HAIR
varying vec3 vT; varying float vLay; uniform vec3 uHairTip; uniform float uTipY;
#endif
float h31(vec3 p){ p=fract(p*0.3183099+vec3(0.1,0.2,0.3)); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return 0.5*vn(p)+0.25*vn(p*2.03)+0.125*vn(p*4.1)+0.0625*vn(p*8.3); }
vec3 bump(vec3 N,float h,float s){ vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 r=abs(det)*N-s*g; float l=dot(r,r); return l>1e-26?r*inversesqrt(l):N; }
float ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.0)+1.0; return a2/(3.14159*d*d+1e-5); }
float smithV(float nl,float nv,float a){ float k=a*0.5; return 0.25/((nl*(1.0-k)+k)*(nv*(1.0-k)+k)+1e-4); }
void main(){
  #ifdef DITHER
  if(uFade<0.999){ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715)))); if(d>uFade) discard; }
  #endif
  vec3 N=normalize(vN),V=normalize(cameraPosition-vW); if(!gl_FrontFacing) N=-N;
  vec3 alb=vC.rgb*vC.rgb; float ao=vC.a, rough=vM.y, metal=vM.z, ex=vM.w; int id=int(vM.x*255.0+0.5);
  vec3 emi=vec3(0.0); float sheen=0.0; vec3 sheenC=vec3(1.0);
  float px=length(fwidth(vP)); // 画面1pxが覆う長さ(m)
  float d=vTr.x, s=vTr.y;
  #ifdef FACE
  vec3 hp=(vP-uHeadO.xyz)/uHeadO.w; vec2 fq=vTr/uHeadO.w; vec2 uv=vec2(fq.x/18.0+0.5,(fq.y+13.0)/22.0); vec4 pt=texture2D(uPaint,uv);
  float fr=smoothstep(0.5,3.0,hp.z); if(id==0){ alb=mix(alb,pt.rgb,fr); alb=mix(alb,vec3(0.36,0.095,0.03),ex*(0.45+0.55*vn(vec3(vP.x*500.0,vP.y*900.0,vP.z*160.0)))); }
  #endif
  if(id==0){ // 肌
    float n=vn(vP*900.0)*0.6+vn(vP*2100.0)*0.4; N=bump(N,n,0.00005*(1.0-smoothstep(0.0003,0.0012,px))); alb*=0.97+0.06*vn(vP*140.0);
    #ifdef FACE
    float lip=fr*smoothstep(0.12,0.3,1.0-pt.g/max(pt.r,0.01)-0.42); rough=mix(rough,0.3,lip*step(fq.y,-4.6)*step(-7.4,fq.y)*smoothstep(3.0,2.0,abs(fq.x)));
    #endif
  } else if(id==1||id==4){ // 毛織物・亜麻
    float f=id==1?1250.0:1500.0; float wv=sin((vP.x+vP.z)*f)*sin((vP.y+vP.x*0.3)*f); float vis=1.0-smoothstep(0.0009,0.0024,px); 
    float big=fbm(vP*26.0); N=bump(N,wv*0.5+vn(vP*600.0),0.00016*vis); N=bump(N,big,0.006); alb*=0.82+0.36*big; alb*=1.0+wv*0.07*vis; sheen=id==1?0.5:0.28; sheenC=mix(alb*3.0,vec3(0.5,0.6,0.7),0.35);
  } else if(id==2){ // 革
    float g=vn(vP*520.0)*0.6+vn(vP*1100.0)*0.4; float vis=1.0-smoothstep(0.0008,0.003,px); N=bump(N,g,0.00035*vis); float w=fbm(vP*34.0); alb*=0.72+0.55*w; rough*=0.8+0.4*w;
  } else if(id==3){ // 金属：打ち跡、擦り傷、くすみ
    float g=fbm(vP*42.0), hm=vn(vP*95.0); float vis=1.0-smoothstep(0.001,0.004,px); N=bump(N,hm,0.0011); float sc=smoothstep(0.62,0.95,vn(vec3(vP.x*60.0+vP.y*420.0,vP.y*50.0-vP.x*90.0,vP.z*160.0)))*vis; N=bump(N,g,0.004);
    rough=clamp(rough+(g-0.45)*0.35-sc*0.10,0.12,0.9); alb*=0.72+0.6*g;
  } else if(id==5){ // 燠火
    float n=fbm(vP*60.0+vec3(0.0,-uTime*0.6,0.0)); float k=uEmber*(0.55+0.9*n); emi+=vec3(3.6,1.05,0.22)*k*k*1.3+vec3(1.0,0.12,0.02)*k; alb*=0.2;
  } else if(id==7){ // 灰をかぶった布・外套
    float big=fbm(vP*18.0); N=bump(N,big,0.010); N=bump(N,vn(vP*420.0),0.0003*(1.0-smoothstep(0.001,0.004,px))); alb*=0.65+0.7*big; sheen=0.35; sheenC=vec3(0.42,0.42,0.45);
  }
  // 縁飾り・縫い目：aTrim.x=縁からの距離(m)、aTrim.y=縁に沿う長さ
  #ifndef HAIR
  #ifndef FACE
  { float aa=max(px,0.0002), on=step(0.75,ex); // 金糸の縁
    float b=smoothstep(0.0045-aa,0.0045+aa,d)-smoothstep(0.0115-aa,0.0115+aa,d); float b2=smoothstep(0.0145-aa,0.0145+aa,d)-smoothstep(0.0160-aa,0.0160+aa,d); b=max(b,b2)*on;
    alb=mix(alb,vec3(0.72,0.44,0.16),b); rough=mix(rough,0.38,b); metal=mix(metal,0.85,b); N=bump(N,b,0.0009);
    // 縫い目：合わせの筋と、両脇を走る糸
    float as=min(abs(s),0.02), ln=1.0-smoothstep(0.0,0.0010+aa,as), th=1.0-smoothstep(0.0,0.0006+aa,abs(as-0.0040)), st=smoothstep(0.12,0.22,abs(fract((vP.y+vP.x*0.35)*135.0)-0.5)), vis=1.0-smoothstep(0.0008,0.0026,px);
    N=bump(N,(1.0-smoothstep(0.0,0.006,as))-ln,0.0009); alb*=1.0-ln*0.55; alb=mix(alb,mix(alb*1.8,vec3(0.50,0.38,0.24),0.65),th*(1.0-st)*vis*0.8);
  }
  #endif
  #endif
  float cr=0.0;
  if(uCrack>0.001&&(id==3||id==7||id==2)){ // 守りのひび：割れ目から燠火がのぞく
    vec3 q=vP*13.0; float w1=fbm(q*1.7)*0.9; float c=abs(vn(q+w1)-0.5)+0.35*abs(vn(q*2.3+w1)-0.5); float th=uCrack*0.075; cr=1.0-smoothstep(th*0.35,th+0.004,c); cr*=smoothstep(0.62-uCrack*0.75,0.75-uCrack*0.6,vn(vP*4.2+7.0)); emi+=vec3(3.4,0.95,0.2)*cr*(0.7+0.5*sin(uTime*5.0+vP.y*9.0)); }
  float ndv=max(dot(N,V),0.02), ndl=dot(N,uKeyDir); float sh=1.0;
  #if NUM_DIR_LIGHTS > 0
  sh=getShadowMask();
  #endif
  vec3 H=normalize(uKeyDir+V); float ndh=max(dot(N,H),0.0), vdh=max(dot(V,H),0.0);
  vec3 col;
  #ifdef HAIR
    vec3 T=normalize(vT); float strand=vTr.x*1.0; // aTrim.x: 束を横切る座標, y: 根元→毛先(m)
    float fine=vn(vec3(vTr.x*4200.0,vTr.y*22.0,vLay*40.0))*0.6+vn(vec3(vTr.x*9000.0,vTr.y*30.0,vLay*70.0))*0.4; float fv=1.0-smoothstep(0.0006,0.002,px); fine=mix(0.5,fine,0.35+0.65*fv);
    float tip=smoothstep(uTipY+0.22,uTipY-0.12,vP.y); alb=mix(alb,uHairTip,tip*0.85); alb*=(0.34+1.12*fine)*mix(0.35,1.0,smoothstep(0.25,0.95,ao)); 
    vec3 Ts=normalize(T+N*(fine-0.5)*0.28); float th=dot(Ts,H),sth=sqrt(max(0.0,1.0-th*th)); vec3 T2=normalize(T+N*(0.22+(fine-0.5)*0.35)); float th2=dot(T2,H),sth2=sqrt(max(0.0,1.0-th2*th2));
    float dl=clamp((ndl+0.45)/1.45,0.0,1.0); dl=dl*dl*(3.0-2.0*dl); float s2=mix(0.45,1.0,sh);
    col=alb*(uKeyCol*dl*s2*0.95+envDiffuse(N)*ao*1.25+uKeyCol*uFill*0.55*max(dot(N,V),0.0));
    vec3 lum=max(alb,vec3(0.03)); col+=(vec3(1.0,0.80,0.62)*pow(sth,110.0)*0.20+normalize(lum)*pow(sth2,26.0)*0.16)*uKeyCol*dl*s2*ao;
    float tq=dot(T,normalize(vec3(0.3,1.0,0.2)+V)),tv=sqrt(max(0.0,1.0-tq*tq)); col+=uSky*alb*pow(tv,12.0)*0.8*ao;
    float rim=pow(1.0-ndv,2.6); col+=(uRimAC*max(dot(N,uRimA)+0.25,0.0)*(0.25+alb*2.6)+uRimBC*max(dot(N,uRimB)+0.2,0.0)*(0.12+alb*0.8))*rim*0.85*ao; col+=emi;
  #else
  if(id==0){ // 肌：暗部の境に血色をにじませる
    float w=clamp((ndl+0.38)/1.38,0.0,1.0); float s2=mix(1.0,sh,0.72); float lit=w*w*(3.0-2.0*w)*s2; float term=exp(-pow((lit-0.32)/0.2,2.0));
    vec3 dif=uKeyCol*(lit*0.98+term*vec3(0.17,0.035,0.012));
    vec3 amb=envDiffuse(N)*mix(vec3(1.0),vec3(1.18,0.93,0.88),1.0-ao)*mix(0.55,1.0,ao)*ao*1.18;
    float fi=max(dot(N,normalize(V+vec3(0.0,0.35,0.0))),0.0); col=alb*(dif*mix(0.75,1.0,ao)+amb+uKeyCol*uFill*fi*mix(0.6,1.0,ao));
    float a=rough*rough; float sp=ggx(ndh,a)*smithV(max(ndl,0.0),ndv,a)*max(ndl,0.0)*s2; float F=0.028+0.972*pow(1.0-vdh,5.0); col+=uKeyCol*sp*F*2.2*ao;
    float fre=pow(1.0-ndv,4.0); col+=envSpec(reflect(-V,N),0.55)*(0.02+0.22*fre)*ao;
    float rim=pow(1.0-ndv,3.0); col+=(uRimAC*vec3(1.0,0.8,0.7)*max(dot(N,uRimA)+0.2,0.0)+uRimBC*0.8*max(dot(N,uRimB)+0.15,0.0))*rim*0.55*ao; col+=emi;
  } else {
    vec3 f0=mix(vec3(0.04),alb,metal); vec3 dc=alb*(1.0-metal); float a=max(rough*rough,0.02);
    float w=clamp((ndl+0.12)/1.12,0.0,1.0); float lit=w*mix(0.12,1.0,sh);
    col=dc*(uKeyCol*lit+envDiffuse(N)*ao*1.15+uKeyCol*uFill*max(dot(N,V),0.0)*ao);
    vec3 F=f0+(1.0-f0)*pow(1.0-vdh,5.0); col+=uKeyCol*F*min(ggx(ndh,a)*smithV(max(ndl,0.0),ndv,a),14.0)*max(ndl,0.0)*sh;
    vec3 Fe=f0+(max(vec3(1.0-rough),f0)-f0)*pow(1.0-ndv,5.0); col+=envSpec(reflect(-V,N),rough)*Fe*ao*(0.35+0.65*mix(1.0,sh,0.35))*1.15;
    if(sheen>0.0) col+=sheenC*sheen*pow(1.0-ndv,3.0)*(uKeyCol*max(ndl*0.5+0.5,0.0)*0.12+envDiffuse(N)*0.3)*ao;
    float rim=pow(1.0-ndv,3.0); col+=(uRimAC*max(dot(N,uRimA)+0.15,0.0)+uRimBC*max(dot(N,uRimB)+0.1,0.0))*rim*mix(0.42,0.8,metal)*ao*(0.35+f0*1.6+dc); col+=emi;
  }
  #endif
  col=mix(col,uFlashC,uFlash*(0.35+0.65*pow(1.0-ndv,1.5)));
  gl_FragColor=vec4(col,1.0);
}`;function Er(s,t={}){let e=Xi.merge([st.lights,{}]);Object.assign(e,De,{uFlashC:{value:new Ct(1,1,1)},uFlash:{value:0},uCrack:{value:0},uEmber:{value:1},uFade:{value:1},uWet:{value:0}},t);let n={};return s==="hair"&&(n.HAIR=1),s==="face"&&(n.FACE=1),new de({uniforms:e,vertexShader:hf,fragmentShader:r1,lights:!0,defines:n,side:s==="body"||s==="hair"||s==="face"?Fe:wn})}var a1=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${bs}
varying vec3 vP,vN,vW; varying vec4 vC,vM; varying vec2 vTr;
uniform vec4 uEyeL,uEyeR; uniform vec3 uIris,uIris2; uniform float uIrisR,uGlow,uPupil; uniform mat3 uHeadRot;
void main(){
  vec4 E=vP.x>0.0?uEyeL:uEyeR; vec3 d=normalize(vP-E.xyz); vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
  vec3 vl=transpose(uHeadRot)*V; // 頭の座標での視線
  if(vM.w>0.5){ // 歯・口の中
    vec3 c=vC.rgb*vC.rgb; float l=max(dot(N,uKeyDir)*0.5+0.5,0.0); gl_FragColor=vec4(c*(uKeyCol*l*0.45+envDiffuse(N)*0.6)*vC.a,1.0); return; }
  vec2 q=d.xy-vec2(sign(vP.x)*0.13,0.02); float r=length(q)*E.w/uIrisR; // 虹彩を1とする半径
  vec2 qi=q-vl.xy*0.055*smoothstep(1.05,0.0,r); float ri=length(qi)*E.w/uIrisR, an=atan(qi.y,qi.x);
  vec3 scl=vec3(0.80,0.79,0.78); scl=mix(scl,vec3(0.72,0.42,0.38),smoothstep(0.62,1.0,abs(q.x))*0.5);
  float fib=0.5+0.5*sin(an*34.0+sin(an*13.0)*2.0); fib=mix(fib,0.5+0.5*sin(an*61.0),0.4);
  vec3 ir=mix(uIris2,uIris,smoothstep(0.35,0.95,ri)); ir*=0.62+0.55*fib*smoothstep(0.3,0.6,ri); ir*=mix(1.55,0.5,smoothstep(-0.75,0.75,qi.y*E.w/uIrisR)); 
  ir+=uIris2*0.9*smoothstep(0.55,0.0,length(qi*E.w/uIrisR-vec2(0.05,-0.52)))*0.6;
  float aa=fwidth(ri)+0.01; ir=mix(ir,vec3(0.010,0.010,0.014),1.0-smoothstep(uPupil-aa,uPupil+aa+0.03,ri)); ir*=1.0-0.82*smoothstep(0.76,1.0,ri);
  vec3 alb=mix(ir,scl,smoothstep(0.98-aa,1.03+aa,r));
  float lidS=smoothstep(0.62,0.02,d.y*1.0+0.10); // 上まぶたの落とす影
  float side=1.0-0.45*smoothstep(0.45,0.85,abs(d.x)); float ndl=clamp(dot(N,uKeyDir)*0.5+0.62,0.0,1.0);
  vec3 col=alb*(uKeyCol*ndl*0.62+envDiffuse(N)*0.9+uKeyCol*uFill*0.8)*mix(0.30,1.0,lidS)*side;
  col+=ir*uGlow*(1.0-smoothstep(0.9,1.02,r));
  // 眼に入る光：カメラに対して固定の2点＋映り込み
  vec3 cr=normalize(cross(vec3(0,1,0),V)),cu=cross(V,cr); vec2 g=vec2(dot(N,cr),dot(N,cu)); vec2 ofs=vec2(dot(normalize(uHeadRot*vec3(0,0,1)),cr),dot(normalize(uHeadRot*vec3(0,0,1)),cu))*0.55; vec2 gg=g-ofs;
  float h1=1.0-smoothstep(0.070,0.100,length((gg-vec2(-0.15,0.175))*vec2(1.0,0.85))); float h2=1.0-smoothstep(0.035,0.06,length(gg-vec2(0.13,-0.12)));
  col+=vec3(3.0,2.8,2.5)*h1+vec3(0.8,0.95,1.1)*h2*0.7; col+=envSpec(reflect(-V,N),0.15)*0.035*lidS;
  gl_FragColor=vec4(col,1.0);
}`;function uf(s){let t=Xi.merge([st.lights,{}]);return Object.assign(t,De,s),new de({uniforms:t,vertexShader:hf,fragmentShader:a1,lights:!0})}var o1=s=>()=>(s=s*16807%2147483647,s/2147483647);function ff(s,t,e=2048){let n=document.createElement("canvas");n.width=n.height=e;let i=n.getContext("2d"),r=e/18,a=e/22,o=_=>(_+9)*r,l=_=>e-(_+13)*a,c=(r+a)/2,h=o1(77),u=(_,x)=>{i.beginPath(),_.forEach((E,T)=>T?i.lineTo(o(E[0]),l(E[1])):i.moveTo(o(E[0]),l(E[1]))),x&&i.closePath()},f=(_,x,E,T,R,C,S=0)=>{i.save(),i.translate(o(_),l(x)),i.rotate(S),i.scale(E*r,T*a);let y=i.createRadialGradient(0,0,0,0,0,1);y.addColorStop(0,R+C+")"),y.addColorStop(.55,R+C*.5+")"),y.addColorStop(1,R+"0)"),i.fillStyle=y,i.beginPath(),i.arc(0,0,1,0,7),i.fill(),i.restore()};i.fillStyle=`rgb(${t.skin.map(_=>Math.round(_*255)).join(",")})`,i.fillRect(0,0,e,e),i.lineCap="round",i.lineJoin="round";let d=_=>{_(1),_(-1)},m=(_,x)=>_.map(E=>[E[0]*x,E[1]]);if(s==="luce"){d(_=>{f(_*4.1,-2.6,2.7,1.8,"rgba(196,62,44,",.36,-_*.25),f(_*3.3,.7,2.7,1.25,"rgba(120,40,26,",.42),f(_*4.4,.35,1.5,.9,"rgba(96,26,16,",.5),f(_*3.2,-.95,1.8,.5,"rgba(170,64,46,",.25)}),f(0,-3.3,1.2,.9,"rgba(200,66,46,",.26),f(0,-8.6,1.8,1,"rgba(196,72,50,",.12),d(_=>f(_*.42,-3.86,.3,.18,"rgba(48,8,4,",.95));for(let _=0;_<90;_++){let x=h()<.5?1:-1,E=x*(.5+h()*4.2),T=-1.5-h()*1.7-Math.abs(E)*.05;i.fillStyle=`rgba(128,50,24,${.1+h()*.2})`,i.beginPath(),i.arc(o(E),l(T),(.03+h()*.035)*c,0,7),i.fill()}}else{d(x=>{f(x*3.2,.3,2.8,1.7,"rgba(58,20,16,",.62),f(x*3,-1.7,2,.8,"rgba(70,24,24,",.34),f(x*4.6,-3.2,2,1.8,"rgba(110,44,30,",.1)}),f(0,-3,1.6,1.1,"rgba(150,50,36,",.32),d(x=>f(x*.62,-4.25,.45,.26,"rgba(30,6,4,",.95));let _=(x,E,T,R=.07)=>{i.save(),i.filter=`blur(${R*c}px)`,i.strokeStyle=`rgba(62,20,14,${T})`,i.lineWidth=E*c,i.beginPath(),i.moveTo(o(x[0][0]),l(x[0][1]));for(let C=1;C<x.length-1;C++){let S=C===x.length-2?x[C+1]:[(x[C][0]+x[C+1][0])/2,(x[C][1]+x[C+1][1])/2];i.quadraticCurveTo(o(x[C][0]),l(x[C][1]),o(S[0]),l(S[1]))}i.stroke(),i.restore()};for(let[x,E,T]of[[3.7,.13,.5],[4.6,.12,.42],[5.5,.1,.32]])_([[-4.4,x-.35],[-2.6,x+.22],[-.8,x-.02],[.9,x+.06],[2.7,x+.2],[4.5,x-.4]],E,T);d(x=>{_([[x*.55,.9],[x*.75,1.7],[x*.6,2.5]],.13,.55);for(let[E,T]of[[.55,1.2],[0,.25],[-.5,-.75]])_([[x*5.05,E*.6],[x*5.7,(E+T)/2],[x*6.3,T]],.08,.5,.05);_([[x*1.75,-.75],[x*2.6,-1.35],[x*3.6,-1.42],[x*4.5,-.95]],.12,.5),_([[x*1.95,-1.25],[x*2.8,-1.95],[x*3.9,-1.95]],.1,.3),_([[x*1.45,-3.3],[x*2.2,-4.2],[x*2.75,-5.4],[x*2.9,-6.4]],.22,.62,.12),_([[x*3.6,-2.9],[x*4.1,-4],[x*4.1,-5.2]],.12,.28,.12)});for(let x=0;x<240;x++){let E=(h()*2-1)*6,T=7-h()*15;i.fillStyle=`rgba(70,26,14,${.05+h()*.13})`,i.beginPath(),i.ellipse(o(E),l(T),(.04+h()*.12)*c,(.03+h()*.08)*c,h()*3,0,7),i.fill()}}let v=t.lips,g=(_,x,E,T,R,C)=>{i.save();let S=i.createLinearGradient(0,l(R),0,l(T));S.addColorStop(0,x),S.addColorStop(1,E),i.fillStyle=S,i.globalAlpha=C,i.filter=`blur(${.05*c}px)`,u(_,!0),i.fill(),i.restore()},p=s==="luce"?["rgb(150,38,32)","rgb(118,20,20)","rgb(136,26,24)","rgb(176,54,44)"]:["rgb(110,48,38)","rgb(84,30,26)","rgb(94,38,32)","rgb(120,58,46)"];g([...v.upTop,...v.upBot.slice().reverse()],p[0],p[1],v.y-.1,v.y+.75,s==="luce"?.92:.7),g([...v.loTop,...v.loBot.slice().reverse()],p[2],p[3],v.y-1.2,v.y,s==="luce"?.9:.7),i.save(),i.strokeStyle="rgba(58,8,8,0.9)",i.lineWidth=.075*c,u(v.line),i.stroke(),i.restore();for(let _=0;_<60;_++){let x=h()*2-1,E=x*1.8,T=v.y-.12-h()*.2;i.strokeStyle=`rgba(90,14,14,${.05+h()*.1})`,i.lineWidth=.022*c,i.beginPath(),i.moveTo(o(E),l(T)),i.lineTo(o(E*1.03),l(T-.45)),i.stroke()}if(d(_=>{let x=m(t.rimU,_),E=m(t.rimL,_),T=m(t.crease,_);i.save(),i.filter=`blur(${.07*c}px)`,i.strokeStyle=s==="luce"?"rgba(52,14,9,0.85)":"rgba(40,14,12,0.8)",i.lineWidth=.2*c,u(x),i.stroke(),i.strokeStyle=s==="luce"?"rgba(88,26,18,0.72)":"rgba(50,18,14,0.75)",i.lineWidth=.09*c,u(T),i.stroke(),i.lineWidth=.1*c,i.strokeStyle="rgba(96,30,22,0.6)",u(E),i.stroke(),i.restore()}),d(_=>{let x=t.brow,E=s==="luce"?210:150,T=R=>{let C=R*(x.length-1),S=Math.min(x.length-2,C|0),y=C-S;return x[S].map((I,P)=>I+(x[S+1][P]-I)*y)};if(s==="luce"){i.save(),i.filter=`blur(${.1*c}px)`,i.globalAlpha=.62,i.fillStyle="rgb(60,16,8)";let R=[],C=[];for(let S=0;S<=24;S++){let[y,I,P]=T(S/24);R.push([y*_,I+P*.5]),C.push([y*_,I-P*.5])}u([...R,...C.reverse()],!0),i.fill(),i.restore()}for(let R=0;R<E;R++){let C=Math.pow(h(),.9),[S,y,I]=T(C),P=(h()-.5)*I,[D,B]=T(Math.min(1,C+.05)),V=D-S,F=B-y,q=Math.hypot(V,F)||1;V/=q,F/=q;let z=(1-C)*.75-P*.6,tt=s==="luce"?.34:.55;i.strokeStyle=s==="luce"?`rgba(${44+h()*34},${11+h()*9},5,${.5+h()*.4})`:`rgba(${120+h()*70},${115+h()*70},${108+h()*70},${.5+h()*.4})`,i.lineWidth=(s==="luce"?.035:.05)*c,i.beginPath(),i.moveTo(o(S*_),l(y+P)),i.quadraticCurveTo(o((S+V*tt*.5)*_),l(y+P+(F+z)*tt*.45),o((S+V*tt)*_),l(y+P+(F+z*.5)*tt*.9)),i.stroke()}}),t.scar)for(let _ of t.scar)i.save(),i.filter=`blur(${.04*c}px)`,i.strokeStyle="rgba(150,72,60,0.85)",i.lineWidth=.16*c,u(_),i.stroke(),i.strokeStyle="rgba(70,24,20,0.6)",i.lineWidth=.05*c,u(_),i.stroke(),i.restore();let b=new sr(n);return b.colorSpace=Rn,b.anisotropy=8,b.generateMipmaps=!0,b.minFilter=Un,b.premultiplyAlpha=!1,b}var df=(s,t,e)=>{let n=Pt(e,t),i=re(ze(Pt(s,t),n)/(ze(n,n)||1),0,1);return jn(t,n,i)},Ko=class{constructor(t,e){let n=Object.fromEntries(t.bones.map((o,l)=>[o.n,l])),i=o=>t.bones[n[o]].r;this.rest=t.bones.map(o=>o.r);let r=e.r,a=(o,l,c,h)=>({b:n[o],p:l,q:c,rad:h});this.caps=[a("hips",[0,e.hipsY-.1,0],[0,e.hipsY+.08,0],r.torso*1.05),a("sp2",e.sp1,e.sp2,r.torso*.95),a("chest",e.sp2,[0,e.clav[1]-.06,-.01],r.chest)];for(let o of["L","R"]){let l=c=>o==="L"?c:[-c[0],c[1],c[2]];this.caps.push(a("leg1"+o,l(e.hip),l(e.knee),r.thigh),a("shin"+o,l(e.knee),l(e.ankle),r.shin),a("clav"+o,l([e.clav[0]+.04,e.clav[1]-.01,-.01]),l(e.sho),r.uarm*1.2),a("arm1"+o,l(e.sho),i("elb"+o),r.uarm))}this.ch=t.chains.map(o=>{let l=o.pts.length,c=[],h=n[o.parent],u=t.bones[h].r;for(let m=0;m<l-1;m++)c.push(Ss(o.pts[m],o.pts[m+1]));let f=o.pts.map((m,v)=>this.caps.map((g,p)=>{let b=Ss(m,df(m,g.p,g.q));return!o.col||v<1?0:Math.min(g.rad+o.r,b*.97)})),d=o.name.startsWith("bg")?.82:o.name.startsWith("lk")?.34:o.name==="br"?.045:o.stiff;return{...o,stiff:d,drag:o.name==="br"?.07:o.drag,grav:o.name==="br"?1.7:1.15,n:l,len:c,par:h,off:o.pts.map(m=>Pt(m,u)),dir:c.map((m,v)=>pe(Pt(o.pts[v+1],o.pts[v]))),bi:o.bones.map(m=>n[m]),x:null,v:null,lim:f}});for(let o of this.ch)o.link&&(o.lk=this.ch.find(l=>l.name===o.link),o.ll=o.pts.map((l,c)=>c<o.lk.pts.length?Ss(l,o.lk.pts[c]):0));this.wind=[0,0,0]}reset(){for(let t of this.ch)t.x=null}step(t,e,n,i=0,r=0){let a=re(n,0,.041666666666666664),o=a*60,c=this.caps.map(h=>[_t(t[h.b],St(e[h.b],Pt(h.p,this.rest[h.b]))),_t(t[h.b],St(e[h.b],Pt(h.q,this.rest[h.b])))]);for(let h of this.ch){let u=t[h.par],f=e[h.par];if(h.tg=h.off.map(m=>_t(u,St(f,m))),(!h.x||Ss(h.x[0],h.tg[0])>.7)&&(h.x=h.tg.map(m=>m.slice()),h.v=h.tg.map(()=>[0,0,0])),h.old=h.x.map(m=>m.slice()),h.x[0]=h.tg[0],a<=0)continue;let d=Math.pow(1-h.drag,o);for(let m=1;m<h.n;m++){let v=h.v[m];v[0]=v[0]*d+this.wind[0]*a*(m/h.n),v[1]=v[1]*d-9*h.grav*a,v[2]=v[2]*d+this.wind[2]*a*(m/h.n);let g=1-Math.pow(1-Math.min(.95,h.stiff*(1.25-.8*m/h.n)+(m===1?.12:0)+r),o),p=h.x[m],b=h.tg[m];for(let _=0;_<3;_++)p[_]+=v[_]*a+(b[_]-p[_])*g}}if(a>0)for(let h=0;h<4;h++)for(let u of this.ch){let f=u.x;for(let d=0;d<u.n-1;d++){let m=f[d],v=f[d+1],g=Pt(v,m),p=He(g)||1e-6,b=(p-u.len[d])/p;if(d===0)v[0]-=g[0]*b,v[1]-=g[1]*b,v[2]-=g[2]*b;else for(let E=0;E<3;E++)m[E]+=g[E]*b*.3,v[E]-=g[E]*b*.7}if(u.lk&&u.lk.x)for(let d=1;d<Math.min(u.n,u.lk.n);d++){let m=f[d],v=u.lk.x[d],g=Pt(v,m),p=He(g)||1e-6,b=(p-u.ll[d])/p*.5;for(let _=0;_<3;_++)m[_]+=g[_]*b,v[_]-=g[_]*b}if(u.col)for(let d=1;d<u.n;d++){let m=f[d],v=u.lim[d];for(let g=0;g<c.length;g++){let p=v[g];if(p<.02)continue;let b=df(m,c[g][0],c[g][1]),_=m[0]-b[0],x=m[1]-b[1],E=m[2]-b[2],T=_*_+x*x+E*E;if(T<p*p&&T>1e-8){let R=Math.sqrt(T),C=(p-R)/R;m[0]+=_*C,m[1]+=x*C,m[2]+=E*C}}m[1]<i+u.r&&(m[1]=i+u.r)}}for(let h of this.ch){if(a>0)for(let f=1;f<h.n;f++){let d=kt(Pt(h.x[f],h.old[f]),1/a),m=He(d),v=5.5;h.v[f]=m>v?kt(d,v/m):d}let u=e[h.par];for(let f=0;f<h.n-1;f++){let d=pe(Pt(h.x[f+1],h.x[f])),m=St(u,h.dir[f]);u=At(sf(m,d),u),t[h.bi[f]]=h.x[f],e[h.bi[f]]=u}}}};var l1=s=>s.flatMap(t=>[t,{...t,n:t.n.replace(/L$/,"R"),p:t.p&&t.p.replace(/L$/,"R"),r:[-t.r[0],t.r[1],t.r[2]],t:t.t&&[-t.t[0],t.t[1],t.t[2]]}]),kc=(s,t)=>[s[0]+t[0],s[1]+t[1],s[2]+t[2]],xi=(s,t,e)=>[s[0]+(t[0]-s[0])*e,s[1]+(t[1]-s[1])*e,s[2]+(t[2]-s[2])*e],c1={luce:{hipsY:.955,sp1:[0,1.045,0],sp2:[0,1.15,.004],chest:[0,1.255,-.004],neck:[0,1.418,-.018],head:[0,1.502,0],top:1.7,headO:[0,1.582,.012],headS:.0105,clav:[.022,1.385,.012],sho:[.158,1.378,-.012],armDir:[.735,-.672,.09],uarm:.258,farm:.232,hand:.082,hip:[.088,.905,.002],knee:[.098,.49,.016],ankle:[.1,.088,-.018],toe:[.108,.026,.105],r:{torso:.11,chest:.12,neck:.05,head:.09,clav:.05,uarm:.042,farm:.034,hand:.03,thigh:.075,shin:.05,foot:.04}},galan:{hipsY:1.12,sp1:[0,1.225,0],sp2:[0,1.36,.004],chest:[0,1.5,-.01],neck:[0,1.735,-.012],head:[0,1.82,.012],top:2.05,headO:[0,1.905,.028],headS:.0108,clav:[.03,1.69,.012],sho:[.243,1.672,-.02],armDir:[.72,-.685,.1],uarm:.335,farm:.292,hand:.105,hip:[.118,1.05,0],knee:[.135,.575,.018],ankle:[.142,.11,-.025],toe:[.155,.035,.135],r:{torso:.17,chest:.19,neck:.075,head:.1,clav:.08,uarm:.068,farm:.055,hand:.045,thigh:.1,shin:.07,foot:.055}}},Ts=s=>{let t=Math.hypot(...s);return s.map(e=>e/t)};function h1(s,t,e){let n=Ts(t),i=Ts([.18,.1,1]),r=i[0]*n[0]+i[1]*n[1]+i[2]*n[2],a=Ts([i[0]-n[0]*r,i[1]-n[1]*r,i[2]-n[2]*r]),o=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],l=(u,f,d)=>[s[0]+(n[0]*u+a[0]*f+o[0]*d)*e,s[1]+(n[1]*u+a[1]*f+o[1]*d)*e,s[2]+(n[2]*u+a[2]*f+o[2]*d)*e],c={I:{b:[.086,.0265,0],d:[1,.07,.05],l:[.04,.025,.021],w:.0088},M:{b:[.09,.006,.001],d:[1,.01,.05],l:[.044,.028,.022],w:.009},N:{b:[.086,-.0135,.001],d:[1,-.05,.05],l:[.04,.026,.021],w:.0084},P:{b:[.077,-.031,0],d:[1,-.13,.06],l:[.031,.02,.018],w:.0074},T:{b:[.026,.028,.01],d:[.72,.62,.3],l:[.04,.03,.025],w:.0102}},h={};for(let u in c){let f=c[u],d=Ts(f.d),m=f.b,v=[l(...m)];for(let g of f.l)m=[m[0]+d[0]*g,m[1]+d[1]*g,m[2]+d[2]*g],v.push(l(...m));h[u]={j:v,w:f.w*e}}return{Y:n,T:a,N:o,P:l,F:h}}function pf(s,t=[]){let e=c1[s],n=Ts(e.armDir),i=kc(e.sho,n.map(f=>f*e.uarm)),r=Ts([n[0]*.93,n[1],n[2]+.22]),a=kc(i,r.map(f=>f*e.farm)),o=e.hand/.09,l=h1(a,r,o),c=e.r,h=[{n:"clavL",p:"chest",r:e.clav,t:e.sho,rad:c.clav},{n:"arm0L",p:"clavL",r:e.sho,t:xi(e.sho,i,.45),rad:c.uarm},{n:"arm1L",p:"arm0L",r:e.sho,t:xi(e.sho,i,.95),rad:c.uarm},{n:"elbL",p:"arm1L",r:i,rad:c.uarm*.8},{n:"fore0L",p:"arm1L",r:i,t:xi(i,a,.5),rad:c.farm},{n:"fore1L",p:"fore0L",r:xi(i,a,.5),t:xi(i,a,.97),rad:c.farm*.8},{n:"handL",p:"fore1L",r:a,t:kc(a,r.map(f=>f*.075*o)),rad:c.hand},...Object.entries(l.F).flatMap(([f,d])=>[0,1,2].map(m=>({n:"f"+f+m+"L",p:m?"f"+f+(m-1)+"L":"handL",r:d.j[m],t:d.j[m+1],rad:d.w*1.1}))),{n:"leg0L",p:"hips",r:e.hip,t:xi(e.hip,e.knee,.45),rad:c.thigh},{n:"leg1L",p:"leg0L",r:e.hip,t:xi(e.hip,e.knee,.95),rad:c.thigh*.85},{n:"kneL",p:"leg1L",r:e.knee,rad:c.shin},{n:"shinL",p:"leg1L",r:e.knee,t:e.ankle,rad:c.shin},{n:"footL",p:"shinL",r:e.ankle,t:[e.toe[0],e.toe[1]+.02,e.toe[2]-.02],rad:c.foot},{n:"toeL",p:"footL",r:[e.toe[0],e.toe[1],e.toe[2]-.015],t:[e.toe[0]+.004,e.toe[1],e.toe[2]+.05],rad:c.foot*.8}],u=[{n:"hips",r:[0,e.hipsY,0],t:e.sp1,rad:c.torso},{n:"sp1",p:"hips",r:e.sp1,t:e.sp2,rad:c.torso},{n:"sp2",p:"sp1",r:e.sp2,t:e.chest,rad:c.torso},{n:"chest",p:"sp2",r:e.chest,t:[0,e.clav[1]-.02,-.02],rad:c.chest},{n:"neck",p:"chest",r:e.neck,t:xi(e.neck,e.head,.9),rad:c.neck},{n:"head",p:"neck",r:e.head,t:[0,e.top-.06,.01],rad:c.head},{n:"eyeL",p:"head",r:e.headO},{n:"eyeR",p:"head",r:e.headO},...l1(h),...t];return{D:e,bones:u,index:Object.fromEntries(u.map((f,d)=>[f.n,d])),elbow:i,wrist:a,fa:r,a:n,FR:l,hs:o}}var u1=ln([1,0,0],[0,0,1],[0,-1,0]),gf=(s,t,e)=>At(At(Me([0,1,0],s*Gt),Me([1,0,0],-t*Gt)),At(u1,Me([0,1,0],e*Gt)));var Es=class{constructor(t){let e=pf(t);this.who=t,this.K=e,this.D=e.D,this.bones=e.bones,this.ix=e.index,this.n=e.bones.length,this.par=e.bones.map(i=>i.p?e.index[i.p]:-1),this.off=e.bones.map((i,r)=>i.p?Pt(i.r,e.bones[e.index[i.p]].r):i.r);let n=i=>[-i[0],i[1],i[2]];this.side={};for(let i of["L","R"]){let r=i==="L"?R=>R:n,a=r(e.a),o=r(e.fa),l=r(e.FR.Y),c=r(e.FR.T),h=r(e.FR.N),u=pe(Se(a,o)),f=Se(c,l);this.side[i]={sx:i==="L"?1:-1,ua:a,fa:o,Y:l,T:c,N:h,h0:u,bu:Ee(ln(u,a,Se(u,a))),bf:Ee(ln(u,o,Se(u,o))),Xh:f,i:Object.fromEntries(["clav","arm0","arm1","elb","fore0","fore1","hand","leg0","leg1","kne","shin","foot","toe"].map(R=>[R,e.index[R+i]])),fing:["I","M","N","P","T"].map(R=>[0,1,2].map(C=>e.index["f"+R+C+i]))};let d=e.D,m=r(d.hip),v=r(d.knee),g=r(d.ankle),p=Pt(v,m),b=Pt(g,v),_=[1,0,0],x=this.side[i];x.thL=He(p),x.shL=He(b),x.td=pe(p),x.sd=pe(b);let E=xn(_,x.td);x.btd=Ee(ln(E,x.td,Se(E,x.td)));let T=xn(_,x.sd);x.bsd=Ee(ln(T,x.sd,Se(T,x.sd)))}this.tilt=t==="luce"?24:0,this.gu=t==="luce"?.07:.072,this.gn=t==="luce"?.0255:.03,this.reach=(e.D.uarm+e.D.farm)*.992,this.ballZ=e.D.toe[2]-e.D.ankle[2]-.02,this.ankH=e.D.ankle[1],this.Q=Array.from({length:this.n},on),this.P=e.bones.map(i=>i.r.slice()),this.sw={L:null,R:null}}handFromWeapon(t,e,n,i,r){let a=St(n,[0,1,0]),o=St(n,[0,0,1]),l=r?pe(Pt(e,r)):o,c=0;if(i)o=xn(l,a);else{let p=Se(a,o),b=ze(l,o),_=ze(l,p),x=Math.hypot(b,_),E=38*Gt*(x>1e-4?_/x:0)*Math.min(1,x*1.6);o=_t(kt(o,Math.cos(E)),kt(p,Math.sin(E)));let T=Math.atan2(ze(l,a),Math.max(-.2,ze(l,o)))/Gt;c=re(T,6,62)*Gt}let h=Math.cos(c),u=Math.sin(c),f=Pt(kt(a,h),kt(o,u)),d=_t(kt(a,u),kt(o,h)),m=Se(f,d),v=At(ln(m,f,d),Ee(ln(t.Xh,t.T,t.Y))),g=St(v,_t(kt(t.Y,this.gu*this.K.hs),kt(t.N,this.gn*this.K.hs)));return{q:v,wrist:Pt(e,g)}}pole(t,e,n){let i=St(Ee(t.chestQ),n),r=Uc(-.05,.85,i[1]),a=Uc(.2,1,-i[2]);return St(t.chestQ,[e*(.62+.15*r+.4*a),-.78*(1-r)-.1,-.25*(1-r)+.75*r])}elGuess(t,e,n,i){let r=this.D,a=Pt(i,n),o=Math.min(He(a),r.uarm+r.farm),l=re((r.uarm*r.uarm+o*o-r.farm*r.farm)/(2*r.uarm*(o||.001)),-1,1),c=pe(a),h=this.side[e].sx,u=xn(this.pole(t,h,c),c);return _t(n,_t(kt(c,r.uarm*l),kt(u,r.uarm*Math.sqrt(1-l*l))))}core(t,e){let n=this.D,i=this.C??(this.C={}),r=t.pel;i.hipsQ=ws(r[3],r[4],r[5]),i.hipsP=[r[0],n.hipsY+r[1],r[2]];let a=ws(t.che[0],t.che[1],t.che[2]);i.sp1Q=At(i.hipsQ,Ue(on(),a,.3)),i.sp2Q=At(i.hipsQ,Ue(on(),a,.66)),i.chestQ=At(i.hipsQ,a),i.sp1P=_t(i.hipsP,St(i.hipsQ,Pt(n.sp1,[0,n.hipsY,0]))),i.sp2P=_t(i.sp1P,St(i.sp1Q,Pt(n.sp2,n.sp1))),i.chestP=_t(i.sp2P,St(i.sp2Q,Pt(n.chest,n.sp2))),i.neckP=_t(i.chestP,St(i.chestQ,Pt(n.neck,n.chest)));let o=t.hed[0],l=t.hed[1],c=t.opt[2];if(e&&c>0){let u=_t(i.neckP,St(i.chestQ,[0,.13,0])),f=St(Ee(i.chestQ),Pt(e,u)),d=re(Math.atan2(f[0],f[2])/Gt,-72,72),m=re(-Math.atan2(f[1],Math.hypot(f[0],f[2]))/Gt,-35,32);o=Qt(o,d+o,c),l=Qt(l,m+l,c)}let h=ws(o,l,t.hed[2]);return i.neckQ=At(i.chestQ,Ue(on(),h,.42)),i.headQ=At(i.chestQ,h),i.headP=_t(i.neckP,St(i.neckQ,Pt(n.head,n.neck))),i}shoulder(t,e,n){let i=this.side[e],r=this.D,a=[i.sx*r.clav[0],r.clav[1],r.clav[2]],o=[i.sx*r.sho[0],r.sho[1],r.sho[2]],l=_t(t.chestP,St(t.chestQ,Pt(a,r.chest))),c=t.chestQ;if(n){let h=St(Ee(t.chestQ),Pt(n,l)),u=He(h)||1,f=re(h[1]/u,-.5,1)*20,d=re(h[2]/u,-.5,1)*17,m=re(-i.sx*h[0]/u,0,1)*8;c=At(t.chestQ,At(Me([0,1,0],-i.sx*(d+m)*Gt),Me([0,0,1],i.sx*f*Gt)))}return{cp:l,q:c,sp:_t(l,St(c,Pt(o,a)))}}weapon(t,e){let n=e.w,i=e.wq,r=e.opt[3];if(r>0){let l=_t(t.chestP,St(t.chestQ,[n[0],n[1]-this.D.chest[1],n[2]])),c=At(t.chestQ,i);n=r>=1?l:Ye(n,l,r),i=r>=1?c:Ue(i,c,r)}let a=e.opt[0]>.5,o=this.who==="galan";n=n.slice();for(let l=0;l<(a?3:1);l++){let c=this.shoulder(t,"R",n),h=this.handFromWeapon(this.side.R,n,i,o,this.elGuess(t,"R",c.sp,n)),u=Pt(h.wrist,c.sp),f=He(u);if(f>this.reach&&(n=jn(n,u,-(f-this.reach)/f)),a){let d=_t(n,St(i,[0,e.opt[1],0])),m=this.shoulder(t,"L",d),v=this.handFromWeapon(this.side.L,d,i,!0,this.elGuess(t,"L",m.sp,d));u=Pt(v.wrist,m.sp),f=He(u),f>this.reach&&(n=jn(n,u,-(f-this.reach)/f))}}return{p:n,q:i}}full(t,e,n=1){let i=this.core(t,e),r=this.D,a=this.ix,o=this.Q,l=this.P,c={};for(let m of["L","R"])c[m]=this.ankle(t,m);let h=0;for(let m of["L","R"]){let v=this.side[m],g=[v.sx*r.hip[0],r.hip[1]-r.hipsY,r.hip[2]],p=_t(i.hipsP,St(i.hipsQ,g)),b=c[m].p,_=(v.thL+v.shL)*.996,x=Math.hypot(b[0]-p[0],b[2]-p[2]);if(x<_){let E=b[1]+Math.sqrt(_*_-x*x);p[1]>E&&(h=Math.max(h,p[1]-E))}}if(h>0){h=Math.min(h,.5);for(let m of["hipsP","sp1P","sp2P","chestP","neckP","headP"])i[m]=[i[m][0],i[m][1]-h,i[m][2]]}let u=(m,v,g)=>{let p=a[m];l[p]=v,o[p]=g};u("hips",i.hipsP,i.hipsQ),u("sp1",i.sp1P,i.sp1Q),u("sp2",i.sp2P,i.sp2Q),u("chest",i.chestP,i.chestQ),u("neck",i.neckP,i.neckQ),u("head",i.headP,i.headQ);let f=this.weapon(i,t);this.W=f;let d=this.who==="galan";{let m=this.shoulder(i,"R",f.p),v=this.handFromWeapon(this.side.R,f.p,f.q,d,this.elGuess(i,"R",m.sp,f.p));this.arm("R",m,v,t.el[0],i,n),this.fingers("R",(t.opt[0]>0,1),0)}{let m=t.opt[0],v,g=_t(f.p,St(f.q,[0,t.opt[1],0])),p=this.shoulder(i,"L",m>.5?g:t.lhR||t.lh),b=t.lh,_=t.lq,x=t.opt[3];x>0&&(b=Ye(b,_t(i.chestP,St(i.chestQ,[b[0],b[1]-r.chest[1],b[2]])),x),_=Ue(_,At(i.chestQ,_),x));let E={q:At(_,Ee(ln(this.side.L.Xh,this.side.L.T,this.side.L.Y))),wrist:b};if(m>0){let T=this.handFromWeapon(this.side.L,g,f.q,!0,this.elGuess(i,"L",p.sp,g));v=m>=1?T:{q:Ue(E.q,T.q,m),wrist:Ye(E.wrist,T.wrist,m)}}else v=E;p=this.shoulder(i,"L",v.wrist),this.arm("L",p,v,t.el[1],i,n),this.fingers("L",Qt(t.fin[0],1,m),t.fin[1])}for(let m of["L","R"])this.leg(m,i,c[m],t);for(let m of["eyeL","eyeR"]){let v=a[m];l[v]=_t(i.headP,St(i.headQ,this.off[v])),o[v]=i.headQ}return this}arm(t,e,n,i,r,a){let o=this.side[t],l=this.D,c=l.uarm,h=l.farm,u=o.i,f=this.Q,d=this.P,m=Pt(n.wrist,e.sp),v=He(m),g=Math.min(v,(c+h)*.9985),p=kt(m,1/(v||1)),b=jn(e.sp,p,g);v=Math.max(g,Math.abs(c-h)+.02);let _=re((c*c+v*v-h*h)/(2*c*v),-1,1),x=c*Math.sqrt(1-_*_),E=jn(e.sp,p,c*_),T=xn(this.pole(r,o.sx,p),p),R=Se(p,T),C=St(n.q,o.Y),S=this.sw[t],y=0,I=1e9;for(let Y=-13;Y<=13;Y++){let it=Y*.13+i*Gt,vt=_t(E,_t(kt(T,Math.cos(it)*x),kt(R,Math.sin(it)*x))),rt=pe(Pt(b,vt)),wt=(1-ze(rt,C))*1.15+Y*Y*.006;S!==null&&(wt+=(it-S)*(it-S)*.35);let Lt=St(Ee(r.chestQ),Pt(vt,r.chestP));o.sx*Lt[0]<.12&&(wt+=(.12-o.sx*Lt[0])*4),wt<I&&(I=wt,y=it)}let P=S===null?y:S+re(y-S,-.16*a,.16*a);this.sw[t]=P;let D=_t(E,_t(kt(T,Math.cos(P)*x),kt(R,Math.sin(P)*x))),B=pe(Pt(D,e.sp)),V=pe(Pt(b,D)),F=Se(B,V);F=He(F)<.001?xn(Se(T,B),B):pe(F);let q=At(ln(F,B,Se(F,B)),o.bu),z=At(ln(F,V,Se(F,V)),o.bf),tt=At(Ee(e.q),q),ht=Vo(tt,o.ua),Mt=At(e.q,At(tt,Ee(ht)));d[u.clav]=e.cp,f[u.clav]=e.q,d[u.arm0]=e.sp,f[u.arm0]=At(Mt,Ue(on(),ht,.3)),d[u.arm1]=e.sp,f[u.arm1]=q,d[u.elb]=D,f[u.elb]=Ue(q,z,.5),d[u.fore0]=D;let Wt=At(Ee(z),n.q),ae=Vo(Wt,o.fa);f[u.fore0]=At(z,Ue(on(),ae,.22)),d[u.fore1]=_t(D,kt(V,h*.5)),f[u.fore1]=At(z,Ue(on(),ae,.72)),d[u.hand]=b,f[u.hand]=n.q,this.wristBend=this.wristBend||{},this.wristBend[t]=Math.acos(re(ze(V,C),-1,1))/Gt}fingers(t,e,n){let i=this.side[t],r=this.Q[i.i.hand],a=this.P[i.i.hand],o=Se(i.Y,i.N),l=this.who==="luce"?1:.94,c=[62,88,52],h=[6,12,8];for(let v=0;v<4;v++){let g=r,p=a;for(let b=0;b<3;b++){let _=i.fing[v][b];p=_t(p,St(g,this.off[_]));let x=Qt(h[b]*(.6+v*.35),c[b]*(l+(v===0?-.04:.02*v)),e),E=Me(o,x*Gt);b===0&&(E=At(Me(i.N,-i.sx*(1.5-v)*5*n*Gt),E)),g=At(g,E),this.P[_]=p,this.Q[_]=g}}let u=r,f=a,d=pe(_t(kt(i.Y,-i.sx*.9),kt(i.N,i.sx*.1))),m=pe(_t(kt(Se(i.T,i.N),1),kt(o,.6)));for(let v=0;v<3;v++){let g=i.fing[4][v];f=_t(f,St(u,this.off[g])),u=At(u,v===0?At(Me(d,-Qt(4,42,e)*Gt),Me(m,Qt(0,14,e)*Gt)):Me(m,Qt(6,46,e)*Gt)),this.P[g]=f,this.Q[g]=u}}ankle(t,e){let n=e==="L"?0:5,i=t.ft[n],r=t.ft[n+1],a=t.ft[n+2],o=Me([0,1,0],t.ft[n+3]*Gt),l=t.ft[n+4],c=l>=0?this.ballZ:-.04,h=At(o,Me([1,0,0],l*Gt));return{p:_t([i,r,a],_t(St(o,[0,0,c]),St(h,[0,this.ankH,-c]))),q:h,tq:l>0&&r<.12?At(o,Me([1,0,0],Math.max(0,l-55)*Gt)):h,yaw:o}}leg(t,e,n,i){let r=this.side[t],a=this.D,o=r.i,l=this.Q,c=this.P,h=[r.sx*a.hip[0],a.hip[1]-a.hipsY,a.hip[2]],u=_t(e.hipsP,St(e.hipsQ,h)),f=Pt(n.p,u),d=He(f),m=r.thL,v=r.shL,g=re(d,Math.abs(m-v)+.03,(m+v)*.9985),p=kt(f,1/(d||1)),b=jn(u,p,g),_=re((m*m+g*g-v*v)/(2*m*g),-1,1),x=m*Math.sqrt(1-_*_),E=St(n.q,[0,0,1]),T=St(e.hipsQ,[r.sx*.35,0,1]),R=pe(_t(kt(pe([E[0],E[1]*.5,E[2]]),.75),kt(T,.5))),C=xn(R,p),S=_t(jn(u,p,m*_),kt(C,x)),y=pe(Pt(S,u)),I=pe(Pt(b,S)),P=pe(Se(C,p)),D=xn(P,y),B=xn(P,I),V=1,F=At(ln(kt(D,V),y,Se(kt(D,V),y)),r.btd),q=At(ln(kt(B,V),I,Se(kt(B,V),I)),r.bsd),z=At(Ee(e.hipsQ),F),tt=Vo(z,r.td),ht=At(e.hipsQ,At(z,Ee(tt)));c[o.leg0]=u,l[o.leg0]=At(ht,Ue(on(),tt,.35)),c[o.leg1]=u,l[o.leg1]=F,c[o.kne]=S,l[o.kne]=Ue(F,q,.5),c[o.shin]=S,l[o.shin]=q,c[o.foot]=b,l[o.foot]=n.q,c[o.toe]=_t(b,St(n.q,this.off[o.toe])),l[o.toe]=n.tq}},Qo=class{constructor(t,e,n,i=1.255){this.name=t,this.len=e.len,this.loop=!!e.loop,this.def=e,this.ch={};let r={},a=0,o=(l,c,h)=>{(r[l]??(r[l]=[])).push([c,h])};for(let l of e.keys){let c=l.f,h=l.st?n:null,u=h?{...h,...l}:{...l};if(u.opt&&(a=u.opt[3]),a>=.5)for(let f of["w","lh"])u[f]&&(u[f]=[u[f][0],u[f][1]+i,...u[f].slice(2)]);for(let f of["pel","che","hed","mv","el","fin","opt"])if(u[f]!==void 0){if(h&&l[f]===void 0&&f==="mv")continue;o(f,c,Array.isArray(u[f])?u[f]:[u[f]])}u.w&&(o("w",c,u.w.slice(0,3)),o("wq",c,gf(u.w[3],u.w[4],u.w[5]||0))),u.lh&&(o("lh",c,u.lh.slice(0,3)),o("lq",c,vf(u.lh[3],u.lh[4],u.lh[5]||0)));for(let[f,d]of[["fL",0],["fR",5]])if(u[f]){let m=u[f].slice();for(;m.length<5;)m.push(0);h&&!l[f]&&l.mvf&&(m[2]+=l.mvf),o(f,c,m)}}for(let l in r){let c=r[l].sort((m,v)=>m[0]-v[0]),h=c.map(m=>m[0]),u=c[0][1].length;if(l==="wq"||l==="lq")for(let m=1;m<c.length;m++){let v=c[m-1][1],g=c[m][1];v[0]*g[0]+v[1]*g[1]+v[2]*g[2]+v[3]*g[3]<0&&(c[m][1]=g.map(p=>-p))}let f=[],d=[];for(let m=0;m<u;m++){let v=c.map(g=>g[1][m]);f.push(v),d.push(h.length>1?l==="fL"||l==="fR"?new Array(h.length).fill(0):rf(h,v):[0])}this.ch[l]={xs:h,vs:f,ms:d,n:u}}}get(t,e,n){let i=this.ch[t];if(!i)return null;let r=i.xs,a=r.length,o=0;if(n=n||new Array(i.n),a===1||e<=r[0]){for(let h=0;h<i.n;h++)n[h]=i.vs[h][0];return n}if(e>=r[a-1]){for(let h=0;h<i.n;h++)n[h]=i.vs[h][a-1];return n}for(;o<a-2&&e>r[o+1];)o++;let l=r[o+1]-r[o],c=(e-r[o])/l;for(let h=0;h<i.n;h++)n[h]=af(i.vs[h][o],i.vs[h][o+1],i.ms[h][o],i.ms[h][o+1],l,c);return n}foot(t,e){let n=this.get(t,e),i=this.ch[t];if(!n||this.def.rootFeet)return n;let r=i.xs;for(let a=0;a<r.length-1;a++)if(e>r[a]&&e<r[a+1]){let o=Math.hypot(i.vs[0][a+1]-i.vs[0][a],i.vs[2][a+1]-i.vs[2][a]),l=Math.max(i.vs[1][a],i.vs[1][a+1]);if(o>.02&&l<.05){let c=(e-r[a])/(r[a+1]-r[a]);n[1]+=Math.min(.11,.03+o*.16)*Math.sin(Math.PI*c)}}return n}sample(t,e){let n={},i=(l,c)=>this.get(l,t)||c.slice();n.pel=i("pel",e.pel),n.che=i("che",e.che),n.hed=i("hed",e.hed),n.w=i("w",e.w),n.wq=wr(i("wq",e.wq)),n.lh=i("lh",e.lh),n.lq=wr(i("lq",e.lq)),n.el=i("el",e.el),n.fin=i("fin",e.fin),n.opt=i("opt",e.opt);let r=this.get("mv",t);n.mv=r?r[0]:0;let a=this.foot("fL",t),o=this.foot("fR",t);return n.ft=a?[...a,...o||e.ft.slice(5)]:o?[...e.ft.slice(0,5),...o]:e.ft.slice(),n.ftAnim=!!(a||o),this.def.rootFeet||(n.ft[2]-=n.mv,n.ft[7]-=n.mv),n}},vf=(s,t,e)=>{let n=At(Me([0,1,0],s*Gt),Me([1,0,0],-t*Gt));return At(n,Me([0,0,1],e*Gt))},xf=s=>({pel:s.pel,che:s.che,hed:s.hed||[0,0,0],w:s.w.slice(0,3),wq:gf(s.w[3],s.w[4],s.w[5]||0),lh:s.lh.slice(0,3),lq:vf(s.lh[3],s.lh[4],s.lh[5]||0),el:s.el||[0,0],fin:s.fin||[.35,.3],opt:s.opt,ft:[...mf(s.fL),...mf(s.fR)],mv:0}),mf=s=>{for(s=s.slice();s.length<5;)s.push(0);return s};var Fc={},f1=s=>Fc[s]??(Fc[s]=cf(s)),jo=class s{static async create(t,e={}){return new s(t,await f1(t),e)}constructor(t,e,{fade:n=!1}={}){let i=e.json;this.who=t,this.M=e,this.J=i,this.sk=new Jo(i),this.rig=new Es(t),this.dyn=new Ko(i,this.rig.D),this.grp=new An,this.meshes={},this.ix=Object.fromEntries(i.bones.map((l,c)=>[l.n,c])),this.nb=this.rig.n,this.P=i.bones.map(l=>l.r.slice()),this.Q=i.bones.map(()=>[0,0,0,1]),this.visor=0,this.t=Math.random()*10,this.blink=0,this.nextBlink=1.5,this.eye=[0,0],this.sac=[0,0],this.nextSac=.4,this.face={},this.u={crack:{value:0},flash:{value:0},flashC:{value:new Ct(1,1,1)},ember:{value:1},wEmber:{value:.25},fade:{value:1},glow:{value:0},headRot:{value:new Dt}};let r=l=>({uCrack:this.u.crack,uFlash:this.u.flash,uFlashC:this.u.flashC,uEmber:this.u.ember,uFade:this.u.fade,...l}),a=l=>{let c=i.bones[this.ix[l]].r;return{value:new se(c[0],c[1],c[2],i.eye.R)}},o={face:()=>Er("face",r({uPaint:{value:ff(t,i.face)},uHeadO:{value:new se(...i.headO,i.headS)},uAge:{value:0}})),hair:()=>Er("hair",r({uHairTip:{value:new Ct(...i.hairTip)},uTipY:{value:i.tipY}})),body:()=>Er("body",r({})),weapon:()=>Er("body",r({uEmber:this.u.wEmber,uCrack:{value:0}})),eyes:()=>uf({uEyeL:a("eyeL"),uEyeR:a("eyeR"),uIris:{value:new Ct(...i.iris||[.012,.13,.15])},uIris2:{value:new Ct(...i.iris2||[.09,.5,.42])},uIrisR:{value:i.eye.R*(i.irisK||.455)},uGlow:this.u.glow,uPupil:{value:.38},uHeadRot:this.u.headRot})};for(let l in e.geos){let c=o[l]();n&&l!=="eyes"&&(c.defines.DITHER=1);let h=new Qs(e.geos[l],c);h.bind(this.sk,new Bt),h.frustumCulled=!1,h.castShadow=l!=="eyes",h.receiveShadow=!0,h.matrixAutoUpdate=!1;let u=e.geos[l].userData;u.lod&&(h.onBeforeShadow=()=>{h.geometry.index=u.lod},h.onAfterShadow=()=>{h.geometry.index=h.coarse?u.lod:u.full}),this.grp.add(h),this.meshes[l]=h}this.mk=e.geos.face.userData.morphs,this.setMorph({}),this.lastRoot=null}setCoarse(t){for(let e of["hair","body","weapon"]){let n=this.meshes[e],i=n&&n.geometry.userData;i&&i.lod&&(n.coarse=t,n.geometry.index=t?i.lod:i.full)}}setMorph(t){let e=this.meshes.face.morphTargetInfluences;this.mk.forEach((n,i)=>{e[i]=t[n]??0})}apply(t,e,n,i,{face:r,visor:a=0,calm:o=0,floor:l=0,eyeW:c=1,snap:h=!1}={}){let u=Me([0,1,0],e.yaw),f=[e.x,e.y||0,e.z],d=Ee(u),m=n?St(d,Pt(n,f)):null;this.t+=i,h&&(this.rig.sw.L=this.rig.sw.R=null);let v=this.rig.full(t,m,Math.max(0,i*60)),g=this.P,p=this.Q;for(let q=0;q<this.nb;q++)g[q]=_t(f,St(u,v.P[q])),p[q]=At(u,v.Q[q]);let b=this.ix.wpn;g[b]=_t(f,St(u,v.W.p)),p[b]=At(u,v.W.q);let _=this.ix.head;if(this.ix.visor!==void 0){let q=this.ix.visor;this.visor=a,g[q]=_t(g[_],St(p[_],Pt(this.J.bones[q].r,this.J.bones[_].r))),p[q]=At(p[_],Me([1,0,0],-a*74*Gt))}for(let q of["eyeL","eyeR"]){let z=this.ix[q];g[z]=_t(g[_],St(p[_],Pt(this.J.bones[z].r,this.J.bones[_].r)))}let x=0,E=0;if(n&&c>0){let q=_t(g[_],St(p[_],[0,.08,.06])),z=St(Ee(p[_]),Pt(n,q));x=re(Math.atan2(z[0],z[2])/Gt,-26,26)*c,E=re(-Math.atan2(z[1],Math.hypot(z[0],z[2]))/Gt,-14,14)*c}this.nextSac-=i,this.nextSac<0&&(this.nextSac=.3+Math.random()*1.2,this.sac=[(Math.random()-.5)*3,(Math.random()-.5)*2]);let T=i>0?1-Math.exp(-i*28):0;h&&(this.eye=[x,E]),this.eye[0]+=(x+this.sac[0]-this.eye[0])*T,this.eye[1]+=(E+this.sac[1]-this.eye[1])*T;let R=At(p[_],ws(this.eye[0],this.eye[1],0));p[this.ix.eyeL]=p[this.ix.eyeR]=R;let C=St(R,[1,0,0]),S=St(R,[0,1,0]),y=St(R,[0,0,1]);this.u.headRot.value.set(C[0],S[0],y[0],C[1],S[1],y[1],C[2],S[2],y[2]),h&&this.dyn.reset(),this.dyn.step(g,p,i,l,o);for(let q=0;q<g.length;q++)this.sk.set(q,g[q],p[q]);this.nextBlink-=i,this.nextBlink<0&&(this.blink=1,this.nextBlink=1.8+Math.random()*3.2),this.blink=Math.max(0,this.blink-i*7.5);let I=this.blink>0?Math.sin(Math.min(1,this.blink)*Math.PI):0,P={shut:1,...r||{}},D=this.face,B=h?1:1-Math.exp(-i*16);for(let q of this.mk)D[q]=Qt(D[q]??(q==="shut"?1:0),P[q]??0,B);let V={...D},F=Math.max(I,P.blink??0);V.blinkL=Math.max(V.blinkL||0,F),V.blinkR=Math.max(V.blinkR||0,F),this.setMorph(V)}blade(){let t=this.ix.wpn,e=this.J.weapon;return[_t(this.P[t],St(this.Q[t],[0,e.base,0])),_t(this.P[t],St(this.Q[t],[0,e.tip,0]))]}bone(t){return this.P[this.ix[t]]}headPos(){let t=this.ix.head;return _t(this.P[t],St(this.Q[t],[0,this.rig.D.headO[1]-this.rig.D.head[1],0]))}};var d1=["pel","che","hed","w","lh","el","fin","opt","ft"],_f=(s,t,e)=>{let n={};for(let i of d1){let r=s[i],a=t[i];n[i]=r.map((o,l)=>{let c=a[l]-o;return(i==="pel"&&l===3||i==="ft"&&(l===3||l===8))&&(c=(c+180)%360,c<0&&(c+=360),c-=180),o+c*e})}return n.wq=Ue(s.wq,t.wq,e),n.lq=Ue(s.lq,t.lq,e),n},p1={high:{name:"高",px:2,ms:4,sh:2048,bloom:1,max:2560},mid:{name:"中",px:1.25,ms:4,sh:1536,bloom:1,max:1920},low:{name:"低",px:.85,ms:2,sh:1024,bloom:1,max:1280,coarse:1}},tl=class{constructor(t,e="high"){this.R=new Fo({canvas:t,antialias:!1,powerPreference:"high-performance",stencil:!1});let n=this.R;n.outputColorSpace=Wn,n.shadowMap.enabled=!0,n.shadowMap.type=Ga,n.info.autoReset=!1,this.scene=new ui,this.fc=new $o,this.cam=this.fc.cam;let i=this.sun=new ur(16777215,1);i.castShadow=!0;let r=i.shadow.camera;r.near=.1,r.far=16,i.shadow.bias=-6e-4,i.shadow.normalBias=.014,i.shadow.radius=2.4,this.scene.add(i,i.target),this.stage=new Wo(7.5),this.scene.add(this.stage.g),this.fx=new Zo(this.scene),this.chars=[],this.setQuality(e)}setQuality(t){this.q=t;let e=this.Q=p1[t];this.post&&(this.post.main.dispose(),this.post.b.flat().forEach(r=>r.dispose()));let n=this.post&&this.post.mOut.uniforms;if(this.post=new Ho(this.R,{samples:e.ms}),n)for(let r of["uBlack","uExp","uSat","uGrey"])this.post.mOut.uniforms[r].value=n[r].value;this.post.bloom=!!e.bloom,this.chars.forEach(r=>r.setCoarse(!!e.coarse));let i=this.sun.shadow;i.mapSize.set(e.sh,e.sh),i.map&&(i.map.dispose(),i.map=null),this.W=0,this.resize()}resize(t=innerWidth,e=innerHeight){let n=Math.min(devicePixelRatio||1,2)*Math.min(1,this.Q.px/Math.max(1,Math.min(devicePixelRatio||1,2)))*(this.Q.px<1?this.Q.px:1),i=Math.round(t*n),r=Math.round(e*n),a=this.Q.max;i>a&&(r=Math.round(r*a/i),i=a),i=Math.max(2,i),r=Math.max(2,r),!(i===this.W&&r===this.H)&&(this.W=i,this.H=r,this.R.setPixelRatio(1),this.R.setSize(i,r,!1),this.post.setSize(i,r),this.cam.aspect=t/e,this.cam.updateProjectionMatrix())}async addChar(t,e){let n=await jo.create(t);return this.chars[e]=n,n.setCoarse(!!this.Q.coarse),this.scene.add(n.grp),n}async warm(){let t=this.R;t.setRenderTarget(this.post.main);let e=[t.compileAsync(this.scene,this.cam)],n=this.post;for(let i of[n.mBright,n.mBlur,n.mOut]){let r=new ui;r.add(new fe(n.quad.geometry,i)),t.setRenderTarget(null),e.push(t.compileAsync(r,n.cam))}await Promise.all(e)}lights(t){let e=this.fc.az,n=(o,l,c,h)=>{let u=Math.cos(e),f=Math.sin(e),d=Math.hypot(o,l,c);h.set((o*u+c*f)/d,l/d,(-o*f+c*u)/d)};n(-.52,.74,.58,De.uKeyDir.value),n(.75,.35,-.72,De.uRimA.value),n(-.8,.45,-.6,De.uRimB.value);let i=this.sun;i.target.position.set(t[0],.9,t[1]),i.position.copy(i.target.position).addScaledVector(De.uKeyDir.value,8);let r=t[2]||2.2,a=i.shadow.camera;Math.abs(a.right-r)>.05&&(a.left=a.bottom=-r,a.right=a.top=r,a.updateProjectionMatrix())}render(t,e){De.uTime.value+=t,this.lights(e),this.stage.update(t,this.cam),this.fx.update(t),this.R.info.reset(),this.post.render(this.scene,this.cam)}};var m1={pel:[0,-.075,0,36,5,0],che:[-12,3,0],hed:[0,0,0],w:[-.17,1.07,.37,9,44,0],lh:[.29,1.06,.03,28,-48,20],el:[0,0],fin:[.34,.5],opt:[0,0,1,0],fR:[-.07,0,.24,6],fL:[.13,0,-.22,62,8]},ce=s=>({fR:[-.07,0,.24+s,6],fL:[.13,0,-.22+s,62,8]});var g1={idle:{len:128,loop:1,keys:[{f:0,st:1},{f:34,pel:[.006,-.082,.008,37,5.5,.6],che:[-13,1.2,-.5],w:[-.172,1.082,.372,8,46,0],lh:[.292,1.072,.034,28,-44,20]},{f:66,pel:[-.006,-.07,-.004,35.5,4.6,-.5],che:[-11,4.4,.5],w:[-.166,1.058,.378,11,42,4],lh:[.286,1.05,.028,30,-50,20]},{f:98,pel:[.004,-.08,.004,36.5,5.4,.2],che:[-12.6,2,-.2],w:[-.171,1.076,.366,8,45,0],lh:[.292,1.066,.034,27,-46,20]},{f:128,st:1}]},h1:{len:33,keys:[{f:0,st:1,mv:0},{f:6,pel:[-.02,-.095,-.05,2,5,-2],che:[-34,2,-4],w:[-.36,1.2,.02,-118,26,80],lh:[.2,1.18,.3,0,10,30],mv:0,fR:[-.07,0,.24,6]},{f:9,pel:[-.01,-.1,0,16,7,0],che:[-24,3,-2],w:[-.43,1.17,.2,-92,12,88],mv:.13,fR:[-.08,.05,.44,0,-8]},{f:12,pel:[0,-.115,.03,36,9,2],che:[0,4,2],w:[-.25,1.15,.49,-44,4,92],lh:[.36,1.12,.02,70,-10,20],mv:.27,fR:[-.09,0,.58,4],fL:[.13,0,-.22,62,22]},{f:14,w:[-.02,1.15,.57,14,2,92]},{f:16,pel:[0,-.115,.04,56,9,2],che:[16,5,3],w:[.19,1.14,.49,72,2,92],lh:[.42,1.1,-.16,110,-20,20],mv:.33},{f:20,pel:[0,-.105,.02,60,7,1],che:[24,4,2],w:[.33,1.14,.3,96,8,86],fL:[.13,.03,-.1,62,26]},{f:25,w:[.2,1.1,.34,80,30,40],pel:[0,-.09,0,50,6,0],che:[8,3,0],...ce(.33)},{f:33,st:1,...ce(.33),mv:.33}]},h2:{len:33,keys:[{f:0,pel:[0,-.1,0,58,7,0],che:[22,4,0],w:[.32,1.14,.3,95,9,80],lh:[.42,1.1,-.14,110,-20,20],mv:0,...ce(0)},{f:5,pel:[.01,-.105,-.02,62,5,2],che:[28,2,3],w:[.28,1.24,.24,106,24,-70],mv:.03,fL:[.13,0,-.22,62,10],fR:[-.07,.04,.32,6]},{f:10,pel:[0,-.12,.04,40,8,0],che:[2,5,0],w:[.14,1.19,.53,48,6,-90],mv:.24,fR:[-.08,0,.52,2]},{f:12,w:[-.16,1.18,.57,-6,2,-90]},{f:14,pel:[0,-.115,.05,14,8,-2],che:[-14,5,-3],w:[-.38,1.17,.43,-52,3,-88],lh:[.32,1.1,.18,20,0,30],mv:.3},{f:18,pel:[0,-.105,.02,4,6,-1],che:[-24,4,-2],w:[-.5,1.17,.2,-82,9,-80],fL:[.13,.03,-.05,60,20]},{f:24,w:[-.38,1.12,.27,-46,34,-36],pel:[0,-.09,0,22,5,0],che:[-16,3,0],...ce(.3)},{f:33,st:1,...ce(.3),mv:.3}]},v3:{len:45,keys:[{f:0,pel:[0,-.1,0,6,6,0],che:[-24,3,0],w:[-.49,1.17,.2,-80,12,-76],lh:[.3,1.1,.18,20,0,30],mv:0,...ce(0)},{f:7,pel:[0,-.13,0,22,2,0],che:[-14,-8,0],w:[-.26,1.66,-.04,-26,134,0],lh:[.16,1.3,.34,10,30,40],mv:.1,fR:[-.07,.03,.34,6]},{f:11,pel:[0,.055,.02,28,-4,0],che:[-8,-14,0],w:[-.17,1.84,.06,-4,122,0],lh:[.12,1.36,.42,0,30,40],mv:.3,fR:[-.07,.2,.52,4,18],fL:[.13,.05,-.08,50,40]},{f:15,pel:[0,-.07,.07,26,14,0],che:[-6,14,0],w:[-.1,1.5,.5,0,46,0],lh:[.26,1.18,.1,60,-20,30],mv:.5,fR:[-.07,0,.8,4],fL:[.13,0,.12,58,30]},{f:17,w:[-.07,1.1,.59,0,-4,0]},{f:19,pel:[0,-.21,.09,24,22,0],che:[-4,24,0],w:[-.05,.8,.52,0,-46,0],lh:[.36,1.06,-.18,130,0,30],mv:.54},{f:26,pel:[0,-.205,.08,24,22,0],che:[-4,22,0],w:[-.05,.78,.49,0,-50,0],fL:[.13,0,.12,58,30]},{f:36,pel:[0,-.11,.02,32,9,0],che:[-10,6,0],w:[-.14,1,.4,6,10,0],...ce(.54)},{f:45,st:1,...ce(.54),mv:.54}]},v1:{len:43,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.05,-.05,26,-3,0],che:[-10,-9,0],w:[-.21,1.66,0,-8,122,0],lh:[.18,1.28,.34,10,25,40],mv:0,fR:[-.07,.01,.26,6]},{f:13,pel:[0,-.03,0,28,-3,0],che:[-8,-12,0],w:[-.17,1.75,.1,0,116,0],lh:[.14,1.32,.4,0,25,40],mv:.12,fR:[-.07,.09,.42,4,-10]},{f:17,pel:[0,-.11,.05,28,12,0],che:[-6,12,0],w:[-.1,1.45,.5,0,40,0],lh:[.28,1.14,.06,70,-20,30],mv:.3,fR:[-.07,0,.6,4],fL:[.13,0,-.22,60,26]},{f:19,w:[-.08,1.07,.59,0,-6,0]},{f:21,pel:[0,-.17,.07,26,18,0],che:[-4,19,0],w:[-.06,.83,.52,0,-42,0],lh:[.38,1.08,-.16,120,-10,30],mv:.34},{f:26,pel:[0,-.165,.06,26,17,0],w:[-.06,.82,.5,0,-44,0]},{f:35,pel:[0,-.1,.02,33,8,0],che:[-11,6,0],w:[-.14,1,.4,6,14,0],...ce(.34)},{f:43,st:1,...ce(.34),mv:.34}]},v2:{len:42,keys:[{f:0,pel:[0,-.165,.06,26,17,0],che:[-4,18,0],w:[-.06,.82,.5,0,-44,60],lh:[.38,1.08,-.16,120,-10,30],mv:0,...ce(0)},{f:6,pel:[0,-.21,0,44,16,2],che:[10,16,4],w:[.1,.8,.3,50,-52,170],mv:.04},{f:11,pel:[0,-.17,.05,34,10,0],che:[0,10,0],w:[.02,.9,.52,14,-30,180],mv:.18,fR:[-.08,.03,.42,4]},{f:14,pel:[0,-.09,.05,28,2,0],che:[-6,0,0],w:[-.06,1.18,.6,0,6,180],mv:.28,fR:[-.08,0,.52,4]},{f:16,w:[-.1,1.48,.54,-4,48,180]},{f:18,pel:[0,0,.04,20,-6,0],che:[-12,-10,0],w:[-.17,1.66,.38,-10,80,178],lh:[.34,1,-.1,60,-50,30],mv:.32,fL:[.13,0,-.1,60,34]},{f:23,w:[-.25,1.68,.26,-30,92,165],pel:[0,-.01,.02,20,-6,0],che:[-12,-10,0]},{f:34,pel:[0,-.07,0,32,3,0],che:[-12,0,0],w:[-.18,1.22,.32,0,66,40],...ce(.32)},{f:42,st:1,...ce(.32),mv:.32}]},fh:{len:46,keys:[{f:0,st:1,mv:0},{f:8,pel:[-.02,-.13,-.05,-8,8,-3],che:[-38,4,-5],w:[-.36,1.1,-.06,-138,14,80],lh:[.12,1.2,.38,-10,10,30],mv:.08},{f:13,pel:[-.02,-.12,.02,0,10,-2],che:[-32,4,-4],w:[-.44,1.1,.06,-120,8,88],mv:.42,fR:[-.09,.09,.74,0,-10],fL:[.13,0,-.1,60,44]},{f:18,pel:[0,-.17,.05,32,11,2],che:[-2,5,2],w:[-.27,1.12,.5,-48,3,92],lh:[.38,1.12,0,80,-10,20],mv:.72,fR:[-.1,0,1.08,6],fL:[.13,0,.1,62,46]},{f:20,w:[-.02,1.13,.61,8,1,92]},{f:23,pel:[0,-.165,.06,64,10,3],che:[22,6,4],w:[.24,1.14,.46,86,2,92],lh:[.42,1.14,-.2,130,-10,20],mv:.8},{f:27,pel:[0,-.15,.04,70,8,2],che:[30,5,3],w:[.32,1.15,.24,134,10,90]},{f:36,pel:[0,-.1,0,52,6,0],che:[6,4,0],w:[.1,1.1,.36,60,32,30],...ce(.8)},{f:46,st:1,...ce(.8),mv:.8}]},fk:{len:44,keys:[{f:0,st:1,mv:0},{f:7,pel:[0,-.12,-.09,26,4,0],che:[-32,0,0],w:[-.3,1.21,-.04,1,5,60],lh:[.16,1.26,.34,0,16,30],mv:0},{f:12,pel:[0,-.14,.02,38,6,0],che:[-16,3,0],w:[-.2,1.27,.38,2,4,78],lh:[.36,1.26,-.1,120,10,30],mv:.3,fR:[-.07,.09,.72,4,-14]},{f:16,pel:[0,-.255,.05,50,10,0],che:[-14,8,0],w:[-.09,1.25,.64,0,2,90],lh:[.44,1.14,-.34,150,8,30],mv:.66,fR:[-.07,0,1.12,4],fL:[.13,0,-.16,66,20]},{f:21,pel:[0,-.265,.06,51,11,0],w:[-.08,1.24,.65,0,1,90],mv:.7},{f:26,pel:[0,-.24,.02,48,9,0],w:[-.13,1.2,.54,2,6,70],lh:[.4,1.2,-.24,120,-10,30]},{f:34,pel:[0,-.12,-.02,40,6,0],che:[-12,4,0],w:[-.17,1.08,.38,8,34,20],lh:[.32,1.12,-.04,50,-30,20],fL:[.13,.03,.3,62,20],fR:[-.07,0,1,6]},{f:44,st:1,...ce(.7),mv:.7}]},bh:{len:37,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,-.1,-.02,56,3,2],che:[20,2,2],w:[.22,1.24,.24,118,26,-70],mv:-.06,fL:[.13,.05,-.36,62]},{f:11,pel:[0,-.11,0,50,5,0],che:[10,3,0],w:[.24,1.2,.38,88,12,-90],mv:-.16,fL:[.13,0,-.46,62,6],fR:[-.07,.04,.14,6]},{f:15,pel:[0,-.115,.04,34,8,0],che:[-2,6,0],w:[.04,1.17,.57,26,4,-90],mv:-.2,fR:[-.07,0,.02,6]},{f:17,w:[-.17,1.16,.56,-24,2,-90]},{f:19,pel:[0,-.105,.03,14,7,0],che:[-16,5,0],w:[-.4,1.15,.4,-56,4,-88],lh:[.3,1.12,.2,10,0,30],mv:-.22},{f:23,w:[-.48,1.15,.22,-80,14,-70],che:[-22,4,0]},{f:37,st:1,...ce(-.22),mv:-.22}]},bk:{len:49,keys:[{f:0,st:1,mv:0},{f:9,pel:[0,-.27,-.04,62,18,4],che:[16,16,4],w:[.1,.82,.1,118,-34,160],lh:[.3,.92,.22,30,-20,20],mv:.02},{f:15,pel:[0,-.27,.02,52,16,2],che:[8,14,2],w:[.12,.7,.34,58,-44,178],mv:.16,fR:[-.08,.03,.42,4]},{f:20,pel:[0,-.1,.06,30,0,0],che:[-6,-2,0],w:[-.04,1.14,.61,2,2,182],mv:.36,fR:[-.08,0,.62,4],fL:[.13,0,-.1,60,30]},{f:22,w:[-.09,1.5,.54,-4,50,182]},{f:24,pel:[0,.05,.05,14,-9,0],che:[-16,-14,0],w:[-.17,1.7,.36,-12,84,178],lh:[.34,.92,-.14,60,-60,30],mv:.42,fL:[.13,.02,0,58,50],fR:[-.08,0,.62,4,18]},{f:30,pel:[0,.03,.04,14,-8,0],che:[-16,-13,0],w:[-.25,1.7,.24,-34,96,160]},{f:41,pel:[0,-.07,0,32,3,0],che:[-12,0,0],w:[-.18,1.22,.32,0,66,40],...ce(.42)},{f:49,st:1,...ce(.42),mv:.42}]},k1:{len:32,keys:[{f:0,st:1,mv:0},{f:6,pel:[-.03,-.05,.02,14,-2,2],che:[-4,6,-2],w:[-.28,1.14,.26,-14,62,0],lh:[.3,1.22,.24,10,40,30],mv:.06,fL:[.1,.4,.2,20,40]},{f:9,pel:[-.03,-.035,.03,-2,-9,2],che:[4,8,-2],fL:[.06,.7,.46,8,0],mv:.12},{f:12,pel:[-.03,-.03,.06,-12,-15,3],che:[10,8,-3],w:[-.34,1.12,.12,-30,58,0],lh:[.34,1.2,.06,40,20,30],mv:.18,fL:[.02,.98,1,0,-42],fR:[-.07,0,.24,-14]},{f:15,fL:[.02,.97,1.02,0,-40],pel:[-.03,-.03,.06,-12,-15,3]},{f:20,pel:[-.03,-.05,.03,4,-4,1],che:[0,5,0],fL:[.08,.46,.44,18,20],w:[-.26,1.12,.26,-12,56,0]},{f:27,fL:[.13,0,-.02,60,10],fR:[-.07,0,.3,0]},{f:32,st:1,...ce(.18),mv:.18}]},fl:{len:46,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.09,-.02,12,6,0],che:[-14,6,0],w:[-.36,1.16,.1,-60,40,20],lh:[.24,1.26,.3,0,40,30],mv:.1,fL:[.13,0,-.22,62,20],fR:[-.12,.02,.2,0,30]},{f:13,pel:[.02,-.03,.06,44,-8,-8],che:[-10,4,6],fR:[-.38,.72,.38,20,30],fL:[.1,.04,.1,92,18],mv:.36,w:[-.36,-.1,.2,-30,50,0],lh:[.24,.02,.26,-10,40,30],opt:[0,0,1,1]},{f:18,pel:[.04,-.01,.08,86,-4,-20],che:[-20,2,14],w:[-.42,-.06,.1,-50,40,0],lh:[.28,0,.22,-10,30,30],opt:[0,0,.9,1],mv:.58,fR:[-.12,1.2,1.36,66,26],fL:[.1,0,.24,130,12]},{f:21,fR:[.22,1.18,1.26,90,26],pel:[.04,-.01,.08,104,-4,-20]},{f:25,pel:[.02,-.05,.04,118,0,-8],che:[-26,3,6],fR:[.4,.62,.88,104,20],mv:.64,w:[-.38,-.1,.16,-40,44,0],lh:[.28,-.02,.22,0,20,30],opt:[0,0,.9,1]},{f:33,pel:[0,-.09,0,70,6,0],che:[-16,4,0],w:[-.24,1.1,.34,6,46,0],lh:[.3,1.1,.05,28,-20,20],opt:[0,0,1,0],fR:[0,0,.88,30,0],fL:[.13,0,.36,96,0]},{f:46,st:1,...ce(.64),mv:.64}]},rip:{len:40,keys:[{f:0,pel:[0,-.1,0,20,3,0],che:[-20,0,-2],w:[-.36,1.3,.32,-44,62,-30],lh:[.26,1.2,.2,20,10,30],mv:0,...ce(0)},{f:4,pel:[0,-.07,-.02,10,-4,-4],che:[-26,-8,-6],w:[-.33,1.6,.1,-46,104,30],lh:[.12,1.3,.38,-5,25,40],mv:.08,fR:[-.08,.05,.42,2]},{f:8,pel:[0,-.14,.05,26,10,0],che:[-6,8,0],w:[-.18,1.46,.5,-10,32,42],lh:[.3,1.16,.06,70,-10,30],mv:.36,fR:[-.09,0,.72,2],fL:[.13,0,-.1,60,34]},{f:10,w:[.02,1.15,.6,10,-8,50]},{f:12,pel:[0,-.2,.07,48,16,3],che:[14,14,4],w:[.2,.92,.47,42,-34,56],lh:[.4,1.1,-.18,120,0,30],mv:.5},{f:17,pel:[0,-.2,.06,52,15,3],che:[20,13,4],w:[.28,.88,.34,66,-40,56]},{f:30,pel:[0,-.1,0,42,6,0],che:[-2,4,0],w:[0,1.04,.38,30,20,20],...ce(.5)},{f:40,st:1,...ce(.5),mv:.5}]},sp1:{len:46,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.24,-.12,20,14,0],che:[-42,8,0],w:[-.32,.99,-.14,0,9,70],lh:[.12,1.02,.46,-10,14,40],mv:0},{f:13,pel:[0,-.25,-.13,18,14,0],che:[-46,8,0],w:[-.32,.98,-.19,0,9,72],mv:0},{f:17,pel:[0,-.24,.05,48,14,0],che:[-12,8,0],w:[-.1,1.24,.62,0,2,90],lh:[.44,1.14,-.36,150,4,30],mv:1,fR:[-.07,.04,1.36,4,-8],fL:[.13,.05,.7,66,40]},{f:20,mv:1.45,fR:[-.07,0,1.88,4],fL:[.13,0,.7,66,40]},{f:27,pel:[0,-.25,.05,50,12,0],w:[-.09,1.23,.63,0,1,90],mv:1.52},{f:46,st:1,...ce(1.52),mv:1.52}]},sp2:{len:64,keys:[{f:0,pel:[0,-.25,.05,50,12,0],che:[-12,8,0],w:[-.09,1.23,.63,0,1,90],lh:[.44,1.14,-.36,150,4,30],opt:[0,0,1,0],mv:0,...ce(0)},{f:5,pel:[0,-.2,0,60,12,2],che:[18,10,2],w:[.2,.98,.4,66,-24,-110],lh:[.42,1.12,-.2,120,-10,30],mv:0},{f:9,pel:[0,-.11,.02,30,0,0],che:[-4,0,0],w:[.02,1.24,.58,12,10,-130],mv:.1},{f:12,pel:[0,-.04,.02,4,-4,-2],che:[-22,-6,-2],w:[-.38,1.52,.34,-54,40,-110],lh:[.36,1.1,-.02,70,-20,30],mv:.14},{f:17,pel:[0,-.14,0,20,6,0],che:[-20,2,0],w:[-.36,.2,.16,-50,70,0],lh:[.2,.04,.3,-20,20,30],opt:[0,0,.4,1],mv:.16,fR:[-.05,.02,.36,40]},{f:24,pel:[0,.08,.02,200,0,0],che:[0,-4,0],w:[-.34,.3,.1,-34,96,0],lh:[.2,.06,.28,-20,20,30],opt:[0,0,0,1],mv:.3,fR:[.06,.2,.1,190,20],fL:[-.1,.12,.4,230,30]},{f:30,pel:[0,.12,.04,380,-8,0],che:[-8,-12,0],w:[-.18,.6,.1,-8,112,0],lh:[.12,.1,.36,0,20,30],opt:[0,0,.8,1],mv:.42,fR:[-.07,.14,.64,364,10],fL:[.13,.08,.14,410,40]},{f:34,pel:[0,-.12,.07,388,16,0],che:[-6,16,0],w:[-.1,1.36,.54,0,26,0],lh:[.3,1.14,0,80,-20,30],opt:[0,0,1,0],mv:.58,fR:[-.07,0,.9,364],fL:[.13,0,.26,420,34]},{f:36,pel:[0,-.24,.08,386,24,0],che:[-4,24,0],w:[-.06,.86,.54,0,-38,0],lh:[.38,1.02,-.18,130,0,30],mv:.62},{f:48,pel:[0,-.24,.07,386,24,0],che:[-4,22,0],w:[-.06,.8,.5,0,-46,0]},{f:64,st:1,pel:[0,-.075,0,396,5,0],fR:[-.07,0,.86,366],fL:[.13,0,.4,422,8],mv:.62}]},gd:{len:12,keys:[{f:0,pel:[0,-.12,-.05,38,2,0],che:[-14,4,0],w:[-.23,1.1,.34,58,47,10],lh:[.24,1.24,.27,6,42,70],fin:[.05,.4],opt:[0,0,1,0],mv:0},{f:12,pel:[0,-.12,-.05,38,2,0]}]},gh:{len:16,keys:[{f:0,pel:[0,-.13,-.07,38,2,0],che:[-14,4,0],w:[-.23,1.1,.32,58,47,10],lh:[.24,1.24,.25,6,42,70],fin:[.05,.4]},{f:3,pel:[0,-.17,-.16,40,-4,0],che:[-16,-4,0],w:[-.24,1.1,.2,62,56,10],lh:[.24,1.24,.17,6,46,70]},{f:16,pel:[0,-.12,-.05,38,2,0],che:[-14,4,0],w:[-.23,1.1,.34,58,47,10],lh:[.24,1.24,.27,6,42,70],fin:[.05,.4]}]},par:{len:22,keys:[{f:0,st:1},{f:2,pel:[0,-.09,0,44,2,0],che:[4,0,2],w:[.02,1.26,.38,74,50,-50],lh:[.3,1.14,-.06,60,-20,20]},{f:6,pel:[0,-.1,.05,26,2,0],che:[-12,0,-2],w:[-.24,1.32,.44,-10,66,-60],lh:[.38,1.1,-.16,110,-10,20]},{f:10,w:[-.36,1.28,.32,-46,62,-60],che:[-20,0,-3]},{f:22,st:1}]},pok:{len:26,keys:[{f:0,pel:[0,-.1,.05,26,2,0],che:[-14,0,-2],w:[-.28,1.32,.42,-20,66,-60],lh:[.38,1.1,-.16,110,-10,20]},{f:5,pel:[0,-.12,.05,22,0,0],che:[-22,-3,-4],w:[-.44,1.36,.18,-80,56,-60],lh:[.42,1.08,-.2,120,-10,20]},{f:26,st:1}]},hH:{len:26,keys:[{f:0,st:1,mv:0},{f:3,pel:[0,-.07,-.06,30,-10,2],che:[-22,-18,-4],hed:[-16,-20,-8],w:[-.32,1.02,.24,-36,40,0],lh:[.42,1.12,.1,60,-10,20],opt:[0,0,.2,0],mv:-.08},{f:9,pel:[0,-.1,-.08,28,-7,1],che:[-20,-12,-3],hed:[-8,-8,-4],w:[-.34,.98,.2,-40,26,0],mv:-.24,fL:[.14,.02,-.4,60,10]},{f:16,pel:[0,-.11,-.03,32,6,0],che:[-12,6,0],hed:[0,4,0],opt:[0,0,.8,0],mv:-.3,fL:[.13,0,-.52,62,8],fR:[-.07,.02,.06,6]},{f:26,st:1,...ce(-.3),mv:-.3}]},hM:{len:28,keys:[{f:0,st:1,mv:0},{f:4,pel:[0,-.11,-.16,34,24,0],che:[-8,26,2],hed:[0,14,0],w:[-.24,.94,.34,-10,20,0],lh:[.14,1.02,.18,-40,0,40],opt:[0,0,.2,0],mv:-.1},{f:11,pel:[0,-.15,-.15,34,22,0],che:[-8,24,2],hed:[0,6,0],w:[-.24,.92,.32,-10,16,0],mv:-.28,fL:[.13,.02,-.4,62,12]},{f:18,pel:[0,-.11,-.06,36,10,0],che:[-12,8,0],opt:[0,0,.9,0],mv:-.32,fL:[.13,0,-.54,62,8],fR:[-.07,.01,.02,6]},{f:28,st:1,...ce(-.32),mv:-.32}]},st:{len:48,keys:[{f:0,st:1,mv:0},{f:5,pel:[0,-.04,-.1,6,-14,-4],che:[-30,-16,-6],hed:[-10,-6,0],w:[-.52,1.44,-.06,-122,48,0],lh:[.46,1.34,.12,70,20,20],opt:[0,0,.5,0],mv:-.12,fL:[.15,.04,-.4,60]},{f:14,pel:[0,-.14,-.1,14,-5,-2],che:[-26,-8,-4],w:[-.54,1.1,-.06,-128,6,0],lh:[.44,1.14,.1,60,-10,20],mv:-.42,fL:[.15,0,-.66,60,6],fR:[-.09,.03,0,6]},{f:30,pel:[0,-.16,-.04,24,10,0],che:[-18,10,0],w:[-.4,.92,.14,-76,-18,0],lh:[.3,.98,.16,20,-40,20],opt:[0,0,.9,0],mv:-.48,fR:[-.07,0,-.24,6],fL:[.13,0,-.7,62,8]},{f:48,st:1,...ce(-.48),mv:-.48}]},crush:{len:76,keys:[{f:0,st:1,mv:0},{f:5,pel:[0,-.1,-.12,14,-14,-4],che:[-24,-20,-6],hed:[-6,-14,0],w:[-.5,1.34,-.04,-110,40,0],lh:[.46,1.3,.12,70,20,20],opt:[0,0,.3,0],mv:-.14},{f:18,pel:[0,-.4,-.1,28,14,0],che:[-10,22,0],hed:[0,14,0],w:[-.36,.76,.24,-30,-34,0],lh:[.22,.88,.26,10,-30,30],mv:-.36,fL:[.15,0,-.62,56,44],fR:[-.09,0,.06,6]},{f:46,pel:[0,-.42,-.08,28,18,0],che:[-10,26,0],hed:[0,6,0],opt:[0,0,.4,0],w:[-.36,.74,.26,-30,-36,0],lh:[.22,.86,.28,10,-30,30]},{f:76,st:1,...ce(-.36),mv:-.36}]},kd:{len:46,rootFeet:1,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,.1,-.06,24,-28,0],che:[-14,-10,0],hed:[0,24,0],w:[-.46,.1,.18,-60,30,0],lh:[.42,.12,.22,50,10,20],opt:[0,0,0,1],mv:-.26,fR:[-.12,.26,.44,0,-30],fL:[.15,.2,.3,20,-20]},{f:16,pel:[0,-.32,-.1,14,-62,0],che:[-6,6,0],hed:[0,30,0],fR:[-.14,.34,.62,-4,-50],fL:[.16,.24,.6,14,-46],mv:-.86,w:[-.5,.1,.1,-80,20,0]},{f:23,pel:[0,-.815,-.08,8,-84,0],che:[0,0,0],hed:[0,14,0],w:[-.5,.12,-.03,-84,10,0],lh:[.48,.14,-.02,80,10,20],fR:[-.14,.22,.62,-6,-40],fL:[.15,.12,.64,10,-60],mv:-1.16},{f:28,pel:[0,-.79,-.08,8,-82,0],che:[0,6,0],fR:[-.13,.05,.52,-6,4],mv:-1.26},{f:46,pel:[0,-.82,-.08,8,-85,0],che:[0,1,0],hed:[6,8,0],w:[-.46,.1,-.04,-58,4,0],lh:[.46,.1,-.04,84,4,20],fR:[-.13,0,.46,-6,0],fL:[.17,.08,.7,16,-72],mv:-1.3}]},dn:{len:30,rootFeet:1,keys:[{f:0,pel:[0,-.82,-.08,8,-85,0],che:[0,1,0],hed:[6,8,0],w:[-.46,.1,-.04,-58,4,0],lh:[.46,.1,-.04,84,4,20],opt:[0,0,0,1],fR:[-.13,0,.46,-6,0],fL:[.17,.08,.7,16,-72]},{f:30,che:[0,2.4,0],pel:[0,-.82,-.08,8,-85,0]}]},up:{len:38,rootFeet:1,keys:[{f:0,pel:[0,-.82,-.08,8,-85,0],che:[0,1,0],hed:[6,8,0],w:[-.46,.1,-.04,-58,4,0],lh:[.46,.1,-.04,84,4,20],opt:[0,0,0,1],fR:[-.13,0,.46,-6,0],fL:[.17,.08,.7,16,-72]},{f:10,pel:[.05,-.74,-.06,40,-40,10],che:[10,26,4],hed:[0,10,0],opt:[0,0,.4,1],w:[-.4,.04,.16,-30,10,0],fL:[.16,.02,.34,40,0],lh:[.36,0,-.16,110,-30,20]},{f:20,pel:[.02,-.46,0,44,20,4],che:[0,20,0],w:[-.3,.8,.34,0,20,0],lh:[.3,.66,.16,40,-40,20],opt:[0,0,1,0],fR:[-.08,0,.26,6],fL:[.14,0,-.1,62,40]},{f:38,st:1}]},win:{len:150,keys:[{f:0,st:1},{f:22,pel:[0,-.02,0,20,0,0],che:[-6,0,0],w:[-.36,1.16,.18,-70,10,0],lh:[.26,.98,.06,10,-70,10],opt:[0,0,1,0]},{f:34,w:[-.42,.98,.16,-80,-46,0],pel:[0,-.015,0,14,1,0],che:[-4,1,0]},{f:70,pel:[.01,-.012,0,8,1,1],che:[-2,2,-1],w:[-.3,.9,.1,-34,-62,0],lh:[.04,1.24,.2,-60,34,60],fin:[.35,.1],fR:[-.09,0,.12,-4],fL:[.1,0,-.06,26,0],hed:[0,4,3]},{f:150,pel:[.012,-.01,0,8,.5,1],che:[-2,0,-1],hed:[0,2,4],w:[-.3,.9,.1,-34,-62,0],lh:[.035,1.25,.2,-60,36,60],fR:[-.09,0,.12,-4],fL:[.1,0,-.06,26,0]}]},lose:{len:150,keys:[{f:0,st:1},{f:16,pel:[0,-.3,-.06,26,20,0],che:[-8,22,0],hed:[0,20,0],w:[-.32,.7,.34,-10,-30,0],lh:[.24,.82,.22,0,-60,20],opt:[0,0,0,0],fL:[.13,0,-.3,50,40]},{f:34,pel:[0,-.47,-.04,24,10,0],che:[-8,24,0],hed:[0,18,0],w:[-.27,.66,.3,-16,-40,0],lh:[.18,.72,.28,0,-35,30],fL:[.13,0,-.36,40,62],fR:[-.09,0,.18,4],opt:[0,0,0,0]},{f:90,pel:[0,-.48,-.04,24,10,0],che:[-8,20,0],hed:[0,4,0],opt:[0,0,.35,0],w:[-.27,.66,.3,-16,-41,0],fL:[.13,0,-.36,40,62],fR:[-.09,0,.18,4]},{f:150,pel:[0,-.48,-.04,24,10,0],che:[-8,21,0],opt:[0,0,.55,0],w:[-.27,.66,.3,-16,-41,0],fL:[.13,0,-.36,40,62],fR:[-.09,0,.18,4]}]},intro:{len:150,keys:[{f:0,pel:[0,-.012,0,6,1,0],che:[0,2,0],hed:[0,16,2],w:[-.28,.92,.08,-24,-64,0],lh:[.05,1.23,.2,-60,30,60],opt:[0,0,0,0],fR:[-.09,0,.1,-4],fL:[.1,0,-.04,24,0]},{f:50,hed:[0,2,1],opt:[0,0,1,0],pel:[0,-.01,0,6,0,0],w:[-.28,.92,.08,-24,-64,0],lh:[.05,1.23,.2,-60,30,60],che:[0,0,0]},{f:96,pel:[0,-.012,0,8,1,0],che:[-2,0,0],w:[-.3,.93,.1,-28,-60,0],fR:[-.09,0,.1,-4],fL:[.1,0,-.04,24,0],lh:[.09,1.2,.2,-50,24,60]},{f:110,pel:[0,-.05,0,14,2,0],che:[-20,0,0],w:[-.48,1.16,.2,-78,14,10],lh:[.24,1.14,.14,0,0,30],fR:[-.08,.03,.18,0]},{f:120,pel:[0,-.09,0,38,5,0],che:[-6,3,0],w:[-.1,1.12,.46,24,20,40],fR:[-.07,0,.24,6],fL:[.13,.02,-.16,50]},{f:134,st:1},{f:150,st:1}]}},v1={pel:[0,-.1,-.02,-34,7,0],che:[8,4,0],hed:[0,0,0],w:[-.3,1.1,-.04,11,23,0],lh:[.3,1.2,.3,0,0,0],el:[0,0],fin:[1,0],opt:[1,.62,1,0],fL:[.16,0,.32,10],fR:[-.21,0,-.32,-56,4]},Pn=s=>({fL:[.16,0,.32+s,10],fR:[-.21,0,-.32+s,-56,4]}),x1={idle:{len:190,loop:1,keys:[{f:0,st:1},{f:52,pel:[.004,-.112,-.024,-34,8,.6],che:[8,1.5,-.6],w:[-.305,1.108,-.045,10,24.5,0]},{f:100,pel:[-.012,-.098,-.012,-33,7,-.8],che:[7,5.6,.8],w:[-.295,1.088,-.035,13,21,0]},{f:146,pel:[.006,-.108,-.022,-34,7.6,.3],che:[8,2.4,-.2],w:[-.302,1.104,-.043,10,24,0]},{f:190,st:1}]},h1:{len:62,keys:[{f:0,st:1,mv:0},{f:11,pel:[-.03,-.12,-.08,-72,8,-3],che:[-26,2,-4],w:[-.44,1.18,-.26,-122,26,88],opt:[1,.6,1,0],mv:-.03},{f:18,pel:[-.03,-.13,-.09,-76,8,-3],che:[-30,2,-4],w:[-.46,1.17,-.3,-128,24,90],mv:-.03,fL:[.16,0,.32,6]},{f:22,pel:[-.01,-.13,0,-50,9,-1],che:[-20,3,-2],w:[-.46,1.16,-.08,-98,10,92],opt:[1,.55,1,0],mv:.18,fL:[.17,.06,.6,8,-8]},{f:25,pel:[0,-.15,.03,-14,11,1],che:[-6,4,1],w:[-.38,1.16,.18,-58,2,92],opt:[1,.48,1,0],mv:.32,fL:[.17,0,.74,10],fR:[-.21,0,-.32,-50,20]},{f:28,w:[-.12,1.16,.34,2,-1,92],pel:[0,-.15,.04,14,11,2],che:[8,5,2],mv:.38},{f:31,pel:[0,-.145,.04,40,10,3],che:[20,5,3],w:[.14,1.16,.3,64,0,92],opt:[1,.46,1,0],mv:.42},{f:38,pel:[0,-.13,.02,54,9,2],che:[30,5,2],w:[.24,1.18,.12,118,8,92],fR:[-.18,0,-.1,-20,34]},{f:46,pel:[0,-.12,0,40,8,1],che:[22,5,1],w:[.14,1.16,.14,98,18,70]},{f:62,st:1,...Pn(.42),mv:.42}]},h2:{len:66,keys:[{f:0,pel:[0,-.13,.02,54,9,2],che:[30,5,2],w:[.24,1.18,.12,118,8,60],opt:[1,.46,1,0],mv:0,fL:[.16,0,.32,10],fR:[-.18,0,-.1,-20,34]},{f:10,pel:[.02,-.15,-.04,62,10,3],che:[34,4,4],w:[.22,1.12,.02,134,2,-88],mv:0,fR:[-.21,0,-.18,-20,20]},{f:17,pel:[.01,-.15,0,48,10,1],che:[22,5,1],w:[.2,1.12,.16,100,-2,-90],mv:.1,fR:[-.2,.06,.3,-10,0]},{f:21,pel:[0,-.16,.03,18,11,0],che:[6,5,0],w:[.1,1.13,.34,48,-3,-90],opt:[1,.5,1,0],mv:.36,fR:[-.22,0,.66,-14]},{f:24,w:[-.1,1.14,.38,-8,-2,-90],pel:[0,-.16,.04,-8,11,-1],che:[-8,5,-1]},{f:27,pel:[0,-.15,.04,-30,10,-2],che:[-20,5,-2],w:[-.36,1.15,.24,-68,0,-90],mv:.46},{f:35,pel:[0,-.14,.02,-44,9,-2],che:[-28,5,-2],w:[-.44,1.18,0,-116,10,-88],opt:[1,.58,1,0],fL:[.16,0,.34,30,30]},{f:46,pel:[0,-.12,0,-40,8,0],che:[-14,5,0],w:[-.4,1.16,-.02,-60,20,-40],fL:[.16,.05,.62,16]},{f:66,st:1,...Pn(.46),mv:.46}]},v1:{len:78,keys:[{f:0,st:1,mv:0},{f:12,pel:[0,-.06,-.1,-46,-2,0],che:[4,-8,0],w:[-.3,1.52,-.12,-14,74,0],opt:[1,.58,1,0],mv:-.04},{f:22,pel:[0,-.03,-.12,-40,-9,0],che:[6,-14,0],w:[-.2,1.86,-.12,-4,116,0],opt:[1,.52,1,0],mv:-.04,fL:[.16,0,.32,8,-6]},{f:27,pel:[0,-.02,-.08,-34,-9,0],che:[6,-15,0],w:[-.17,1.9,-.06,0,120,0],mv:.06,fL:[.16,.1,.5,6,-10]},{f:32,pel:[0,-.13,.04,-16,12,0],che:[6,12,0],w:[-.12,1.66,.36,0,46,0],opt:[1,.46,1,0],mv:.4,fL:[.16,0,.8,6],fR:[-.21,0,-.3,-46,28]},{f:34,w:[-.1,1.32,.46,0,2,0]},{f:36,pel:[0,-.27,.07,-12,24,0],che:[6,26,0],w:[-.09,.98,.44,0,-34,0],mv:.48},{f:52,pel:[0,-.265,.06,-12,24,0],che:[6,25,0],w:[-.09,.98,.43,0,-33.5,0]},{f:64,pel:[0,-.16,.02,-26,12,0],che:[8,10,0],w:[-.22,1.06,.12,6,2,0],opt:[1,.56,1,0],fR:[-.21,.02,.02,-54,10]},{f:78,st:1,...Pn(.48),mv:.48}]},t1:{len:52,keys:[{f:0,st:1,mv:0},{f:10,pel:[-.02,-.14,-.14,-58,6,0],che:[2,2,0],w:[-.32,1.2,-.42,5,8,0],opt:[1,.66,1,0],mv:-.04},{f:16,pel:[-.02,-.14,-.14,-58,6,0],w:[-.32,1.2,-.44,5,7,0],mv:-.02,fL:[.16,.05,.46,8,-8]},{f:21,pel:[0,-.17,.05,-22,12,0],che:[16,6,0],w:[-.16,1.26,.22,2,3,0],opt:[1,.44,1,0],mv:.44,fL:[.16,0,.86,8],fR:[-.21,0,-.26,-50,26]},{f:25,pel:[0,-.18,.06,-18,13,0],w:[-.14,1.26,.27,2,2,0],mv:.5},{f:32,w:[-.2,1.22,.06,4,8,0],pel:[0,-.15,.02,-26,10,0],che:[12,5,0]},{f:40,fR:[-.21,.03,.02,-56,6]},{f:52,st:1,...Pn(.5),mv:.5}]},bt:{len:38,keys:[{f:0,st:1,mv:0},{f:8,pel:[0,-.1,-.06,-50,4,0],che:[-6,2,0],w:[-.36,1.06,.1,60,66,0],opt:[1,.54,1,0],mv:.04,fL:[.16,.04,.44,10]},{f:13,pel:[0,-.11,.05,-4,10,0],che:[12,8,0],w:[.03,1.33,.44,166,24,0],opt:[1,.44,1,0],mv:.26,fR:[-.21,0,-.3,-40,26],fL:[.16,0,.58,10]},{f:17,w:[.04,1.33,.47,170,20,0],mv:.32},{f:24,pel:[0,-.11,0,-18,8,0],che:[10,6,0],w:[-.24,1.2,.2,90,62,0]},{f:38,st:1,...Pn(.32),mv:.32}]},k1:{len:46,keys:[{f:0,st:1,mv:0},{f:9,pel:[.04,-.06,.02,-8,-2,-2],che:[0,4,2],w:[-.34,1.16,-.08,20,48,0],opt:[1,.56,1,0],fR:[-.14,.52,.16,-10,30],mv:.04},{f:13,pel:[.04,-.05,.04,4,-10,-3],che:[-4,6,2],fR:[-.1,.92,.56,-4,-10],mv:.1},{f:16,pel:[.04,-.05,.08,14,-15,-3],che:[-10,8,2],w:[-.38,1.12,-.1,14,50,0],fR:[-.06,1.08,1.16,0,-38],fL:[.16,0,.32,20],mv:.18},{f:19,fR:[-.06,1.07,1.18,0,-36]},{f:27,pel:[.02,-.12,.06,4,8,0],che:[-4,5,0],fR:[-.18,.02,.5,-20,0],mv:.3},{f:34,fR:[-.21,0,.44,-40,4],fL:[.16,.05,.44,14]},{f:46,st:1,...Pn(.3),mv:.3}]},big:{len:118,keys:[{f:0,st:1,mv:0},{f:12,pel:[0,-.04,-.03,-20,-4,0],che:[6,-4,0],w:[-.3,1.22,.16,0,86,0],opt:[1,.4,1,0],mv:0},{f:18,pel:[0,-.1,-.02,-18,4,0],che:[6,4,0],w:[-.3,.9,.17,0,88,0],mv:0},{f:30,pel:[0,-.09,-.02,-18,3,0],che:[6,-4,0],hed:[0,-6,0],w:[-.3,.91,.17,0,88,0],mv:0},{f:42,pel:[0,-.02,-.14,-44,-10,0],che:[2,-16,0],hed:[0,0,0],w:[-.22,1.86,-.18,-6,122,0],opt:[1,.5,1,0],mv:-.06,fL:[.16,.02,.3,8,-6]},{f:50,pel:[0,-.01,-.14,-42,-11,0],che:[2,-18,0],w:[-.2,1.92,-.14,-2,126,0],mv:0,fL:[.16,.16,.56,6,-14]},{f:56,pel:[0,-.12,.05,-14,14,0],che:[6,14,0],w:[-.12,1.66,.38,0,44,0],opt:[1,.44,1,0],mv:.62,fL:[.16,0,1.06,6],fR:[-.21,0,0,-46,30]},{f:58,w:[-.1,1.3,.47,0,0,0]},{f:60,pel:[0,-.32,.08,-10,28,0],che:[6,30,0],w:[-.09,.96,.44,0,-36,0],mv:.72},{f:86,pel:[0,-.31,.07,-10,28,0],che:[6,28,0],w:[-.09,.96,.43,0,-35.5,0]},{f:102,pel:[0,-.17,.02,-26,12,0],che:[8,10,0],w:[-.22,1.06,.12,6,2,0],opt:[1,.56,1,0],fR:[-.21,.02,.3,-54,10]},{f:118,st:1,...Pn(.72),mv:.72}]},gd:{len:12,keys:[{f:0,pel:[0,-.13,-.07,-30,5,0],che:[12,4,0],w:[-.34,1.12,.24,62,44,0],opt:[1,.66,1,0],mv:0},{f:12,pel:[0,-.13,-.07,-30,5,0]}]},gh:{len:18,keys:[{f:0,pel:[0,-.14,-.09,-30,5,0],che:[12,4,0],w:[-.34,1.12,.22,62,44,0],opt:[1,.66,1,0]},{f:3,pel:[0,-.17,-.14,-32,0,0],che:[10,0,0],w:[-.34,1.12,.13,64,48,0]},{f:18,pel:[0,-.13,-.07,-30,5,0],che:[12,4,0],w:[-.34,1.12,.24,62,44,0]}]},par:{len:26,keys:[{f:0,st:1},{f:3,pel:[0,-.12,-.02,-40,4,0],che:[-6,2,0],w:[-.42,1.1,.1,-20,56,0],opt:[1,.62,1,0]},{f:8,pel:[0,-.13,.03,-12,6,0],che:[18,4,0],w:[-.2,1.16,.32,62,52,0]},{f:26,st:1}]},pok:{len:28,keys:[{f:0,pel:[0,-.13,.03,-12,6,0],che:[18,4,0],w:[-.2,1.16,.32,62,52,0]},{f:6,pel:[0,-.13,.03,-4,5,0],che:[24,3,0],w:[-.12,1.18,.3,92,40,0]},{f:28,st:1}]},hH:{len:28,keys:[{f:0,st:1,mv:0},{f:3,pel:[0,-.1,-.07,-38,-3,1],che:[0,-9,3],hed:[10,-10,6],w:[-.36,1.1,-.1,18,32,0],opt:[1,.6,.3,0],mv:-.05},{f:10,pel:[0,-.12,-.07,-38,0,1],che:[2,-4,2],hed:[4,-2,3],opt:[1,.62,.7,0],mv:-.16,fR:[-.21,.02,-.44,-56]},{f:28,st:1,...Pn(-.18),mv:-.18}]},hM:{len:30,keys:[{f:0,st:1,mv:0},{f:4,pel:[0,-.14,-.12,-34,16,0],che:[8,16,0],hed:[0,10,0],w:[-.32,1.02,-.06,14,14,0],opt:[1,.6,.4,0],mv:-.06},{f:12,pel:[0,-.15,-.1,-34,13,0],che:[8,12,0],mv:-.16,fR:[-.21,.02,-.44,-56],opt:[1,.62,.8,0]},{f:30,st:1,...Pn(-.2),mv:-.2}]},st:{len:56,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,-.05,-.12,-62,-10,4],che:[-24,-12,4],hed:[8,-8,0],w:[-.46,1.44,-.24,-74,66,0],opt:[1,.52,.5,0],mv:-.1,fR:[-.22,.05,-.48,-56]},{f:16,pel:[0,-.16,-.12,-58,-3,2],che:[-22,-4,2],w:[-.5,1.18,-.26,-96,34,0],mv:-.32,fR:[-.22,0,-.7,-58],fL:[.16,.03,.12,8]},{f:34,pel:[0,-.17,-.06,-46,12,0],che:[-8,12,0],w:[-.42,1.04,-.14,-50,4,0],opt:[1,.58,.9,0],mv:-.36,fL:[.16,0,-.04,10]},{f:56,st:1,...Pn(-.36),mv:-.36}]},crush:{len:84,keys:[{f:0,st:1,mv:0},{f:6,pel:[0,-.06,-.12,-56,-12,4],che:[-18,-16,4],hed:[6,-14,0],w:[-.46,1.4,-.22,-70,60,0],opt:[1,.52,.3,0],mv:-.1},{f:22,pel:[0,-.46,-.08,-30,12,0],che:[4,22,0],hed:[0,18,0],w:[-.3,.98,.26,0,80,0],opt:[1,.36,0,0],mv:-.24,fR:[-.21,0,-.52,-40,48],fL:[.17,0,.12,8]},{f:54,pel:[0,-.47,-.08,-30,14,0],che:[4,25,0],hed:[0,14,0],w:[-.3,.97,.26,0,81,0],opt:[1,.36,.2,0]},{f:84,st:1,...Pn(-.24),mv:-.24}]},kd:{len:50,rootFeet:1,keys:[{f:0,st:1,mv:0},{f:7,pel:[0,.02,-.06,-26,-24,0],che:[0,-8,0],hed:[0,22,0],w:[-.36,-.04,.26,60,20,0],opt:[1,.5,0,1],mv:-.18,fL:[.18,.16,.5,6,-26],fR:[-.2,.1,.2,-30,-10]},{f:17,pel:[0,-.4,-.1,-14,-58,0],che:[0,6,0],fL:[.19,.3,.76,8,-46],fR:[-.18,.2,.66,-16,-30],mv:-.62},{f:25,pel:[0,-.95,-.1,-6,-83,0],che:[0,0,0],hed:[0,12,0],w:[-.36,-.06,.24,66,6,0],fL:[.18,.18,.8,8,-50],fR:[-.17,.1,.74,-10,-50],mv:-.9},{f:31,pel:[0,-.93,-.1,-6,-81,0],che:[0,4,0],mv:-.98,fR:[-.18,.02,.58,-8,0]},{f:50,pel:[0,-.955,-.1,-6,-84,0],che:[0,1,0],hed:[-6,8,0],w:[-.36,-.06,.23,68,4,0],fL:[.2,.09,.88,14,-74],fR:[-.18,0,.54,-8,0],mv:-1.02}]},dn:{len:40,rootFeet:1,keys:[{f:0,pel:[0,-.955,-.1,-6,-84,0],che:[0,1,0],hed:[-6,8,0],w:[-.36,-.06,.23,68,4,0],opt:[1,.5,0,1],fL:[.2,.09,.88,14,-74],fR:[-.18,0,.54,-8,0]},{f:40,che:[0,2.5,0],pel:[0,-.955,-.1,-6,-84,0]}]},up:{len:52,rootFeet:1,keys:[{f:0,pel:[0,-.955,-.1,-6,-84,0],che:[0,1,0],hed:[-6,8,0],w:[-.36,-.06,.23,68,4,0],opt:[1,.5,0,1],fL:[.2,.09,.88,14,-74],fR:[-.18,0,.54,-8,0]},{f:16,pel:[-.04,-.8,-.06,-30,-36,-8],che:[-8,30,-4],w:[-.36,.02,.26,40,30,0],opt:[1,.46,.4,1],fL:[.19,0,.42,10,0],fR:[-.18,0,.36,-30,0]},{f:30,pel:[0,-.46,0,-30,22,0],che:[4,20,0],w:[-.3,1,.24,0,76,0],opt:[1,.4,1,0],fL:[.16,0,.32,10],fR:[-.21,0,-.2,-50,46]},{f:52,st:1}]},win:{len:170,keys:[{f:0,st:1},{f:34,pel:[0,-.04,0,-16,2,0],che:[4,0,0],w:[-.36,1.12,.2,0,86,0],opt:[1,.26,1,0],fL:[.15,0,.16,12],fR:[-.17,0,-.1,-22,0]},{f:46,w:[-.36,.84,.21,0,88,0],pel:[0,-.05,0,-14,3,0]},{f:100,pel:[0,-.045,0,-14,3,0],che:[4,4,0],hed:[0,6,9],w:[-.36,.84,.21,0,88,0],fL:[.15,0,.16,12],fR:[-.17,0,-.1,-22,0]},{f:170,pel:[0,-.045,0,-14,3,0],che:[4,2,0],hed:[0,8,13],w:[-.36,.84,.21,0,88,0]}]},lose:{len:170,keys:[{f:0,st:1},{f:18,pel:[0,-.22,-.06,-30,14,0],che:[6,18,0],hed:[0,18,0],w:[-.26,1.1,.28,0,74,0],opt:[1,.24,0,0]},{f:36,pel:[0,-.52,-.06,-24,8,0],che:[6,20,0],hed:[0,20,0],w:[-.34,.9,.3,0,84,0],opt:[1,.17,0,0],fR:[-.2,0,-.42,-26,62],fL:[.17,0,.24,8]},{f:96,pel:[0,-.53,-.06,-24,8,0],che:[6,16,0],hed:[0,14,0],w:[-.34,.89,.3,0,84,0],opt:[1,.17,.1,0]},{f:130,hed:[0,-4,5],opt:[1,.17,1,0],che:[6,8,0],pel:[0,-.53,-.06,-24,6,0]},{f:170,hed:[0,-5,6],che:[6,9,0],w:[-.34,.89,.3,0,84,0],fR:[-.2,0,-.42,-26,62],fL:[.17,0,.24,8]}]},intro:{len:190,keys:[{f:0,pel:[0,-.04,0,-10,2,0],che:[2,4,0],hed:[0,12,0],w:[-.36,.86,.22,0,88,0],opt:[1,.3,0,0],fL:[.15,0,.14,12],fR:[-.17,0,-.08,-20,0]},{f:60,pel:[0,-.038,0,-10,2,0],che:[2,1,0],hed:[0,0,4],opt:[1,.3,1,0],w:[-.36,.86,.22,0,88,0]},{f:104,hed:[0,0,0],pel:[0,-.04,0,-12,2,0],che:[2,2,0],w:[-.36,.86,.22,0,88,0],fL:[.15,0,.14,12],fR:[-.17,0,-.08,-20,0]},{f:122,w:[-.38,1.24,.1,-10,74,0],opt:[1,.44,1,0],pel:[0,-.06,-.02,-24,0,0],che:[0,0,0],fL:[.16,.06,.26,10]},{f:140,w:[-.28,1.08,.02,14,16,0],opt:[1,.62,1,0],pel:[0,-.13,0,-30,9,0],che:[8,6,0],fL:[.16,0,.32,10],fR:[-.2,.03,-.22,-50]},{f:160,st:1},{f:190,st:1}]}},yf=(s,t,e)=>{let n=xf(t),i={stance:n};for(let r in s)i[r]=new Qo(r,s[r],t,e);return i},ti={luce:yf(g1,m1,1.255),galan:yf(x1,v1,1.5)};var Ar={luce:{h1:{name:"横薙ぎ",a:"h1",kind:"h",act:[10,16],tot:29,dmg:7,st:22,gs:14,gd:7,kb:.9,trk:[5,11],stop:5,cx:{h2:["J",14,27],fk:["K",14,27]}},h2:{name:"返し刃",a:"h2",kind:"h",act:[9,15],tot:35,dmg:8,st:25,gs:14,gd:8,kb:1.1,trk:[5,10],stop:6,cx:{v3:["K",14,28]}},v3:{name:"跳び断ち",a:"v3",kind:"v",act:[14,19],tot:43,dmg:14,st:30,gs:17,gd:16,kb:2.6,fx:"kd",trk:[2.4,9],stop:9,heavy:1},v1:{name:"縦一閃",a:"v1",kind:"v",act:[16,21],tot:39,dmg:15,st:28,gs:17,gd:15,kb:1.4,trk:[1.6,9],stop:8,heavy:1,cx:{v2:["K",22,33]}},v2:{name:"斬り上げ",a:"v2",kind:"v",act:[11,18],tot:41,dmg:11,st:28,gs:16,gd:13,kb:2.2,trk:[2,8],stop:8,heavy:1},fh:{name:"踏み込み薙ぎ",a:"fh",kind:"h",act:[17,23],tot:41,dmg:12,st:28,gs:15,gd:12,kb:2,trk:[5,16],stop:7,heavy:1},fk:{name:"灯穿ち（突き）",a:"fk",kind:"t",spd:.84,act:[13,20],tot:44,dmg:11,st:27,gs:13,gd:9,kb:2,trk:[2,8],stop:7,r:.04},bh:{name:"退き薙ぎ",a:"bh",kind:"h",act:[13,19],tot:34,dmg:9,st:24,gs:14,gd:7,kb:1.3,trk:[5,13],stop:6},bk:{name:"浮き月",a:"bk",kind:"v",act:[17,24],tot:47,dmg:10,st:30,gs:14,gd:14,kb:.7,fx:"air",trk:[2,12],stop:9,heavy:1},k1:{name:"前蹴り",a:"k1",kind:"k",limb:"L",act:[10,16],tot:31,dmg:6,st:21,gs:16,gd:16,kb:1.7,trk:[4,9],stop:5},fl:{name:"回し蹴り",a:"fl",kind:"k",limb:"R",act:[15,22],tot:43,dmg:10,st:30,gs:18,gd:20,kb:3,fx:"kd",trk:[3.4,11],stop:9,heavy:1},rip:{name:"弾き返し",a:"rip",kind:"h",act:[7,13],tot:37,dmg:18,st:32,gs:18,gd:20,kb:2.2,trk:[7,10],stop:11,heavy:1},sp1:{name:"奥義・灯継ぎ",a:"sp1",kind:"t",act:[14,22],tot:45,dmg:8,st:44,gs:20,gd:26,kb:.4,trk:[4,15],stop:11,heavy:1,sp:1,r:.1,next:"sp2",inv:[3,14]},sp2:{name:"奥義・灯継ぎ",a:"sp2",kind:"v",act:[8,12],act2:[32,37],tot:62,dmg:8,dmg2:22,st:40,gs:18,gd:20,kb:.3,kb2:3.8,fx2:"kd",trk:[6,31],stop:8,stop2:15,heavy:1,sp:1,inv:[0,40]}},galan:{h1:{name:"払い",a:"h1",kind:"h",act:[23,31],tot:55,dmg:13,st:30,gs:19,gd:16,kb:2,trk:[3.4,23],stop:8,heavy:1,cx:{h2:["J",33,48]}},h2:{name:"返し払い",a:"h2",kind:"h",act:[19,27],tot:60,dmg:14,st:30,gs:19,gd:18,kb:2.8,trk:[3.4,20],stop:9,heavy:1,cx:{v1:["K",32,46]}},v1:{name:"撞き割り",a:"v1",kind:"v",act:[31,37],tot:70,dmg:22,st:36,gs:24,gd:34,kb:1.6,fx:"kd",trk:[2,24],stop:11,heavy:1,slam:36,warp:24},t1:{name:"炉突き",a:"t1",kind:"t",act:[18,25],tot:47,dmg:14,st:28,gs:18,gd:15,kb:3,trk:[2.4,15],stop:8,heavy:1,r:.06},bt:{name:"柄打ち",a:"bt",kind:"h",butt:1,act:[10,17],tot:34,dmg:8,st:24,gs:15,gd:10,kb:1.8,trk:[4,11],stop:6},k1:{name:"踏み蹴り",a:"k1",kind:"k",limb:"R",act:[13,20],tot:42,dmg:8,st:26,gs:20,gd:24,kb:3.6,trk:[3,12],stop:7},big:{name:"大技・送り火",a:"big",kind:"v",act:[54,61],tot:106,dmg:36,st:40,gs:30,gd:100,kb:4.2,fx:"kd",trk:[2.2,47],stop:15,heavy:1,sp:1,slam:60,armor:[18,58]}}},Mf={luce:{hp:130,fwd:.036,back:.029,side:.027,dash:[17,1.55],bstep:[19,1.3],sstep:[19,1.02],turn:7.5,body:.3,hurt:{t:.145,h:.115,l:.075},wpn:[.06,.85]},galan:{hp:165,fwd:.026,back:.02,side:.019,dash:[22,1.45],bstep:[24,1.1],sstep:[23,.85],turn:5.5,body:.4,hurt:{t:.215,h:.15,l:.1},wpn:[.62,1.52]}};var zc=7.5,_1=60*60,y1=2.7,Tf=["J","K","L","G","U"],bf={x:0,y:0,J:0,K:0,L:0,G:0,U:0,D:0},Sf=s=>({pel:s.pel.slice(),che:s.che.slice(),hed:s.hed.slice(),w:s.w.slice(),wq:s.wq.slice(),lh:s.lh.slice(),lq:s.lq.slice(),el:s.el.slice(),fin:s.fin.slice(),opt:s.opt.slice(),ft:s.ft.slice(),mv:s.mv}),wf=["pel","che","hed","w","lh","el","fin","opt"],M1={pel:3,che:0,hed:0},Rr=s=>(s=(s+180)%360,s<0&&(s+=360),s-180),el=class{constructor(){this.m="lock",this.p=[0,0,0],this.yaw=0,this.pt=0,this.err=[0,0,0,0],this.t=0,this.T=9,this.from=[0,0,0,0]}},Hc=class{constructor(t,e){this.who=t,this.i=e,this.S=Mf[t],this.M=Ar[t],this.A=ti[t],this.rig=new Es(t),this.feet=[new el,new el],this.fire=0,this.wins=0,this.reset(0,0,0)}reset(t,e,n){Object.assign(this,{x:t,z:e,y:0,vy:0,yaw:n,kx:0,kz:0,vx:0,vz:0,hp:this.S.hp,crack:0,crackT:0,st:"free",t:0,mv:null,an:"idle",at:0,as:1,pmv:0,hit:0,cool:0,parry:0,parryCd:0,buf:{},held:{},dtap:{d:0,t:0},stun:0,dir:0,combo:0,comboD:0,air:0,off:null,ot:0,oT:1,seg:null,pseg:null,moved:0,hold:0,inv:0,lean:[0,0],walk:[0,0],armorHit:0,lastHitT:999,rip:0,burn:this.burn||0,tint:0});for(let i of Tf)this.buf[i]=0;this.c=this.A.idle.sample(0,this.A.stance),this.wf=this.c.ft.slice();for(let i=0;i<2;i++){let r=this.w2(this.c.ft.slice(i*5,i*5+5)),a=this.feet[i];a.m="lock",a.p=[r[0],0,r[2]],a.yaw=r[3],a.pt=r[4]}this.pose(null,!0),this.pc=Sf(this.c),this.pr={x:t,y:0,z:e,yaw:n}}w2(t){let e=Math.cos(this.yaw),n=Math.sin(this.yaw);return[this.x+t[0]*e+t[2]*n,t[1],this.z-t[0]*n+t[2]*e,this.yaw/Gt+t[3],t[4]]}local(t){let e=Math.cos(this.yaw),n=Math.sin(this.yaw),i=t[0]-this.x,r=t[2]-this.z;return[i*e-r*n,t[1]-this.y,i*n+r*e]}world(t){let e=Math.cos(this.yaw),n=Math.sin(this.yaw);return[this.x+t[0]*e+t[2]*n,t[1]+this.y,this.z-t[0]*n+t[2]*e]}play(t,{blend:e=7,at:n=0,as:i=1}={}){let r=Sf(this.c),a=this.A[t],o=a.sample(n,this.A.stance),l={};for(let c of wf)l[c]=r[c].map((h,u)=>{let f=h-o[c][u];return M1[c]===u&&(f=Rr(f)),f});l.wq=At(r.wq,Ee(o.wq)),l.lq=At(r.lq,Ee(o.lq)),l.wq[3]<0&&(l.wq=l.wq.map(c=>-c)),l.lq[3]<0&&(l.lq=l.lq.map(c=>-c)),this.off=l,this.ot=0,this.oT=e,this.an=t,this.at=n,this.as=i,this.pmv=o.mv}pose(t,e){let n=this.A[this.an],i=n.sample(n.loop?this.at%n.len:this.at,this.A.stance);if(this.rf=!!n.def.rootFeet,this.off){let f=this.ot/this.oT;if(f>=1)this.off=null;else{let d=1-f*f*f*(f*(f*6-15)+10);for(let m of wf)for(let v=0;v<i[m].length;v++)i[m][v]+=this.off[m][v]*d;i.wq=At(Ue(on(),this.off.wq,d),i.wq),i.lq=At(Ue(on(),this.off.lq,d),i.lq)}}i.pel[4]+=this.lean[1]*90,i.pel[5]+=-this.lean[0]*80,i.pel[1]-=Math.min(.05,Math.hypot(this.walk[0],this.walk[1])*.9)+this.bob*.012,this.footStep(i,e),this.c=i;let r=this.rig.core(i,t),a=this.rig.weapon(r,i),o=this.S;this.W=a,this.pseg=this.seg;let l=f=>this.world(_t(a.p,St(a.q,[0,f,0])));this.seg=[l(o.wpn[0]),l(o.wpn[1])],this.pbutt=this.butt,this.butt=[l(-.45),l(-.82)];let c=o.hurt;this.hd=this.world(_t(r.headP,St(r.headQ,[0,this.rig.D.headO[1]-this.rig.D.head[1],0]))),this.chestW=this.world(r.chestP);let h=this.world(r.hipsP),u=this.world(r.neckP);this.hipW=h,this.nk=u,this.caps=[[h,this.chestW,c.t,"M"],[this.chestW,u,c.t*.92,"H"],[this.hd,_t(this.hd,[0,.04,0]),c.h,"H"]];for(let f=0;f<2;f++){let d=this.world(i.ft.slice(f*5,f*5+3));this.caps.push([h,[d[0],d[1]+.08,d[2]],c.l,"L"])}}get bob(){return 0}footStep(t,e){let n=Math.hypot(this.vx,this.vz),i=this.feet;for(let r=0;r<2;r++){let a=i[r],o=t.ft.slice(r*5,r*5+5),l=this.w2(o),c=o[1]>.012||this.rf||this.y>.01,h=this.st==="atk"?.1:.055+Math.min(.1,n*1.6);if(e)a.m="lock",a.p=[l[0],0,l[2]],a.yaw=l[3],a.pt=l[4],a.err=[0,0,0,0];else if(c){a.m!=="air"&&(a.err=[a.p[0]-l[0],a.p[1]-l[1],a.p[2]-l[2],Rr(a.yaw-l[3])],a.m="air");for(let f=0;f<4;f++)a.err[f]*=.8;a.p=[l[0]+a.err[0],Math.max(0,l[1]+a.err[1]),l[2]+a.err[2]],a.yaw=l[3]+a.err[3],a.pt=l[4]}else{a.m==="air"&&(a.m="lock",a.p[1]=0);let f=4.5,d=l[0]+this.vx*f,m=l[2]+this.vz*f,v=Math.hypot(a.p[0]-d,a.p[2]-m),g=Math.abs(Rr(a.yaw-l[3])),p=i[1-r];if(a.m==="lock"&&(v>h||g>32)&&(p.m!=="step"||v>.42&&p.t>p.T*.6)&&(a.m="step",a.t=0,a.T=Math.round(re(12-n*90,6,11)),a.from=[a.p[0],a.p[1],a.p[2],a.yaw],a.h=Math.min(.1,.025+v*.16)),a.m==="step"){a.t++;let b=a.t/a.T,_=b*b*(3-2*b),x=l[0]+this.vx*(f+(a.T-a.t)*.5),E=l[2]+this.vz*(f+(a.T-a.t)*.5);a.p=[Qt(a.from[0],x,_),a.h*Math.sin(Math.PI*b),Qt(a.from[2],E,_)],a.yaw=a.from[3]+Rr(l[3]-a.from[3])*_,a.pt=l[4]*_+16*Math.sin(Math.PI*Math.min(1,b*1.15))*(1-_),b>=1&&(a.m="lock",a.p[1]=0,a.pt=l[4])}else a.pt=Qt(a.pt,l[4],.35)}let u=this.local([a.p[0],a.p[1]+this.y,a.p[2]]);t.ft[r*5]=u[0],t.ft[r*5+1]=a.p[1],t.ft[r*5+2]=u[2],t.ft[r*5+3]=Rr(a.yaw-this.yaw/Gt),t.ft[r*5+4]=a.pt}}},nl=class{constructor({seed:t=1,who:e=["luce","galan"],practice:n=!1,need:i=2}={}){this.rand=Go(t),this.f=e.map((r,a)=>new Hc(r,a)),this.practice=n,this.need=i,this.ev=[],this.tick=0,this.uid=0,this.round=0,this.stats={parry:[0,0],clash:0,counter:[0,0],hits:[0,0],maxCombo:[0,0],evade:[0,0],moves:[{},{}],guard:[0,0],ringout:0,dmg:[0,0]},this.newRound(!0)}emit(t,e={}){this.ev.push({k:t,tick:this.tick,...e})}newRound(t){this.round=t?1:this.round+1;let e=y1/2;this.f[0].reset(-e,0,Math.PI/2),this.f[1].reset(e,0,-Math.PI/2),this.hs=0,this.time=_1,this.phase="ready",this.pt=0,this.winner=-1,this.how="",this.slow=0,this.look(),this.emit("round",{n:this.round})}look(){for(let t of this.f)t.eye=this.f[1-t.i].hd}dist(){return Math.hypot(this.f[0].x-this.f[1].x,this.f[0].z-this.f[1].z)}step(t){this.ev=[],this.tick++;let e=this.phase==="fight";for(let n of this.f)this.readInput(n,e&&t[n.i]||bf);for(let n of this.f)n.pc=n.c,n.pr={x:n.x,y:n.y,z:n.z,yaw:n.yaw};if(this.hs>0)return this.hs--,this.ev;if(this.pt++,this.phase==="ready"&&this.pt>=(this.practice?24:96)&&(this.phase="fight",this.pt=0,this.emit("fight")),e&&!this.practice&&(this.time--,this.time<=0)){let[n,i]=this.f,r=n.hp/n.S.hp,a=i.hp/i.S.hp;this.finish(r===a?-1:r>a?0:1,"time")}for(let n of this.f)this.update(n,this.f[1-n.i]);this.bodies();for(let n of this.f){let i=this.f[1-n.i];n.pose(n.local(i.hd||[0,1.6,0]))}if((this.phase==="fight"||this.phase==="ko")&&this.combat(),this.phase==="ko"&&this.pt>(this.how==="ring"?150:170)){let n=this.f.some(i=>i.wins>=this.need);this.phase=n?"over":"between",this.pt=0,this.emit(n?"match":"between",{w:this.winner})}return this.ev}finish(t,e){if(this.phase==="fight"){if(this.phase="ko",this.pt=0,this.winner=t,this.how=e,t>=0)this.f[t].wins++;else for(let n of this.f)n.wins++;this.f.every(n=>n.wins>=this.need)&&this.need<9&&this.f.forEach(n=>{n.wins=this.need-1}),this.emit("ko",{w:t,how:e})}}readInput(t,e){for(let r of Tf)t.buf[r]>0&&t.buf[r]--,e[r]&&!t.held[r]&&(t.buf[r]=r==="G"?3:9,t.bx=e.x,t.by=e.y,r==="G"&&(t.gEdge=1)),t.held[r]=e[r];let n=e.x>.5?1:e.x<-.5?-1:0;t.dash=0,t.dtap.t>0&&t.dtap.t--,n&&n!==t.pd&&(t.dtap.d===n&&t.dtap.t>0?(t.dash=n,t.dtap.t=0):(t.dtap.d=n,t.dtap.t=14)),t.pd=n,e.D&&!t.held.D&&(t.dash=n||(Math.abs(e.y)>.5?0:-1)),t.held.D=e.D;let i=e.y>.5?1:e.y<-.5?-1:0;t.side=i&&i!==t.ps?i:0,t.side?(t.sbuf=6,t.sdir=t.side):t.sbuf>0&&t.sbuf--,t.dash?(t.dbuf=6,t.ddir=t.dash):t.dbuf>0&&t.dbuf--,t.ps=i,t.ix=e.x,t.iy=e.y,t.parry>0&&this.hs<=0&&t.parry--,t.parryCd>0&&t.parryCd--,t.gEdge&&(t.gEdge=0,t.parryCd<=0&&(t.parry=10),t.parryCd=26)}setState(t,e,n,i={}){t.uid=++this.uid,t.st=e,t.t=0,t.mv=null,t.hold=0,n&&t.play(n,i)}startMove(t,e,n={}){let i=t.M[e];t.uid=++this.uid,t.st="atk",t.t=0,t.mv=i,t.id=e,t.hitD=0,t.hold=n.hold||0,t.warped=0,t.link=0,t.play(i.a,{blend:n.blend??Math.min(7,i.act[0]-3)}),t.rip=0,i.sp&&t.who==="luce"&&e==="sp1"&&(t.fire=0),e==="big"&&(t.fire=0);let r=this.stats.moves[t.i];r[e]=(r[e]||0)+1,this.emit("move",{i:t.i,id:e,m:i})}takeBuf(t,e){return t.buf[e]>0?(t.buf[e]=0,!0):!1}tryAttack(t){let e=t.bx??t.ix,n=t.who==="luce",i=t.buf.J>0&&t.buf.K>0;if(t.buf.U>0||i&&t.fire>=100){if(t.fire>=100)return t.buf.U=t.buf.J=t.buf.K=0,this.startMove(t,n?"sp1":"big"),!0;t.buf.U>0&&(t.buf.U=0,this.emit("nofire",{i:t.i}))}return t.rip>0&&(t.buf.J>0||t.buf.K>0)?(t.buf.J=t.buf.K=0,this.startMove(t,n?"rip":"h1",{blend:5}),!0):this.takeBuf(t,"K")?(this.startMove(t,n?e>.4?"fk":e<-.4?"bk":"v1":e>.4?"t1":"v1",{hold:t.want||0}),t.want=0,!0):this.takeBuf(t,"J")?(this.startMove(t,n?e>.4?"fh":e<-.4?"bh":"h1":e<-.4?"bt":"h1"),!0):this.takeBuf(t,"L")?(this.startMove(t,n&&e>.4?"fl":"k1"),!0):!1}face(t,e,n){let i=Math.atan2(e.x-t.x,e.z-t.z),r=vi(i-t.yaw);return t.yaw=vi(t.yaw+re(r,-n*Gt,n*Gt)),r/Gt}update(t,e){let n=t.S,i=Math.sin(t.yaw),r=Math.cos(t.yaw);t.t++,t.lastHitT++,t.off&&t.ot++,t.rip>0&&t.rip--,t.inv>0&&t.inv--,(t.st==="free"||t.st==="guard")&&(t.combo=0,t.comboD=0,t.airHits=0),t.crackT++,t.crackT>80&&t.st!=="crush"&&(t.crack=Math.max(0,t.crack-.22));let a=0,o=0,l=t.A[t.an],c=(d,m)=>{a+=i*d+r*m,o+=r*d-i*m},h=()=>{let d=t.as,m=t.mv;m&&m.spd&&t.at<m.act[0]&&(d*=m.spd),m&&m.warp&&t.hold>0&&t.at>=m.warp&&t.at<m.warp+2&&(t.hold--,d=.05),t.at+=d;let v=l.get("mv",t.at),g=v?v[0]:0,p=g-t.pmv;return t.pmv=g,l.loop?0:p},u=this.phase==="fight",f=t.st;if(f==="free"||f==="guard"){this.face(t,e,n.turn);let d=0,m=0,v=u&&t.held.G;if(u){if(this.tryAttack(t))return this.move0(t,e,0,0);if(t.dbuf>0&&!v){t.dbuf=0;let p=t.ddir>0;return this.setState(t,"dash","idle",{blend:8,at:t.at}),t.dir=t.ddir,this.emit("dash",{i:t.i,d:t.dir}),this.move0(t,e,0,0)}if(t.sbuf>0)return t.sbuf=0,this.setState(t,"side","idle",{blend:8,at:t.at}),t.dir=t.sdir,this.emit("side",{i:t.i}),this.move0(t,e,0,0);v&&f==="free"?this.setState(t,"guard","gd",{blend:5}):!v&&f==="guard"&&this.setState(t,"free","idle",{blend:9});let g=v?.45:1;d=t.ix>.3?n.fwd*g:t.ix<-.3?-n.back*g:0,m=Math.abs(t.iy)>.3?Math.sign(t.iy)*n.side*g:0,d&&m&&(d*=.75,m*=.8),t.crackT>30&&v&&(t.crackT=Math.min(t.crackT,80))}else f==="guard"&&this.setState(t,"free","idle",{blend:9});t.walk[0]=Qt(t.walk[0],m,.18),t.walk[1]=Qt(t.walk[1],d,.18),c(t.walk[1],t.walk[0]),h()}else if(f==="dash"){let[d,m]=t.dir>0?n.dash:n.bstep,v=t.t/d;this.face(t,e,n.turn);let g=m/d*(t.dir>0?1.55*(1-v*v*.95):2*(1-v))*t.dir;if(c(g,0),t.walk=[0,g*.6],h(),t.dir>0&&t.t>5&&u&&this.tryAttack(t))return this.move0(t,e,a,o);t.dir>0&&t.t>6&&t.held.G&&this.setState(t,"free",null),t.t>=d&&this.setState(t,"free",null)}else if(f==="side"){let[d,m]=n.sstep,v=t.t/d,g=m/d*1.75*(1-v*v)*t.dir;if(this.face(t,e,n.turn),c(0,g),t.walk=[g*.5,0],h(),t.t>9&&u&&this.tryAttack(t))return this.move0(t,e,a,o);t.t>11&&t.held.G&&this.setState(t,"free",null),t.t>=d&&this.setState(t,"free",null)}else if(f==="atk"){let d=t.mv;t.walk=[0,0],t.at<d.trk[1]&&this.face(t,e,d.trk[0]);let m=h(),v=Math.hypot(e.x-t.x,e.z-t.z)-n.body-e.S.body;if(m>0&&v<.18&&e.st!=="down"&&(m*=gi(v/.18)),c(m,0),d.slam&&t.at>=d.slam&&!t.warped){t.warped=1;let g=t.seg[1];this.emit("slam",{i:t.i,p:[g[0],0,g[2]],big:d.sp?1:0})}if(u&&d.cx)for(let g in d.cx){let[p,b,_]=d.cx[g];if(t.at>=b&&t.at<=_&&t.buf[p]>0)return t.buf[p]=0,this.startMove(t,g,{blend:6}),this.move0(t,e,a,o)}if(d.next&&t.link&&t.at>=d.act[1]+6)return this.startMove(t,d.next,{blend:6}),this.move0(t,e,a,o);t.at>=d.tot&&(!t.hitD&&u&&this.emit("whiff",{i:t.i,id:t.id}),this.setState(t,"free","idle",{blend:10}))}else if(f==="gstun")c(h(),0),this.face(t,e,4),t.t>=t.stun&&this.setState(t,t.held.G?"guard":"free",t.held.G?"gd":"idle",{blend:8}),u&&t.parry>0&&t.t>4;else if(f==="parry"){if(c(h(),0),this.face(t,e,6),u&&t.t>3&&(t.buf.J>0||t.buf.K>0||t.buf.U>0)&&this.tryAttack(t))return this.move0(t,e,a,o);t.t>=20&&this.setState(t,"free","idle",{blend:10})}else f==="hit"||f==="stag"||f==="crush"?(c(h(),0),t.t>=t.stun&&this.setState(t,"free","idle",{blend:10})):f==="air"?(t.vy-=.0085,t.y+=t.vy,t.at=Math.min(16,t.at+.7),t.y<=0&&t.vy<0&&(t.y=0,t.st="kd",t.t=0,t.play("kd",{blend:5,at:18}),this.emit("fall",{i:t.i,p:[t.x,0,t.z]}))):f==="kd"?(c(h(),0),t.at>=23&&!t.fell&&(t.fell=1,this.emit("fall",{i:t.i,p:[t.x,0,t.z]})),t.at>=l.len-6&&(t.fell=0,this.setState(t,"down","dn",{blend:6}))):f==="down"?(h(),t.at%=l.len,u&&t.hp>0&&t.t>(t.ix||t.iy||t.held.G||t.held.J?10:26)&&this.setState(t,"up","up",{blend:8})):f==="up"?(h(),this.face(t,e,3),t.at>=l.len-4&&(t.inv=8,this.setState(t,"free","idle",{blend:10}))):f==="pok"?(c(h(),0),this.face(t,e,4),t.t>=t.stun&&this.setState(t,"free","idle",{blend:10})):f==="fall"?(t.vy-=.0075,t.y+=t.vy,t.at=Math.min(16,t.at+.5)):f==="pose"&&h();this.move0(t,e,a,o)}move0(t,e,n,i){t.st!=="dash"&&t.st!=="side"&&t.st!=="free"&&t.st!=="guard"&&(t.walk=[t.walk[0]*.8,t.walk[1]*.8]),t.lean=[Qt(t.lean[0],t.walk[0],.2),Qt(t.lean[1],t.walk[1],.2)],t.kx*=.86,t.kz*=.86,Math.hypot(t.kx,t.kz)<8e-4&&(t.kx=t.kz=0),t.vx=n+t.kx,t.vz=i+t.kz,t.x+=t.vx,t.z+=t.vz}bodies(){let[t,e]=this.f,n=l=>!["down","fall","kd","air"].includes(l.st)||l.st==="air",i=e.x-t.x,r=e.z-t.z,a=Math.hypot(i,r)||1e-4,o=t.S.body+e.S.body;if(n(t)&&n(e)&&a<o){let l=(o-a)/a,c=.62,h=.38;t.x-=i*l*c,t.z-=r*l*c,e.x+=i*l*h,e.z+=r*l*h}for(let l of this.f){let c=Math.hypot(l.x,l.z);if(l.st==="fall")continue;let h=(l.st==="kd"&&l.at<22||l.st==="air")&&l.ringable;if(c>zc-.22){if(h&&c>zc+.05)l.st="fall",l.vy=.012,l.kx=l.x/c*.07,l.kz=l.z/c*.07,this.emit("ringout",{i:l.i,p:[l.x,0,l.z]}),this.stats.ringout++,this.finish(1-l.i,"ring");else if(!h){let u=(zc-.22)/c;l.x*=u,l.z*=u}}}}strike(t){let e=t.mv;if(t.st!=="atk"||!e)return null;let n=0;if(t.at>=e.act[0]&&t.at<=e.act[1]?n=1:e.act2&&t.at>=e.act2[0]&&t.at<=e.act2[1]&&(n=2),!n||t.hitD>=n)return null;if(e.kind==="k"){let a=e.limb==="L"?0:5,o=t.c.ft,l=t.world([o[a],o[a+1]+.1,o[a+2]]),c=t.hipW,h=Ye(l,c,.35),u=t.pk||[h,l];return t.pk=[h,l],{k:n,cur:[h,l],prev:u,r:.09}}let i=e.butt?t.butt:t.seg,r=(e.butt?t.pbutt:t.pseg)||i;return{k:n,cur:i,prev:r,r:e.r??.035}}combat(){let t=[];for(let i of this.f)(i.st!=="atk"||i.mv.kind!=="k")&&(i.pk=null),i.sk=this.strike(i);let[e,n]=this.f;if(e.sk&&n.sk&&e.mv.kind!=="k"&&n.mv.kind!=="k"&&!e.mv.sp&&!n.mv.sp&&this.phase==="fight"){let i={},r=9,a=null;for(let o=0;o<=3;o++){let l=o/3,c=Nc(Ye(e.sk.prev[0],e.sk.cur[0],l),Ye(e.sk.prev[1],e.sk.cur[1],l),Ye(n.sk.prev[0],n.sk.cur[0],l),Ye(n.sk.prev[1],n.sk.cur[1],l),i);c<r&&(r=c,a=Ye(i.p,i.q,.5))}if(r<.1){this.stats.clash++;for(let o of this.f)this.setState(o,"pok","pok",{blend:4}),o.stun=24,o.kx=-Math.sin(o.yaw)*.07,o.kz=-Math.cos(o.yaw)*.07,o.fire=Math.min(100,o.fire+6);this.hs=9,this.emit("clash",{p:a});return}}for(let i of this.f){if(!i.sk)continue;let r=this.f[1-i.i];if(r.inv>0||["kd","down","up","fall"].includes(r.st)||this.phase!=="fight"||r.st==="atk"&&r.mv.inv&&r.at>=r.mv.inv[0]&&r.at<r.mv.inv[1])continue;let a=i.sk,o={},l=null;for(let c=1;c<=4&&!l;c++){let h=c/4,u=Ye(a.prev[0],a.cur[0],h),f=Ye(a.prev[1],a.cur[1],h);for(let d of r.caps){let m=Nc(u,f,d[0],d[1],o);if(m<d[2]+a.r){l={p:Ye(o.q,o.p,d[2]/Math.max(.01,m)),z:d[3],v:Pt(a.cur[1],a.prev[1]),s:o.s};break}}}l&&t.push([i,r,a.k,l])}for(let[i,r,a,o]of t)this.contact(i,r,a,o)}contact(t,e,n,i){let r=t.mv;if(!r)return;t.hitD=n;let a=[Math.sin(t.yaw),Math.cos(t.yaw)],o=n===2,l=o?r.dmg2:r.dmg,c=o?r.fx2:r.fx,h=o?r.kb2:r.kb,u=o?r.stop2:r.stop,f=Math.abs(vi(Math.atan2(t.x-e.x,t.z-e.z)-e.yaw))/Gt,d=(e.st==="free"||e.st==="guard"||e.st==="gstun")&&f<80,m={p:i.p,v:i.v,i:t.i,e:e.i,id:t.id,m:r,z:i.z};{let S=-a[0],y=-a[1],I=(i.p[0]-e.x)*S+(i.p[2]-e.z)*y,P=I<.1?.2-I:0;m.p=[i.p[0]+S*P,i.p[1],i.p[2]+y*P];let D=e.S.body+.1;m.g=[e.x+S*D,re(i.p[1],.75,1.45),e.z+y*D]}if(d&&e.parry>0&&r.kind!=="k"){e.parry=0,e.parryCd=0,this.stats.parry[e.i]++,e.fire=Math.min(100,e.fire+28),this.setState(e,"parry","par",{blend:3}),e.rip=46,this.setState(t,"stag","st",{blend:5,as:1}),t.stun=r.heavy?50:42,t.as=t.A.st.len/t.stun,t.kx=-a[0]*.05,t.kz=-a[1]*.05,this.hs=12,this.emit("parry",m);return}if(d&&(e.st==="guard"||e.st==="gstun"||e.held.G)){this.stats.guard[e.i]++,e.crack=Math.min(100,e.crack+r.gd),e.crackT=0;let S=h*.034;e.kx+=a[0]*S,e.kz+=a[1]*S,t.kx-=a[0]*.018,t.kz-=a[1]*.018;let y=r.sp?l*.2:r.heavy?l*.06:0;if(y&&(e.hp=Math.max(1,e.hp-y)),e.fire=Math.min(100,e.fire+2),e.crack>=100){e.crack=0,this.setState(e,"crush","crush",{blend:5}),e.stun=72,e.as=e.A.crush.len/72,this.hs=14,this.emit("crush",m);return}this.setState(e,"gstun","gh",{blend:3}),e.stun=r.gs,e.as=e.A.gh.len/r.gs,this.hs=Math.max(3,Math.round(u*.6)),this.emit("guard",m);return}let v=e.st==="atk"&&e.mv.armor&&e.at>=e.mv.armor[0]&&e.at<=e.mv.armor[1]&&!r.heavy,g=e.st==="atk"&&!v&&e.at<=(e.mv.act2?e.mv.act2[1]:e.mv.act[1]),p=!g&&(e.st==="atk"||e.st==="stag"||e.st==="crush");e.combo++;let b=e.combo,_=b===1?1:Math.max(.3,1-.14*(b-1)),x=l*_*(g?1.25:1)*(t.dmgK||1),E=e.st;e.hp=Math.max(0,e.hp-x),this.stats.dmg[t.i]+=x,e.comboD+=x,this.stats.hits[t.i]++,this.stats.maxCombo[t.i]=Math.max(this.stats.maxCombo[t.i],b),g&&this.stats.counter[t.i]++,this.practice&&e.hp<1&&(e.hp=1),r.sp||(t.fire=Math.min(100,t.fire+l*.9)),e.fire=Math.min(100,e.fire+l*.55),e.lastHitT=0,r.next&&!v&&(t.link=1);let T=e.hp<=0;if(this.hs=v?4:Math.round(u*(g?1.35:1))+(T?8:0),this.emit("hit",{...m,dmg:x,ctr:g,pun:p,n:b,total:e.comboD,armor:v,ko:T,fx:c,heavy:!!r.heavy,two:o}),v&&!T)return;let R=h*(g?1.2:1)*.036;e.kx=a[0]*R,e.kz=a[1]*R,e.ringable=h>=2.4;let C=c;if(T&&(C="kd"),E==="air"&&(e.airHits=(e.airHits||0)+1,C=e.airHits>=2||c==="kd"?"kd":"air"),!C&&g&&r.heavy&&r.kind==="v"&&(C="stag"),b>=6&&C!=="air"&&(C="kd"),e.fell=0,this.turnTo(e,t),C==="air")e.st="air",e.t=0,e.mv=null,e.vy=E==="air"?.095:.135,e.play("kd",{blend:5,at:6});else if(C==="kd")E==="air"&&e.y>.05?(e.st="air",e.mv=null,e.vy=.05,e.airHits=9,e.inv=40):(this.setState(e,"kd","kd",{blend:4}),e.y=0);else if(C==="stag")this.setState(e,"stag","st",{blend:4}),e.stun=40,e.as=e.A.st.len/40;else{let S=i.z==="H"&&r.kind!=="k"?"hH":"hM",y=r.st+(g?6:0);this.setState(e,"hit",S,{blend:3}),e.stun=y,e.as=e.A[S].len/y}T&&this.finish(t.i,"ko")}turnTo(t,e){let n=Math.atan2(e.x-t.x,e.z-t.z),i=vi(n-t.yaw);t.yaw=vi(t.yaw+re(i,-40*Gt,40*Gt))}};var ve=s=>document.querySelector(s),Lr=["luce","galan"],b1={luce:"ルーチェ",galan:"ガラン"},S1={idle:"構え",gd:"守りの構え",gh:"守りの受け",par:"弾き",pok:"刃合いの反動",hH:"のけぞり（上）",hM:"のけぞり（中）",st:"よろめき",crush:"守り崩し",kd:"吹き飛び",dn:"倒れ",up:"起き上がり",win:"勝ち名乗り",lose:"敗北",intro:"登場"},Wc=(s,t)=>S1[t]||Object.values(Ar[s]).find(e=>e.a===t)?.name||t,$c=(s,t)=>Object.values(Ar[s]).find(e=>e.a===t),j={who:0,an:"idle",from:"",frame:0,play:!0,speed:1,loop:!0,hit:!1,trail:!0,feet:!1,stage:!0,yaw:.6,pitch:.06,dist:3.6,ty:1.02,visor:0,face:"normal",blend:7,walk:""},w1={normal:{},frown:{frown:.8},smile:{smile:.8},worry:{worry:.8},grit:{grit:.9,frown:.5},blink:{blink:1}},Ef={normal:"平静",frown:"険しい",smile:"微笑み",worry:"憂い",grit:"食いしばり",blink:"目を閉じる"},Pe=new tl(ve("#cv"),"high"),Rs=window.__P={st:j,V:Pe},As,Q,Af=0,il=0,Vc=0;var Ir=class{constructor(t,e){this.a=new Kt(new Float32Array(t*6),3).setUsage(Qn);let n=new ge;n.setAttribute("position",this.a),this.m=new nr(n,new de({uniforms:{c:{value:new Ct(...e)}},vertexShader:"void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }",fragmentShader:"uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.0); }",depthTest:!1,transparent:!0})),this.m.frustumCulled=!1,this.m.renderOrder=50,this.n=0,Pe.scene.add(this.m)}begin(){this.n=0}add(t,e){this.n*6+6>this.a.array.length||(this.a.array.set([...t,...e],this.n*6),this.n++)}end(){this.a.needsUpdate=!0,this.m.geometry.setDrawRange(0,this.n*2)}capsule(t,e,n){let i=Pt(e,t),r=Math.hypot(...i);i=r>1e-4?kt(i,1/r):[0,1,0];let a=pe(Se(i,Math.abs(i[1])>.9?[1,0,0]:[0,1,0])),o=Se(i,a),l=(c,h,u=n)=>_t(c,_t(kt(a,Math.cos(h)*u),kt(o,Math.sin(h)*u)));for(let c=0;c<16;c++){let h=c/16*6.2832,u=(c+1)/16*6.2832;if(this.add(l(t,h),l(t,u)),this.add(l(e,h),l(e,u)),c%4===0){this.add(l(t,h),l(e,h));for(let[f,d]of[[t,-1],[e,1]])for(let m=0;m<4;m++){let v=m/4*1.5708,g=(m+1)/4*1.5708;this.add(_t(l(f,h,n*Math.cos(v)),kt(i,d*n*Math.sin(v))),_t(l(f,h,n*Math.cos(g)),kt(i,d*n*Math.sin(g))))}}}}},Cr,Pr,rl;function _i(s){As=new nl({practice:!0}),As.phase="cine",Q=As.f[j.who];let t=As.f[1-j.who];Q.reset(0,0,0),t.reset(0,2.6,Math.PI),t.x=0;for(let n of Pe.fx.tr)n.cut();if(Af=0,j.from){As.setState(Q,"pose",j.from,{blend:1}),Q.pose(null,!0);let n=Math.min(Q.A[j.from].len,60);for(let i=0;i<n;i++)al(!0)}As.setState(Q,"pose",j.an,{blend:j.from?j.blend:1}),j.from||Q.pose(null,!0),Q.bx=Q.x,Q.bz=Q.z;let e=Math.max(0,s-40);qc=!0;for(let n=0;n<s;n++)al(),n>=e&&yi(1,1/60,!0);j.frame=s,yi(1,1/60)}var qc=!0;function al(s){Q.pc=Q.c,Q.pr={x:Q.x,y:0,z:Q.z,yaw:Q.yaw},Q.t++,Q.off&&Q.ot++;let t=Q.A[Q.an];s?Q.at=Math.min(t.len,Q.at+1):Q.at=t.loop?(Q.at+1)%t.len:Math.min(t.len,Q.at+1);let e=t.get("mv",Q.at),n=e?e[0]:0,i=t.loop?0:n-Q.pmv;Q.pmv=n;let r=0,a=0,o=Q.S;Q.an==="idle"&&j.walk&&(j.walk==="f"&&(a=o.fwd),j.walk==="b"&&(a=-o.back),j.walk==="l"&&(r=o.side),j.walk==="r"&&(r=-o.side)),Q.walk=[Qt(Q.walk[0],r,.18),Qt(Q.walk[1],a,.18)],Q.lean=[Qt(Q.lean[0],Q.walk[0],.2),Qt(Q.lean[1],Q.walk[1],.2)],Q.vx=Q.walk[0],Q.vz=Q.walk[1]+i,Q.x+=Q.vx,Q.z+=Q.vz,Q.pose([0,j.who?1.55:1.8,2.6]);let l=$c(Q.who,Q.an),c=Pe.fx.tr[j.who];c.tick(),l&&l.kind!=="k"&&!l.butt&&Q.pseg&&(Q.at>l.act[0]-4&&Q.at<l.act[1]+3||l.act2&&Q.at>l.act2[0]-5&&Q.at<l.act2[1]+3)&&c.push(Q.pseg[0],Q.pseg[1],1),Af++}function yi(s,t,e){let n=Pe.chars[j.who],i=_f(Q.pc,Q.c,s),r={x:Qt(Q.pr.x,Q.x,s),y:0,z:Qt(Q.pr.z,Q.z,s),yaw:Q.yaw};if(n.apply(i,r,[r.x,j.who?1.6:1.75,r.z+2.6],t,{snap:qc,visor:j.visor,face:{frown:.2,...w1[j.face]}}),qc=!1,n.root=r,n.u.glow.value=j.who?(1-j.visor)*.9:0,e)return;let a=Pe.fx.tr[j.who];j.trail?a.update(j.who?11:9,null,1):a.g.setDrawRange(0,0),Pe.fx.tr[1-j.who].g.setDrawRange(0,0);for(let u=0;u<2;u++)Pe.stage.feet[u].set(Q.feet[u].p[0],Q.feet[u].p[1],Q.feet[u].p[2],j.who?.3:.21);for(let u of[Cr,Pr,rl])u.begin();let o=$c(Q.who,Q.an),l=o&&(Q.at>=o.act[0]&&Q.at<=o.act[1]||o.act2&&Q.at>=o.act2[0]&&Q.at<=o.act2[1]);if(j.hit){for(let u of Q.caps)Cr.capsule(u[0],u[1],u[2]);if(o){let u=Q.seg;if(o.kind==="k"){let f=o.limb==="L"?0:5,d=Q.c.ft,m=Q.world([d[f],d[f+1]+.1,d[f+2]]);u=[Ye(m,Q.hipW,.35),m]}else o.butt&&(u=Q.butt);(l?Pr:Cr).capsule(u[0],u[1],l?o.r??(o.kind==="k"?.09:.035):.012)}}if(j.feet)for(let u of Q.feet){let f=u.p[1]<.004,d=f?Pr:rl,m=u.yaw*Math.PI/180,v=[Math.sin(m),0,Math.cos(m)],g=[v[2],0,-v[0]],p=(E,T)=>[u.p[0]+g[0]*E+v[0]*T,u.p[1]+.006,u.p[2]+g[2]*E+v[2]*T],b=j.who?.075:.05,_=j.who?-.13:-.09,x=j.who?.24:.19;d.add(p(-b,_),p(b,_)),d.add(p(b,_),p(b,x)),d.add(p(b,x),p(-b,x)),d.add(p(-b,x),p(-b,_)),f||d.add(p(0,0),[u.p[0],.002,u.p[2]])}for(let u of[Cr,Pr,rl])u.end();let c=[`${b1[Q.who]}　${Wc(Q.who,Q.an)}（${Q.an}）`,`${Q.at.toFixed(0)} / ${Q.A[Q.an].len} コマ`];o&&c.push(`当たり ${o.act.join("〜")}${o.act2?"・"+o.act2.join("〜"):""}　全体 ${o.tot}　威力 ${o.dmg}${o.dmg2?"+"+o.dmg2:""}${l?"　<b>● 当たりが出ている</b>":""}`),c.push(`足 左 ${Q.feet[0].p[1]<.004?"接地":(Q.feet[0].p[1]*100).toFixed(1)+"cm"}　右 ${Q.feet[1].p[1]<.004?"接地":(Q.feet[1].p[1]*100).toFixed(1)+"cm"}　手首の曲がり ${(Array.isArray(n.rig.wristBend)?n.rig.wristBend:[n.rig.wristBend?.R??0]).map(u=>Math.round(u)).join("・")}°`),ve("#info").innerHTML=c.join("<br>");let h=ve("#fr");(document.activeElement!==h||j.play)&&(h.value=Q.at)}function Xc(s){Pe.resize(innerWidth,innerHeight);let t=Pe.chars[j.who],e=t.headPos(),n=t.root,i=j.ty;j.lock==="face"&&(i=e[1]-.01);let r=j.lock==="face"?e[0]:n.x,a=j.lock==="face"?e[2]:n.z,o=Math.cos(j.pitch);Pe.fc.set({p:[r+Math.sin(j.yaw)*o*j.dist,i+Math.sin(j.pitch)*j.dist,a+Math.cos(j.yaw)*o*j.dist],t:[r,i,a],fov:j.dist<1.6?22:30},0),Pe.stage.g.visible=j.stage,Pe.fx.amb.visible=j.stage,Pe.render(s,[n.x,n.z,j.dist<1.6?1.1:1.8])}function Rf(s){if(requestAnimationFrame(Rf),document.hidden)return;let t=Vc?Math.min(.1,(s-Vc)/1e3):0;Vc=s,j.auto&&(j.yaw+=t*.6);let e=0;if(j.play){e=t*j.speed,il+=e;let n=0;for(;il>=1/60&&n++<8;){il-=1/60;let i=Q.A[Q.an];!i.loop&&Q.at>=i.len?(sl=(sl||0)+1,j.loop&&sl>24&&(sl=0,_i(0))):al()}yi(re(il*60,0,1),e)}Xc(e),Gc=Gc*.95+(t?1/t:60)*.05,(T1++&31)===0&&(ve("#gpu").textContent=`${Gc.toFixed(0)} fps　三角形 ${(Pe.R.info.render.triangles/1e3).toFixed(0)}k（影を含む）　描画 ${Pe.R.info.render.calls}`)}var sl=0,Gc=60,T1=0;function E1(){let s=Lr[j.who],t=[["攻め",e=>$c(s,e)],["守り・受け",e=>["gd","gh","par","pok","hH","hM","st","crush","kd","dn","up"].includes(e)],["場面",e=>["idle","intro","win","lose"].includes(e)]];ve("#mo").innerHTML=t.map(([e,n])=>`<h3>${e}</h3>`+Object.keys(ti[s]).filter(i=>i!=="stance"&&n(i)).map(i=>`<button data-a="${i}" class="${i===j.an?"on":""}">${Wc(s,i)}</button>`).join("")).join(""),ve("#from").innerHTML='<option value="">なし</option>'+Object.keys(ti[s]).filter(e=>e!=="stance").map(e=>`<option value="${e}" ${e===j.from?"selected":""}>${Wc(s,e)}</option>`).join("")}function ol(s){j.an=s,ti[Lr[j.who]][s]||(j.an="idle"),ve("#fr").max=ti[Lr[j.who]][j.an].len,j.walk="",E1(),_i(0)}function Yc(s){j.who=s,Pe.chars.forEach((t,e)=>{t.grp.visible=e===s}),j.from&&!ti[Lr[s]][j.from]&&(j.from=""),document.querySelectorAll("[data-w]").forEach(t=>t.classList.toggle("on",+t.dataset.w===s)),ol(ti[Lr[s]][j.an]?j.an:"idle"),ll(j.vw||"full")}function ll(s){j.vw=s;let t=j.who,e={face:[1.1,0,"face"],up:[1.9,t?1.62:1.38],full:[t?5.2:4.4,t?.94:.76],match:[6.6,1.06]}[s];j.dist=e[0],j.ty=e[1],j.lock=e[2],j.pitch=s==="match"?.08:.03,document.querySelectorAll("[data-v]").forEach(n=>n.classList.toggle("on",n.dataset.v===s))}Object.assign(Rs,{seek:_i,view:ll,setWho:Yc,pick:ol,draw:Xc,show:yi,get F(){return Q},step:s=>{if(j.play=!1,s>0)for(let t=0;t<s;t++)al(),yi(1,1/60);else _i(Math.max(0,A1()+s));Xc(0),Zc()}});var A1=()=>Math.round(Q.at),Zc=()=>{ve("#pl").textContent=j.play?"一時停止":"再生"};(async()=>{await Pe.addChar("luce",0),await Pe.addChar("galan",1),await Pe.warm(),Cr=new Ir(1600,[.25,.9,1.6]),Pr=new Ir(500,[3,.6,.15]),rl=new Ir(60,[2.2,1.8,.3]),Yc(0),ll("full"),ve("#ld").remove(),ve("#mo").onclick=a=>a.target.dataset.a&&ol(a.target.dataset.a),document.querySelectorAll("[data-w]").forEach(a=>a.onclick=()=>Yc(+a.dataset.w)),document.querySelectorAll("[data-v]").forEach(a=>a.onclick=()=>ll(a.dataset.v)),document.querySelectorAll("[data-y]").forEach(a=>a.onclick=()=>{j.yaw=+a.dataset.y}),document.querySelectorAll("[data-m]").forEach(a=>a.onclick=()=>{ol("idle"),j.walk=a.dataset.m}),ve("#pl").onclick=()=>{j.play=!j.play,Zc()},ve("#nx").onclick=()=>Rs.step(1),ve("#pv").onclick=()=>Rs.step(-1),ve("#rs").onclick=()=>_i(0),ve("#fr").oninput=a=>{j.play=!1,Zc(),_i(+a.target.value)},ve("#sp").onchange=a=>{j.speed=+a.target.value},ve("#from").onchange=a=>{j.from=a.target.value,_i(0)},ve("#bl").oninput=a=>{j.blend=+a.target.value,ve("#blv").textContent=a.target.value,_i(0)};for(let a of["hit","trail","feet","stage","loop","auto"])ve("#c_"+a).onchange=o=>{j[a]=o.target.checked,yi(1,0)};ve("#vz").oninput=a=>{j.visor=+a.target.value,yi(1,0)},ve("#fc").innerHTML=Object.keys(Ef).map(a=>`<option value="${a}">${Ef[a]}</option>`).join(""),ve("#fc").onchange=a=>{j.face=a.target.value;for(let o=0;o<30;o++)yi(1,1/60)};let s=ve("#cv"),t=null,e=0,n=new Map;s.addEventListener("pointerdown",a=>{s.setPointerCapture(a.pointerId),n.set(a.pointerId,[a.clientX,a.clientY]),t=1}),s.addEventListener("pointermove",a=>{let o=n.get(a.pointerId);if(o&&(n.size===1&&(j.yaw-=(a.clientX-o[0])*.008,j.pitch=re(j.pitch+(a.clientY-o[1])*.006,-.25,1.4)),n.set(a.pointerId,[a.clientX,a.clientY]),n.size===2)){let[l,c]=[...n.values()],h=Math.hypot(l[0]-c[0],l[1]-c[1]);e&&r(e/h),e=h}});let i=a=>{n.delete(a.pointerId),e=0};s.addEventListener("pointerup",i),s.addEventListener("pointercancel",i);let r=a=>{j.dist=re(j.dist*a,.5,14)};s.addEventListener("wheel",a=>{a.preventDefault(),r(Math.exp(a.deltaY*.001))},{passive:!1}),addEventListener("keydown",a=>{a.target.tagName!=="SELECT"&&(a.code==="Space"&&(a.preventDefault(),ve("#pl").click()),a.code==="ArrowRight"&&a.target.type!=="range"&&Rs.step(1),a.code==="ArrowLeft"&&a.target.type!=="range"&&Rs.step(-1))}),Rs.ready=!0,requestAnimationFrame(Rf)})().catch(s=>{console.error(s),ve("#ld").textContent="この環境では3D表示（WebGL2）を始められませんでした。"});})();
