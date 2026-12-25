// Bộ tính toán: tự phân tích biểu thức thành cây rồi tính, không dùng eval.
// Dấu phẩy là dấu thập phân, dấu chấm phẩy ngăn cách tham số, ᴇ là "nhân 10 mũ".
const FNAME='(?:sin|cos|tan)h?⁻¹|(?:sin|cos|tan)h?|logₐ|log|ln|abs|intg|int|ceil|RanInt|conj|arg|ƯCLN|BCNN|∫|d⁄dx|Σ|Π|³√|√';
const OPS='nCr|nPr|mod';
const TOK=new RegExp(`(?:\\d+(?:,\\d*)?|,\\d+)(?:ᴇ−?\\d+)?|${FNAME}|${OPS}|[πeiA-FMxyzᴇ°′″+−×÷^()%!=;]`,'g');
const ISFN=new RegExp(`^(?:${FNAME})$`);
const CTX={ang:0,vars:{}}; // ang: 0 độ, 1 radian, 2 grad
const bad=m=>{throw new Error(m)},SYN='Biểu thức chưa đúng',DOM='Ngoài miền xác định',ZERO='Không chia được cho 0',BIG='Kết quả quá lớn';
const places=x=>{const [m,e]=String(Math.abs(x)).split('e');return Math.max(0,(m.split('.')[1]||'').length-(+e||0))};
// Làm tròn về đúng số chữ số thập phân mà phép tính có thể sinh ra (0,1+0,2=0,3)
const fix=(r,d)=>d<=20&&Math.abs(r)<1e21?+r.toFixed(d):r;
const add=(a,b)=>fix(a+b,Math.max(places(a),places(b))),mul=(a,b)=>fix(a*b,places(a)+places(b));
const div=(a,b)=>b===0?bad(ZERO):a/b;
const prec=(v,d)=>+v.toPrecision(d);

/* ---------- Phân tích cú pháp ---------- */
function parse(src){
  const t=src.match(TOK)||[];let i=0;
  if(!t.length||t.join('')!==src)bad(SYN);
  const isNum=x=>/^[\d,]/.test(x||''),isFn=x=>ISFN.test(x||''),num=o=>+o.replace(',','.').replace('−','-').replace('ᴇ','e');
  const starts=o=>o==='('||/^[πeiA-FMxyz]$/.test(o||'')||isNum(o)||isFn(o);
  function sum(){
    let a=prod();
    while(t[i]==='+'||t[i]==='−'){
      const s=t[i++];let b=prod();
      if(b[0]==='%')b=['×',a,b,'pct']; // 200+10% = 220
      a=[s,a,b];
    }
    return a;
  }
  function prod(){
    let a=implied();
    while(['×','÷','mod'].includes(t[i])){const o=t[i++];a=[o,a,implied()]}
    return a;
  }
  // Nhân tắt ưu tiên hơn ×, ÷ như Casio: 1÷2π = 1÷(2π)
  function implied(){let a=comb();while(starts(t[i]))a=['×',a,comb()];return a}
  function comb(){let a=unary();while(t[i]==='nCr'||t[i]==='nPr'){const o=t[i++];a=[o,a,unary()]}return a}
  function unary(){
    if(t[i]==='−'){i++;const a=unary();return a[0]==='%'?['%',['neg',a[1]]]:['neg',a]}
    if(t[i]==='+'){i++;return unary()}
    const a=post();
    if(t[i]==='^'){i++;return ['^',a,unary()]}
    return a;
  }
  function post(){let a=atom();while(t[i]==='!'||t[i]==='%')a=[t[i++],a];return a}
  function args(){
    if(t[i]!=='(')return [post()];
    i++;const r=[sum()];
    while(t[i]===';'){i++;r.push(sum())}
    if(t[i]===')')i++;else if(i<t.length)bad(SYN);
    return r;
  }
  function atom(){
    const o=t[i++];
    if(isNum(o)){
      let v=num(o);const i0=i-1;
      if(t[i]==='°'){i++;for(const [m,d] of [['′',60],['″',3600]])if(isNum(t[i])&&t[i+1]===m){v+=num(t[i])/d;i+=2}v=prec(v,15);return ['k',v,t.slice(i0,i).join('')]}
      return ['k',v];
    }
    if(o==='π')return ['k',Math.PI];if(o==='e')return ['k',Math.E];if(o==='i')return ['i'];
    if(/^[A-FMxyz]$/.test(o||''))return ['v',o];
    if(o==='('){const v=sum();if(t[i]===')')i++;else if(i<t.length)bad(SYN);return v}
    if(isFn(o)){
      const a=args(),n={'logₐ':2,'RanInt':2,'∫':3,'d⁄dx':2,'Σ':3,'Π':3}[o]||1,many=o==='ƯCLN'||o==='BCNN';
      if(many?a.length<2:a.length!==n)bad(many||n>1?`${o} cần ${many?'ít nhất 2':n} tham số, ngăn cách bằng ;`:SYN);
      return ['f',o,...a];
    }
    bad(SYN);
  }
  let a=sum();
  if(t[i]==='='){i++;a=['=',a,sum()]}
  if(i<t.length)bad(SYN);
  return a;
}
const has=(n,f)=>Array.isArray(n)&&(f(n)||n.some(x=>has(x,f)));
const varsOf=s=>[...new Set((s.match(TOK)||[]).filter(t=>/^[A-FMxyz]$/.test(t)))];

