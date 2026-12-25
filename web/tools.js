// Các chế độ: mỗi chế độ có form(UI) vẽ ô nhập và calc(UI) trả về kết quả, tính lại mỗi khi gõ
const row=(l,v,s)=>[l,nice(v),v,exact(v)?'≈ '+show(v,10):s];
const SB='₀₁₂₃₄₅₆₇₈₉',sub=n=>[...String(n)].map(c=>SB[c]).join('');
const fill=(p,m)=>Object.fromEntries(m.flatMap((r,i)=>r.map((v,j)=>[p+i+j,String(v)])));
const matHTML=(m,F)=>`<div class="scroll"><table class="mat">${m.map(r=>`<tr>${r.map(v=>`<td>${cell(v,F)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const cell=(v,F)=>F===QF?(v[1]<100000n?qtext(v):show(F.num(v),10)):nice(prec(v,12)+0);
const range=n=>[...Array(n).keys()];

/* Bất phương trình */
function ineq(c,sign){
  const R=(polyRoots(c)||[]).filter(z=>z.i===0),p=x=>c.reduce((s,a)=>s*x+a,0),ok=v=>sign[0]==='>'?v>0:v<0,eq=sign.length>1;
  const X=R.map(z=>z.r),T=R.map(z=>z.t||nice(z.r)),n=X.length;
  const mid=i=>n===0?0:i===0?X[0]-1:i===n?X[n-1]+1:(X[i-1]+X[i])/2,on=range(n+1).map(i=>ok(p(mid(i))));
  const out=[];let i=0;
  while(i<=n){
    if(on[i]){let j=i;while(j<n&&on[j+1]&&eq)j++;out.push([i,j]);i=j+1}
    else{if(eq&&i<n&&!on[i+1])out.push([i]);i++}
  }
  if(!out.length)return ['Vô nghiệm','∅'];
  const L=eq?'≤':'<',G=eq?'≥':'>',o=eq?'[':'(',e=eq?']':')';
  const parts=out.map(([a,b])=>b===undefined?['x = '+T[a],`{${T[a]}}`]:a===0&&b===n?['Mọi x thuộc ℝ','ℝ']:a===0?[`x ${L} ${T[b]}`,`(−∞; ${T[b]}${e}`]:b===n?[`x ${G} ${T[a-1]}`,`${o}${T[a-1]}; +∞)`]:[`${T[a-1]} ${L} x ${L} ${T[b]}`,`${o}${T[a-1]}; ${T[b]}${e}`]);
  return [parts.map(p=>p[0]).join(' hoặc '),parts.map(p=>p[1]).join(' ∪ ')];
}

/* Thống kê */
function stat1(d){
  d=d.filter(r=>r[1]!==0).sort((a,b)=>a[0]-b[0]);
  if(d.some(r=>r[1]<0||!Number.isInteger(r[1])))bad('Tần số phải là số nguyên không âm');
  const n=d.reduce((s,r)=>s+r[1],0);if(!n)bad('Nhập ít nhất một giá trị');
  const s1=d.reduce((s,r)=>add(s,mul(r[0],r[1])),0),s2=d.reduce((s,r)=>add(s,mul(mul(r[0],r[0]),r[1])),0),m=s1/n,ss=d.reduce((s,r)=>s+r[1]*(r[0]-m)**2,0);
  const at=k=>{for(const r of d){if(k<r[1])return r[0];k-=r[1]}},med=(a,l)=>l%2?at(a+(l-1)/2):add(at(a+l/2-1),at(a+l/2))/2,h=Math.floor(n/2);
  const mx=Math.max(...d.map(r=>r[1])),cnt=new Map();for(const [x,f] of d)cnt.set(x,(cnt.get(x)||0)+f);
  const top=Math.max(...cnt.values());
  return {n,m,s1,s2,var:ss/n,sd:Math.sqrt(ss/n),s:n>1?Math.sqrt(ss/(n-1)):null,min:d[0][0],q1:h?med(0,h):m,med:med(0,n),q3:h?med(n-h,h):m,max:d.at(-1)[0],mode:top>1||cnt.size===1?[...cnt].filter(e=>e[1]===top).map(e=>e[0]):[]};
}
const REG={
  lin:['y = A + Bx',x=>x,y=>y,(a,b,x)=>a+b*x,(a,b,y)=>(y-a)/b],
  quad:['y = A + Bx + Cx²'],
  log:['y = A + B·ln x',Math.log,y=>y,(a,b,x)=>a+b*Math.log(x),(a,b,y)=>Math.exp((y-a)/b)],
  exp:['y = A·e^(Bx)',x=>x,Math.log,(a,b,x)=>a*Math.exp(b*x),(a,b,y)=>Math.log(y/a)/b,Math.exp],
  ab:['y = A·Bˣ',x=>x,Math.log,(a,b,x)=>a*b**x,(a,b,y)=>Math.log(y/a)/Math.log(b),Math.exp,Math.exp],
  pow:['y = A·x^B',Math.log,Math.log,(a,b,x)=>a*x**b,(a,b,y)=>(y/a)**(1/b),Math.exp],
  inv:['y = A + B/x',x=>1/x,y=>y,(a,b,x)=>a+b/x,(a,b,y)=>b/(y-a)],
};
function regress(d,t){
  const n=d.length;if(n<(t==='quad'?3:2))bad(`Cần ít nhất ${t==='quad'?3:2} cặp giá trị`);
  if(t==='quad'){
    const s=k=>d.reduce((a,[x])=>a+x**k,0),u=k=>d.reduce((a,[x,y])=>a+x**k*y,0);
    const [F,m]=field([[n,s(1),s(2),u(0)],[s(1),s(2),s(3),u(1)],[s(2),s(3),s(4),u(2)]]),r=rref(F,m,3);
    if(r.rank<3)bad('Cần ít nhất 3 giá trị x khác nhau');
    const [a,b,c]=r.m.map(w=>F.num(w[3])),ym=u(0)/n,st=d.reduce((q,[,y])=>q+(y-ym)**2,0),se=d.reduce((q,[x,y])=>q+(y-a-b*x-c*x*x)**2,0);
    return {A:a,B:b,C:c,r2:st?1-se/st:1,f:x=>a+b*x+c*x*x};
  }
  const [,fx,fy,f,g,ea,eb]=REG[t],p=d.map(([x,y])=>[fx(x),fy(y)]);
  if(p.some(v=>!v.every(Number.isFinite)))bad('Mô hình này cần x hoặc y dương (khác 0)');
  const mx=p.reduce((s,v)=>s+v[0],0)/n,my=p.reduce((s,v)=>s+v[1],0)/n;let xx=0,yy=0,xy=0;for(const [x,y] of p){xx+=(x-mx)**2;yy+=(y-my)**2;xy+=(x-mx)*(y-my)}
  if(xx===0)bad('Các giá trị x phải khác nhau');
  let B=xy/xx,A=my-B*mx;const r=yy?xy/Math.sqrt(xx*yy):null;
  if(ea)A=ea(A);if(eb)B=eb(B);A=prec(A,13);B=prec(B,13);
  return {A,B,r,f:x=>f(A,B,x),g:y=>g(A,B,y)};
}

/* Phân phối */
function normQ(z){ // P(Z>z), z>=0
  if(z<3){let t=z,s=z;for(let k=1;k<200;k++){t*=-z*z/(2*k);const a=t/(2*k+1);s+=a;if(Math.abs(a)<1e-17)break}return .5-s/Math.sqrt(2*Math.PI)}
  let f=0;for(let k=120;k>0;k--)f=k/(z+f);return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)/(z+f);
}
const Phi=z=>z<0?normQ(-z):1-normQ(z);
function normBetween(a,b){return a>0?normQ(a)-normQ(b):Phi(b)-Phi(a)}
function normInv(p){if(!(p>0&&p<1))bad('Xác suất phải nằm giữa 0 và 1');let a=-40,b=40;for(let i=0;i<200;i++){const m=(a+b)/2;if(m===a||m===b)break;Phi(m)<p?a=m:b=m}return Math.abs(a)<1e-14?0:(a+b)/2}
function binPD(n,k,p){if(k<0||k>n)return 0;if(p===0)return k===0?1:0;if(p===1)return k===n?1:0;if(n<=1000){const c=perm(n,k,true);const v=c*p**k*(1-p)**(n-k);if(v>1e-250&&Number.isFinite(v))return v}let s=0;for(let i=1;i<=k;i++)s+=Math.log((n-k+i)/i);return Math.exp(s+k*Math.log(p)+(n-k)*Math.log1p(-p))}
function poiPD(k,l){if(l===0)return k===0?1:0;let s=-l;for(let i=1;i<=k;i++)s+=Math.log(l/i);return Math.exp(s)}

/* Hệ đếm 32 bit */
function parseBase(s,b){
  s=String(s||'0').replace(/\s/g,'').replace(/[−–]/g,'-').toUpperCase();const neg=s[0]==='-';if(neg)s=s.slice(1);
  const D='0123456789ABCDEF'.slice(0,b);if(!s||[...s].some(c=>!D.includes(c)))bad(`Chữ số không hợp lệ trong hệ ${b}`);
  let v=0n;for(const c of s)v=v*BigInt(b)+BigInt(D.indexOf(c));
  if(neg)v=-v;if(v>4294967295n||v<-2147483648n||b===10&&v>2147483647n)bad('Vượt quá 32 bit');
  return BigInt.asIntN(32,v);
}
const inBase=(v,b)=>{if(b===10)return S3(v);const s=BigInt.asUintN(32,v).toString(b).toUpperCase(),g=b===8?3:4;return s.replace(new RegExp(`\\B(?=(.{${g}})+$)`,'g'),' ')};

const UNITS={
  'Độ dài':[['m',1],['km',1e3],['dm',.1],['cm',.01],['mm',.001],['µm',1e-6],['nm',1e-9],['inch',.0254],['foot',.3048],['yard',.9144],['dặm (mile)',1609.344],['hải lý',1852],['năm ánh sáng',9460730472580800]],
  'Diện tích':[['m²',1],['km²',1e6],['ha',1e4],['cm²',1e-4],['mm²',1e-6],['sào Bắc Bộ',360],['sào Trung Bộ',500],['công Nam Bộ',1000],['mẫu Bắc Bộ',3600],['acre',4046.8564224],['ft²',.09290304]],
  'Thể tích':[['lít',1],['ml (cm³)',.001],['m³',1000],['gallon Mỹ',3.785411784],['gallon Anh',4.54609],['pint Mỹ',.473176473],['cup Mỹ',.2365882365],['ft³',28.316846592]],
  'Khối lượng':[['kg',1],['g',.001],['mg',1e-6],['yến',10],['tạ',100],['tấn',1000],['lượng vàng (cây)',.0375],['chỉ vàng',.00375],['pound (lb)',.45359237],['ounce (oz)',.028349523125],['troy ounce',.0311034768]],
  'Nhiệt độ':[['°C',1,0],['°F',5/9,-32],['K',1,-273.15]],
  'Tốc độ':[['m/s',1],['km/h',1/3.6],['mph',.44704],['hải lý/giờ (knot)',1852/3600]],
  'Áp suất':[['Pa',1],['kPa',1e3],['MPa',1e6],['bar',1e5],['atm',101325],['mmHg',133.322387415],['psi',6894.757293168]],
  'Năng lượng':[['J',1],['kJ',1e3],['cal',4.184],['kcal',4184],['Wh',3600],['kWh',3.6e6],['eV',1.602176634e-19],['BTU',1055.05585262]],
  'Công suất':[['W',1],['kW',1e3],['MW',1e6],['mã lực (HP)',745.69987158227],['mã lực hệ mét (PS)',735.49875]],
  'Thời gian':[['giây',1],['phút',60],['giờ',3600],['ngày',86400],['tuần',604800],['năm (365,25 ngày)',31557600]],
  'Dữ liệu':[['byte',1],['bit',.125],['KB',1e3],['MB',1e6],['GB',1e9],['TB',1e12],['KiB',1024],['MiB',1048576],['GiB',1073741824],['TiB',1099511627776]],
};
const CONST=[
 ['c','tốc độ ánh sáng',299792458],['g','gia tốc trọng trường',9.80665],['G','hằng số hấp dẫn',6.6743e-11],['h','hằng số Planck',6.62607015e-34],['ħ','Planck rút gọn',1.054571817e-34],['e','điện tích nguyên tố',1.602176634e-19],
 ['Nᴀ','số Avogadro',6.02214076e23],['k','hằng số Boltzmann',1.380649e-23],['R','hằng số khí',8.314462618],['F','hằng số Faraday',96485.33212],['mₑ','khối lượng electron',9.1093837139e-31],['mₚ','khối lượng proton',1.67262192595e-27],['mₙ','khối lượng neutron',1.67492750056e-27],['u','đơn vị khối lượng nguyên tử',1.66053906892e-27],
 ['ε₀','hằng số điện',8.8541878188e-12],['μ₀','hằng số từ',1.25663706127e-6],['σ','Stefan–Boltzmann',5.670374419e-8],['R∞','hằng số Rydberg',10973731.568157],['a₀','bán kính Bohr',5.29177210544e-11],['α','cấu trúc tinh tế',7.2973525643e-3],['μʙ','magneton Bohr',9.2740100657e-24],['b','hằng số Wien',2.897771955e-3],['atm','áp suất khí quyển chuẩn',101325],['Vₘ','thể tích mol khí (0 °C, 1 atm)',.02241396954],['T₀','0 °C theo kelvin',273.15],
];

const PN={p2:2,p3:3,p4:4},SN={s2:2,s3:3,s4:4};
const polyForm=(U,n)=>`<div class="eqn">${range(n+1).map(i=>U.F('abcde'[i],{label:'Hệ số '+'abcde'[i]})+(n-i?`x${n-i>1?sup(n-i):''} +`:'')).join(' ')}`;
const VS=n=>n<4?['x','y','z'].slice(0,n):['x','y','z','t'];
const mats=(U,p,r,c)=>`<div class="mx" style="grid-template-columns:repeat(${c},minmax(0,1fr))">${range(r).flatMap(i=>range(c).map(j=>U.F(p+i+j,{label:`${p.toUpperCase()} hàng ${i+1} cột ${j+1}`}))).join('')}</div>`;
const read=(U,p,r,c)=>range(r).map(i=>range(c).map(j=>U.num(p+i+j)));
const dims=range(4).map(i=>[i+1,i+1]);

const TOOLS=[
{id:'eq',name:'Phương trình',desc:'bậc 2, 3, 4 và hệ 2–4 ẩn',init:{t:'p2',a:'1',b:'−3',c:'2',d:'0',e:'0',...fill('m',[[2,1,0,0,5],[1,-1,0,0,1],[0,0,0,0,0],[0,0,0,0,0]])},blank:{a:'',b:'',c:'',d:'',e:'',...fill('m',range(4).map(()=>['','','','','']))},
 form(U){const t=U.st().t;return U.L('Loại',U.Sel('t',[['p2','Phương trình bậc 2'],['p3','Phương trình bậc 3'],['p4','Phương trình bậc 4'],['s2','Hệ 2 ẩn'],['s3','Hệ 3 ẩn'],['s4','Hệ 4 ẩn']]))+(PN[t]?polyForm(U,PN[t])+' = 0</div>':range(SN[t]).map(i=>`<div class="eqn">${VS(SN[t]).map((v,j)=>U.F(`m${i}${j}`,{label:`Hệ số ${v} dòng ${i+1}`})+v).join(' + ')} = ${U.F(`m${i}4`,{label:'Vế phải dòng '+(i+1)})}</div>`).join(''))+'<p class="note">Ô nào cũng gõ được biểu thức, ví dụ √(2) hoặc 1÷3.</p>'},
 calc(U){
  const t=U.st().t,n=PN[t];
  if(n){
    const c=range(n+1).map(i=>U.num('abcde'[i]));if(c[0]===0)bad('Hệ số a phải khác 0');
    const R=polyRoots(c),one=R.length===1;
    const out=R.map((z,i)=>[`x${one?'':sub(i+1)}${z.m>1?` (nghiệm ${z.m===2?'kép':'bội '+z.m})`:''}`,z.t||(z.i?nice(z):nice(z.r)),z.i?null:z.r,z.i?'≈ '+show({r:z.r,i:z.i},8):(z.t?/[/√]/.test(z.t):exact(z.r))?'≈ '+show(z.r,10):'']);
    if(n===2){const [a,b,k]=c,D=add(mul(b,b),-mul(4,mul(a,k))),xv=-b/(2*a)+0,yv=-D/(4*a)+0;out.push(['Δ',nice(D),D],['Đỉnh parabol',`(${nice(xv)}; ${nice(yv)})`],[a>0?'Giá trị nhỏ nhất':'Giá trị lớn nhất',nice(yv),yv])}
    if(R.every(z=>z.i))out.unshift(['Kết luận','Không có nghiệm thực']);
    return out;
  }
  const k=SN[t],m=range(k).map(i=>[...range(k).map(j=>U.num(`m${i}${j}`)),U.num(`m${i}4`)]),[F,f]=field(m),r=rref(F,f,k);
  if(r.m.slice(r.rank).some(w=>!F.zero(w[k])))return '<p class="big">Hệ vô nghiệm</p>';
  if(r.rank<k)return '<p class="big">Hệ có vô số nghiệm</p>';
  return VS(k).map((v,i)=>{const x=F.num(r.m[i][k]);return [v,cell(r.m[i][k],F),x,F===QF&&r.m[i][k][1]!==1n?'≈ '+show(x,10):'']});
 }},
{id:'ineq',name:'Bất phương trình',desc:'bậc 2, 3, 4',init:{n:2,s:'>',a:'1',b:'−5',c:'6',d:'0',e:'0'},blank:{a:'',b:'',c:'',d:'',e:''},
 form(U){return `<div class="row">${U.L('Bậc',U.Sel('n',[[2,2],[3,3],[4,4]]))}${U.L('Dấu',U.Sel('s',['>','<','>=','<='].map(s=>[s,s.replace('>=','≥').replace('<=','≤').replace('<','&lt;')])))}</div>`+polyForm(U,+U.st().n)+` ${{'>':'>','<':'&lt;','>=':'≥','<=':'≤'}[U.st().s]} 0</div>`},
 calc(U){const c=range(+U.st().n+1).map(i=>U.num('abcde'[i]));if(c[0]===0)bad('Hệ số a phải khác 0');const [a,b]=ineq(c,U.st().s);return `<p class="big">${U.esc(a)}</p><p class="note">Tập nghiệm: ${U.esc(b)}</p>`}},
{id:'table',name:'Bảng giá trị, đồ thị',desc:'f(x) và g(x)',init:{f:'x^2−3',g:'2x',a:'−4',b:'4',s:'1'},blank:{f:'',g:''},
 form(U){return U.L('f(x)',U.F('f',{fn:1,ph:'ví dụ x^2−3'}))+U.L('g(x), có thể bỏ trống',U.F('g',{fn:1,ph:''}))+`<div class="row">${U.L('Từ x',U.F('a'))}${U.L('Đến x',U.F('b'))}${U.L('Bước',U.F('s'))}</div>`},
 fns(U){return ['f','g'].filter(k=>String(U.st()[k]||'').trim()).map(k=>{const n=parse(norm(U.st()[k],true));if(n[0]==='=')bad(SYN);const V={...CTX.vars};return [k,x=>{V.x=x;try{const v=ev(n,V);return Number.isFinite(v)?v:NaN}catch{return NaN}}]})},
 calc(U){
  const a=U.num('a'),b=U.num('b'),s=U.num('s'),fs=this.fns(U);if(!fs.length)bad('Nhập f(x) để xem bảng và đồ thị');if(b<=a)bad('"Đến x" phải lớn hơn "Từ x"');if(s<=0)bad('Bước phải lớn hơn 0');
  const n=Math.floor((b-a)/s+1e-9)+1;if(n>500)bad('Tối đa 500 dòng, hãy tăng bước');
  return `<svg id="plot" role="img" aria-label="Đồ thị hàm số"></svg><div class="scroll"><table class="tb"><tr><th>x</th>${fs.map(([k])=>`<th>${k}(x)</th>`).join('')}</tr>${range(n).map(i=>{const x=add(a,mul(i,s));return `<tr><td>${show(x,10)}</td>${fs.map(([,f])=>{const y=f(x);return `<td>${Number.isNaN(y)?'không xác định':show(y,10)}</td>`}).join('')}</tr>`}).join('')}</table></div>`;
 },
 after(U){
  const el=U.$('plot');if(!el)return;const a=U.num('a'),b=U.num('b'),fs=this.fns(U),W=el.clientWidth||320,H=300,N=400;
  const P=fs.map(([k,f])=>[k,range(N+1).map(i=>{const x=a+(b-a)*i/N;return [x,f(x)]})]),ys=P.flatMap(p=>p[1].map(q=>q[1])).filter(Number.isFinite).sort((x,y)=>x-y);
  if(!ys.length){el.innerHTML='';return}
  const q=t=>ys[Math.floor(t*(ys.length-1))],iq=q(.9)-q(.1);let lo=Math.max(ys[0],q(.1)-3*iq),hi=Math.min(ys.at(-1),q(.9)+3*iq);if(hi-lo<1e-12){lo-=1;hi+=1}const pd=(hi-lo)*.07;lo-=pd;hi+=pd;
  const step=(r,n)=>{const p=10**Math.floor(Math.log10(r/n)),m=r/n/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p},tk=(l,h,n)=>{const s=step(h-l,n),o=[];for(let v=Math.ceil(l/s-1e-9)*s;v<=h+s*1e-9;v+=s)o.push(prec(v,10)+0);return o};
  const ty=tk(lo,hi,5),ml=Math.min(90,12+8*Math.max(...ty.map(v=>show(v,6).length))),X=x=>ml+(x-a)/(b-a)*(W-ml-12),Y=y=>12+(hi-y)/(hi-lo)*(H-42),co=['var(--al)','var(--sh)'];
  const line=pts=>{let d='',pen=false,py=0;for(const [x,y] of pts){if(!Number.isFinite(y)||y<lo-(hi-lo)||y>hi+(hi-lo)){pen=false;continue}if(pen&&Math.abs(y-py)>(hi-lo)*.8)pen=false;d+=`${pen?'L':'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;pen=true;py=y}return d};
  el.innerHTML=`<defs><clipPath id="cp"><rect x="${ml}" y="12" width="${W-ml-12}" height="${H-42}"/></clipPath></defs>`+
   ty.map(v=>`<path d="M${ml} ${Y(v)}H${W-12}" stroke="var(${v===0?'--soft':'--line'})"/><text x="${ml-6}" y="${Y(v)+4}" text-anchor="end" fill="var(--soft)">${show(v,6)}</text>`).join('')+
   tk(a,b,W<420?4:7).map(v=>`<path d="M${X(v)} 12V${H-30}" stroke="var(${v===0?'--soft':'--line'})"/><text x="${X(v)}" y="${H-10}" text-anchor="middle" fill="var(--soft)">${show(v,6)}</text>`).join('')+
   P.map(([,p],i)=>`<path clip-path="url(#cp)" d="${line(p)}" fill="none" stroke="${co[i]}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')+
   P.map(([k],i)=>`<g transform="translate(${ml+8+i*62},16)"><rect width="56" height="22" rx="6" fill="var(--bg)"/><path d="M6 11h14" stroke="${co[i]}" stroke-width="3"/><text x="25" y="16" fill="var(--ink)">${k}(x)</text></g>`).join('');
 }},
{id:'mat',name:'Ma trận',desc:'định thức, nghịch đảo, nhân',init:{op:'mul',ra:2,ca:2,rb:2,cb:2,k:'2',...fill('a',[[1,2,0,0],[3,4,0,0],[0,0,1,0],[0,0,0,1]]),...fill('b',[[0,1,0,0],[1,0,0,0],[0,0,1,0],[0,0,0,1]])},blank:{k:'',...fill('a',range(4).map(()=>['','','',''])),...fill('b',range(4).map(()=>['','','','']))},
 form(U){const s=U.st(),two=['mul','rmul','add','sub'].includes(s.op),A=(p,n)=>`<div class="row">${U.L(n+': số hàng',U.Sel('r'+p,dims))}${U.L('Số cột',U.Sel('c'+p,dims))}</div>`+mats(U,p,+s['r'+p],+s['c'+p]);
  return U.L('Phép tính',U.Sel('op',[['mul','A × B'],['rmul','B × A'],['add','A + B'],['sub','A − B'],['det','Định thức det A'],['inv','Nghịch đảo A⁻¹'],['tr','Chuyển vị Aᵀ'],['pow','Lũy thừa Aᵏ'],['sc','k × A'],['rank','Hạng của A'],['rref','Bậc thang rút gọn của A']]))+(['pow','sc'].includes(s.op)?U.L('k',U.F('k')):'')+A('a','Ma trận A')+(two?A('b','Ma trận B'):'')},
 calc(U){
  const s=U.st(),o=s.op,two=['mul','rmul','add','sub'].includes(o),A=read(U,'a',+s.ra,+s.ca),B=two?read(U,'b',+s.rb,+s.cb):[[0]],k=['pow','sc'].includes(o)?U.num('k'):0;
  const [F,a,b,K]=field(A,B,[[k]]),n=a.length,sq=()=>n===a[0].length||bad('Cần ma trận vuông');
  const M=(x,y)=>{if(x[0].length!==y.length)bad('Số cột của ma trận trước phải bằng số hàng của ma trận sau');return x.map(r=>y[0].map((_,j)=>r.reduce((t,v,i)=>F.add(t,F.mul(v,y[i][j])),F.of(0))))},I=()=>range(n).map(i=>range(n).map(j=>F.of(+(i===j))));
  const inv=x=>{const r=rref(F,x.map((w,i)=>[...w,...I()[i]]),n);if(r.rank<n)bad('Ma trận không có nghịch đảo (định thức bằng 0)');return r.m.map(w=>w.slice(n))};
  if(o==='det'){sq();const d=rref(F,a).det,v=F.num(d);return [['det A',cell(d,F),v]]}
  if(o==='rank'){const r=rref(F,a).rank;return [['Hạng của A',r,r]]}
  let R;
  if(o==='mul')R=M(a,b);else if(o==='rmul')R=M(b,a);
  else if(o==='add'||o==='sub'){if(n!==b.length||a[0].length!==b[0].length)bad('Hai ma trận phải cùng cỡ');R=a.map((r,i)=>r.map((v,j)=>F.add(v,o==='sub'?F.neg(b[i][j]):b[i][j])))}
  else if(o==='inv'){sq();R=inv(a)}else if(o==='tr')R=a[0].map((_,j)=>a.map(r=>r[j]));
  else if(o==='sc')R=a.map(r=>r.map(v=>F.mul(v,K[0][0])));else if(o==='rref')R=rref(F,a).m;
  else{sq();if(!Number.isInteger(k)||Math.abs(k)>50)bad('k phải là số nguyên từ −50 đến 50');R=I();const x=k<0?inv(a):a;for(let i=0;i<Math.abs(k);i++)R=M(R,x)}
  return '<p class="note">Kết quả</p>'+matHTML(R,F);
 }},
{id:'vec',name:'Vectơ',desc:'tích vô hướng, có hướng, góc',init:{n:3,a0:'1',a1:'2',a2:'3',b0:'4',b1:'5',b2:'6'},blank:{a0:'',a1:'',a2:'',b0:'',b1:'',b2:''},
 form(U){const n=+U.st().n,V=p=>`<div class="row">${range(n).map(i=>U.F(p+i,{label:`${p.toUpperCase()} tọa độ ${i+1}`})).join('')}</div>`;return U.L('Số chiều',U.Sel('n',[[2,'2 chiều'],[3,'3 chiều']]))+`<p class="note">Vectơ a</p>${V('a')}<p class="note">Vectơ b</p>${V('b')}`},
 calc(U){
  const n=+U.st().n,a=range(n).map(i=>U.num('a'+i)),b=range(n).map(i=>U.num('b'+i)),T=v=>`(${v.map(x=>nice(x+0)).join('; ')})`,dot=a.reduce((s,v,i)=>add(s,mul(v,b[i])),0),q=v=>Math.sqrt(v.reduce((s,x)=>add(s,mul(x,x)),0)),la=q(a),lb=q(b);
  const r=[['a + b',T(a.map((v,i)=>add(v,b[i])))],['a − b',T(a.map((v,i)=>add(v,-b[i])))],row('a · b (vô hướng)',dot)];
  if(n===3){const c=[[1,2],[2,0],[0,1]].map(([i,j])=>add(mul(a[i],b[j]),-mul(a[j],b[i])));r.push(['a × b (có hướng)',T(c)],row('Diện tích hình bình hành',q(c)))}else r.push(row('Diện tích hình bình hành',Math.abs(add(mul(a[0],b[1]),-mul(a[1],b[0])))));
  r.push(row('|a|',la),row('|b|',lb));
  if(la&&lb){const g=fromRad(Math.acos(Math.max(-1,Math.min(1,dot/la/lb))));r.push(['Góc giữa a và b',show(g,10)+['°',' rad',' grad'][CTX.ang],g]);r.push(['Vectơ đơn vị của a',T(a.map(v=>v/la))])}
  return r;
 }},
{id:'cplx',name:'Số phức, tọa độ cực',desc:'môđun, góc, liên hợp',init:{z:'3+4i',r:'2',t:'60'},blank:{z:'',r:'',t:''},
 form(U){return U.L('z = a + bi (hoặc biểu thức số phức)',U.F('z',{ph:'3+4i'}))+`<p class="note">Đổi từ dạng cực r∠θ, góc tính theo ${['độ','radian','grad'][CTX.ang=U.S.ang]}</p><div class="row">${U.L('r',U.F('r'))}${U.L('θ',U.F('t'))}</div>`},
 calc(U){const v=evaluate(norm(U.st().z||'0',true)),z=typeof v==='number'?C(v):v,m=Math.hypot(z.r,z.i),g=fromRad(Math.atan2(z.i,z.r)),r=U.num('r'),t=U.num('t'),w=C(prec(r*call('cos',t),14)+0,prec(r*call('sin',t),14)+0),T=z=>z.i?nice(z):nice(z.r),o=[['z',T(z)],row('|z|',m),['Góc θ',show(g,10),g],['Dạng cực',`${show(m,10)}∠${show(g,10)}`],['Liên hợp',T(C(z.r,-z.i+0))]];
  if(m){o.push(['1/z',T(cdiv(C(1),z))]);const s=Math.sqrt(m),h=Math.atan2(z.i,z.r)/2,c=tidy(C(s*Math.cos(h),s*Math.sin(h)));o.push(['Căn bậc hai','±('+T(c)+')'])}
  o.push([`${show(r,8)}∠${show(t,8)}`,T(w),null,`x = ${nice(w.r)}, y = ${nice(w.i)}`]);return o}},
{id:'base',name:'Hệ đếm',desc:'BIN, OCT, DEC, HEX, logic',pad:'h',init:{b:10,op:'none',p:'255',q:'15'},blank:{p:'',q:''},
 pick(k,U){const s=U.st();if(k==='b'){const o=s.last||10;for(const f of ['p','q'])try{s[f]=s[f]?inBase(parseBase(s[f],o),+s.b).replace(/[ .]/g,''):''}catch{s[f]=''}s.last=+s.b}},
 form(U){const s=U.st();s.last=+s.b;return `<div class="row">${U.L('Hệ nhập',U.Sel('b',[[10,'Thập phân (DEC)'],[16,'Thập lục (HEX)'],[2,'Nhị phân (BIN)'],[8,'Bát phân (OCT)']]))}${U.L('Phép tính',U.Sel('op',[['none','Chỉ đổi hệ'],['add','a + b'],['sub','a − b'],['mul','a × b'],['div','a ÷ b (lấy nguyên)'],['and','a AND b'],['or','a OR b'],['xor','a XOR b'],['xnor','a XNOR b'],['not','NOT a'],['neg','−a']]))}</div>`+U.L('a',U.F('p'))+(['none','not','neg'].includes(s.op)?'':U.L('b',U.F('q')))+'<p class="note">Số nguyên có dấu 32 bit.</p>'},
 calc(U){const s=U.st(),a=parseBase(s.p,+s.b),o=s.op,b=['none','not','neg'].includes(o)?0n:parseBase(s.q,+s.b);
  if(o==='div'&&b===0n)bad(ZERO);const r={none:()=>a,add:()=>a+b,sub:()=>a-b,mul:()=>a*b,div:()=>a/b,and:()=>a&b,or:()=>a|b,xor:()=>a^b,xnor:()=>~(a^b),not:()=>~a,neg:()=>-a}[o]();
  if(r>2147483647n||r<-2147483648n)bad('Kết quả vượt quá 32 bit');
  return [['DEC',inBase(r,10),Number(r)],['HEX',inBase(r,16)],['BIN',inBase(r,2)],['OCT',inBase(r,8)]]}},
{id:'stat',name:'Thống kê, hồi quy',desc:'trung bình, σ, tứ phân vị',init:{t:'one',n:5,x0:'6',y0:'2',x1:'7',y1:'5',x2:'8',y2:'8',x3:'9',y3:'4',x4:'10',y4:'1',p:''},blank:{n:5,x0:'',y0:'',x1:'',y1:'',x2:'',y2:'',x3:'',y3:'',x4:'',y4:'',p:''},
 more(U){U.st().n=+U.st().n+1},act(a,U){const s=U.st();if(a==='add')s.n=+s.n+1;else if(+s.n>1){s.n=+s.n-1;delete s['x'+s.n];delete s['y'+s.n]}},
 paste(k,t,U){const s=U.st(),c=k?.[0]==='y'?'y':'x',i0=+(k?.slice(1)||0);t.trim().split(/\r?\n/).slice(0,2000).forEach((l,i)=>{const v=l.trim().split(/[\t;]+/);s[c+(i0+i)]=v[0];if(v[1]!==undefined&&c==='x')s['y'+(i0+i)]=v[1];s.n=Math.max(+s.n,i0+i+1)})},
 form(U){const s=U.st(),one=s.t==='one';return U.L('Loại',U.Sel('t',[['one','Một biến (x, tần số)'],...Object.entries(REG).map(([k,v])=>[k,'Hồi quy '+v[0]])]))+(one?'':U.L('Ước lượng tại giá trị (x hoặc y)',U.F('p',{ph:'bỏ trống nếu không cần'})))+`<div class="row"><span class="note">x</span><span class="note">${one?'Tần số':'y'}</span></div>`+range(+s.n).map(i=>`<div class="row">${U.F('x'+i,{ph:'',label:`x dòng ${i+1}`})}${U.F('y'+i,{ph:one?'1':'',label:`${one?'Tần số':'y'} dòng ${i+1}`})}</div>`).join('')+'<div class="row"><button class="act" data-act="add">Thêm dòng</button><button class="act" data-act="del">Bớt dòng</button></div><p class="note">Có thể dán cả cột số từ Excel vào ô đầu tiên.</p>'},
 calc(U){
  const s=U.st(),d=[],set=k=>String(s[k]??'').trim()!=='',one=s.t==='one';
  for(let i=0;i<+s.n;i++)if(set('x'+i)){if(!one&&!set('y'+i))continue;d.push([U.num('x'+i),set('y'+i)?U.num('y'+i):1])}
  if(one){const r=stat1(d);return [['Số giá trị n',S3(r.n),r.n],row('Trung bình x̄',r.m),row('Tổng Σx',r.s1),row('Σx²',r.s2),['Độ lệch chuẩn σ (tổng thể)',show(r.sd,10),r.sd],['Độ lệch chuẩn s (mẫu)',r.s===null?'cần ít nhất 2 giá trị':show(r.s,10),r.s],['Phương sai σ²',show(r.var,10),r.var],row('Nhỏ nhất',r.min),row('Q₁',r.q1),row('Trung vị',r.med),row('Q₃',r.q3),row('Lớn nhất',r.max),['Mốt',r.mode.length?r.mode.map(v=>nice(v)).join('; '):'không có']]}
  const r=regress(d,s.t),R=(l,v)=>[l,show(v,10),v],o=[['Mô hình',REG[s.t][0]],R('A',r.A),R('B',r.B)];
  if(s.t==='quad')o.push(R('C',r.C),R('R²',r.r2));else if(r.r!==null)o.push(R('Hệ số tương quan r',r.r));
  if(set('p')){const p=U.num('p'),w=(l,v)=>o.push([l,Number.isFinite(v)?show(v,10):'không xác định',Number.isFinite(v)?v:null]);w(`ŷ khi x = ${show(p,8)}`,r.f(p));if(r.g)w(`x̂ khi y = ${show(p,8)}`,r.g(p))}
  o.push(['Số cặp n',d.length]);return o;
 }},
{id:'dist',name:'Phân phối xác suất',desc:'chuẩn, nhị thức, Poisson',init:{t:'norm',a:'−1',b:'1',m:'0',s:'1',n:'10',k:'3',p:'0,5',l:'2',q:'0,95'},
 form(U){const t=U.st().t,R=(...a)=>`<div class="row">${a.map(([l,k])=>U.L(l,U.F(k))).join('')}</div>`;return U.L('Loại',U.Sel('t',[['norm','Phân phối chuẩn'],['inv','Chuẩn ngược'],['bin','Nhị thức'],['poi','Poisson']]))+{norm:R(['Cận dưới','a'],['Cận trên','b'])+R(['Trung bình μ','m'],['Độ lệch chuẩn σ','s']),inv:R(['Diện tích bên trái P(X ≤ x)','q'])+R(['Trung bình μ','m'],['Độ lệch chuẩn σ','s']),bin:R(['Số thành công k','k'],['Số lần thử n','n'],['Xác suất p','p']),poi:R(['Số lần k','k'],['Trung bình λ','l'])}[t]},
 calc(U){
  const t=U.st().t,R=(l,v)=>[l,show(v,10),v],D=(pd,hi)=>{const k=U.num('k');if(!Number.isInteger(k)||k<0||k>1e5)bad('k phải là số nguyên từ 0 đến 100.000');let c=0;for(let i=0;i<=Math.min(k,hi);i++)c+=pd(i);c=Math.min(1,c);const p=pd(k);return [R(`P(X = ${k})`,p),R(`P(X ≤ ${k})`,c),R(`P(X < ${k})`.replace('<','&lt;'),Math.max(0,c-p)),R(`P(X ≥ ${k})`,Math.min(1,Math.max(0,1-c+p))),R(`P(X > ${k})`,Math.max(0,1-c))]};
  if(t==='norm'||t==='inv'){
    const m=U.num('m'),s=U.num('s');if(s<=0)bad('σ phải lớn hơn 0');
    if(t==='inv'){const z=normInv(U.num('q'));return [R('x',m+z*s),R('z',z)]}
    const a=U.num('a'),b=U.num('b');if(b<a)bad('Cận trên phải lớn hơn cận dưới');const za=(a-m)/s,zb=(b-m)/s,pd=x=>Math.exp(-(((x-m)/s)**2)/2)/(s*Math.sqrt(2*Math.PI));
    return [R(`P(${show(a,8)} ≤ X ≤ ${show(b,8)})`,normBetween(za,zb)),R(`P(X ≤ ${show(a,8)})`,Phi(za)),R(`P(X ≤ ${show(b,8)})`,Phi(zb)),R(`P(X ≥ ${show(b,8)})`,Phi(-zb)),R(`Mật độ tại ${show(a,8)}`,pd(a))];
  }
  if(t==='bin'){const n=U.num('n'),p=U.num('p');if(!Number.isInteger(n)||n<0||n>1e4)bad('n phải là số nguyên từ 0 đến 10.000');if(p<0||p>1)bad('p phải nằm từ 0 đến 1');return [...D(k=>binPD(n,k,p),n),R('Kỳ vọng np',mul(n,p)),R('Độ lệch chuẩn',Math.sqrt(n*p*(1-p)))]}
  const l=U.num('l');if(l<0)bad('λ không được âm');if(U.num('k')>5000)bad('k tối đa 5.000');return D(k=>poiPD(k,l),Infinity);
 }},
{id:'numb',name:'Số học',desc:'ƯCLN, BCNN, thừa số, chia dư',init:{a:'360',b:'84'},blank:{a:'',b:''},
 form(U){return `<div class="row">${U.L('a',U.F('a'))}${U.L('b',U.F('b'))}</div>`},
 calc(U){const a=safeInt(U.num('a')),b=safeInt(U.num('b')),f=n=>Math.abs(n)>1e13?'quá lớn':Math.abs(n)<2?S3(n):(n<0?'−':'')+ftext(Math.abs(n)),g=gcd(a,b),l=lcm(a,b),o=[['a = '+S3(a),f(a)],['b = '+S3(b),f(b)],['ƯCLN',S3(g),g],['BCNN',show(l),l]];if(b){const k=Math.floor(a/b)*1,r=a-k*b,[Q,R]=r<0?[k+1,r-b]:[k,r];o.push(['a chia b',`${S3(Q)} dư ${S3(R)}`]);o.push(row('a/b rút gọn',a/b))}return o}},
{id:'ratio',name:'Tỉ lệ',desc:'tìm x trong a : b = c : x',init:{t:'d',a:'2',b:'3',c:'8'},blank:{a:'',b:'',c:''},
 form(U){return U.L('Dạng',U.Sel('t',[['d','a : b = c : x'],['c','a : b = x : c']]))+`<div class="row">${['a','b','c'].map(k=>U.L(k,U.F(k))).join('')}</div>`},
 calc(U){const [a,b,c]=['a','b','c'].map(U.num),t=U.st().t;if(b===0||a===0)bad('a và b phải khác 0');return [row('x',t==='d'?mul(b,c)/a:mul(a,c)/b)]}},
{id:'unit',name:'Đổi đơn vị',desc:'độ dài, diện tích, vàng, nhiệt độ',init:{t:'Độ dài',v:'1',u:0},blank:{v:''},
 pick(k,U){if(k==='t')U.st().u=0},
 form(U){return U.L('Đại lượng',U.Sel('t',Object.keys(UNITS).map(k=>[k,k])))+`<div class="row">${U.L('Giá trị',U.F('v'))}${U.L('Đơn vị',U.Sel('u',UNITS[U.st().t].map((x,i)=>[i,x[0]])))}</div>`},
 calc(U){const l=UNITS[U.st().t],[,k,o=0]=l[U.st().u],b=(U.num('v')+o)*k;return l.map(([n,f,z=0],i)=>[n,i,prec(b/f-z,12)+0]).filter(r=>r[1]!==+U.st().u).map(([n,,v])=>[n,show(v,10),v])}},
];
