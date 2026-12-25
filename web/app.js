// Giao diện máy tính chính và khung cho các chế độ
{
const $=i=>document.getElementById(i),ex=$('ex'),out=$('out'),KEY='may-tinh-bo-tui';
const S={ver:2,s:'',c:0,done:false,v:null,sol:null,f:0,ans:0,M:0,V:{},H:[],ang:0,sci:true,T:{},open:'',skin:'than',style:'kinh',fix:-1,pref:0,snd:false,pre:0},undo=[];
const coarse=matchMedia('(pointer:coarse)').matches;
let layer=0,hyp=false,err='',shown='0',hi=-1;
const FN=new RegExp(`((?:${FNAME})\\(|${OPS})$`),FF=new RegExp(`^((?:${FNAME})\\(|${OPS})`);
const TRAIL=new RegExp(`(?:[+−×÷^ᴇ=;]|${OPS})+$`),ISOP=new RegExp(`^(?:[+×÷^=;−]|${OPS})`),POST=new RegExp(`^(?:[+−×÷^%!=]|${OPS})`),MULTI=/^(logₐ|ƯCLN|BCNN|RanInt|∫|d⁄dx|Σ|Π)\($/;
const x=(a,b)=>`${a}<sup>${b}</sup>`,box='<i class="bx"></i>';
// Mỗi phím: [mặt phím, lệnh, tên đọc, [nhãn SHIFT, lệnh], [nhãn ALPHA, lệnh]]
const K1=[
 ['SHIFT','shift','SHIFT: chức năng màu xanh lá'],['ALPHA','alpha','ALPHA: chức năng màu xanh dương'],['dpad'],['MODE','menu','Chế độ'],['HÀM','cat','Danh sách hàm và hằng số'],
 ['CALC','calc','Tính với giá trị của biến',['SOLVE','solve'],['=','=']],['∫dx','∫(','Tích phân: ∫(f(x);a;b)',['d/dx','d⁄dx('],[';',';']],[x('x','−1'),'^(−1)','Nghịch đảo',['x!','!'],['z','z']],['logₐ','logₐ(','Logarit cơ số a: logₐ(a;x)',['Σ','Σ('],['Π','Π(']],
 [`<span class="fr">${box}${box}</span>`,'÷','Phân số',['a b/c','mixed'],['mod','mod']],['√'+box,'√(','Căn bậc hai',['³√','³√('],['%','%']],[x('x','2'),'^2','Bình phương',[x('x','3'),'^3'],['ceil','ceil(']],[x('x',box),'^','Lũy thừa',[x('','n')+'√x','^(1÷'],['floor','intg(']],['log','log(','Logarit cơ số 10',[x('10','x'),'10^('],['int','int(']],['ln','ln(','Logarit tự nhiên',[x('e','x'),'e^('],['conj','conj(']],
 ['(−)','neg','Đổi dấu',['∠','arg('],['A','A']],['°′″','dms','Độ phút giây',['FACT','fact'],['B','B']],['hyp','hyp','Hyperbolic: bấm rồi chọn sin, cos, tan',['|x|','abs('],['C','C']],['sin','sin(','sin',[x('sin','−1'),'sin⁻¹('],['D','D']],['cos','cos(','cos',[x('cos','−1'),'cos⁻¹('],['E','E']],['tan','tan(','tan',[x('tan','−1'),'tan⁻¹('],['F','F']],
 ['RCL','vars','Gọi và lưu biến nhớ',['STO','vars'],['CLRv','clrv']],['ENG','eng','Dạng kỹ thuật',['i','i'],['y','y']],['(','(','Mở ngoặc',['%','%'],['x','x']],[')',')','Đóng ngoặc',[';',';'],['=','=']],['S⇔D','sd','Đổi dạng kết quả',['MR','mr'],['MC','mc']],['M+','mp','Cộng vào bộ nhớ',['M−','mm'],['M','M']],
];
const K2=[
 ['7',,,['CONST','const']],['8',,,['CONV','t:unit']],['9',,,['TABLE','t:table']],['⌫','bs','Xóa một ký tự',['UNDO','undo']],['AC','ac','Xóa biểu thức',['CLR ALL','all']],
 ['4',,,['MATRIX','t:mat'],['EQN','t:eq']],['5',,,['VECTOR','t:vec'],['INEQ','t:ineq']],['6',,,['BASE','t:base'],['RATIO','t:ratio']],['×','×','Nhân',['nPr','nPr'],['GCD','ƯCLN(']],['÷','÷','Chia',['nCr','nCr'],['LCM','BCNN(']],
 ['1',,,['STAT','t:stat']],['2',,,['CMPLX','t:cplx']],['3',,,['DISTR','t:dist']],['+','+','Cộng',['Pol','t:cplx']],['−','−','Trừ',['FACTOR','t:numb']],
 ['0',,,['COPY','copy']],[',',',','Dấu thập phân',['Ran#','rnd'],['RanInt','RanInt(']],[x('×10','x'),'ᴇ','Nhân 10 mũ',['π','π'],['e','e']],['Ans','ans','Kết quả trước',['PreAns','pre']],['=','eq','Bằng',['HISTORY','his']],
];
const KS=[
 ['(','('],[')',')'],['√','√(','Căn bậc hai'],['S⇔D','sd','Đổi dạng kết quả'],
 ['AC','ac','Xóa biểu thức'],['⌫','bs','Xóa một ký tự'],['%','%','Phần trăm'],['÷','÷','Chia'],
 ['7'],['8'],['9'],['×','×','Nhân'],['4'],['5'],['6'],['−','−','Trừ'],['1'],['2'],['3'],['+','+','Cộng'],
 ['±','neg','Đổi dấu'],['0'],[',',',','Dấu thập phân'],['=','eq','Bằng'],
];
const CAT=[
 ['Giải tích, dùng biến x',[['∫(','∫ tích phân','f(x); a; b'],['d⁄dx(','d/dx đạo hàm','f(x); a'],['Σ(','Σ tổng','f(x); a; b'],['Π(','Π tích','f(x); a; b']],1],
 ['Hyperbolic',['sinh(','cosh(','tanh(','sinh⁻¹(','cosh⁻¹(','tanh⁻¹('].map(k=>[k,k.slice(0,-1)])],
 ['Số học',[['ƯCLN(','ƯCLN','a; b'],['BCNN(','BCNN','a; b'],['mod','mod','số dư'],['int(','int','phần nguyên'],['intg(','floor','làm tròn xuống'],['ceil(','ceil','làm tròn lên'],['RanInt(','RanInt','a; b'],['logₐ(','logₐ','a; x'],['%','%','phần trăm'],['rnd','Rand','0 đến 1']]],
 ['Tổ hợp',[['nCr','nCr','tổ hợp'],['nPr','nPr','chỉnh hợp'],['!','n!','giai thừa']]],
 ['Số phức',[['i','i','đơn vị ảo'],['conj(','conj','liên hợp'],['arg(','arg','góc'],['abs(','|z|','môđun']]],
 ['Biến',['A','B','C','D','E','F','M','x','y','z'].map(k=>[k,k])],
];
const keys=a=>a.map(([l,k=l,n,sh,al])=>l==='dpad'?`<div class="dpad"><button data-k="up" aria-label="Phép tính trước">▲</button><button data-k="left" aria-label="Con trỏ sang trái">◀</button><button data-k="right" aria-label="Con trỏ sang phải">▶</button><button data-k="down" aria-label="Phép tính sau">▼</button></div>`:
 `<button data-k="${k}"${sh?` data-s="${sh[1]}"`:''}${al?` data-a="${al[1]}"`:''}${n?` aria-label="${n}" title="${n}"`:''}><span class="lb">${sh?`<i class="s">${sh[0]}</i>`:''}${al?`<i class="a">${al[0]}</i>`:''}</span><b>${l}</b></button>`).join('');
// Con trỏ đang ở trong hàm nhiều tham số chưa đóng?
function inner(){const st=[];for(const m of S.s.slice(0,S.c).matchAll(new RegExp(`(?:${FNAME})?\\(|\\)`,'g')))m[0]===')'?st.pop():st.push(m[0]);return !S.done&&MULTI.test(st.at(-1)||'')}
function drawKeys(){
  $('app').dataset.layer=layer;
  $('app').classList.toggle('hyp',hyp);
  // Đang nhập hàm nhiều tham số thì phím S⇔D tạm thành dấu ;
  const b=$(S.sci?'sci':'simple').querySelector('[data-k="sd"],[data-k=";"]'),k=inner()?';':'sd';
  if(b.dataset.k!==k){b.dataset.k=k;b.lastChild.textContent=k===';'?';':'S⇔D';b.classList.toggle('on',k===';')}
}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const sync=()=>{CTX.ang=S.ang;CTX.vars=Object.assign({},S.V,{M:S.M})};
const tryEval=s=>{if(s.includes('RanInt'))return null;try{return evaluate(s)}catch{return null}};
const caret=()=>{const g=ex.value;let p=0;for(let n=S.c;n>0&&p<g.length;p++)if(g[p]!=='.')n--;ex.setSelectionRange(p,p)};
const solText=o=>o.all?'Đúng với mọi '+o.name:o.name+' = '+o.roots.map(r=>nice(r)).join('; ')+(o.more?'; …':'');
function render(){
  const g=group(S.s);
  if(ex.value!==g)ex.value=g;
  caret();
  if(S.c===S.s.length)ex.scrollLeft=ex.scrollWidth;
  sync();
  const eq=S.s.includes('='),v=S.done?S.v:S.s?tryEval(S.s)??tryEval(S.s.replace(new RegExp(`(?:[+−×÷^ᴇ(;]|${FNAME}|${OPS})+$`),'')):0;
  const fs=v===null||S.sol&&S.done?[]:forms(v);if(S.f>=fs.length)S.f=0;
  if(fs.length&&S.fix>=0&&typeof v==='number'&&Math.abs(v)<1e15)fs[0][1]=group((v<0?'−':'')+Math.abs(v).toFixed(S.fix).replace('.',','));
  const txt=shown=err||(S.done&&S.sol?solText(S.sol):!S.done&&(eq||S.s.includes('RanInt'))?eq?'Bấm = để giải':'Bấm = để tính':fs.length?fs[S.f][1]:'');
  const stack=!err&&S.f&&/số|xác/.test(fs[S.f][0])&&/[/√]/.test(txt);
  if(stack)out.innerHTML=mathText(txt);else out.textContent=txt;
  out.setAttribute('aria-label',txt);out.style.setProperty('--n',Math.max(6,stack?txt.length*.7:txt.length));
  out.className=err||!S.done&&!fs.length?'err':stack?'st':txt.length>26?'long':S.done||!S.s?'':'live';
  // Công thức dạng sách giáo khoa
  let tb='';if(/[÷^√∫ΣΠ⁄]|logₐ|abs|nCr|nPr/.test(S.s)){for(const q of [S.s,S.s.replace(new RegExp(`(?:[+−×÷^ᴇ(;=]|${FNAME}|${OPS})+$`),'')])try{tb=mathml(math(parse(q)));break}catch{}}
  if($('tb').innerHTML!==tb){$('tb').innerHTML=tb;$('tb').scrollLeft=S.done?0:1e5}
  const x=!S.f&&S.done&&fs[1]&&/số|xác/.test(fs[1][0])?'= '+fs[1][1]:S.f?fs[S.f][0]:'';
  $('ang').textContent=$('st-ang').textContent=['DEG','RAD','GRA'][S.ang];
  $('st-s').className=layer===1?'on':'';$('st-a').className=layer===2?'on':'';$('st-h').className=hyp?'on':'';
  $('st-m').textContent=S.M?'M='+show(S.M,8):'';$('st-f').textContent=x;
  $('mode').textContent=S.sci?'Đơn giản':'Đầy đủ';$('ang').hidden=!S.sci;$('undo').disabled=!undo.length;
  $('app').classList.toggle('sci',S.sci);$('sci').hidden=!S.sci;$('num').hidden=!S.sci;$('simple').hidden=S.sci;paint();drawKeys();
  cur();save();
}
// Màu máy và kiểu phím; bản Android còn đổi màu thanh trạng thái theo
let pt='';
function paint(){
  const k=S.skin+S.style;if(k===pt)return;pt=k;
  const d=document.documentElement;d.dataset.skin=S.skin;d.dataset.style=S.style;
  const c=getComputedStyle(d),bar=c.getPropertyValue(S.style==='kinh'?'--w0':'--bg').trim();
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',bar);
  try{window.AndroidApp?.setBars(bar,c.colorScheme==='light')}catch{}
}
function drawHis(){
  $('none').hidden=!!S.H.length;$('hc').hidden=!S.H.length;
  $('list').replaceChildren(...S.H.map((h,i)=>{
    const li=document.createElement('li');
    for(const [c,t,n] of [['e',group(h.s),'Dùng lại biểu thức'],['r',h.o?solText(h.o):show(h.v),'Dùng kết quả']]){
      const b=document.createElement('button');b.className=c;b.textContent=t;b.title=n;b.dataset.i=i;li.append(b);
    }
    return li;
  }));
}
const mark=()=>{undo.push(JSON.stringify([S.s,S.c,S.done,S.v,S.H,S.sol]));if(undo.length>60)undo.shift()};
const put=(s,c=s.length)=>{S.s=s;S.c=c;S.done=false;S.sol=null;S.f=0;err=''};
function splice(t,del=0){put(S.s.slice(0,S.c-del)+t+S.s.slice(S.c),S.c-del+t.length)}
function insert(k){
  const post=POST.test(k);
  if(S.done)put(post?literal(S.v):'');
  const b=S.s.slice(0,S.c),last=b.at(-1)||'';
  if(k==='dms'){if(!/\d$/.test(b))return;return splice(/°\d+(,\d*)?$/.test(b)?'′':/′\d+(,\d*)?$/.test(b)?'″':'°')}
  if(k===','){
    const n=b.match(/[\d,ᴇ−]*$/)[0].split('−').pop();
    if(n.includes(',')||n.includes('ᴇ'))return;
    return splice(/\d/.test(last)?',':'0,');
  }
  if(k==='ᴇ'){if(!/(^|[^\dᴇ,])\d+(,\d*)?$/.test(b))return;return splice('ᴇ')}
  if(k==='='&&S.s.includes('='))return;
  if(k===';'&&!inner())return;
  if((post||k===';')&&k!=='−'){
    if(!b||last==='(')return;
    const m=b.match(TRAIL);
    if(m){const r=b.slice(0,-m[0].length);if(!r||r.endsWith('(')||/[;=]/.test(m[0]))return;if(ISOP.test(k))return splice(k,m[0].length);return}
  }
  if(k==='−'&&/[+−]$/.test(b))return splice('−',1);
  if(k===')'){const o=(b.match(/\(/g)||[]).length,c=(b.match(/\)/g)||[]).length;if(o<=c||/\($/.test(b)||TRAIL.test(b))return}
  if(/^\d$/.test(k)&&/(^|[^\d,ᴇ])0$/.test(b))return splice(k,1);
  splice(k);
}
function neg(){
  if(S.done){S.v=S.v===0?0:typeof S.v==='object'?{r:-S.v.r,i:-S.v.i}:-S.v;put(literal(S.v).replace(/^\((.*)\)$/,'$1'));return}
  const b=S.s.slice(0,S.c);let p=S.c;
  const m=b.match(/((?:\d+(?:,\d*)?)(?:ᴇ−?\d+)?|[πeiA-FMxyz])[%!]*$/);
  if(m)p-=m[0].length;
  else if(/\)[%!]*$/.test(b)){
    let d=0;p=b.lastIndexOf(')');
    for(;p>=0;p--){if(b[p]===')')d++;else if(b[p]==='('&&!--d)break}
    const f=b.slice(0,p+1).match(FN);if(f&&f[1].endsWith('('))p-=f[1].length-1;
  }
  const was=S.s[p-1]==='−'&&(p===1||(/[+−×÷^(ᴇ=;]/.test(S.s[p-2])||new RegExp(`(?:${OPS})$`).test(S.s.slice(0,p-1))));
  put(was?S.s.slice(0,p-1)+S.s.slice(p):S.s.slice(0,p)+'−'+S.s.slice(p),S.c+(was?-1:1));
}
function back(){
  if(S.done){put(S.s);return}
  const a=raw(ex.selectionStart),z=raw(ex.selectionEnd);
  if(z>a){put(S.s.slice(0,a)+S.s.slice(z),a);return}
  const f=S.s.slice(0,S.c).match(FN);if(S.c)splice('',f?f[0].length:1);
}
function equals(){
  if(!S.s||S.done)return;
  try{
    sync();S.sol=null;S.f=0;
    if(S.s.includes('=')){S.sol=solveFor(S.s);S.v=S.sol.roots[0]??0;if(!S.sol.all)S.V[S.sol.name]=S.v}
    else S.v=evaluate(S.s);
    S.pre=S.ans;S.ans=S.v;hi=-1;
    if(S.pref&&!S.sol&&/số|xác/.test(forms(S.v)[1]?.[0]||''))S.f=1;S.done=true;err='';S.c=S.s.length;
    S.H=[{s:S.s,v:S.v,...S.sol&&{o:S.sol}},...S.H].slice(0,100);drawHis();
  }catch(e){err=e.message}
}
function mem(sg){
  const v=S.done?S.v:tryEval(S.s);
  if(v===null||typeof v==='object'){err='Chưa có kết quả để lưu vào bộ nhớ';return}
  S.M=add(S.M,sg*v);if(S.s&&!S.done){equals()}
}
const value=v=>{if(S.done)put('');splice(literal(v))};
const sheet=id=>{for(const i of ['menu','cat','vars','look'])$(i).hidden=i!==id;$('modes').setAttribute('aria-expanded',id==='menu');if(id){his(false);({menu:drawMenu,cat:drawCat,vars:drawVars,look:drawLook})[id]();$(id).scrollTop=0}};
// Chuyển kết quả sang dạng có tên khớp; tính trước nếu chưa bấm =
function form(re,none){
  if(!S.done)equals();if(err||!S.done||S.sol){render();return}
  const i=forms(S.v).findIndex(f=>re.test(f[0]));
  if(i<0)flash(none);else S.f=S.f===i?0:i;render();
}
function go(d){ // ▲▼ xem lại phép tính cũ, ◀▶ di chuyển con trỏ
  if(d==='up'||d==='down'){
    const n=hi+(d==='up'?1:-1);if(n<0||n>=S.H.length)return;mark();put(S.H[n].s);hi=n;render();return;
  }
  if(S.done){S.done=false;S.sol=null;S.f=0;S.c=d==='left'?S.s.length:0}
  else{
    let c=raw(ex.selectionStart);const m=d==='left'?S.s.slice(0,c).match(FN):S.s.slice(c).match(FF),w=m?m[0].length:1;
    S.c=Math.max(0,Math.min(S.s.length,c+(d==='left'?-w:w)));
  }
  err='';render();ex.blur();if(!coarse)ex.focus({preventScroll:true});
  const g=ex.value.slice(0,ex.selectionStart).length/Math.max(1,ex.value.length);ex.scrollLeft=ex.scrollWidth*g-ex.clientWidth/2;cur();
}
let ft;const flash=t=>{$('msg').textContent=t;clearTimeout(ft);ft=setTimeout(()=>$('msg').textContent='',1800)};
let ac;function tick(){if(!S.snd)return;try{ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=1500;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.03);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.035)}catch{}}
const ACT={
  shift(){layer=layer===1?0:1},alpha(){layer=layer===2?0:2},hyp(){hyp=!hyp},
  menu(){sheet($('menu').hidden?'menu':'')},cat(){sheet($('cat').hidden?'cat':'')},vars(){sheet($('vars').hidden?'vars':'')},
  const(){sheet('cat');$('const').scrollIntoView()},his(){sheet('');his(!$('his').classList.contains('open'))},
  up(){go('up')},down(){go('down')},left(){go('left')},right(){go('right')},
  sd(){S.f++;render()},eng(){form(/ENG/,'Không có dạng ENG')},fact(){form(/Thừa số/,'Chỉ phân tích được số nguyên > 3')},mixed(){form(/Hỗn số/,'Không có dạng hỗn số')},
  calc(){if(varsOf(S.s).length&&!S.s.includes('='))sheet('vars');else press('eq')},
  solve(){if(!varsOf(S.s).length){flash('Biểu thức cần có ẩn x');return}if(S.done){S.done=false;S.sol=null}if(!S.s.includes('=')){mark();put(S.s+'=0')}press('eq')},
  clrv(){S.V={};flash('Đã xóa các biến');render()},undo(){revert()},copy(){copy()},
  all(){mark();S.V={};S.M=0;S.ans=S.pre=0;S.H=[];put('');drawHis();render();flash('Đã xóa tất cả')},
};
function press(k){
  tick();
  if(k!=='shift'&&k!=='alpha')layer=0;
  if(k!=='hyp'&&k!=='shift'&&hyp){k=k.replace(/^(sin|cos|tan)(⁻¹)?\($/,'$1h$2(');hyp=false}
  if(k.startsWith('t:')){sheet('');openTool(k.slice(2));return}
  if(ACT[k]){ACT[k]();render();return}
  sheet('');
  if(ex.selectionStart===ex.selectionEnd)S.c=snap(raw(ex.selectionStart));
  const was=[S.s,S.done].join();mark();
  const sel=raw(ex.selectionEnd)-raw(ex.selectionStart);
  if(sel>0&&!S.done&&!['bs','ac','eq','mc','mp','mm','neg'].includes(k)){const a=raw(ex.selectionStart);put(S.s.slice(0,a)+S.s.slice(a+sel),a)}
  err='';hi=-1;
  if(k==='ac')put('');else if(k==='bs')back();else if(k==='eq')equals();else if(k==='neg')neg();
  else if(k==='mc')S.M=0;else if(k==='mr')value(S.M);else if(k==='mp')mem(1);else if(k==='mm')mem(-1);
  else if(k==='ans')value(S.ans);else if(k==='pre')value(S.pre);else if(k==='rnd')value(Math.floor(Math.random()*1000)/1000);
  else insert(k);
  if(was===[S.s,S.done].join())undo.pop();
  render();
}
function revert(){if(!undo.length)return;[S.s,S.c,S.done,S.v,S.H,S.sol]=JSON.parse(undo.pop());err='';drawHis();render()}
// Không để con trỏ nằm giữa tên hàm
const WORD=new RegExp(`(?:${FNAME})\\(|${OPS}`,'g');
const snap=c=>{for(const m of S.s.matchAll(WORD))if(c>m.index&&c<m.index+m[0].length)return m.index+m[0].length;return c};
const raw=p=>ex.value.slice(0,p).replace(/\./g,'').length;

$('sci').innerHTML=keys(K1);$('num').innerHTML=keys(K2);$('simple').innerHTML=keys(KS);
const main=$('app');
const top=(t)=>`<div class="top"><h2>${t}</h2><button data-x="1">Đóng</button></div>`;
const drawMenu=()=>$('menu').innerHTML=top('Chế độ')+`<div class="chips wide">${TOOLS.map(t=>`<button data-t="${t.id}">${t.name}<small>${t.desc}</small></button>`).join('')}</div>`;
const drawCat=()=>$('cat').innerHTML=top('Hàm và hằng số')+CAT.map(([h,l,w])=>`<h3>${h}</h3><div class="chips${w?' wide':''}">${l.map(([k,t,d])=>`<button data-k="${k}">${t}${d?`<small>${d}</small>`:''}</button>`).join('')}</div>`).join('')+`<h3 id="const">Hằng số khoa học (CODATA 2022, đơn vị SI)</h3><div class="chips wide">${CONST.map(([s,n,v],i)=>`<button data-c="${i}">${s}<small>${n}</small><small>${show(v)}</small></button>`).join('')}</div>`;
const drawVars=()=>$('vars').innerHTML=top('Biến nhớ')+`<p>Gõ giá trị rồi biểu thức chứa biến sẽ tính lại ngay (như CALC). "Lưu" cất kết quả đang hiện vào biến (như STO).</p>`+['x','y','z','A','B','C','D','E','F','M'].map(k=>`<div class="var"><b>${k}</b><input class="f" id="var-${k}" data-v="${k}" autocomplete="off" aria-label="Giá trị ${k}" value="${group(plain(k==='M'?S.M:S.V[k]||0,17))}"><button data-sto="${k}">Lưu</button><button data-k="${k}">Chèn</button></div>`).join('');
const SKINS=[['than','Than chì'],['bac','Bạc cổ điển'],['dem','Xanh đêm'],['hong','Hồng'],['go','Đỏ rượu'],['oled','Đen tuyền']];
const seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-set="${k}" data-val="${v}" aria-pressed="${String(typeof S[k]==='string'?S[k]:+S[k])===String(v)}">${t}</button>`).join('')}</div>`;
const drawLook=()=>$('look').innerHTML=top('Giao diện và cài đặt')+`<h3>Màu máy</h3><div class="skins">${SKINS.map(([k,n])=>`<button data-skin="${k}" data-skinset="${k}" aria-pressed="${S.skin===k}"><span class="mini"><i></i><u></u><u></u><u></u><u></u></span>${n}</button>`).join('')}</div><h3>Kiểu phím</h3>${seg('style',[['kinh','Kính lỏng'],['noi','Phím nổi']])}<h3>Bàn phím</h3>${seg('sci',[[1,'Đầy đủ'],[0,'Đơn giản']])}<h3>Kết quả hiện trước</h3>${seg('pref',[[0,'Số thập phân'],[1,'Phân số, căn']])}<h3>Số chữ số thập phân (FIX)</h3>${seg('fix',[[-1,'Tự động'],[0,'0'],[2,'2'],[3,'3'],[4,'4'],[6,'6']])}<h3>Âm phím</h3>${seg('snd',[[0,'Tắt'],[1,'Bật']])}`;
main.addEventListener('change',e=>{
  const k=e.target.dataset.v;if(!k)return;
  let v=null;try{sync();v=evaluate(norm(e.target.value||'0',true))}catch{}
  if(typeof v==='number'){if(k==='M')S.M=v;else S.V[k]=v;if(S.done&&!S.sol&&varsOf(S.s).includes(k))S.done=false;render()}
  e.target.value=group(plain(k==='M'?S.M:S.V[k]||0,17));
});
document.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});
main.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.x)sheet('');
  else if(d.skinset){S.skin=d.skinset;drawLook();render()}
  else if(d.set){S[d.set]=['sci','snd'].includes(d.set)?d.val==='1':d.set==='style'?d.val:+d.val;if(d.set==='pref')S.f=0;tick();render();drawLook()}
  else if(d.t){sheet('');openTool(d.t)}
  else if(d.c){sheet('');mark();value(CONST[d.c][2]);render()}
  else if(d.sto){
    sync();const v=S.done?S.v:tryEval(S.s);if(typeof v!=='number')return;
    if(d.sto==='M')S.M=v;else S.V[d.sto]=v;render();$('var-'+d.sto).value=group(plain(v,17));b.textContent='Đã lưu';setTimeout(()=>b.textContent='Lưu',1200);
  }
  else if(d.k)press(b.closest('.k')&&(layer===1&&d.s||layer===2&&d.a)||d.k);
  else if(b.dataset.i){
    const h=S.H[b.dataset.i];mark();
    if(b.className==='e')put(h.s);else value(h.v);
    his(false);render();
  }
});
const his=o=>{$('his').classList.toggle('open',o);$('hb').setAttribute('aria-expanded',o)};
$('hb').onclick=()=>{sheet('');his(!$('his').classList.contains('open'))};$('hx').onclick=()=>his(false);
$('hc').onclick=()=>{mark();S.H=[];drawHis();render()};
$('modes').onclick=()=>sheet($('menu').hidden?'menu':'');
$('pal').onclick=()=>sheet($('look').hidden?'look':'');
$('ib').onclick=()=>{sheet('');his(false);$('info').showModal()};
$('info').onclick=e=>{if(e.target===$('info')||e.target.closest('button'))$('info').close()};
// Nút Back của Android: đóng lớp đang mở, trả false nếu không còn gì để đóng
window.appBack=()=>{
  if($('info').open)$('info').close();else if(S.open)closeTool();
  else if(['menu','cat','vars','look'].some(i=>!$(i).hidden))sheet('');
  else if($('his').classList.contains('open'))his(false);else return false;
  return true;
};
$('mode').onclick=()=>{S.sci=!S.sci;layer=0;hyp=false;sheet('');his(false);tick();render()};
$('ang').onclick=()=>{S.ang=(S.ang+1)%3;S.done=false;S.sol=null;err='';render()};
$('undo').onclick=revert;$('copy').onclick=()=>copy();
async function copy(){
  const v=S.done?S.v:S.s?tryEval(S.s):0;let ok=v!==null&&!err;
  const text=ok?(S.f||S.fix>=0||S.sol&&S.done?shown:plain(v).replace('ᴇ','E')).replace(/−/g,'-'):'';
  if(ok)try{await navigator.clipboard.writeText(text)}catch{
    const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove();
  }
  flash(ok?'Đã chép '+text:!text?'Chưa có kết quả':'Không chép được');
}
// Con trỏ tự vẽ khi ô biểu thức không có tiêu điểm (trên điện thoại)
const cv=document.createElement('canvas').getContext('2d');
function cur(){
  const f=getComputedStyle(ex);cv.font=`${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
  const w=cv.measureText(ex.value.slice(0,ex.selectionStart)).width-ex.scrollLeft;
  $('cur').style.transform=`translateX(${Math.max(0,Math.min(ex.clientWidth-2,w))}px)`;$('cur').hidden=S.done||document.activeElement===ex;
}
ex.addEventListener('scroll',()=>cur());ex.addEventListener('focus',()=>cur());ex.addEventListener('blur',()=>cur());document.fonts?.ready.then(()=>cur());
const typed={t:0,rest:''};
const MAP={'*':'×','/':'÷',':':'÷','-':'−','.':',','=':'eq',Enter:'eq',Escape:'ac',Backspace:'bs',Delete:'del',s:'sin(',c:'cos(',t:'tan(',l:'log(',n:'ln(',r:'√(',p:'π'};
document.addEventListener('keydown',e=>{
  if(S.open||$('info').open)return;
  if(e.key==='Escape'&&['menu','cat','vars','look'].some(i=>!$(i).hidden)){sheet('');return}
  if(e.target.tagName==='INPUT'&&e.target!==ex)return;
  if(e.key==='Escape'&&$('his').classList.contains('open')){his(false);return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();revert();return}
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const onBtn=document.activeElement?.tagName==='BUTTON';
  if(onBtn&&(e.key==='Enter'||e.key===' '))return;
  let k=MAP[e.key]||(/^[\d+,^()%!eixyz;A-FM]$/.test(e.key)?e.key:'')||(e.key.length===1&&MAP[e.key.toLowerCase()])||'';
  // Gõ đủ chữ "sin(", "ln(", "sqrt(" cũng được: bỏ qua các chữ còn lại của tên hàm đã chèn
  if(e.key.length===1){
    const near=e.timeStamp-typed.t<900,r=typed.rest;typed.t=e.timeStamp;
    if(near&&r[0]===e.key){typed.rest=r.slice(1);e.preventDefault();return}
    const swap=near&&{'og(n':'ln(','in(q':'√('}[r+e.key];
    if(swap){e.preventDefault();revert();press(swap);typed.rest=swap==='ln('?'(':'rt(';return}
    typed.rest={s:'in(',c:'os(',t:'an(',l:'og(',n:'(',r:'(',p:'i'}[e.key]||'';
  }
  if(!k){if(e.key.length===1)e.preventDefault();else if(document.activeElement!==ex&&/^(Arrow|Home|End)/.test(e.key))ex.focus();return}
  e.preventDefault();
  if(k==='del'){if(S.done)return;const i=raw(ex.selectionEnd);if(ex.selectionStart===ex.selectionEnd){if(i>=S.s.length)return;const f=S.s.slice(i).match(FF);S.c=i+(f?f[0].length:1);caret()}k='bs'}
  press(k);
  const b=[...document.querySelectorAll('.k:not([hidden]) button')].find(b=>b.dataset.k===k);
  if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),110)}
});
ex.addEventListener('beforeinput',e=>{if(e.data==='.'){e.preventDefault();press(',')}});
ex.addEventListener('input',()=>{mark();const c=clean(ex.value.slice(0,ex.selectionStart)).length;put(clean(ex.value),c);render()});
ex.addEventListener('paste',e=>{
  e.preventDefault();const t=clean(e.clipboardData.getData('text'),true);if(!t)return;
  mark();if(S.done)put('');else{const a=raw(ex.selectionStart),z=raw(ex.selectionEnd);put(S.s.slice(0,a)+S.s.slice(z),a)}
  splice(t);render();
});
document.addEventListener('selectionchange',()=>{if(document.activeElement===ex&&ex.selectionStart===ex.selectionEnd){const c=raw(ex.selectionStart);S.c=c;if(!S.done)drawKeys();cur()}});
/* ---------- Các chế độ (tools.js) ---------- */
let tool=null,foc=null;
const st=()=>S.T[tool.id]??={...tool.init};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const F=(k,o={})=>`<input class="f" id="t-${k}" data-f="${k}"${o.fn?' data-fn="1"':''} autocomplete="off" autocapitalize="off" spellcheck="false"${coarse?' inputmode="none"':''} aria-label="${o.label||k}" placeholder="${o.ph??'0'}" value="${esc(st()[k]??'')}">`;
const L=(t,h)=>`<label class="l">${t}${h}</label>`;
const Sel=(k,opts)=>`<select id="t-${k}" data-f="${k}">${opts.map(([v,t])=>`<option value="${v}"${String(st()[k])===String(v)?' selected':''}>${t}</option>`).join('')}</select>`;
const num=k=>{const t=st()[k];if(t===undefined||String(t).trim()==='')return 0;const v=evaluate(norm(String(t),true));return typeof v==='number'?v:bad('Chế độ này chỉ dùng số thực')};
const UI={F,L,Sel,num,st,esc,S,$};
function drawTool(){$('form').innerHTML=tool.form(UI);calc()}
function calc(){
  sync();let r;
  try{r=tool.calc(UI)}catch(e){r=`<p class="note err">${esc(e.message)}</p>`}
  if(Array.isArray(r))r=r.map(([l,t,v,s])=>typeof v==='number'?`<button class="rs" data-use="${v}" title="Đưa vào máy tính"><span>${l}</span><b>${t}${s?`<small>${s}</small>`:''}</b></button>`:`<div class="rs"><span>${l}</span><b>${t}${s?`<small>${s}</small>`:''}</b></div>`).join('');
  $('res').innerHTML=r;tool.after?.(UI);save();
}
function openTool(id){
  tool=TOOLS.find(t=>t.id===id);if(!tool)return;
  S.open=id;$('app').hidden=true;$('tool').hidden=false;$('tname').textContent=tool.name;foc=null;$('tool').classList.remove('touch');
  drawTool();$('body').scrollTop=0;
}
function closeTool(){S.open='';tool=null;$('tool').hidden=true;$('app').hidden=false;render();if(!coarse)ex.focus({preventScroll:true})}
$('tback').onclick=closeTool;
$('treset').onclick=()=>{delete S.T[tool.id];S.T[tool.id]={...tool.init,...tool.blank};drawTool()};
const setF=(k,v)=>{st()[k]=v;if(tool.live)tool.live(k,UI)};
$('form').addEventListener('input',e=>{const k=e.target.dataset.f;if(!k||e.target.tagName==='SELECT')return;setF(k,e.target.value);calc()});
$('form').addEventListener('change',e=>{const k=e.target.dataset.f;if(e.target.tagName==='SELECT'&&k){st()[k]=e.target.value;tool.pick?.(k,UI);drawTool()}});
$('form').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a){tool.act(a.dataset.act,UI);drawTool()}});
$('form').addEventListener('beforeinput',e=>{if(e.data==='.'&&!tool.dot){e.preventDefault();typeF(',')}});
$('form').addEventListener('paste',e=>{const t=e.clipboardData.getData('text');if(tool.paste&&/[\n\t]/.test(t.trim())){e.preventDefault();tool.paste(e.target.dataset.f,t,UI);drawTool()}});
$('form').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.f){e.preventDefault();next()}});
document.addEventListener('keydown',e=>{if(S.open&&e.key==='Escape')closeTool()});
$('res').addEventListener('click',e=>{const b=e.target.closest('[data-use]');if(b){const v=+b.dataset.use;closeTool();mark();value(v);render()}});
function typeF(t){
  const el=foc&&$(foc);if(!el)return;
  let a=el.selectionStart,b=el.selectionEnd;
  if(t==='bs'){if(a===b){const f=el.value.slice(0,a).match(FN);a=Math.max(0,a-(f?f[0].length:1))}t=''}
  el.setRangeText(t,a,b,'end');el.scrollLeft=el.scrollWidth;setF(el.dataset.f,el.value);calc();
}
function next(){
  const a=[...$('form').querySelectorAll('input.f')],i=a.findIndex(x=>x.id===foc);
  if(i===a.length-1&&tool.more){tool.more(UI);drawTool()}
  const b=[...$('form').querySelectorAll('input.f')],n=b[(i+1)%b.length];n.focus();n.select();
}
const PADS={
  n:['7','8','9','÷','(',['⌫','bs'],'4','5','6','×',')','√(','1','2','3','−','^','π','0',',','+','e',['x²','^2'],['Tiếp','go']],
  f:['sin(','cos(','tan(','ln(','log(','x'],
  h:['7','8','9','A','B',['⌫','bs'],'4','5','6','C','D','E','1','2','3','F','−',['Tiếp','go'],'0'],
};
$('form').addEventListener('focusin',e=>{
  if(!e.target.dataset.f||e.target.tagName!=='INPUT')return;foc=e.target.id;if(!coarse)return;
  const p=tool.pad?PADS[tool.pad]:e.target.dataset.fn?[...PADS.f,...PADS.n]:PADS.n;
  $('pad').innerHTML=p.map(k=>{const [t,v]=Array.isArray(k)?k:[k.replace(/\($/,k==='('?'(':''),k];return `<button data-p="${v}" class="${v==='go'?'go':/^\d$|,/.test(v)?'':'s'}">${t}</button>`}).join('');
  $('tool').classList.add('touch');setTimeout(()=>e.target.scrollIntoView({block:'nearest'}),30);
});
$('pad').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.p;if(k==='go')next();else if(k)typeF(k)});
let rw=innerWidth;addEventListener('resize',()=>{if(tool&&innerWidth!==rw){rw=innerWidth;tool.after?.(UI)}});

// Dữ liệu lưu từ bản đầu tiên: E là số mũ, deg là đúng/sai
function upgrade(d){
  if(d&&d.ver!==2){const u=s=>String(s).replace(/(\d)E/g,'$1ᴇ');d.s=u(d.s);d.H=(d.H||[]).map(h=>({...h,s:u(h.s)}));d.ang=d.deg===false?1:0;d.sci=true;d.ver=2;delete d.deg}
  return d;
}
const start=d=>{
  try{d=d||JSON.parse(localStorage.getItem(KEY))}catch{}
  if(d&&typeof d.s==='string')try{d=upgrade(d);for(const k in S)if(k in d)S[k]=d[k]}catch{}
  drawHis();render();if(S.open)openTool(S.open);else if(!coarse)ex.focus({preventScroll:true});
};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(start):start(hot?.data);
}