/* ---------- Số thực ---------- */
function pow(a,b){
  if(a===0&&b<0)bad(ZERO);
  if(a===0&&b===0)bad(DOM);
  let r=a**b;
  if(Number.isNaN(r)){const n=Math.round(1/b);if(n%2&&Math.abs(1/b-n)<1e-9)r=-((-a)**b);else bad(DOM)} // căn bậc lẻ của số âm
  if(Number.isInteger(b)&&b>0)return fix(r,places(a)*b);
  const n=Math.round(r);return Math.abs(r-n)<1e-14*Math.abs(n)?n:r;
}
const toDeg=x=>CTX.ang===2?x*.9:x;
const fromRad=r=>CTX.ang===1?r:prec(r*(CTX.ang===2?200:180)/Math.PI,15);
const toRad=x=>CTX.ang===1?x:x*Math.PI/(CTX.ang===2?200:180);
function trig(f,x){
  if(CTX.ang!==1){
    const q=((toDeg(x)%360)+360)%360,s={0:0,30:.5,90:1,150:.5,180:0,210:-.5,270:-1,330:-.5};
    const sin=a=>a in s?s[a]:Math.sin(a*Math.PI/180),S=sin(q),C=sin((q+90)%360);
    if(f==='sin')return S;if(f==='cos')return C;
    if(C===0)bad(DOM);return q%180===45?1:q%180===135?-1:S/C;
  }
  const z=v=>Math.abs(v)<1e-15*Math.max(1,Math.abs(x))?0:v;
  if(f==='sin')return z(Math.sin(x));if(f==='cos')return z(Math.cos(x));
  if(z(Math.cos(x))===0)bad(DOM);return z(Math.tan(x));
}
function call(f,x){
  switch(f){
    case '√':return x<0?bad(DOM):Math.sqrt(x);
    case '³√':return Math.cbrt(x);
    case 'abs':return Math.abs(x);
    case 'int':return Math.trunc(x);
    case 'intg':return Math.floor(x);
    case 'ceil':return Math.ceil(x);
    case 'conj':return x;
    case 'arg':return x<0?fromRad(Math.PI):0;
    case 'log':return x<=0?bad(DOM):Math.log10(x);
    case 'ln':return x<=0?bad(DOM):Math.log(x);
  }
  if(f.endsWith('h'))return Math[f](x);
  if(f.endsWith('h⁻¹')){const r=Math['a'+f.slice(0,-2)](x);return Number.isFinite(r)?r:bad(DOM)}
  if(f.endsWith('⁻¹')){
    if(f[0]!=='t'&&Math.abs(x)>1)bad(DOM);
    return fromRad(Math['a'+f.slice(0,3)](x));
  }
  return trig(f,x);
}
const natural=(n,m)=>Number.isInteger(n)&&n>=0?n:bad(m);
function fact(n){
  natural(n,'Giai thừa chỉ dùng cho số nguyên không âm');if(n>170)bad(BIG);
  let r=1;for(let i=2;i<=n;i++)r*=i;return r;
}
function perm(n,k,c){
  natural(n,'Tổ hợp cần số nguyên không âm');natural(k,'Tổ hợp cần số nguyên không âm');
  if(k>n)return 0;if(c)k=Math.min(k,n-k);if(k>1e5)bad(BIG);
  let r=1;
  if(n<=1e9&&k<=2000){let b=1n;for(let i=0;i<k;i++){b*=BigInt(n-i);if(c)b/=BigInt(i+1)}return Number(b)}
  for(let i=0;i<k;i++)r=r*(n-i)/(c?i+1:1);return r;
}
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
const safeInt=v=>Number.isSafeInteger(v)?v:bad('Chỉ dùng cho số nguyên');
const lcm=(a,b)=>a&&b?Math.abs(a/gcd(a,b)*b):0;
// Tích phân Gauss–Kronrod 7/15 thích nghi
const GK=[[.991455371120812639206854697526329,.022935322010529224963732008058970,0],[.949107912342758524526189684047851,.063092092629978553290700663189204,.129484966168869693270611432679082],[.864864423359769072789712788640926,.104790010322250183839876322541518,0],[.741531185599394439863864773280788,.140653259715525918745189590510238,.279705391489276667901467771423780],[.586087235467691130294144691693013,.169004726639267902826583426598550,0],[.405845151377397166906606412076961,.190350578064785409913256402421014,.381830050505118944950369775488975],[.207784955007898467600689403773245,.204432940075298892414161999234649,0],[0,.209482141084727828012999174891714,.417959183673469387755102040816327]];
function integrate(f,a,b){
  if(a===b)return 0;
  const seg=(a,b)=>{const c=(a+b)/2,h=(b-a)/2;let k=0,g=0;for(const [x,w,v] of GK){const s=x?f(c-h*x)+f(c+h*x):f(c);k+=w*s;g+=v*s}return {a,b,v:k*h,e:Math.abs((k-g)*h)}};
  const q=[];for(let i=0;i<8;i++)q.push(seg(a+(b-a)*i/8,a+(b-a)*(i+1)/8));
  let tot,err;
  for(let n=0;n<1500;n++){
    tot=0;err=0;let w=0;q.forEach((s,i)=>{tot+=s.v;err+=s.e;if(s.e>q[w].e)w=i});
    if(!Number.isFinite(tot))bad('Tích phân không hội tụ');
    if(err<=1e-13*Math.abs(tot)||err<1e-15)break;
    const s=q[w],m=(s.a+s.b)/2;if(m===s.a||m===s.b||Math.abs(s.b-s.a)<1e-15*Math.abs(b-a))break;
    q.splice(w,1,seg(s.a,m),seg(m,s.b));
  }
  if(err>1e-6*Math.max(Math.abs(tot),1e-6))bad('Tích phân không hội tụ');
  const size=q.reduce((s,x)=>s+Math.abs(x.v),0);
  return Math.abs(tot)<1e-14*size?0:prec(tot,err>1e-11*Math.abs(tot)?8:15);
}
function derive(f,x){
  let best=null,be=Infinity;f(x);
  for(const h0 of [.1,.01,.001].map(h=>h*Math.max(1,Math.abs(x)))){
    try{
      const A=[];
      for(let i=0,h=h0;i<8;i++,h/=1.6){
        A[i]=[(f(x+h)-f(x-h))/(2*h)];let p=1;
        for(let j=1;j<=i;j++){p*=2.56;A[i][j]=(A[i][j-1]*p-A[i-1][j-1])/(p-1);const e=Math.max(Math.abs(A[i][j]-A[i][j-1]),Math.abs(A[i][j]-A[i-1][j-1]));if(e<be){be=e;best=A[i][j]}}
      }
    }catch{}
  }
  if(best===null||!Number.isFinite(best)||be>1e-4*Math.max(1,Math.abs(best)))bad('Không có đạo hàm tại điểm này');
  // Hai phía phải khớp nhau (loại |x| tại 0)
  const h=1e-6*Math.max(1,Math.abs(x)),y=f(x),l=(y-f(x-h))/h,r=(f(x+h)-y)/h;
  if(Math.abs(l-r)>1e-2*Math.max(1,Math.abs(best)))bad('Không có đạo hàm tại điểm này');
  return Math.abs(best)<1e-10?0:prec(best,10);
}
function ev(n,V){
  const e=k=>ev(n[k],V);
  switch(n[0]){
    case 'k':return n[1];
    case 'v':return V[n[1]]||0;
    case 'neg':return -e(1);
    case '+':return add(e(1),e(2));
    case '−':return add(e(1),-e(2));
    case '×':return mul(e(1),e(2));
    case '÷':return div(e(1),e(2));
    case 'mod':{const a=e(1),b=e(2);if(b===0)bad(ZERO);return fix(a-b*Math.floor(a/b),Math.max(places(a),places(b)))}
    case '^':return pow(e(1),e(2));
    case '!':return fact(e(1));
    case '%':return mul(e(1),.01);
    case 'nCr':return perm(e(1),e(2),true);
    case 'nPr':return perm(e(1),e(2));
    case 'f':break;
    case 'i':bad('Hàm này không dùng được với số phức');
    default:bad(SYN);
  }
  const f=n[1],W=Object.create(V),at=x=>{W.x=x;return ev(n[2],W)};
  if(f==='logₐ'){const a=e(2),x=e(3);if(a<=0||a===1||x<=0)bad(DOM);const r=Math.log(x)/Math.log(a),q=Math.round(r);return Math.abs(r-q)<1e-13*Math.max(1,Math.abs(q))?q:r}
  if(f==='RanInt'){const a=safeInt(e(2)),b=safeInt(e(3));if(b<a)bad(DOM);return a+Math.floor(Math.random()*(b-a+1))}
  if(f==='ƯCLN'||f==='BCNN')return n.slice(2).map(a=>safeInt(ev(a,V))).reduce(f==='BCNN'?lcm:gcd);
  if(f==='∫'){const a=e(3),b=e(4);return a<=b?integrate(at,a,b):-integrate(at,b,a)}
  if(f==='d⁄dx')return derive(at,e(3));
  if(f==='Σ'||f==='Π'){
    const a=safeInt(e(3)),b=safeInt(e(4)),s=f==='Σ';if(b-a>2e5)bad('Quá nhiều số hạng (tối đa 200.000)');
    let r=s?0:1;for(let k=a;k<=b;k++)r=s?add(r,at(k)):mul(r,at(k));return r;
  }
  return call(f,e(2));
}

