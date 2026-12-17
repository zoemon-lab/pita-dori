/* ピタドリ 数式エンジン
   ・分数（有理数）、√ のついた数、文字式（多項式・1/x も可）をそのまま正確に計算する
   ・生徒の答えを読みとり、正しいかどうか・形（約分・有理化・因数分解など）を調べる
   ・問題や答えの表示用の小さな記法を HTML にする */
(function(G){
'use strict';
/* ---------- 有理数 ---------- */
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a};
const lcm=(a,b)=>a/gcd(a,b)*b;
function Q(n,d=1){
  if(d===0)throw new ME('0でわることはできません');
  if(d<0){n=-n;d=-d}
  const g=gcd(n,d)||1;return{n:n/g,d:d/g};
}
const qadd=(a,b)=>Q(a.n*b.d+b.n*a.d,a.d*b.d);
const qsub=(a,b)=>Q(a.n*b.d-b.n*a.d,a.d*b.d);
const qmul=(a,b)=>Q(a.n*b.n,a.d*b.d);
const qdiv=(a,b)=>Q(a.n*b.d,a.d*b.n);
const qneg=a=>({n:-a.n,d:a.d});
const qeq=(a,b)=>a.n===b.n&&a.d===b.d;
const qz=a=>a.n===0;
function ME(msg){this.message=msg}

/* ---------- √ のついた数： {根号の中(平方因数なし): 有理数} ---------- */
function sqf(m){let k=1;for(let p=2;p*p<=m;p++)while(m%(p*p)===0){m/=p*p;k*=p}return[k,m]}
function rad(q,s=1){const r=new Map();if(!qz(q))r.set(s,q);return r}
function radAddTo(r,s,q){const c=r.get(s);const v=c?qadd(c,q):q;if(qz(v))r.delete(s);else r.set(s,v)}
function radAdd(a,b){const r=new Map(a);b.forEach((q,s)=>radAddTo(r,s,q));return r}
function radNeg(a){const r=new Map();a.forEach((q,s)=>r.set(s,qneg(q)));return r}
function radMul(a,b){const r=new Map();a.forEach((q1,s1)=>b.forEach((q2,s2)=>{const[k,s]=sqf(s1*s2);radAddTo(r,s,qmul(qmul(q1,q2),Q(k)))}));return r}
function radDiv(a,b){
  if(b.size!==1)throw new ME('この式ではわり算ができません');
  const[[s,q]]=[...b];
  return radMul(a,rad(Q(q.d,q.n*s),s));            // 1/(q√s)=√s/(q·s)
}
function radSqrt(a){
  if(a.size===0)return new Map();
  if(a.size!==1||!a.has(1))throw new ME('√の中に√は入れられません');
  const q=a.get(1);if(q.n<0)throw new ME('√の中が負の数です');
  const[k,s]=sqf(q.n*q.d);return rad(Q(k,q.d),s);
}
const radEq=(a,b)=>a.size===b.size&&[...a].every(([s,q])=>b.has(s)&&qeq(b.get(s),q));
const radIsQ=a=>a.size===0||(a.size===1&&a.has(1));
const radQ=a=>a.get(1)||Q(0);
function radVal(a){let v=0;a.forEach((q,s)=>v+=q.n/q.d*Math.sqrt(s));return v}

/* ---------- 多項式：{単項式キー: √つきの数} ---------- */
// 単項式キー 例 "a2,b1" "x-1"（1/x）。定数は ""
function monoParse(k){const m={};if(!k)return m;k.split(',').forEach(p=>{m[p[0]]=+p.slice(1)});return m}
function monoKey(m){return Object.keys(m).filter(v=>m[v]).sort().map(v=>v+m[v]).join(',')}
function polyC(r){const p=new Map();if(r.size)p.set('',r);return p}
function polyVar(v){return new Map([[v+'1',rad(Q(1))]])}
function pAddTo(p,k,r){const c=p.get(k);const v=c?radAdd(c,r):r;if(v.size===0)p.delete(k);else p.set(k,v)}
function pAdd(a,b){const p=new Map(a);b.forEach((r,k)=>pAddTo(p,k,r));return p}
function pNeg(a){const p=new Map();a.forEach((r,k)=>p.set(k,radNeg(r)));return p}
function pMul(a,b){const p=new Map();a.forEach((r1,k1)=>b.forEach((r2,k2)=>{const m=monoParse(k1),m2=monoParse(k2);for(const v in m2)m[v]=(m[v]||0)+m2[v];pAddTo(p,monoKey(m),radMul(r1,r2))}));return p}
function pDiv(a,b){
  if(b.size===0)throw new ME('0でわることはできません');
  if(b.size!==1)throw new ME('この式ではわり算ができません');
  const[[kb,rb]]=[...b];const mb=monoParse(kb);const p=new Map();
  a.forEach((r,k)=>{const m=monoParse(k);for(const v in mb)m[v]=(m[v]||0)-mb[v];pAddTo(p,monoKey(m),radDiv(r,rb))});return p;
}
function pPow(a,e){
  if(e<0)return pDiv(polyC(rad(Q(1))),pPow(a,-e));
  if(e>12)throw new ME('累乗が大きすぎます');
  let p=polyC(rad(Q(1)));for(let i=0;i<e;i++)p=pMul(p,a);return p;
}
const pEq=(a,b)=>a.size===b.size&&[...a].every(([k,r])=>b.has(k)&&radEq(b.get(k),r));
const pIsC=a=>a.size===0||(a.size===1&&a.has(''));
const pConst=a=>a.get('')||new Map();

/* ---------- 読みとり（構文木をつくる） ---------- */
function normIn(s){
  return String(s).replace(/²/g,'^2').replace(/³/g,'^3').normalize('NFKC')
    .replace(/[−–—ー‐－]/g,'-').replace(/[×✕·・]/g,'*').replace(/÷/g,'/')
    .replace(/²/g,'^2').replace(/³/g,'^3').replace(/ルート|root/gi,'√')
    .replace(/[，、]/g,',').replace(/\s+/g,'');
}
function tokenize(s){
  const t=[];let i=0;
  while(i<s.length){
    const c=s[i];
    if(/[0-9.]/.test(c)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;const str=s.slice(i,j);
      if(!/^(\d+|\d+\.\d+|\.\d+)$/.test(str))throw new ME('数の書き方が読めません：'+str);
      const[ip,fp='']=str.split('.');t.push({t:'n',q:Q(+((ip||'0')+fp),10**fp.length),dec:fp.length>0});i=j;continue}
    if(/[a-z]/i.test(c)){t.push({t:'v',v:c.toLowerCase()});i++;continue}
    if('+-*/^()√'.includes(c)){t.push({t:c});i++;continue}
    throw new ME('読めない文字があります：'+c);
  }
  return t;
}
function parse(str){
  const tk=tokenize(normIn(str));let i=0;
  if(!tk.length)throw new ME('答えが入っていません');
  const peek=()=>tk[i]&&tk[i].t,eat=t=>{if(peek()!==t)throw new ME(t===')'?'かっこが閉じていません':'式が読めません');i++};
  function expr(){
    const a=[term()],sg=[1];
    while(peek()==='+'||peek()==='-'){const s=tk[i++].t==='+'?1:-1;a.push(term());sg.push(s)}
    return a.length===1?a[0]:{k:'add',a,sg};
  }
  const startsAtom=()=>['n','v','(','√'].includes(peek());
  function term(){
    const a=[unary()],dv=[false];
    for(;;){
      if(peek()==='*'||peek()==='/'){const d=tk[i++].t==='/';a.push(unary());dv.push(d)}
      else if(startsAtom()){a.push(power());dv.push(false)}
      else break;
    }
    return a.length===1?a[0]:{k:'mul',a,dv};
  }
  function unary(){
    if(peek()==='-'){i++;return{k:'neg',a:unary()}}
    if(peek()==='+'){i++;return unary()}
    return power();
  }
  function power(){
    let b=atom();
    while(peek()==='^'){i++;let neg=false;if(peek()==='-'){neg=true;i++}
      let e;if(peek()==='n'){const q=tk[i++].q;if(q.d!==1)throw new ME('指数は整数にしてください');e=q.n}
      else if(peek()==='('){i++;const x=expr();eat(')');const v=evalNode(x);if(!pIsC(v)||!radIsQ(pConst(v))||radQ(pConst(v)).d!==1)throw new ME('指数は整数にしてください');e=radQ(pConst(v)).n}
      else throw new ME('^ のあとに数を入れてください');
      b={k:'pow',a:b,e:neg?-e:e}}
    return b;
  }
  function atom(){
    const p=peek();
    if(p==='n'){const x=tk[i++];return{k:'n',q:x.q,dec:x.dec}}
    if(p==='v'){return{k:'v',v:tk[i++].v}}
    if(p==='('){i++;const x=expr();eat(')');return{k:'par',a:x}}
    if(p==='√'){i++;let x;
      if(peek()==='n'){const t=tk[i++];x={k:'n',q:t.q,dec:t.dec}}
      else if(peek()==='('){i++;x={k:'par',a:expr()};eat(')')}
      else if(peek()==='v'){x={k:'v',v:tk[i++].v}}
      else throw new ME('√ のあとに数を入れてください');
      return{k:'sqrt',a:x}}
    throw new ME(p?'式が読めません':'式がとちゅうで終わっています');
  }
  const root=expr();
  if(i<tk.length)throw new ME(peek()===')'?'かっこの数が合いません':'式が読めません');
  return root;
}
function evalNode(n){
  switch(n.k){
    case'n':return polyC(rad(n.q));
    case'v':return polyVar(n.v);
    case'par':return evalNode(n.a);
    case'neg':return pNeg(evalNode(n.a));
    case'add':{let p=new Map();n.a.forEach((x,j)=>{const v=evalNode(x);p=pAdd(p,n.sg[j]<0?pNeg(v):v)});return p}
    case'mul':{let p=evalNode(n.a[0]);for(let j=1;j<n.a.length;j++){const v=evalNode(n.a[j]);p=n.dv[j]?pDiv(p,v):pMul(p,v)}return p}
    case'pow':return pPow(evalNode(n.a),n.e);
    case'sqrt':{const v=evalNode(n.a);if(!pIsC(v))throw new ME('√の中は数にしてください');return polyC(radSqrt(pConst(v)))}
  }
}
const val=s=>evalNode(parse(s));

/* ---------- 式 → 入力の形の文字列（答えの表示にも使う） ---------- */
function monoStr(m){return Object.keys(m).sort().filter(v=>m[v]>0).map(v=>v+(m[v]>1?'^'+m[v]:'')).join('')}
function monoDen(m){return Object.keys(m).sort().filter(v=>m[v]<0).map(v=>v+(m[v]<-1?'^'+(-m[v]):'')).join('')}
function deg(k){const m=monoParse(k);return Object.values(m).reduce((a,b)=>a+b,0)}
function lexKey(k){const m=monoParse(k);return Object.keys(m).sort().map(v=>v.repeat(Math.max(m[v],0))).join('')}
function termStr(r,k,first){
  const m=monoParse(k),num=monoStr(m),den=monoDen(m);
  let sign,body;
  if(r.size===1){
    const[[s,q]]=[...r];sign=q.n<0;const n=Math.abs(q.n),d=q.d;
    const coef=(n===1&&(num||s>1)?'':String(n))+(s>1?'√'+s:'');
    body=coef+num;
    const dd=(d>1?String(d):'')+den;
    if(dd)body=(body||'1')+'/'+dd;
  }else{
    const L=[...r.values()].reduce((a,q)=>lcm(a,q.d),1);
    const parts=[...r.entries()].sort((a,b)=>a[0]-b[0]);
    let inner='';parts.forEach(([s,q],j)=>{const n=q.n*(L/q.d);const a=Math.abs(n);
      inner+=(n<0?'-':(j?'+':''))+(s>1?(a===1?'':a)+'√'+s:a)});
    sign=false;
    if(!num&&!den&&L===1&&first)body=inner;
    else body='('+inner+')'+num+((L>1||den)?'/'+(L>1?L:'')+den:'');
  }
  return(sign?'-':(first?'':'+'))+body;
}
function toStr(p){
  if(p.size===0)return'0';
  const ks=[...p.keys()].sort((a,b)=>deg(b)-deg(a)||(lexKey(a)<lexKey(b)?-1:lexKey(a)>lexKey(b)?1:0));
  return ks.map((k,j)=>termStr(p.get(k),k,j===0)).join('');
}
const E=s=>toStr(val(s));

/* ---------- 答え合わせ ---------- */
function stripLabel(s){return normIn(s).replace(/^[a-z]=/i,'')}
function countTerms(n){while(n.k==='neg')n=n.a;return n.k==='add'?n.a.length:1}
function canonTerms(p){let c=0;p.forEach(r=>c+=r.size);return c||1}
function walk(n,f){f(n);if(n.a){if(Array.isArray(n.a))n.a.forEach(x=>walk(x,f));else walk(n.a,f)}}
function intContent(p){ // 係数がすべて整数のときの最大公約数（それ以外は1）
  let g=0;for(const r of p.values())for(const q of r.values()){if(q.d!==1)return 1;g=gcd(g,q.n)}return g||1;
}
function formIssue(node,want,canon){
  const fs=want||[];let issue=null;
  walk(node,n=>{
    if(issue)return;
    if(n.k==='sqrt'&&n.a.k==='n'){const q=n.a.q;if(q.d!==1){issue={msg:'√の中に分数が残っています',tag:'form_rad'};return}
      const[k]=sqf(q.n);if(q.n===0||q.n===1||k>1)issue={msg:'√の中をもっと小さい数にできます',tag:'form_rad'}}
    if(n.k==='mul'){
      let nn=0,dd=1;const rootDen=n.a.some((x,j)=>n.dv[j]&&(()=>{let h=false;walk(x,y=>{if(y.k==='sqrt')h=true});return h})());
      if(rootDen){issue={msg:'分母に√が残っています（有理化しよう）',tag:'form_ration'};return}
      n.a.forEach((x,j)=>{if(n.dv[j]){if(x.k==='n'&&x.q.d===1)dd*=x.q.n}else{
        if(x.k==='n'&&x.q.d===1)nn=gcd(nn,x.q.n)||x.q.n;else if(x.k==='par'){try{nn=gcd(nn,intContent(evalNode(x.a)))||intContent(evalNode(x.a))}catch(_){}}
      }});
      if(dd>1&&nn&&gcd(nn,dd)>1)issue={msg:'約分できます',tag:'form_frac'};
    }
  });
  if(issue)return issue;
  if(fs.includes('simp')&&canon&&countTerms(node)>canonTerms(canon.p))return{msg:'まだまとめられる項があります',tag:'form_simp'};
  if(fs.includes('expand')){let h=false;walk(node,n=>{if(n.k==='par'&&countTerms(n.a)>1)h=true;if(n.k==='pow'&&n.a.k==='par')h=true});if(h)return{msg:'かっこをはずして（展開して）答えよう',tag:'form_simp'}}
  if(fs.includes('fact'))return factIssue(node,canon);
  return null;
}
// 因数分解の形：共通因数・くり返しまで分解できているか
function factorsOf(node){
  const out=[];let neg=false;
  (function f(n,mult){
    if(n.k==='neg'){neg=!neg;f(n.a,mult);return}
    if(n.k==='mul'){n.a.forEach((x,j)=>{if(!n.dv[j])f(x,mult)});return}
    if(n.k==='pow'&&n.e>0){f(n.a,mult*n.e);return}
    if(n.k==='par'){if(countTerms(n.a)>1||n.a.k==='mul'||n.a.k==='pow'){if(countTerms(n.a)>1){for(let i=0;i<mult;i++)out.push(n.a)}else f(n.a,mult)}else f(n.a,mult);return}
    if(n.k==='v'){for(let i=0;i<mult;i++)out.push(n);return}
    if(n.k==='add'){for(let i=0;i<mult;i++)out.push(n);return}
  })(node,1);
  return out;
}
function primKey(p){ // 係数をそろえ、先頭の符号を＋にした形のキー
  let ks=[...p.keys()].sort();let g=0,L=1;p.forEach(r=>r.forEach(q=>{g=gcd(g,q.n);L=lcm(L,q.d)}));
  const sgn=(()=>{const r=p.get(ks[0]);const q=[...r.values()][0];return q.n<0?-1:1})();
  return ks.map(k=>k+':'+[...p.get(k)].map(([s,q])=>s+'_'+(q.n*L/q.d/g*sgn)).join('|')).join(';');
}
function factIssue(node,canon){
  let n=node;while(n.k==='neg')n=n.a;
  if(n.k==='add')return{msg:'因数分解した形（かけ算の形）で答えよう',tag:'form_fact'};
  const fs=factorsOf(node);
  for(const f of fs){if(f.k!=='v'){const c=intContent(evalNode(f));if(c>1)return{msg:'かっこの中にまだ共通な数があります',tag:'form_fact'}}}
  const mine=fs.map(f=>primKey(evalNode(f))).sort().join('#');
  const want=factorsOf(parse(canon.str)).map(f=>primKey(evalNode(f))).sort().join('#');
  if(mine!==want)return{msg:'まだ因数分解できます',tag:'form_fact'};
  return null;
}
// 解の集まり（2次方程式など）： "3,-2" "±√3" "x=2±√5" → 値の配列
function setVals(s){
  const t=normIn(s).replace(/^[a-z]=/i,'').replace(/(,|^)[a-z]=/gi,'$1').replace(/と|または|or/gi,',');
  const parts=t.split(',').filter(x=>x!=='');if(!parts.length)throw new ME('答えが入っていません');
  const out=[];
  parts.forEach(p=>{
    if(p.includes('±')){out.push({s:p.replace('±','+')},{s:p.replace('±','-')})}
    else if(p.includes('∓'))throw new ME('± を使ってください');
    else out.push({s:p});
  });
  return out.map(o=>({s:o.s,node:parse(o.s),v:val(o.s)}));
}
function uniqVals(a){const r=[];a.forEach(x=>{if(!r.some(y=>pEq(y,x)))r.push(x)});return r}
function sameSet(a,b){a=uniqVals(a);b=uniqVals(b);return a.length===b.length&&a.every(x=>b.some(y=>pEq(x,y)))}
/* 1つの欄の答え合わせ
   fld: {ans, kind:'expr'|'set', form:[...]}
   返り値: {ok, err?, form?, v} */
function check(fld,input){
  const raw=String(input||'').trim();
  if(!raw)return{ok:false,err:'答えを入れてください'};
  try{
    if(fld.kind==='set'){
      const mine=setVals(raw),want=setVals(fld.ans);
      const ok=sameSet(mine.map(x=>x.v),want.map(x=>x.v));
      if(ok){for(const m of mine){const f=formIssue(m.node,fld.form,null);if(f)return{ok:false,form:f,vals:mine.map(x=>x.v)}}
        if(uniqVals(mine.map(x=>x.v)).length<mine.length)return{ok:true,vals:mine.map(x=>x.v)};}
      return{ok,vals:mine.map(x=>x.v)};
    }
    const s=stripLabel(raw),node=parse(s),v=evalNode(node),want=val(stripLabel(fld.ans));
    if(pEq(v,want)){
      const f=formIssue(node,fld.form,{p:want,str:stripLabel(fld.ans)});
      if(f)return{ok:false,form:f,v};
      return{ok:true,v};
    }
    return{ok:false,v};
  }catch(e){if(e instanceof ME)return{ok:false,err:e.message};throw e}
}
// 間違い方が予想（つまずき）の答えと同じか
function matchMis(fld,res,misAns){
  try{
    if(fld.kind==='set')return sameSet(res.vals,setVals(misAns).map(x=>x.v));
    return pEq(res.v,val(stripLabel(misAns)));
  }catch(_){return false}
}
function isNegOf(fld,res){
  try{
    if(fld.kind==='set')return sameSet(res.vals,setVals(fld.ans).map(x=>pNeg(x.v)));
    const w=val(stripLabel(fld.ans));return w.size>0&&pEq(res.v,pNeg(w));
  }catch(_){return false}
}

/* ---------- 表示 ---------- */
// 入力の形 → 表示の記法（分数は [分子/分母]、√{…}、^）
function t2m(s){
  s=String(s).replace(/²/g,'^2').replace(/³/g,'^3').replace(/\*/g,'×');
  const keep=[];let prev;   // すでに [分子/分母] の形になっているところはそのまま
  do{prev=s;s=s.replace(/\[[^\[\]]*\]/g,m=>{keep.push(m);return'\u0003'+String.fromCharCode(0xE000+keep.length-1)})}while(s!==prev);
  s=s.replace(/√\(([^()]+)\)/g,'√{$1}');
  s=s.replace(/\(([^()]+)\)\/(\d+|[a-z])(?![\d.])/g,'[$1\u0001$2]');
  s=s.replace(/((?:\d+(?:\.\d+)?)?(?:√\d+)?(?:[a-z](?:\^\d+)?)*)\/(\d+(?:\.\d+)?|√\d+|[a-z](?:\^\d+)?)/g,(m,a,b)=>a?`[${a}/${b}]`:m);
  s=s.replace(/\u0001/g,'/');
  do{prev=s;s=s.replace(/\u0003([\uE000-\uF8FF])/g,(m,c)=>keep[c.charCodeAt(0)-0xE000])}while(s!==prev);
  return s;
}
const escH=c=>c==='<'?'&lt;':c==='>'?'&gt;':c==='&'?'&amp;':c==='"'?'&quot;':c;
// 表示の記法 → HTML
function mx(s){
  s=String(s);let i=0;
  function seq(stop){
    let o='';
    while(i<s.length){
      const c=s[i];
      if(stop&&stop.includes(c))break;
      if(c==='['){i++;const nu=seq('/]');let de='';if(s[i]==='/'){i++;de=seq(']')}i++;
        o+=`<span class="fr"><span class="nu">${nu}</span><span class="de">${de}</span></span>`;continue}
      if(c==='√'){i++;let inner;
        if(s[i]==='{'){i++;inner=seq('}');i++}
        else{let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;if(j===i&&/[a-z]/.test(s[i]||''))j=i+1;inner=s.slice(i,j).split('').map(ch=>/[a-z]/.test(ch)?`<i>${ch}</i>`:escH(ch)).join('');i=j}
        o+=`<span class="rt">√<span class="rc">${inner}</span></span>`;continue}
      if(c==='^'){i++;let inner;if(s[i]==='{'){i++;inner=seq('}');i++}else{inner=escH(s[i]||'');i++}o+=`<sup>${inner}</sup>`;continue}
      if(c==='{'){i++;o+=seq('}');i++;continue}
      if(c==='-'){o+='−';i++;continue}
      if(/[a-z]/.test(c)){o+=`<i>${c}</i>`;i++;continue}
      if(c==='\n'){o+='<br>';i++;continue}
      o+=escH(c);i++;
    }
    return o;
  }
  return seq('');
}
const M=s=>mx(t2m(s));

/* ---------- 乱数（種つき：同じ番号なら同じ問題） ---------- */
let _r=Math.random;
function seed(n){let a=(n>>>0)||1;_r=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function unseed(){_r=Math.random}
const rnd=()=>_r();
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const nz=(a,b)=>{let x;do{x=ri(a,b)}while(x===0);return x};
const pick=a=>a[Math.floor(rnd()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

G.PD={Q,gcd,lcm,val,E,toStr,parse,evalNode,check,matchMis,isNegOf,t2m,mx,M,seed,unseed,rnd,ri,nz,pick,shuffle,pEq,pNeg,ME,radVal,setVals};
})(typeof window!=='undefined'?window:globalThis);