/* ---------- Số phức ---------- */
const C=(r,i=0)=>({r,i});
const cmul=(a,b)=>C(add(mul(a.r,b.r),-mul(a.i,b.i)),add(mul(a.r,b.i),mul(a.i,b.r)));
const cdiv=(a,b)=>{const d=add(mul(b.r,b.r),mul(b.i,b.i));if(d===0)bad(ZERO);const n=cmul(a,C(b.r,-b.i));return C(n.r/d,n.i/d)};
const tidy=z=>{const m=Math.hypot(z.r,z.i)*1e-14,q=v=>Math.abs(v)<m?0:prec(v,14);return C(q(z.r),q(z.i))};
const cexp=z=>{const m=Math.exp(z.r);return tidy(C(m*Math.cos(z.i),m*Math.sin(z.i)))};
function cpow(a,b){
  if(b.i===0&&Number.isInteger(b.r)&&Math.abs(b.r)<=1000){
    if(a.r===0&&a.i===0)return C(pow(0,b.r));
    let r=C(1),k=Math.abs(b.r),x=a;for(;k;k>>=1){if(k&1)r=cmul(r,x);if(k>1)x=cmul(x,x)}
    return b.r<0?cdiv(C(1),r):r;
  }
  if(a.r===0&&a.i===0)return b.r>0?C(0):bad(DOM);
  return cexp(cmul(b,C(Math.log(Math.hypot(a.r,a.i)),Math.atan2(a.i,a.r))));
}
function evC(n,V){
  if(!has(n,x=>x[0]==='i'||x[0]==='f'&&x[1]==='√'))return C(ev(n,V));
  const e=k=>evC(n[k],V);
  switch(n[0]){
    case 'i':return C(0,1);
    case 'neg':{const a=e(1);return C(-a.r,-a.i)}
    case '+':{const a=e(1),b=e(2);return C(add(a.r,b.r),add(a.i,b.i))}
    case '−':{const a=e(1),b=e(2);return C(add(a.r,-b.r),add(a.i,-b.i))}
    case '×':return cmul(e(1),e(2));
    case '÷':return cdiv(e(1),e(2));
    case '^':return cpow(e(1),e(2));
    case '%':return cmul(e(1),C(.01));
    case 'f':{
      const f=n[1],z=e(2),m=Math.hypot(z.r,z.i);
      if(f==='abs')return C(m);if(f==='conj')return C(z.r,-z.i);if(f==='arg')return C(fromRad(Math.atan2(z.i,z.r)));
      if(f==='√'){if(z.i===0)return z.r<0?C(0,Math.sqrt(-z.r)):C(Math.sqrt(z.r));return tidy(C(Math.sqrt((m+z.r)/2),Math.sign(z.i)*Math.sqrt((m-z.r)/2)))}
      if(f==='ln')return m?C(Math.log(m),Math.atan2(z.i,z.r)):bad(DOM);
      if(n.length===3&&z.i===0)return C(call(f,z.r));
    }
  }
  bad('Hàm này không dùng được với số phức');
}
// Kết quả là số thực, hoặc {r,i} khi có phần ảo
function evaluate(src,vars=CTX.vars){
  const n=parse(src);if(n[0]==='=')bad(SYN);
  const V=Object.assign({},vars);
  if(has(n,x=>x[0]==='i')){const z=evC(n,V);if(!Number.isFinite(z.r)||!Number.isFinite(z.i))bad(BIG);return z.i===0?z.r+0:C(z.r+0,z.i)}
  const v=ev(n,V);
  if(!Number.isFinite(v))bad(BIG);
  return v===0?0:v;
}

/* ---------- SOLVE: tìm nghiệm thực gần 0 nhất ---------- */
function solveFor(src){
  const n=parse(src);if(n[0]!=='=')bad(SYN);
  if(has(n,x=>x[0]==='i'))bad('SOLVE chỉ tìm nghiệm thực');
  const vs=varsOf(src),name=vs.includes('x')?'x':vs[0];if(!name)bad('Phương trình cần có ẩn x');
  const V=Object.assign({},CTX.vars);
  let scale=1;
  const f=x=>{V[name]=x;try{const a=ev(n[1],V),b=ev(n[2],V);scale=Math.max(Math.abs(a),Math.abs(b));const r=a-b;return Number.isFinite(r)?r:NaN}catch{return NaN}};
  const pts=[];
  for(let i=0;i<=1000;i++)pts.push(i*.01);
  for(let i=1;i<=1980;i++)pts.push(10+i*.5);
  for(let v=1050;v<1e12;v*=1.08)pts.push(v);
  for(let v=.009;v>1e-12;v/=1.5)pts.push(v);
  const X=[...new Set(pts.flatMap(v=>[v,-v]))].sort((a,b)=>a-b),Y=X.map(f),R=[];
  if(Y.filter(y=>y===0).length>X.length*.5)return {name,all:true,roots:[]};
  const push=x=>{
    for(const d of [6,10,12]){const q=prec(x,d);if(Math.abs(q-x)<=1e-9*Math.max(1,Math.abs(x))&&f(q)===0){x=q;break}}
    if(!R.some(r=>Math.abs(r-x)<1e-7*Math.max(1e-3,Math.abs(x))))R.push(x+0);
  };
  for(let i=0;i<X.length;i++){
    if(Y[i]===0){push(X[i]);continue}
    if(i&&Y[i-1]*Y[i]<0){
      let a=X[i-1],b=X[i],fa=Y[i-1];const lim=Math.min(Math.abs(Y[i-1]),Math.abs(Y[i]));
      for(let k=0;k<200;k++){const m=(a+b)/2;if(m===a||m===b)break;const y=f(m);if(Number.isNaN(y))break;if(y===0){a=b=m;break}if(fa*y<0)b=m;else{a=m;fa=y}}
      const y=Math.abs(f(a));if(y<=lim&&y<1e-6*Math.max(1,scale))push(a); // bỏ tiệm cận đứng
    }else if(i>1&&Math.abs(Y[i-1])<Math.abs(Y[i-2])&&Math.abs(Y[i-1])<=Math.abs(Y[i])&&Y[i-1]*Y[i-2]>0){
      let a=X[i-2],b=X[i];const g=x=>{const y=Math.abs(f(x));return Number.isNaN(y)?Infinity:y};
      for(let k=0;k<90;k++){const p=a+(b-a)*.382,q=a+(b-a)*.618;if(g(p)<g(q))b=q;else a=p}
      let m=(a+b)/2;const y=g(m);if(y<1e-13*Math.max(1,scale)){const q=prec(m,6);if(g(q)<=y)m=q;push(m)}
    }
  }
  R.sort((a,b)=>Math.abs(a)-Math.abs(b)||b-a);
  if(!R.length)bad('Không tìm thấy nghiệm thực');
  return {name,roots:R.slice(0,6).sort((a,b)=>a-b),more:R.length>6};
}

/* ---------- Phân số chính xác (BigInt) ---------- */
const bg=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a};
const q=(n,d=1n)=>{if(d===0n)bad(ZERO);if(d<0n){n=-n;d=-d}const g=bg(n,d)||1n;return [n/g,d/g]};
function toQ(v,max=1e5){
  if(!Number.isFinite(v)||Math.abs(v)>1e15)return null;
  if(Number.isInteger(v))return [BigInt(v),1n];
  const p=places(v);if(p<=9&&Math.abs(v)*10**p<1e15)return q(BigInt(Math.round(v*10**p)),10n**BigInt(p));
  let x=Math.abs(v),a=Math.floor(x),h0=1,h=a,k0=0,k=1;
  for(let i=0;i<25;i++){
    if(Math.abs(h/k-Math.abs(v))<=2e-14*Math.abs(v)&&k<=max)return q(BigInt(v<0?-h:h),BigInt(k));
    const r=x-a;if(r<1e-13)break;x=1/r;a=Math.floor(x);[h0,h]=[h,a*h+h0];[k0,k]=[k,a*k+k0];if(k>max)break;
  }
  return null;
}
const QF={add:(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul:(a,b)=>q(a[0]*b[0],a[1]*b[1]),div:(a,b)=>q(a[0]*b[1],a[1]*b[0]),neg:a=>[-a[0],a[1]],zero:a=>a[0]===0n,num:a=>Number(a[0])/Number(a[1]),of:n=>[BigInt(n),1n]};
const RF={add:(a,b)=>add(a,b),mul:(a,b)=>mul(a,b),div:(a,b)=>a/b,neg:a=>-a,zero:a=>Math.abs(a)<1e-11,num:a=>a,of:n=>n};
// Đưa ma trận về trường phân số nếu mọi phần tử là số hữu tỉ
function field(...ms){
  const c=ms.map(m=>m.map(r=>r.map(v=>toQ(v))));
  return c.every(m=>m.every(r=>r.every(Boolean)))?[QF,...c]:[RF,...ms];
}
function rref(F,m,cols=m[0].length){
  m=m.map(r=>[...r]);let r=0,det=F.of(1);const piv=[];
  for(let c=0;c<cols&&r<m.length;c++){
    let p=-1;for(let i=r;i<m.length;i++)if(!F.zero(m[i][c])&&(p<0||Math.abs(F.num(m[i][c]))>Math.abs(F.num(m[p][c]))))p=i;
    if(p<0)continue;
    if(p!==r){[m[p],m[r]]=[m[r],m[p]];det=F.neg(det)}
    const d=m[r][c];det=F.mul(det,d);m[r]=m[r].map(v=>F.div(v,d));
    m.forEach((row,i)=>{if(i!==r&&!F.zero(row[c])){const k=F.neg(row[c]);m[i]=row.map((v,j)=>F.add(v,F.mul(k,m[r][j])))}});
    piv.push(c);r++;
  }
  return {m,rank:r,piv,det:r===m.length?det:F.of(0)};
}

/* ---------- Đa thức ---------- */
const SQ=n=>{let r=BigInt(Math.floor(Math.sqrt(Number(n))));while(r*r>n)r--;while((r+1n)*(r+1n)<=n)r++;return r};
const S3=n=>group(String(n).replace('-','−'));
const qtext=([n,d])=>S3(n)+(d===1n?'':'/'+S3(d));
function quadExact(a,b,c){ // hệ số nguyên BigInt
  const D=b*b-4n*a*c,den=2n*a,out=(t1,t2,r,i)=>[{r:r[0],i:i[0],t:t1},{r:r[1],i:i[1],t:t2}];
  if(D===0n){const v=q(-b,den);return [{r:QF.num(v),i:0,t:qtext(v),m:2}]}
  let k=D<0n?-D:D,s=1n;const w=SQ(k);
  if(w*w===k){s=w;k=1n}else for(let p=2n;p<=2000n&&p*p<=k;p++)while(k%(p*p)===0n){k/=p*p;s*=p}
  if(D>0n&&k===1n)return [q(-b-s,den),q(-b+s,den)].map(v=>({r:QF.num(v),i:0,t:qtext(v)})).sort((x,y)=>x.r-y.r);
  let B=-b,E=den;if(E<0n){B=-B;E=-E}
  const g=bg(bg(B,s),E);B/=g;s/=g;E/=g;
  const root=(s===1n&&k!==1n?'':s===1n?'':S3(s))+(k===1n?'':'√'+S3(k))+(D<0n?(k===1n?'i':'·i'):'');
  const txt=sg=>{const body=B===0n?(sg<0?'−':'')+root:S3(B)+(sg<0?' − ':' + ')+root;return E===1n?body:B===0n?`${body}/${S3(E)}`:`(${body})/${S3(E)}`};
  const re=Number(B)/Number(E),im=Number(s)*Math.sqrt(Number(k))/Number(E);
  return D>0n?out(txt(-1),txt(1),[re-im,re+im],[0,0]):out(txt(1),txt(-1),[re,re],[im,-im]);
}
function polyRoots(c){
  c=[...c];while(c.length&&c[0]===0)c.shift();
  if(c.length<2)return null;
  const qs=c.map(v=>toQ(v)),R=[];
  if(qs.every(Boolean)){
    const L=qs.reduce((l,x)=>l*x[1]/bg(l,x[1]),1n);let p=qs.map(x=>x[0]*L/x[1]);
    const g=p.reduce(bg,0n);p=p.map(x=>x/g);
    const hit=(n,d)=>{let s=0n,e=1n;for(const a of p){s=s*n+a*e;e*=d}return s===0n};
    const divs=n=>{n=Number(n<0n?-n:n);if(n>1e10)return [1];const r=[];for(let i=1;i*i<=n;i++)if(n%i===0){r.push(i);if(i*i!==n)r.push(n/i)}return r.slice(0,400)};
    while(p.length>3){
      let f=null;
      if(p.at(-1)===0n)f=[0n,1n];
      else outer:for(const d of divs(p[0]))for(const n of divs(p.at(-1)))for(const s of [1,-1]){const N=BigInt(s*n),E=BigInt(d);if(bg(N,E)===1n&&hit(N,E)){f=[N,E];break outer}}
      if(!f)break;
      R.push({r:QF.num(f),i:0,t:qtext(f)});
      const o=[];let carry=0n;for(const a of p.slice(0,-1)){const v=(a+carry)/f[1];o.push(v);carry=v*f[0]}p=o;
    }
    if(p.length===3)R.push(...quadExact(...p));
    else if(p.length===2){const v=q(-p[1],p[0]);R.push({r:QF.num(v),i:0,t:qtext(v)})}
    else R.push(...durand(p.map(Number)));
  }else if(c.length===2)R.push({r:-c[1]/c[0],i:0});
  else R.push(...durand(c));
  const o=[];
  for(const z of R){const s=o.find(w=>Math.abs(w.r-z.r)+Math.abs(w.i-z.i)<1e-9*Math.max(1,Math.abs(z.r)));if(s)s.m+=z.m||1;else o.push({...z,m:z.m||1})}
  return o.sort((a,b)=>(a.i!==0)-(b.i!==0)||a.r-b.r||b.i-a.i);
}
function durand(c){
  const a=c.map(v=>v/c[0]),n=a.length-1,R=1+Math.max(...a.slice(1).map(Math.abs));
  const M=(x,y)=>C(x.r*y.r-x.i*y.i,x.r*y.i+x.i*y.r),D=(x,y)=>{const d=y.r**2+y.i**2||1e-300;return C((x.r*y.r+x.i*y.i)/d,(x.i*y.r-x.r*y.i)/d)};
  const P=z=>a.reduce((s,v)=>{const t=M(s,z);return C(t.r+v,t.i)},C(0));
  let z=Array.from({length:n},(_,k)=>C(R*.7*Math.cos(2*Math.PI*k/n+.4),R*.7*Math.sin(2*Math.PI*k/n+.4)));
  for(let it=0;it<2000;it++){let mv=0;z=z.map((x,k)=>{let d=C(1);z.forEach((y,j)=>{if(j!==k)d=M(d,C(x.r-y.r,x.i-y.i))});const s=D(P(x),d);mv=Math.max(mv,Math.hypot(s.r,s.i));return C(x.r-s.r,x.i-s.i)});if(mv<1e-15*R)break}
  // Nghiệm bội tách ra thành cụm: lấy trung bình cụm
  const out=[];
  while(z.length){const x=z.shift(),g=[x];z=z.filter(y=>Math.hypot(x.r-y.r,x.i-y.i)<1e-4*Math.max(1,Math.hypot(x.r,x.i))?(g.push(y),false):true);
    let r=g.reduce((s,y)=>s+y.r,0)/g.length,i=g.reduce((s,y)=>s+y.i,0)/g.length;const m=(g.length>1?1e-6:1e-10)*Math.max(1,Math.hypot(r,i));if(Math.abs(i)<m)i=0;if(Math.abs(r)<1e-10*R)r=0;out.push({r:prec(r,13),i:prec(i,13),m:g.length})}
  return out;
}

/* ---------- Hiển thị ---------- */
const group=s=>s.replace(/((?:\d+(?:,\d*)?|,\d+))(ᴇ−?\d+)?/g,(_,n,e='')=>{const [a,b]=n.split(',');return a.replace(/\B(?=(\d{3})+$)/g,'.')+(b===undefined?'':','+b)+e});
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=s=>[...String(s)].map(c=>c==='−'||c==='-'?'⁻':SUP[c]).join('');
const vnE=s=>s.replace('.',',').replace('e+','ᴇ').replace('e-','ᴇ−').replace('e','ᴇ');
const join=(a,b)=>`${a}${b[0]==='−'?'−':'+'}${b.replace(/^−/,'')}i`;
// Chuỗi đầy đủ độ chính xác để tính tiếp
const literal=v=>{
  if(typeof v==='object')return `(${v.r?join(lit0(v.r),lit0(v.i)):lit0(v.i)+'i'})`;
  return v<0?`(${lit0(v)})`:lit0(v);
};
const lit0=v=>(v<0?'−':'')+vnE(String(Math.abs(v)));
function plain(v,d=14){
  if(typeof v==='object'){const im=plain(v.i,12).replace(/^(−?)1$/,'$1');return v.r?join(plain(v.r,12),im):im+'i'}
  const a=Math.abs(v);if(a===0)return '0';
  let s;
  if(a>=1e15||a<1e-9)s=a.toExponential(9).replace(/\.?0+e/,'e');
  else if(Number.isInteger(a))s=String(a);
  else{s=String(prec(a,d));if(s.includes('e'))s=a.toFixed(20).replace(/0+$/,'').slice(0,18)}
  return (v<0?'−':'')+vnE(s);
}
const pretty=s=>group(s).replace(/ᴇ(−?\d+)/g,(_,e)=>'×10'+sup(e));
const show=(v,d)=>pretty(plain(v,d));
function factorize(n){const r=[];for(let p=2;p*p<=n;p+=p===2?1:2){let k=0;while(n%p===0){n/=p;k++}if(k)r.push([p,k])}if(n>1)r.push([n,1]);return r}
const ftext=n=>factorize(n).map(([p,k])=>S3(p)+(k>1?sup(k):'')).join(' × ');
function dms(v){
  let s=Math.round(Math.abs(v)*36e5)/1e3;const d=Math.floor(s/3600);s-=d*3600;const m=Math.floor(s/60+1e-9);s=Math.max(0,prec(s-m*60,8));
  return `${v<0?'−':''}${S3(d)}°${m}′${String(+s.toFixed(2)).replace('.',',')}″`;
}
// Dạng chính xác: phân số, căn, π. Trả null nếu không có
function exact(v){
  if(typeof v!=='object'&&(Number.isInteger(v)||!Number.isFinite(v)||Math.abs(v)<1e-6||Math.abs(v)>1e7))return null;
  if(typeof v==='object'){const f=x=>exact(x)||plain(x,12),r=f(v.r),i=f(v.i).replace(/^(−?)1$/,'$1');return exact(v.r)||exact(v.i)?(v.r?`${r} ${v.i<0?'−':'+'} ${i.replace(/^−/,'')}·i`:i+'·i'):null}
  const f=toQ(v);if(f&&f[1]<=99999n)return qtext(f);
  const sg=v<0?'−':'',a=Math.abs(v),fr=(n,d,s)=>sg+(n===1n?'':S3(n))+s+(d===1n?'':'/'+S3(d));
  const near=(x,m)=>{for(let d=1;d<=m;d++){const n=Math.round(x*d);if(n&&Math.abs(x*d-n)<4e-14*n)return q(BigInt(n),BigInt(d))}};
  const p=near(a/Math.PI,360);if(p)return fr(...p,'π');
  const s=near(a*a,1000);
  if(s){let k=s[0]*s[1],o=1n;for(let j=2n;j*j<=k;j++)while(k%(j*j)===0n){k/=j*j;o*=j}if(k<100000n){const [n,d]=q(o,s[1]);return fr(n,d,'√'+S3(k))}}
  return null;
}
const nice=v=>exact(v)||show(v,12);
// Các dạng hiển thị khi bấm S⇔D
function forms(v){
  const r=[['Thập phân',show(v)]],x=exact(v);
  if(typeof v==='object'){
    if(x)r.push(['Chính xác',x]);
    r.push(['Dạng cực',`${show(Math.hypot(v.r,v.i),12)}∠${show(fromRad(Math.atan2(v.i,v.r)),12)}`+(CTX.ang===0?'°':'')]);return r;
  }
  if(x){r.push([/[√π]/.test(x)?'Chính xác':'Phân số',x]);const f=toQ(v);if(f&&f[1]>1n&&!/[√π]/.test(x)){const n=f[0]<0n?-f[0]:f[0];if(n>f[1])r.push(['Hỗn số',`${v<0?'−':''}${S3(n/f[1])} ${S3(n%f[1])}/${S3(f[1])}`])}}
  if(Number.isInteger(v)&&v>3&&v<=1e13){const f=factorize(v);r.push(['Thừa số nguyên tố',f.length===1&&f[0][1]===1?S3(v)+' (số nguyên tố)':ftext(v)])}
  if(!Number.isInteger(v)&&Math.abs(v)<1e6&&Math.abs(v)>1e-4)r.push(['Độ phút giây',dms(v)]);
  if(v!==0){
    const sci=vnE(v.toExponential(9).replace(/\.?0+e/,'e')).replace('-','−');r.push(['Khoa học',pretty(sci.replace('ᴇ+','ᴇ'))]);
    const e=Math.floor(Math.log10(Math.abs(v))/3+1e-12)*3;if(e)r.push(['Kỹ thuật (ENG)',`${group(String(prec(v/10**e,10)).replace('.',',').replace('-','−'))}×10${sup(e)}`]);
  }
  return r;
}
/* ---------- Công thức dạng sách giáo khoa (MathML) ---------- */
const mrow=(...a)=>`<mrow>${a.join('')}</mrow>`,mo=t=>`<mo>${t}</mo>`,mi=t=>`<mi>${t}</mi>`,mn=t=>`<mn>${t}</mn>`,wrap=t=>mrow(mo('('),t,mo(')'));
function math(n,p=0){
  const m=math,at=(q,t)=>q<p?wrap(t):t;
  switch(n[0]){
    case 'k':return n[1]===Math.PI?mi('π'):n[1]===Math.E?mi('e'):at(n[1]<0?3:9,mn(n[2]?group(n[2]):show(n[1])));
    case 'v':return mi(n[1]);case 'i':return mi('i');
    case 'neg':return at(3,mrow(mo('−'),m(n[1],3)));
    case '+':case '−':return at(1,mrow(m(n[1],1),mo(n[0]),n[2][3]==='pct'?m(n[2][2],2):m(n[2],2)));
    case '×':{const b=n[2],near=(b[0]==='v'||b[0]==='i'||b[0]==='f'||b[0]==='k'&&(b[1]===Math.PI||b[1]===Math.E))&&['k','v','i'].includes(n[1][0]);return at(2,mrow(m(n[1],2),near?'':mo('×'),m(b,3)))}
    case '÷':return at(4,`<mfrac>${mrow(m(n[1]))}${mrow(m(n[2]))}</mfrac>`);
    case 'mod':case 'nCr':case 'nPr':return at(2,mrow(m(n[1],3),`<mtext>${n[0]==='mod'?' mod ':n[0][1]}</mtext>`,m(n[2],3)));
    case '^':return at(5,`<msup>${mrow(m(n[1],6))}${mrow(m(n[2]))}</msup>`);
    case '!':case '%':return at(6,mrow(m(n[1],6),mo(n[0])));
    case '=':return mrow(m(n[1]),mo('='),m(n[2]));
  }
  const f=n[1],a=n.slice(2).map(x=>m(x));
  if(f==='√')return `<msqrt>${a[0]}</msqrt>`;
  if(f==='³√')return `<mroot>${mrow(a[0])}${mn(3)}</mroot>`;
  if(f==='abs')return mrow(mo('|'),a[0],mo('|'));
  if(f==='logₐ')return mrow(`<msub>${mi('log')}${mrow(a[0])}</msub>`,wrap(a[1]));
  if(f==='∫')return at(2,mrow(`<msubsup>${mo('∫')}${mrow(a[1])}${mrow(a[2])}</msubsup>`,m(n[2],2),mi('dx')));
  if(f==='Σ'||f==='Π')return at(2,mrow(`<munderover>${mo(f==='Σ'?'∑':'∏')}${mrow(mi('x'),mo('='),a[1])}${mrow(a[2])}</munderover>`,m(n[2],2)));
  if(f==='d⁄dx')return at(2,mrow(`<mfrac>${mi('d')}${mi('dx')}</mfrac>`,wrap(a[0]),`<msub>${mo('|')}${mrow(mi('x'),mo('='),a[1])}</msub>`));
  const inv=f.endsWith('⁻¹')?`<msup>${mi(f.slice(0,-2))}${mn('−1')}</msup>`:mi(f);
  return mrow(inv,mo('('),a.join(mo(';')),mo(')'));
}
const mathml=t=>`<math displaystyle="true">${t}</math>`;
// "−5√3/6", "1 1/6" thành phân số xếp chồng
function mathText(t){
  const g=t.match(/^(−?)(?:([\d.]+) )?(.+)\/([\d.]+)$/),one=u=>mrow(u.split(/(√[\d.]+)/).filter(Boolean).map(v=>v[0]==='√'?`<msqrt>${mn(v.slice(1))}</msqrt>`:mn(v)).join(''));
  return mathml(g&&!/ [+−] .*\//.test(t)?mrow(g[1]?mo('−'):'',g[2]?mn(g[2]):'',`<mfrac>${one(g[3])}${mn(g[4])}</mfrac>`):one(t));
}
// Chuẩn hóa văn bản dán vào hoặc gõ tay
function norm(s,paste){
  s=s.replace(/\s/g,'').replace(/d\/dx/g,'d⁄dx').replace(/[*·]/g,'×').replace(/[/:]/g,'÷').replace(/[-–]/g,'−').replace(/sqrt/gi,'√').replace(/pi/gi,'π').replace(/(\d)E(?=−?\d)/g,'$1ᴇ');
  if(paste)s=s.replace(/[\d.,]+/g,n=>{
    const d=n.lastIndexOf('.'),c=n.lastIndexOf(',');
    if(d>=0&&c>=0)return d>c?n.replace(/,/g,'').replace('.',','):n.replace(/\./g,'');
    if(d>=0)return /^\d{1,3}(\.\d{3})+$/.test(n)&&!n.startsWith('0.')?n.replace(/\./g,''):n.replace('.',',');
    return n.split(',').length>2?n.replace(/,/g,''):n;
  });
  return s.replace(/\./g,'');
}
const clean=(s,paste)=>(norm(s,paste).match(TOK)||[]).join('');
