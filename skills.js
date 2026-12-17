/* ピタドリ 単元（スキル）と問題づくり
   どの問題も「正しい答え」と「よくある間違いの答え（つまずき）」をいっしょに作る。
   生徒の答えがつまずきの答えと同じなら、どこでつまずいたかが分かる。 */
(function(G){
'use strict';
const {Q,E,val,ri,nz,pick,shuffle,gcd,lcm}=G.PD;

/* ---------- つまずき（間違い方）の一覧 ---------- */
const TAGS={
  neg_sub:{n:'負の数をひく',tip:'ひき算は「ひく数の符号を変えてたす」。−(−5) は ＋5 になります。'},
  abs_add:{n:'符号のちがう数のたし算',tip:'符号がちがう2数の和は、絶対値の大きいほうから小さいほうをひき、絶対値の大きいほうの符号をつけます。'},
  frac_add:{n:'分数のたし算・ひき算',tip:'分母どうし・分子どうしをたすのはまちがい。通分してから分子を計算します。'},
  sign_mul:{n:'かけ算・わり算の符号',tip:'負の数が偶数個なら＋、奇数個なら−になります。'},
  div_recip:{n:'分数でわる',tip:'分数でわるときは、わる数を逆数にしてかけます。'},
  div_order:{n:'÷ と × がまじった計算',tip:'A÷B×C は、÷B だけが分母になります。B×C でわるのではありません。'},
  pow_neg:{n:'−3² と (−3)² のちがい',tip:'−3² は 3² に − がついたもので −9。(−3)² は (−3)×(−3) で 9。'},
  pow_mul:{n:'累乗の意味',tip:'3² は 3×2 ではなく 3×3。指数は「同じ数をかける個数」です。'},
  order:{n:'計算の順序',tip:'累乗・かっこ → かけ算・わり算 → たし算・ひき算 の順に計算します。左から順にではありません。'},
  combine:{n:'文字の項と数の項',tip:'3x と 5 はまとめられません。文字の部分が同じ項どうし、数の項どうしをまとめます。'},
  paren_neg:{n:'−( ) のはずし方',tip:'−( ) をはずすときは、かっこの中のすべての項の符号を変えます。'},
  dist_partial:{n:'分配法則のかけ忘れ',tip:'a(b+c)＝ab＋ac。かっこの中のすべての項にかけます（わるときも全部の項をわる）。'},
  dist_neg:{n:'負の数をかける分配法則',tip:'−3(x−2)＝−3x＋6。負の数をかけると、うしろの項の符号も変わります。'},
  frac_partial:{n:'分数の形の式に数をかける',tip:'(2x+1)/3×6＝2(2x+1)。約分したあと、分子のすべての項にかけます。'},
  subst_sign:{n:'負の数の代入',tip:'負の数はかっこをつけて代入します。x＝−3 なら 2x＝2×(−3)。'},
  transpose:{n:'移項の符号',tip:'移項すると符号が変わります。左辺の ＋5 を右辺に移すと −5。'},
  eq_div:{n:'x の係数でわる',tip:'3x＝12 なら、両辺を 3 でわって x＝4。かけたり、逆にわったりしないように。'},
  clear_partial:{n:'係数を整数になおす',tip:'両辺に同じ数をかけるときは、すべての項にかけます。分母のない項も忘れずに。'},
  prop_inv:{n:'比例と反比例のとりちがえ',tip:'比例は y＝ax（x が2倍→y も2倍）、反比例は y＝a/x（xy＝a が一定）。'},
  ratio_flip:{n:'比例定数の求め方',tip:'y＝ax に x, y を代入して a を求めます。a＝y÷x（x÷y ではありません）。'},
  exp_rule:{n:'文字の指数',tip:'a²×a＝a³（指数はたす）、a²÷a＝a（指数はひく）。'},
  pow_coef:{n:'(−2x)² の計算',tip:'(−2x)²＝(−2x)×(−2x)＝4x²。数の部分も2乗します。'},
  swap_xy:{n:'x と y のとりちがえ',tip:'答えを出したら、もとの2つの式に代入して確かめよう。'},
  intercept:{n:'切片の求め方',tip:'y＝ax＋b に通る点の x, y を代入して b を求めます。点の y 座標がそのまま切片ではありません。'},
  slope_flip:{n:'傾き（変化の割合）の求め方',tip:'傾き＝(y の増加量)÷(x の増加量)。分母と分子を逆にしないように。'},
  rate_vs_inc:{n:'変化の割合と増加量',tip:'(y の増加量)＝(変化の割合)×(x の増加量)。変化の割合そのものではありません。'},
  rate_const:{n:'変化の割合が一定でない関数',tip:'変化の割合が一定なのは1次関数だけ。反比例や y＝ax² は (y の増加量)÷(x の増加量) で計算します。'},
  ax2_a:{n:'y＝ax² の a の求め方',tip:'y＝ax² に代入して a＝y÷x²。x² でわります。'},
  expand_mid:{n:'展開のまん中の項',tip:'(x+a)(x+b)＝x²＋(a+b)x＋ab。まん中の項を忘れずに。'},
  square_mid:{n:'(a+b)² の展開',tip:'(a+b)²＝a²＋2ab＋b²。a²＋b² ではありません。'},
  sq_sign:{n:'(a−b)², (a+b)(a−b) の符号',tip:'(a−b)²＝a²−2ab＋b²（最後は＋）。(a+b)(a−b)＝a²−b²。'},
  factor_sign:{n:'因数分解の符号',tip:'たして（x の係数）、かけて（定数項）になる2数を、符号もふくめて探します。'},
  diff_sq:{n:'x²−a² の因数分解',tip:'x²−a²＝(x+a)(x−a)。(x−a)² とはちがいます。'},
  sqrt_root:{n:'√ の外に出す数',tip:'√12＝√(2²×3)＝2√3。外に出るのは 4 ではなく、2乗する前の 2。'},
  sqrt_add:{n:'√ のたし算',tip:'√2＋√3 は √5 になりません。√ の中を簡単にしてから、√ の中が同じものどうしをまとめます。'},
  ration:{n:'分母の有理化',tip:'6/√3 は分母・分子に √3 をかけて 6√3/3＝2√3。分母でわるのを忘れずに。'},
  pm_forget:{n:'解が2つある',tip:'x²＝9 の解は x＝±3。2乗して 9 になる数は 3 と −3 の2つ。'},
  root_sign:{n:'(x−a)(x−b)＝0 の解',tip:'(x−2)(x+3)＝0 の解は x＝2, −3。かっこの中が 0 になる x の値です。'},
  div_x:{n:'x でわってしまう',tip:'x²＝3x を x でわると x＝0 の解が消えます。移項して x(x−3)＝0 と因数分解します。'},
  formula:{n:'解の公式',tip:'x＝(−b±√(b²−4ac))/(2a)。−b の符号と、分母が 2a であることに注意。'},
  range_end:{n:'y＝ax² の変域',tip:'x の変域に 0 がふくまれるとき、y の最小値（a>0 なら）は 0。グラフをかいて確かめよう。'},
  form_frac:{n:'約分忘れ',tip:'答えは約分できるところまで約分します。'},
  form_simp:{n:'式のまとめ忘れ',tip:'同類項はまとめ、かっこははずして答えます。'},
  form_rad:{n:'√ の中を簡単にする',tip:'√ の中はできるだけ小さい自然数にします（√12＝2√3）。'},
  form_ration:{n:'有理化忘れ',tip:'分母に √ が残らないように有理化します。'},
  form_fact:{n:'因数分解の仕上げ',tip:'共通因数をくくり出し、まだ分解できるかっこがないか確かめます。'},
  sign:{n:'符号のミス',tip:'答えの符号（＋・−）をもう一度確かめよう。'}
};

/* ---------- 文字列づくりの道具 ---------- */
const PS=n=>n<0?`(${n})`:`(+${n})`;      // 符号つき（中1）
const P=n=>n<0?`(${n})`:`${n}`;          // 負ならかっこ
const sg=n=>n<0?`-${-n}`:`+${n}`;        // ＋− をつけた数
function tm(c,m,first){                  // 項：係数 c と文字 m
  if(!c)return'';
  const a=Math.abs(c),body=(a===1&&m?'':a)+m;
  return(c<0?'-':(first?'':'+'))+body;
}
function poly(terms){let s='',f=true;terms.forEach(([c,m])=>{if(c){s+=tm(c,m,f);f=false}});return s||'0'}
const lin=(a,b,v='x')=>poly([[a,v],[b,'']]);
const fm=(n,d)=>{const q=Q(n,d);return q.d===1?`${q.n}`:(q.n<0?`-[${-q.n}/${q.d}]`:`[${q.n}/${q.d}]`)};  // 表示用の分数
const ft=(n,d)=>{const q=Q(n,d);return q.d===1?`${q.n}`:`${q.n}/${q.d}`};                                 // 入力の形の分数
const eqv=(a,b)=>{try{return G.PD.pEq(val(a),val(b))}catch(_){return false}};
const subVars=(expr,vals)=>expr.replace(/[a-z]/g,c=>c in vals?`(${vals[c]})`:c);
// 問題の形：{q 表示(入力の形) | qm 表示(記法), qe 計算用, sys 連立, inst, fields, mis, steps, tip}
const F=(ans,form=['simp'],label='')=>({ans,kind:'expr',form,label});
const FS=(ans,label='x =')=>({ans,kind:'set',form:['simp'],label});

/* ---------- 単元 ---------- */
const SK={};
function def(id,o){o.id=id;SK[id]=o}

/* ===== 中1 正負の数 ===== */
def('addsub',{g:1,unit:'正負の数',n:'正負の数のたし算・ひき算',pre:[],tags:['neg_sub','abs_add','frac_add'],
gen(L,f){
  if(L===1){
    let a=nz(-12,12),b=nz(-12,12),op=pick(['+','-']);
    if(f==='neg_sub'){op='-';b=-ri(2,12)}
    if(f==='abs_add'){op='+';a=ri(2,12)*pick([1,-1]);b=-Math.sign(a)*ri(2,12);if(Math.abs(b)===Math.abs(a))b+=Math.sign(b)}
    const bb=op==='-'?-b:b,q=`${PS(a)}${op}${PS(b)}`,ans=E(`${a}+(${bb})`),mis=[];
    if(op==='-'&&b<0)mis.push({tag:'neg_sub',a:`${a+b}`});
    if(Math.sign(a)!==Math.sign(bb))mis.push({tag:'abs_add',a:`${(Math.abs(a)>Math.abs(bb)?Math.sign(a):Math.sign(bb))*(Math.abs(a)+Math.abs(bb))}`});
    const steps=op==='-'?[`=${PS(a)}+${PS(bb)}`,`=${ans}`]:[`=${ans}`];
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps,tip:op==='-'?'ひく数の符号を変えて、たし算になおそう。':'符号が同じか、ちがうかを見よう。'};
  }
  if(L===2){
    const n=pick([3,3,4]);let q=`${nz(-9,9)}`;let hasNeg=false;
    for(let i=1;i<n;i++){const v=nz(-9,9),op=pick(['+','-']);
      if(v<0||rnd()<.4){q+=`${op}${PS(v)}`;if(op==='-'&&v<0)hasNeg=true}else q+=`${op}${v}`}
    if(f==='neg_sub'&&!hasNeg)q+=`-(${-ri(2,9)})`;
    const ans=E(q),mis=[];
    const wrong=q.replace(/-\(-/g,'-(');if(wrong!==q)mis.push({tag:'neg_sub',a:E(wrong)});
    const plain=q.replace(/\+\(\+(\d+)\)/g,'+$1').replace(/-\(\+(\d+)\)/g,'-$1').replace(/\+\(-(\d+)\)/g,'-$1').replace(/-\(-(\d+)\)/g,'+$1');
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:plain!==q?[`=${plain}`,`=${ans}`]:[`=${ans}`],tip:'かっこのない式になおして、正の項・負の項をそれぞれまとめよう。'};
  }
  const ds=shuffle([2,3,4,5,6]),b1=ds[0],b2=ds[1];
  let a1=nz(-5,5),a2=nz(-5,5);if(gcd(a1,b1)>1)a1=a1>0?1:-1;if(gcd(a2,b2)>1)a2=a2>0?1:-1;
  let op=pick(['+','-']);if(f==='neg_sub'){op='-';a2=-Math.abs(a2)}
  const qm=`${fm(a1,b1)}${op}(${a2>0?'+':''}${fm(a2,b2)})`,qe=`${a1}/${b1}${op}(${a2}/${b2})`;
  const ans=E(qe),s2=op==='-'?-a2:a2,Lc=lcm(b1,b2),mis=[];
  mis.push({tag:'frac_add',a:ft(a1+s2,b1+b2)});
  if(op==='-'&&a2<0)mis.push({tag:'neg_sub',a:E(`${a1}/${b1}-(${-a2}/${b2})`)});
  return{qm,qe,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${a1<0?'-':''}[${Math.abs(a1*Lc/b1)}/${Lc}]${s2<0?'-':'+'}[${Math.abs(s2*Lc/b2)}/${Lc}]`,`=${ans}`],tip:`通分しよう（分母を ${Lc} にそろえる）。`};
}});

def('muldiv',{g:1,unit:'正負の数',n:'正負の数のかけ算・わり算',pre:['addsub'],tags:['sign_mul','div_recip','div_order'],
gen(L,f){
  if(L===1){
    let a=nz(-9,9),b=nz(-9,9);if(f==='sign_mul'&&a>0&&b>0)a=-a;
    if(rnd()<.5){const q=`${PS(a)}×${PS(b)}`,ans=`${a*b}`;
      return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'sign_mul',a:`${-a*b}`}],steps:[`=${a*b<0?'-':'+'}(${Math.abs(a)}×${Math.abs(b)})`,`=${ans}`],tip:'まず符号を決めて、次に絶対値をかけよう。'}}
    const p=a*b,q=`${PS(p)}÷${PS(b)}`;
    return{q,inst:'計算しなさい。',fields:[F(`${a}`)],mis:[{tag:'sign_mul',a:`${-a}`}],steps:[`=${a<0?'-':'+'}(${Math.abs(p)}÷${Math.abs(b)})`,`=${a}`],tip:'まず符号を決めて、次に絶対値をわろう。'};
  }
  if(L===2){
    const a=nz(-6,6),b=nz(-5,5),c=nz(-5,5);
    if(rnd()<.5||f==='sign_mul'){const q=`${P(a)}×${P(b)}×${P(c)}`;const ans=`${a*b*c}`,negs=[a,b,c].filter(x=>x<0).length;
      return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'sign_mul',a:`${-a*b*c}`}],steps:[`=${negs%2?'-':'+'}(${Math.abs(a)}×${Math.abs(b)}×${Math.abs(c)})`,`=${ans}`],tip:`負の数が ${negs} 個。符号は${negs%2?'−':'＋'}。`}}
    const A=a*b*(ri(1,3)),q=`${P(A)}÷${P(b)}×${P(c)}`,ans=E(`${A}/(${b})*(${c})`);
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'div_order',a:E(`${A}/((${b})*(${c}))`)},{tag:'sign_mul',a:E(`-(${ans})`)}],steps:[`=${P(A/b)}×${P(c)}`,`=${ans}`],tip:'わり算は、わる数の逆数をかけるかけ算になおそう。'};
  }
  const ds=[2,3,4,5,6,8,9];let b1=pick(ds),b2=pick(ds),a1=nz(-7,7),a2=nz(-7,7);
  if(gcd(a1,b1)>1)a1=a1>0?1:-1;if(gcd(a2,b2)>1)a2=a2>0?1:-1;if(Q(a2,b2).n===1&&Q(a2,b2).d===1)a2=-1;
  const div=f==='div_recip'||rnd()<.6;
  const op=div?'÷':'×',qm=`${a1<0?`(${fm(a1,b1)})`:fm(a1,b1)}${op}${a2<0?`(${fm(a2,b2)})`:fm(a2,b2)}`;
  const qe=`(${a1}/${b1})${div?'/':'*'}(${a2}/${b2})`,ans=E(qe),mis=[{tag:'sign_mul',a:E(`-(${qe})`)}];
  if(div)mis.push({tag:'div_recip',a:E(`(${a1}/${b1})*(${a2}/${b2})`)});
  return{qm,qe,inst:'計算しなさい。',fields:[F(ans)],mis,steps:div?[`=${a1<0?`(${fm(a1,b1)})`:fm(a1,b1)}×${a2<0?`(${fm(b2,a2)})`:fm(b2,a2)}`,'='+ans]:['='+ans],tip:div?'わる数を逆数にして、かけ算になおそう。':'約分してからかけると楽。'};
}});

function swapPow(s){ // −3² ⇔ (−3)² をとりかえる
  return s.replace(/\(-(\d+)\)\^(\d)/g,'\u0002$1^$2').replace(/(^|[^(\d])-(\d+)\^(\d)/g,'$1(-$2)^$3').replace(/\u0002/g,'-');
}
def('power',{g:1,unit:'正負の数',n:'累乗をふくむ計算',pre:['muldiv'],tags:['pow_neg','pow_mul'],
gen(L,f){
  if(L===1){
    const a=ri(2,5),t=f==='pow_neg'?pick([0,1]):ri(0,3);
    const forms=[[`-${a}^2`,-a*a,a*a,-2*a],[`(-${a})^2`,a*a,-a*a,-2*a],[`(-${a})^3`,-(a**3),a**3,-3*a],[`-${a}^3`,-(a**3),a**3,-3*a]][t];
    return{q:forms[0],inst:'計算しなさい。',fields:[F(`${forms[1]}`)],mis:[{tag:'pow_neg',a:`${forms[2]}`},{tag:'pow_mul',a:`${forms[3]}`}],
      steps:[`=${[`-(${a}×${a})`,`(-${a})×(-${a})`,`(-${a})×(-${a})×(-${a})`,`-(${a}×${a}×${a})`][t]}`,`=${forms[1]}`],tip:'指数がどの数についているか（かっこの外か中か）を見よう。'};
  }
  if(L===2){
    const a=ri(2,4),b=nz(-5,5),t=f==='pow_neg'?pick([0,1]):ri(0,3);
    const q=[`${b}×(-${a})^2`,`-${a}^2×${P(b)}`,`(-2)^3÷${P(pick([2,4,-2,-4]))}`,`${P(b)}^2-${a}^2`][t];
    const ans=E(q),sw=swapPow(q),mis=[];if(sw!==q)mis.push({tag:'pow_neg',a:E(sw)});
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${q.replace(/\(-(\d)\)\^2/,(m,x)=>`${x*x}`).replace(/-(\d)\^2/,(m,x)=>`-${x*x}`)}`.replace('=(-2)^3','=(-8)'),`=${ans}`],tip:'累乗を先に計算しよう。'};
  }
  const a=ri(2,4),b=ri(2,3),c=nz(-4,4);
  const q=pick([`-${a}^2+(-${b})^3×${P(c)}`,`(-${a})^2-${b}^2×${P(c)}`,`${P(c)}×(-${a})^2-(-${b})^3`]);
  const ans=E(q),mis=[];const sw=swapPow(q);if(sw!==q)mis.push({tag:'pow_neg',a:E(sw)});
  return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${q.replace(/\(-(\d)\)\^(\d)/g,(m,x,e)=>P((-x)**e)).replace(/-(\d)\^(\d)/g,(m,x,e)=>`-${x**e}`).replace(/(\d)\^(\d)/g,(m,x,e)=>`${x**e}`)}`,`=${ans}`],tip:'① 累乗 → ② かけ算・わり算 → ③ たし算・ひき算 の順。'};
}});

def('order',{g:1,unit:'正負の数',n:'四則の混じった計算',pre:['muldiv','power'],tags:['order','neg_sub'],
gen(L,f){
  const op=pick(['+','-']);
  if(L===1){
    const a=nz(-9,9),b=nz(-6,6),c=nz(-6,6);
    if(rnd()<.5){const q=`${a}${op}${P(b)}×${P(c)}`;
      return{q,inst:'計算しなさい。',fields:[F(E(q))],mis:[{tag:'order',a:E(`(${a}${op}${P(b)})*${P(c)}`)}],steps:[`=${a}${op}${P(b*c)}`,`=${E(q)}`],tip:'かけ算を先に計算しよう。'}}
    const d=nz(-5,5),q=`${a}${op}${P(b*d)}÷${P(d)}`;
    return{q,inst:'計算しなさい。',fields:[F(E(q))],mis:[{tag:'order',a:E(`(${a}${op}${P(b*d)})/${P(d)}`)}],steps:[`=${a}${op}${P(b)}`,`=${E(q)}`],tip:'わり算を先に計算しよう。'};
  }
  if(L===2){
    const a=nz(-6,6),b=nz(-5,5),d=nz(-4,4),c=nz(-5,5)*d;
    const q=`${P(a)}×${P(b)}${op}${P(c)}÷${P(d)}`;
    return{q,inst:'計算しなさい。',fields:[F(E(q))],mis:[{tag:'order',a:E(`(${a*b}${op}${P(c)})/${P(d)}`)}],steps:[`=${P(a*b)}${op}${P(c/d)}`,`=${E(q)}`],tip:'かけ算・わり算を先に。そのあとたし算・ひき算。'};
  }
  const a=ri(2,4),d=nz(-4,4),c=nz(-4,4)*d,b=nz(-5,5);
  const t=ri(0,2),q=[`(-${a})^2×${P(b)}${op}${P(c)}÷${P(d)}`,`${P(c)}÷${P(d)}${op}(-${a})^2×${P(b)}`,`${P(b)}${op}(${P(c)}-${P(d)})×${a}`][t];
  const ans=E(q),mis=[];const sw=swapPow(q);if(sw!==q)mis.push({tag:'pow_neg',a:E(sw)});
  mis.push({tag:'order',a:E([`((${a*a})*${P(b)}${op}${P(c)})/${P(d)}`,`(${c/d}${op}${a*a})*${P(b)}`,`(${P(b)}${op}(${P(c)}-${P(d)}))*${a}`][t])});
  return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${ans}`],tip:'① 累乗・かっこ → ② かけ算・わり算 → ③ たし算・ひき算。'};
}});

/* ===== 中1 文字と式 ===== */
def('linexpr',{g:1,unit:'文字と式',n:'1次式のたし算・ひき算',pre:['addsub'],tags:['combine','paren_neg','dist_partial','dist_neg'],
gen(L,f){
  if(L===1||(f==='combine'&&L<3)){
    const a=nz(-7,7),b=nz(-9,9),c=nz(-7,7)||1,d=nz(-9,9);
    const q=poly([[a,'x'],[b,'']])+(c<0?'':'+')+poly([[c,'x'],[d,'']]);
    const ans=E(q),mis=[{tag:'combine',a:`${a+b+c+d}x`}];
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${tm(a,'x',1)}${tm(c,'x')}${tm(b,'')}${tm(d,'')}`,`=${ans}`],tip:'x の項どうし、数の項どうしを集めよう。'};
  }
  if(L===2){
    const a=nz(-6,6),b=nz(-9,9),c=nz(-6,6),d=nz(-9,9),op=f==='paren_neg'?'-':pick(['+','-','-']);
    const q=`(${lin(a,b)})${op}(${lin(c,d)})`,ans=E(q),mis=[];
    if(op==='-')mis.push({tag:'paren_neg',a:E(`${lin(a,b)}-(${c})x+(${d})`)});
    const open=op==='-'?lin(a,b)+(c>0?'-':'+')+lin(Math.abs(c),-Math.sign(c)*d):lin(a,b)+(c<0?'':'+')+lin(c,d);
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${open}`,`=${ans}`],tip:op==='-'?'−( ) をはずすと、かっこの中の符号がすべて変わる。':'かっこをはずして、同類項をまとめよう。'};
  }
  const k=ri(2,5),m=ri(2,5),a=nz(-4,4),b=nz(-6,6),c=nz(-4,4),d=nz(-6,6),op=f==='paren_neg'||f==='dist_neg'?'-':pick(['+','-']);
  const q=`${k}(${lin(a,b)})${op}${m}(${lin(c,d)})`,ans=E(q),s=op==='-'?-1:1;
  const mis=[{tag:'dist_partial',a:E(`${k*a}x+(${b})+(${s*m*c})x+(${s*d})`)}];
  if(op==='-')mis.push({tag:'dist_neg',a:E(`${k}(${lin(a,b)})-(${m*c})x+(${m*d})`)});
  return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${lin(k*a,k*b)}${s*m*c<0?'':'+'}${lin(s*m*c,s*m*d)}`,`=${ans}`],tip:'分配法則でかっこをはずしてから、同類項をまとめよう。'};
}});

def('linmul',{g:1,unit:'文字と式',n:'1次式と数のかけ算・わり算',pre:['muldiv','linexpr'],tags:['dist_partial','dist_neg','frac_partial'],
gen(L,f){
  if(L===1){
    let k=pick([-6,-5,-4,-3,-2,2,3,4,5,6]);if(f==='dist_neg')k=-Math.abs(k);
    const a=nz(-5,5),b=nz(-9,9),q=`${k}(${lin(a,b)})`,ans=E(q);
    const mis=[{tag:'dist_partial',a:lin(k*a,b)}];if(k<0)mis.push({tag:'dist_neg',a:lin(k*a,-k*b)});
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${P(k)}×${a===1?'x':a===-1?'(-x)':P(a)+'x'}+${P(k)}×${P(b)}`,`=${ans}`],tip:'かっこの中のすべての項にかけよう。'};
  }
  if(L===2){
    let k=pick([-4,-3,-2,2,3,4,5]);if(f==='dist_neg')k=-Math.abs(k);
    const a=nz(-5,5),b=nz(-6,6),q=`(${lin(k*a,k*b)})÷${P(k)}`,ans=lin(a,b);
    const mis=[{tag:'dist_partial',a:lin(a,k*b)}];if(k<0)mis.push({tag:'dist_neg',a:lin(a,-b)});
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=[${tm(k*a,'x',1)}/${P(k)}]+[${P(k*b)}/${P(k)}]`,`=${ans}`],tip:'すべての項をわろう。わる数が負なら符号が変わる。'};
  }
  const c=pick([2,3,4,5]),m=c*ri(2,3)*pick([1,-1]),a=nz(-5,5),b=nz(-5,5);
  if(gcd(gcd(a,b),c)>1)return SK.linmul.gen(3,f);
  const q=rnd()<.5?`(${lin(a,b)})/${c}×${P(m)}`:`${m}×(${lin(a,b)})/${c}`;
  const r=m/c,ans=E(`${r}*(${lin(a,b)})`);
  return{q,qe:q.replace('×','*'),inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'frac_partial',a:lin(r*a,b)},{tag:'dist_partial',a:lin(m*a,b)}],steps:[`=${r}(${lin(a,b)})`,`=${ans}`],tip:`まず ${Math.abs(m)} と分母 ${c} を約分しよう。`};
}});

def('subst',{g:1,unit:'文字と式',n:'式の値（代入）',pre:['power','order'],tags:['subst_sign','pow_neg'],
gen(L,f){
  if(L===1){
    const v=-ri(1,6),a=nz(-5,5),b=nz(-9,9),ex=pick([lin(a,b),`${b}${a<0?'+':'-'}${Math.abs(a)===1?'':Math.abs(a)}x`]);
    const ans=E(subVars(ex,{x:v}));
    return{q:`x=${v} のとき、${ex}`,inst:'式の値を求めなさい。',fields:[F(ans)],mis:[{tag:'subst_sign',a:E(subVars(ex,{x:-v}))}],steps:[`=${subVars(ex,{x:v}).replace(/(\d)\(/,'$1×(').replace(/^-\(/,'-1×(')}`,`=${ans}`],tip:'負の数はかっこをつけて代入しよう。'};
  }
  if(L===2){
    const v=-ri(2,5),a=pick([1,-1,2,3,-2]),b=pick([0,0,ri(-6,6)]);
    const ex=poly([[a,'x^2'],[b,'']]);const ans=E(subVars(ex,{x:v}));
    const wrong=E(`${a}*(-(${v*v}))+(${b})`);
    return{q:`x=${v} のとき、${ex}`,inst:'式の値を求めなさい。',fields:[F(ans)],mis:[{tag:'pow_neg',a:wrong},{tag:'pow_mul',a:E(`${a}*(${2*v})+(${b})`)}],steps:[`=${subVars(ex,{x:v}).replace(/(\d)\(/,'$1×(')}`,`=${ans}`],tip:`x² に x＝${v} を代入すると (${v})²。かっこをつけよう。`};
  }
  const A=-ri(1,4),B=ri(2,4),ex=pick(['a^2-2ab','3a-b^2','2ab+b','-a^2+ab','a^2b']);
  const ans=E(subVars(ex,{a:A,b:B}));
  return{q:`a=${A}, b=${B} のとき、${ex}`,inst:'式の値を求めなさい。',fields:[F(ans)],mis:[{tag:'subst_sign',a:E(subVars(ex,{a:-A,b:B}))}],steps:[`=${subVars(ex,{a:A,b:B})}`,`=${ans}`],tip:'a には (−の数) をかっこつきで代入しよう。'};
}});

/* ===== 中1 方程式 ===== */
def('eq1',{g:1,unit:'方程式',n:'1次方程式',pre:['linexpr','linmul'],tags:['transpose','eq_div','dist_partial'],
gen(L,f){
  const s=nz(-8,8);
  if(L===1){
    const a=pick([-5,-4,-3,-2,2,3,4,5,6]),b=nz(-9,9),c=a*s+b;
    const mis=[{tag:'transpose',a:ft(c+b,a)},{tag:'eq_div',a:`${(c-b)*a}`},{tag:'eq_div',a:ft(a,c-b||1)}];
    return{q:`${lin(a,b)}=${c}`,inst:'方程式を解きなさい。',fields:[F(`${s}`,['simp'],'x =')],mis,steps:[`${tm(a,'x',1)}=${c}${b<0?'+':'-'}${Math.abs(b)}`,`${tm(a,'x',1)}=${c-b}`,`x=${s}`],tip:`${b>0?'+':''}${b} を右辺に移項しよう（符号が変わる）。`};
  }
  if(L===2){
    let a=nz(-6,6),c=nz(-6,6);if(a===c)c=a+pick([-2,-1,1,2])||3;
    const b=nz(-9,9),d=a*s+b-c*s;
    const mis=[];if(a+c)mis.push({tag:'transpose',a:ft(d-b,a+c)});mis.push({tag:'transpose',a:ft(d+b,a-c)});
    return{q:`${lin(a,b)}=${lin(c,d)}`,inst:'方程式を解きなさい。',fields:[F(`${s}`,['simp'],'x =')],mis,steps:[`${tm(a,'x',1)}${tm(-c,'x')}=${d}${b<0?'+':'-'}${Math.abs(b)}`,`${tm(a-c,'x',1)}=${d-b}`,`x=${s}`],tip:'x の項を左辺に、数の項を右辺に移項しよう。'};
  }
  const k=pick([2,3,4,-2,-3]),b=nz(-5,5);let c=nz(-5,5);if(c===k)c=k+1;
  const d=k*(s+b)-c*s;
  const mis=[];if(k!==c)mis.push({tag:'dist_partial',a:ft(d-b,k-c)});
  return{q:`${k}(${lin(1,b)})=${lin(c,d)}`,inst:'方程式を解きなさい。',fields:[F(`${s}`,['simp'],'x =')],mis,steps:[`${lin(k,k*b)}=${lin(c,d)}`,`${tm(k-c,'x',1)}=${d-k*b}`,`x=${s}`],tip:'まずかっこをはずそう（すべての項にかける）。'};
}});

def('eq1frac',{g:1,unit:'方程式',n:'分数・小数をふくむ方程式',pre:['eq1'],tags:['clear_partial','dist_partial'],
gen(L,f){
  if(L===1){
    const [a,c]=shuffle([[2,3],[3,4],[2,5],[3,2],[4,3],[2,6],[3,6]].map(x=>x))[0];
    const Lm=lcm(a,c),s=Lm*nz(-3,3),b=s/c-s/a;
    const q=`x/${a}${sg(b)}=x/${c}`;
    const mis=[{tag:'clear_partial',a:ft(b,(Lm/c)-(Lm/a))}];
    return{q,inst:'方程式を解きなさい。',fields:[F(`${s}`,['simp'],'x =')],mis,steps:[`両辺に ${Lm} をかけて　${lin(Lm/a,Lm*b)}=${tm(Lm/c,'x',1)}`,`${tm(Lm/a-Lm/c,'x',1)}=${-Lm*b}`,`x=${s}`],tip:`両辺に分母の最小公倍数 ${Lm} をかけよう（${sg(b).replace('+','')} にもかける）。`};
  }
  if(L===2){
    const [a,c]=pick([[2,3],[3,2],[2,5],[4,3],[3,4],[5,2]]),m=nz(-3,3),s=nz(-6,6),p=a*m-s,r=c*m-s;
    if(!p||!r)return SK.eq1frac.gen(2,f);
    const q=`(${lin(1,p)})/${a}=(${lin(1,r)})/${c}`;
    const mis=[{tag:'dist_partial',a:ft(r-p,c-a)}];
    return{q,inst:'方程式を解きなさい。',fields:[F(`${s}`,['simp'],'x =')],mis,steps:[`${c}(${lin(1,p)})=${a}(${lin(1,r)})`,`${lin(c,c*p)}=${lin(a,a*r)}`,`x=${s}`],tip:`両辺に ${a*c} をかけると、${c}(x${sg(p)})＝${a}(x${sg(r)})。`};
  }
  let a=ri(1,9),c=ri(1,9);if(a===c)c=a===9?8:a+1;
  const s=nz(-6,6),B=nz(-19,19),D=(a-c)*s+B;
  const dec=n=>(n<0?'-':'')+(Math.abs(n)/10).toString();
  const q=`0.${a}x${B<0?'-':'+'}${dec(Math.abs(B))}=0.${c}x${D<0?'-':'+'}${dec(Math.abs(D))}`;
  return{q,inst:'方程式を解きなさい。',fields:[F(`${s}`,['simp'],'x =')],mis:[{tag:'clear_partial',a:ft(D-B,(a-c)*10)}],steps:[`両辺に 10 をかけて　${lin(a,B)}=${lin(c,D)}`,`${tm(a-c,'x',1)}=${D-B}`,`x=${s}`],tip:'両辺に 10 をかけて、係数を整数にしよう（すべての項にかける）。'};
}});

/* ===== 中1 比例と反比例 ===== */
def('prop',{g:1,unit:'比例と反比例',n:'比例・反比例の式',pre:['eq1'],tags:['prop_inv','ratio_flip'],
gen(L,f){
  const p=nz(-5,5)===0?2:pick([-4,-3,-2,2,3,4,5,6]);
  if(L===1){const k=pick([-6,-5,-4,-3,-2,2,3,4,5]);
    return{q:`y は x に比例し、x=${p} のとき y=${k*p}`,inst:'y を x の式で表しなさい。',fields:[F(`${k}x`,['simp'],'y =')],mis:[{tag:'prop_inv',a:`${k*p*p}/x`},{tag:'ratio_flip',a:E(`x/${k}`)}],steps:[`y=ax に代入して　${k*p}=a×${P(p)}`,`a=${k}`,`y=${tm(k,'x',1)}`],tip:'比例の式は y＝ax。x と y の値を代入して a を求めよう。'}}
  if(L===2){const k=pick([-4,-3,-2,2,3,4,5,6]),A=k*p;
    return{q:`y は x に反比例し、x=${p} のとき y=${k}`,inst:'y を x の式で表しなさい。',fields:[F(`${A}/x`,['simp'],'y =')],mis:[{tag:'prop_inv',a:E(`${k}/(${p})*x`)}],steps:[`y=[a/x] に代入して　${k}=[a/${p}]`,`a=${A}`,`y=${A<0?'-':''}[${Math.abs(A)}/x]`],tip:'反比例の式は y＝a/x。a＝xy で求められる。'}}
  const inv=rnd()<.5,k=pick([-3,-2,2,3]),x1=pick([2,3,4,-2]),y1=inv?k*6/x1:k*x1,x2=pick([1,3,6,-3,-6].filter(v=>v!==x1));
  const ans=inv?E(`${k*6}/(${x2})`):`${k*x2}`,wrong=inv?E(`${y1}/(${x1})*(${x2})`):E(`${k*x1*x1}/(${x2})`);
  return{q:`y は x に${inv?'反比例':'比例'}し、x=${x1} のとき y=${y1}。x=${x2} のときの y の値`,inst:'y の値を求めなさい。',fields:[F(ans,['simp'],'y =')],mis:[{tag:'prop_inv',a:wrong}],steps:[inv?`a=xy=${x1}×${P(y1)}=${k*6}`:`a=y÷x=${y1}÷${P(x1)}=${k}`,inv?`y=${k<0?'-':''}[${Math.abs(k*6)}/x] に x=${x2} を代入`:`y=${tm(k,'x',1)} に x=${x2} を代入`,`y=${ans}`],tip:`まず${inv?'反比例':'比例'}の式を求めてから代入しよう。`};
}});

/* ===== 中2 式の計算 ===== */
def('polyaddsub',{g:2,unit:'式の計算',n:'多項式のたし算・ひき算',pre:['linexpr','linmul'],tags:['paren_neg','dist_partial','dist_neg'],
gen(L,f){
  const [u,v]=pick([['a','b'],['x','y']]);
  const two=(p,q)=>poly([[p,u],[q,v]]);
  if(L<=2){
    const a=nz(-7,7),b=nz(-7,7),c=nz(-7,7),d=nz(-7,7),op=L===2||f==='paren_neg'?'-':'+';
    const sq=L===2&&rnd()<.4;
    const p1=sq?poly([[a,u+'^2'],[b,u],[nz(-6,6),'']]):two(a,b),p2=sq?poly([[c,u+'^2'],[d,u],[nz(-6,6),'']]):two(c,d);
    const q=`(${p1})${op}(${p2})`,ans=E(q),mis=[];
    if(op==='-'){const t=p2.match(/^(-?[^+-]+)(.*)$/);mis.push({tag:'paren_neg',a:E(`${p1}-(${t[1]})${t[2]}`)})}
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis,steps:[`=${p1}${op==='-'?'+'+E(`-(${p2})`):'+'+p2}`.replace('+-','-'),`=${ans}`],tip:op==='-'?'−( ) をはずすときは、すべての項の符号を変えよう。':'同類項（文字の部分が同じ項）をまとめよう。'};
  }
  if(rnd()<.5){
    const k=ri(2,4),m=ri(2,4),a=nz(-4,4),b=nz(-4,4),c=nz(-4,4),d=nz(-4,4);
    const q=`${k}(${two(a,b)})-${m}(${two(c,d)})`,ans=E(q);
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'dist_neg',a:E(`${k}(${two(a,b)})-${m*c}${u}+(${m*d})${v}`)},{tag:'dist_partial',a:E(`${k*a}${u}+(${b})${v}-(${m*c})${u}-(${d})${v}`)}],steps:[`=${two(k*a,k*b)}${E(`-${m}(${two(c,d)})`).replace(/^(?!-)/,'+')}`,`=${ans}`],tip:'分配法則でかっこをはずしてから、同類項をまとめよう。'};
  }
  const [m,n]=pick([[2,3],[3,2],[2,5],[3,4],[4,3],[6,4]]),Lc=lcm(m,n);
  const a=nz(-4,4),b=nz(-4,4),c=nz(-4,4),d=nz(-4,4),p1=two(a,b),p2=two(c,d);
  const num=E(`${Lc/m}(${p1})-${Lc/n}(${p2})`),wnum=E(`${Lc/m}(${p1})-${Lc/n*c}${u}+${Lc/n*d}${v}`);
  const red=(N)=>{const pp=val(N);let g=Lc;pp.forEach(r=>r.forEach(q=>g=gcd(g,q.n)));const nn=E(`(${N})/${g}`),dd=Lc/g;
    return dd===1?nn:(val(nn).size>1?`(${nn})/${dd}`:E(`(${nn})/${dd}`))};
  if(num==='0')return SK.polyaddsub.gen(3,f);
  const ans=red(num);
  return{q:`(${p1})/${m}-(${p2})/${n}`,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'paren_neg',a:red(wnum)}],steps:[`=[${Lc/m}(${p1})-${Lc/n}(${p2})/${Lc}]`,`=[${num}/${Lc}]`,...(ans!==`(${num})/${Lc}`?[`=${ans}`]:[])],tip:`通分して（分母 ${Lc}）、分子のかっこをはずそう。−( ) に注意。`};
}});

def('monomial',{g:2,unit:'式の計算',n:'単項式のかけ算・わり算',pre:['power','muldiv'],tags:['pow_coef','exp_rule','div_order','div_recip','sign_mul'],
gen(L,f){
  if(L===1){
    if(rnd()<.5||f==='pow_coef'){const k=pick([-5,-4,-3,-2,2,3,4]),v=pick(['a','x']);
      const q=`(${k}${v})^2`,ans=`${k*k}${v}^2`;
      return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'pow_coef',a:`${k}${v}^2`},{tag:'pow_neg',a:`${-k*k}${v}^2`},{tag:'pow_coef',a:`${2*k}${v}^2`}],steps:[`=(${k}${v})×(${k}${v})`,`=${ans}`],tip:'数の部分も文字の部分も2乗しよう。'}}
    const a=nz(-6,6),b=nz(-6,6),q=`${tm(a,'a',1)}×${b<0?`(${tm(b,'b',1)})`:tm(b,'b',1)}`;
    return{q,inst:'計算しなさい。',fields:[F(E(`${a}a*${b}b`))],mis:[{tag:'sign_mul',a:E(`${-a*b}ab`)}],steps:[`=${P(a)}×${P(b)}×a×b`,`=${E(`${a}a*${b}b`)}`],tip:'係数どうし、文字どうしをかけよう。'};
  }
  if(L===2){
    if(f==='div_recip'||rnd()<.4){const [n,d]=pick([[2,3],[3,4],[3,2],[4,3],[2,5]]),k=n*ri(1,3)*pick([1,-1]);
      const qm=`${k}x^2y÷[${n}/${d}]xy`,ans=E(`${k}x^2y/(${n}/${d}*x*y)`);
      return{qm,qe:`${k}x^2y/(${n}/${d}*x*y)`,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'div_recip',a:E(`${k}x^2y*${n}/${d}*x*y`)},{tag:'div_recip',a:E(`${k}x^2y*${n}/${d}/(x*y)`)}],steps:[`=${k}x^2y×[${d}/${n}xy]`,`=${ans}`],tip:'わる式を逆数にしてかけ算になおそう（xy は分母へ）。'};
    }
    const j=pick([-4,-3,-2,2,3,4]),c=j*nz(-4,4),q=`${c}a^2b÷(${tm(j,'a',1)})`,ans=E(`${c}a^2b/(${j}a)`);
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'exp_rule',a:E(`${c/j}a^3b`)},{tag:'sign_mul',a:E(`-(${ans})`)}],steps:[`=[${c}a^2b/${tm(j,'a',1)}]`.replace('[-','-[').replace('/-','/'),`=${ans}`],tip:'分数の形にして、係数どうし・文字どうしを約分しよう。'};
  }
  const t=ri(0,2);
  if(t===0){const a=pick([2,3,4,6]),b=pick([-3,-2,2,3]),c=pick([2,3,-2]),A=a*b*ri(1,2);
    const q=`${A}a^2b÷(${tm(b,'ab',1)})×${c}b`,qe=`${A}a^2b/(${b}ab)*${c}b`,ans=E(qe);
    return{q,qe,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'div_order',a:E(`${A}a^2b/(${b}ab*${c}b)`)}],steps:[`=[${A}a^2b×${c}b/${tm(b,'ab',1)}]`.replace('/-','/'),`=${ans}`],tip:'÷ のうしろの式だけを分母にしよう。'}}
  if(t===1){const k=pick([-3,-2,2,3]),m=pick([2,3,4]),n=k*k*ri(1,2);
    const q=`(${k}x)^2×${m}y÷${n}xy`,qe=`(${k}x)^2*${m}y/(${n}xy)`,ans=E(qe);
    return{q,qe,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'pow_coef',a:E(`${k}x^2*${m}y/(${n}xy)`)},{tag:'div_order',a:E(`(${k}x)^2*${m}y/${n}*x*y`)}],steps:[`=[${k*k}x^2×${m}y/${n}xy]`,`=${ans}`],tip:'累乗を先に計算し、÷ のうしろを分母にしよう。'}}
  const k=pick([2,3,4]),j=pick([-2,-3,2]),q=`${k}a^2×(${j}a)^2`,ans=E(`${k}a^2*(${j}a)^2`);
  return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'exp_rule',a:E(`${k*j*j}a^8`)},{tag:'pow_coef',a:E(`${k}a^2*${j}a^2`)}],steps:[`=${k}a^2×${j*j}a^2`,`=${ans}`],tip:'a²×a²＝a⁴（指数はたす）。'};
}});

/* ===== 中2 連立方程式 ===== */
def('system',{g:2,unit:'連立方程式',n:'連立方程式',pre:['eq1','polyaddsub'],tags:['swap_xy','sign'],
gen(L,f){
  let x=nz(-6,6),y=nz(-6,6);if(x===y)y=x===6?-2:x+1;
  const ef=(a,b,c)=>`${poly([[a,'x'],[b,'y']])}=${c}`;
  let e1,e2,steps,tip;
  if(L===1){const b1=pick([1,-1]),a2=pick([1,2,3]),b2=-b1;
    e1=ef(1,b1,x+b1*y);e2=ef(a2,b2,a2*x+b2*y);steps=['2つの式をたして y を消す',`${tm(1+a2,'x',1)}=${x+b1*y+a2*x+b2*y}`,`x=${x}, y=${y}`];tip='y の係数が反対の符号。2つの式をたすと y が消える。'}
  else if(L===2){let a1=nz(-5,5),b1=nz(-5,5),a2=nz(-5,5),b2=nz(-5,5);
    if(a1*b2-a2*b1===0||Math.abs(a1)===Math.abs(a2)||Math.abs(b1)===Math.abs(b2))return SK.system.gen(2,f);
    e1=ef(a1,b1,a1*x+b1*y);e2=ef(a2,b2,a2*x+b2*y);steps=[`x の係数の絶対値を ${lcm(Math.abs(a1),Math.abs(a2))} にそろえて、たすかひくかして x を消す`,`y=${y}`,`y=${y} を代入して x=${x}`];tip='どちらかの文字の係数の絶対値をそろえてから、たすかひくかしよう。'}
  else{const m=nz(-3,3),n=y-m*x,a=nz(-4,4),b=nz(-4,4);if(a+b*m===0)return SK.system.gen(3,f);
    e1=`y=${lin(m,n)}`;e2=ef(a,b,a*x+b*y);steps=[`下の式に y=${lin(m,n)} を代入`,`${tm(a,'x',1)}${b<0?'-':'+'}${Math.abs(b)===1?'':Math.abs(b)}(${lin(m,n)})=${a*x+b*y}`,`x=${x}, y=${y}`];tip='上の式を下の式に代入しよう（代入法）。'}
  return{sys:[e1,e2],inst:'連立方程式を解きなさい。',fields:[F(`${x}`,['simp'],'x ='),F(`${y}`,['simp'],'y =')],mis:[{tag:'swap_xy',a:[`${y}`,`${x}`]}],steps,tip};
}});

/* ===== 中2 1次関数 ===== */
def('linfunc',{g:2,unit:'1次関数',n:'1次関数の式を求める',pre:['system','prop'],tags:['intercept','slope_flip','sign'],
gen(L,f){
  const a=pick([-4,-3,-2,-1,2,3,4]),p=nz(-4,4),b=nz(-7,7),q=a*p+b,ans=lin(a,b);
  if(L===1){
    const mis=[];if(q!==b)mis.push({tag:'intercept',a:lin(a,q)});mis.push({tag:'sign',a:lin(a,q+a*p)});
    return{q:`傾きが ${a} で、点 (${p}, ${q}) を通る直線`,inst:'この直線の式を求めなさい。',fields:[F(ans,['simp'],'y =')],mis,steps:[`y=${tm(a,'x',1)}+b に x=${p}, y=${q} を代入`,`${q}=${a*p}+b`,`b=${b}`],tip:'y＝ax＋b の a に傾きを入れ、通る点を代入して b を求めよう。'};
  }
  if(L===2){
    let p2=p+pick([1,2,3,-1,-2]);if(p2===0&&p===0)p2=2;const q2=a*p2+b,mis=[];
    const s2=Q(p2-p,q2-q);mis.push({tag:'slope_flip',a:E(`${s2.n}/${s2.d}*x+(${q})-(${s2.n}/${s2.d})*(${p})`)});
    return{q:`2点 (${p}, ${q}), (${p2}, ${q2}) を通る直線`,inst:'この直線の式を求めなさい。',fields:[F(ans,['simp'],'y =')],mis,steps:[`傾き=[${q2}-${P(q)}/${p2}-${P(p)}]=${a}`,`y=${tm(a,'x',1)}+b に (${p}, ${q}) を代入して b=${b}`,`y=${ans}`],tip:'傾き＝(y の増加量)÷(x の増加量) を先に求めよう。'};
  }
  if(rnd()<.5){const m=pick([1,2,3]),n=a*m;
    return{q:`x が ${m} 増加すると y が ${Math.abs(n)} ${n<0?'減少':'増加'}し、x=${p} のとき y=${q}`,inst:'この1次関数の式を求めなさい。',fields:[F(ans,['simp'],'y =')],mis:[{tag:'sign',a:lin(-a,q+a*p)},{tag:'slope_flip',a:E(`${m}/${n}*x+(${q})-(${m}/${n})*(${p})`)}],steps:[m===1?`変化の割合は ${a}`:`変化の割合 [${n}/${m}]=${a}`,`${q}=${a}×${P(p)}+b`,`b=${b}`],tip:`${n<0?'減少':'増加'} は変化の割合の符号に表れる。`};}
  const c=b+nz(-4,4);
  return{q:`直線 y=${lin(a,c)} に平行で、点 (${p}, ${q}) を通る直線`,inst:'この直線の式を求めなさい。',fields:[F(ans,['simp'],'y =')],mis:[{tag:'intercept',a:lin(a,c)},{tag:'intercept',a:lin(a,q)}],steps:[`平行なので傾きは ${a}`,`${q}=${a}×${P(p)}+b`,`b=${b}`],tip:'平行な直線は傾きが等しい。切片は代入して求める。'};
}});

def('rate',{g:2,unit:'1次関数',n:'変化の割合・増加量',pre:['subst','prop'],tags:['rate_vs_inc','slope_flip','rate_const'],
gen(L,f){
  if(L===1){const a=pick([-4,-3,-2,2,3,5]),b=nz(-6,6),p=nz(-3,2),r=p+ri(2,4);
    return{q:`1次関数 y=${lin(a,b)} で、x の値が ${p} から ${r} まで増加するときの y の増加量`,inst:'求めなさい。',fields:[F(`${a*(r-p)}`)],mis:[{tag:'rate_vs_inc',a:`${a}`}],steps:[`x の増加量は ${r}-${P(p)}=${r-p}`,`y の増加量=${a}×${r-p}=${a*(r-p)}`],tip:'y の増加量＝変化の割合×x の増加量。'}}
  if(L===2){const p=nz(-3,3),r=p+pick([2,3,4]),s=nz(-6,6),t=s+nz(-9,9),ans=ft(t-s,r-p);
    return{q:`1次関数で、x の値が ${p} から ${r} まで増加すると、y の値は ${s} から ${t} まで変化する`,inst:'変化の割合を求めなさい。',fields:[F(ans)],mis:[{tag:'slope_flip',a:ft(r-p,t-s||1)},{tag:'rate_vs_inc',a:`${t-s}`}],steps:[`[${t}-${P(s)}/${r}-${P(p)}]=[${t-s}/${r-p}]`,`=${ans}`],tip:'変化の割合＝(y の増加量)÷(x の増加量)。'}}
  const [p,r]=pick([[1,3],[2,6],[1,4],[2,4],[3,6],[-6,-2],[-4,-1]]),a=pick([6,12,-6,-12,24]);
  const ans=E(`(${a}/${r}-${a}/(${p}))/(${r}-(${p}))`);
  return{q:`反比例 y=${a}/x で、x の値が ${p} から ${r} まで増加するとき`,inst:'変化の割合を求めなさい。',fields:[F(ans)],mis:[{tag:'rate_const',a:`${a}`},{tag:'rate_vs_inc',a:E(`${a}/${r}-${a}/(${p})`)}],steps:[`x=${p} のとき y=${E(`${a}/(${p})`)}、x=${r} のとき y=${E(`${a}/(${r})`)}`,`変化の割合=(y の増加量)÷(x の増加量)=${ans}`],tip:'反比例の変化の割合は一定ではない。y の値を2つ求めて計算しよう。'};
}});

/* ===== 中3 展開と因数分解 ===== */
def('expand',{g:3,unit:'展開と因数分解',n:'乗法公式による展開',pre:['polyaddsub','monomial'],tags:['expand_mid','square_mid','sq_sign','paren_neg'],
gen(L,f){
  const FE=a=>F(a,['expand','simp']);
  if(L===1){const a=nz(-7,7),b=nz(-7,7),q=`(${lin(1,a)})(${lin(1,b)})`,ans=E(q);
    return{q,inst:'展開しなさい。',fields:[FE(ans)],mis:[{tag:'expand_mid',a:E(`x^2+(${a*b})`)},{tag:'sign',a:E(`x^2-(${a+b})x+(${a*b})`)}],steps:[`=x^2+(${a}${sg(b)})x+${P(a)}×${P(b)}`,`=${ans}`],tip:'(x+a)(x+b)＝x²＋(a+b)x＋ab'}}
  if(L===2){const a=ri(1,9),t=f==='square_mid'?ri(0,1):f==='sq_sign'?ri(1,2):ri(0,2);
    const q=[`(x+${a})^2`,`(x-${a})^2`,`(x+${a})(x-${a})`][t],ans=E(q);
    const mis=[[{tag:'square_mid',a:`x^2+${a*a}`}],[{tag:'square_mid',a:`x^2+${a*a}`},{tag:'sq_sign',a:`x^2-${2*a}x-${a*a}`},{tag:'square_mid',a:`x^2-${a*a}`}],[{tag:'sq_sign',a:`x^2+${a*a}`},{tag:'sq_sign',a:`x^2-${2*a}x-${a*a}`}]][t];
    return{q,inst:'展開しなさい。',fields:[FE(ans)],mis,steps:[`=x^2${['+','-',''][t]}${t<2?`2×${a}×x`:''}${['+','+','-'][t]}${a}^2`,`=${ans}`],tip:['(a+b)²＝a²＋2ab＋b²','(a−b)²＝a²−2ab＋b²','(a+b)(a−b)＝a²−b²'][t]}}
  const t=f==='paren_neg'?2:ri(0,2);
  if(t===0){const a=pick([2,3]),b=nz(-5,5),c=nz(-5,5),q=`(${a}x${sg(b)})(${a}x${sg(c)})`,ans=E(q);
    return{q,inst:'展開しなさい。',fields:[FE(ans)],mis:[{tag:'expand_mid',a:E(`${a*a}x^2+(${b*c})`)}],steps:[`${a}x を1つのまとまりと見て (X${sg(b)})(X${sg(c)})`,`=${ans}`],tip:'2x などを1つの文字とみて、公式を使おう。'}}
  if(t===1){const a=pick([2,3]),b=pick([1,2,3,5]),s=pick([1,-1]),q=`(${a}x${s<0?'-':'+'}${b}y)^2`,ans=E(q);
    return{q,inst:'展開しなさい。',fields:[FE(ans)],mis:[{tag:'square_mid',a:E(`${a*a}x^2+${b*b}y^2`)},{tag:'sq_sign',a:E(`${a*a}x^2+(${2*a*b*s})xy-${b*b}y^2`)}],steps:[`=(${a}x)^2${s<0?'-':'+'}2×${a}x×${b}y+(${b}y)^2`,`=${ans}`],tip:'(a±b)²＝a²±2ab＋b²。(3x)²＝9x² に注意。'}}
  const a=nz(-5,5),b=ri(1,5),q=`(x${sg(a)})^2-(x+${b})(x-${b})`,ans=E(q);
  return{q,inst:'計算しなさい。',fields:[FE(ans)],mis:[{tag:'paren_neg',a:E(`(x${sg(a)})^2-x^2-${b*b}`)},{tag:'square_mid',a:E(`x^2+${a*a}-(x^2-${b*b})`)}],steps:[`=x^2${sg(2*a)}x+${a*a}-(x^2-${b*b})`,`=x^2${sg(2*a)}x+${a*a}-x^2+${b*b}`,`=${ans}`],tip:'うしろの積はかっこごと展開してから、−( ) をはずそう。'};
}});

def('factor',{g:3,unit:'展開と因数分解',n:'因数分解',pre:['expand'],tags:['factor_sign','diff_sq','form_fact'],
gen(L,f){
  const FF=a=>F(a,['fact']);
  if(L===1){
    if(rnd()<.4&&f!=='factor_sign'){const k=pick([2,3,4,5]),m=nz(-6,6),v=pick(['x','a']);
      const q=poly([[k,v+'^2'],[k*m,v]]),ans=`${k}${v}(${lin(1,m,v)})`;
      return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[],steps:[`共通因数 ${k}${v} をくくり出す`,`=${ans}`],tip:'すべての項に共通な数と文字をくくり出そう。'}}
    const p=ri(1,6),r=ri(1,6),q=E(`(x+${p})(x+${r})`),ans=p===r?`(x+${p})^2`:`(x+${p})(x+${r})`;
    return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[{tag:'factor_sign',a:`(x-${p})(x-${r})`}],steps:[`たして ${p+r}、かけて ${p*r} になる2数は ${p} と ${r}`,`=${ans}`],tip:'たして x の係数、かけて定数項になる2数を探そう。'};
  }
  if(L===2){const t=f==='diff_sq'?1:f==='factor_sign'?0:ri(0,2);
    if(t===0){let p=nz(-7,7),r=nz(-7,7);if(p+r===0||p===r)r=r+1||2;const q=E(`(x${sg(p)})(x${sg(r)})`),ans=`(x${sg(p)})(x${sg(r)})`;
      return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[{tag:'factor_sign',a:`(x${sg(-p)})(x${sg(-r)})`}],steps:[`たして ${p+r}、かけて ${p*r} になる2数は ${p} と ${r}`,`=${ans}`],tip:'かけて負なら2数は異符号、かけて正・たして負なら2数とも負。'}}
    if(t===1){const a=ri(1,9),v=pick(['x','a']),q=`${v}^2-${a*a}`,ans=`(${v}+${a})(${v}-${a})`;
      return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[{tag:'diff_sq',a:`(${v}-${a})^2`}],steps:[`=${v}^2-${a}^2`,`=${ans}`],tip:'a²−b²＝(a+b)(a−b)'}}
    const a=nz(-8,8),q=E(`(x${sg(a)})^2`),ans=`(x${sg(a)})^2`;
    return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[{tag:'factor_sign',a:`(x${sg(-a)})^2`}],steps:[`${a*a}=${Math.abs(a)}^2、${2*a}=2×${a}`,`=${ans}`],tip:'a²±2ab＋b²＝(a±b)²'};
  }
  const k=pick([2,3,4,5]),t=ri(0,1);
  if(t===0){const a=ri(1,5),q=`${k}x^2-${k*a*a}`,ans=`${k}(x+${a})(x-${a})`;
    return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[{tag:'diff_sq',a:`${k}(x-${a})^2`}],steps:[`=${k}(x^2-${a*a})`,`=${ans}`],tip:'まず共通因数をくくり出してから、公式を使おう。'}}
  let p=nz(-6,6),r=nz(-6,6);if(p===-r)r+=1;if(!r)r=2;const q=E(`${k}(x${sg(p)})(x${sg(r)})`),ans=`${k}(x${sg(p)})(x${sg(r)})`;
  return{q,inst:'因数分解しなさい。',fields:[FF(ans)],mis:[{tag:'factor_sign',a:`${k}(x${sg(-p)})(x${sg(-r)})`}],steps:[`=${k}(${E(`(x${sg(p)})(x${sg(r)})`)})`,`=${ans}`],tip:'まず共通因数をくくり出してから、公式を使おう。'};
}});

/* ===== 中3 平方根 ===== */
const SQF=[2,3,5,6,7];
def('sqrtsimp',{g:3,unit:'平方根',n:'√ の変形・有理化',pre:['power'],tags:['sqrt_root','ration','form_rad'],
gen(L,f){
  if(L===1||(f==='sqrt_root'&&L<3)){const a=ri(2,5),b=pick(SQF),n=a*a*b;
    return{q:`√${n}`,inst:'a√b の形にしなさい。',fields:[F(`${a}√${b}`)],mis:[{tag:'sqrt_root',a:`${a*a}√${b}`}],steps:[`=√{${a}^2×${b}}`,`=${a}√${b}`],tip:`${n} を「2乗の数 × ほかの数」に分けよう。`}}
  if(L===2){const b=pick(SQF),k=pick([1,2,3,4,b,2*b,3*b]);
    const ans=E(`${k}/√${b}`);
    return{q:`${k}/√${b}`,inst:'分母を有理化しなさい。',fields:[F(ans)],mis:[{tag:'ration',a:`${k}√${b}`}],steps:[`=[${k}×√${b}/√${b}×√${b}]`,`=[${k===1?'':k}√${b}/${b}]`,`=${ans}`],tip:`分母と分子に √${b} をかけよう。`}}
  const [x,y]=pick([[6,15],[10,15],[3,6],[2,10],[6,10],[14,21],[8,6],[12,15]]);
  const ans=E(`√${x}*√${y}`),w=E(`√${x*y}`);
  return{q:`√${x}×√${y}`,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'sqrt_root',a:(()=>{const p=val(w);const r=[...p.get('')][0];const k=r[1].n;return`${k*k}√${r[0]}`})()}],steps:[`=√{${x}×${y}}`,`=${ans}`],tip:'√ の中を素因数分解して、2乗になる数を外に出そう。'};
}});

def('sqrtcalc',{g:3,unit:'平方根',n:'根号をふくむ式の計算',pre:['sqrtsimp','expand'],tags:['sqrt_add','dist_partial','square_mid','ration'],
gen(L,f){
  if(L===1){const b=pick([2,3,5]),a1=ri(2,4),a2=ri(2,4),k=a1===a2?a2+1:a2;
    const q=`√${a1*a1*b}${rnd()<.5||f==='sqrt_add'?'+':'-'}√${k*k*b}`,ans=E(q.replace('√','√')),op=q.includes('+')?'+':'-';
    return{q,inst:'計算しなさい。',fields:[F(ans)],mis:op==='+'?[{tag:'sqrt_add',a:E(`√${a1*a1*b+k*k*b}`)}]:[],steps:[`=${a1}√${b}${op}${k}√${b}`,`=${ans}`],tip:'√ の中を簡単にしてから、同じ √ どうしをまとめよう。'}}
  if(L===2){const t=f==='square_mid'?1:ri(0,2);
    if(t===0){const [a,b,c]=pick([[2,6,3],[3,6,2],[2,10,5],[3,15,5],[5,10,15]]);const q=`√${a}(√${b}+√${c})`,ans=E(q);
      return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'dist_partial',a:E(`√${a}*√${b}+√${c}`)}],steps:[`=√${a}×√${b}+√${a}×√${c}`,`=${ans}`],tip:'分配法則で、かっこの中の両方にかけよう。'}}
    if(t===1){const b=pick([2,3,5,7]),a=ri(1,3),s=pick(['+','-']),q=`(√${b}${s}${a})^2`,ans=E(q);
      return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'square_mid',a:`${b+a*a}`}],steps:[`=(√${b})^2${s}2×${a}×√${b}+${a}^2`,`=${ans}`],tip:'(a±b)²＝a²±2ab＋b² を使おう。'}}
    const [b,c]=pick([[5,2],[7,3],[6,5],[7,2]]),q=`(√${b}+√${c})(√${b}-√${c})`;
    return{q,inst:'計算しなさい。',fields:[F(`${b-c}`)],mis:[{tag:'sq_sign',a:`${b+c}`}],steps:[`=(√${b})^2-(√${c})^2`,`=${b-c}`],tip:'(a+b)(a−b)＝a²−b²'};
  }
  const b=pick([2,3]),a1=ri(2,4),k=b*ri(1,3),a3=ri(1,3),s=pick(['+','-']);
  const q=`√${a1*a1*b}-${k}/√${b}${s}√${a3*a3*b}`,ans=E(q);if(ans==='0')return SK.sqrtcalc.gen(3,f);
  return{q,inst:'計算しなさい。',fields:[F(ans)],mis:[{tag:'ration',a:E(`√${a1*a1*b}-${k}√${b}${s}√${a3*a3*b}`)}],steps:[`=${a1}√${b}-${k/b===1?'':k/b}√${b}${s}${a3===1?'':a3}√${b}`,`=${ans}`],tip:'有理化と √ の簡単化をしてから、まとめよう。'};
}});

/* ===== 中3 2次方程式 ===== */
const rootStr=(b2a,k,s,den)=>{ // (−b ± k√s)/den を約分した文字列
  const g=gcd(gcd(b2a,k),den);let B=b2a/g,K=k/g,D=den/g;if(D<0){B=-B;K=-K;D=-D}
  const kk=Math.abs(K)===1?'':Math.abs(K);
  const inner=(B?`${B}`:'')+`±${kk}√${s}`;
  return D===1?inner:(B?`(${inner})/${D}`:`±${kk}√${s}/${D}`);
};
def('quadeq',{g:3,unit:'2次方程式',n:'2次方程式',pre:['factor','sqrtsimp'],tags:['pm_forget','root_sign','div_x','formula'],
gen(L,f){
  if(L===1){
    if(rnd()<.5||f==='pm_forget'){const a=ri(1,5),b=pick([1,2,3,5,6,7]),n=a*a*b,r=b===1?`${a}`:`${a===1?'':a}√${b}`;
      return{q:`x^2=${n}`,inst:'方程式を解きなさい。',fields:[FS(`±${r}`)],mis:[{tag:'pm_forget',a:r}],steps:[`x=±√${n}`,`x=±${r}`],tip:'2乗して '+n+' になる数は2つある。'}}
    const p=nz(-5,5),r=pick([1,2,3,4,5]),q2=r*r;
    return{q:`(x${sg(p)})^2=${q2}`,inst:'方程式を解きなさい。',fields:[FS(`${-p+r},${-p-r}`)],mis:[{tag:'pm_forget',a:`${-p+r}`},{tag:'root_sign',a:`${p+r},${p-r}`}],steps:[`x${sg(p)}=±${r}`,`x=${-p}±${r}`,`x=${-p+r}, ${-p-r}`],tip:`x${sg(p)} を1つのまとまりとみて、平方根を考えよう。`};
  }
  if(L===2){
    if(f==='div_x'||rnd()<.3){const k=nz(-7,7);
      return{q:`x^2=${tm(k,'x',1)}`,inst:'方程式を解きなさい。',fields:[FS(`0,${k}`)],mis:[{tag:'div_x',a:`${k}`},{tag:'root_sign',a:`0,${-k}`}],steps:[`x^2${tm(-k,'x')}=0`,`x(x${sg(-k)})=0`,`x=0, ${k}`],tip:'x でわらずに、移項して因数分解しよう。'}}
    let r1=nz(-7,7),r2=nz(-7,7);if(r1===-r2)r2=r2+1||2;
    const q=E(`(x${sg(-r1)})(x${sg(-r2)})`);
    return{q:`${q}=0`,inst:'方程式を解きなさい。',fields:[FS(`${r1},${r2}`)],mis:[{tag:'root_sign',a:`${-r1},${-r2}`}],steps:[`(x${sg(-r1)})(x${sg(-r2)})=0`,`x=${r1}, ${r2}`],tip:'因数分解して、(  )(  )＝0 の形にしよう。'};
  }
  for(let tries=0;tries<50;tries++){
    const a=pick([1,1,2,3]),b=nz(-7,7),c=nz(-5,5),D=b*b-4*a*c;if(D<=0)continue;
    const r=Math.round(Math.sqrt(D));if(r*r===D)continue;
    let k=1,s=D;for(let p=2;p*p<=s;p++)while(s%(p*p)===0){s/=p*p;k*=p}
    const ans=rootStr(-b,k,s,2*a);
    const q=E(`${a}x^2+(${b})x+(${c})`)+'=0';
    return{q,inst:'方程式を解きなさい。',fields:[FS(ans)],mis:[{tag:'formula',a:rootStr(b,k,s,2*a)},...(a>1?[{tag:'formula',a:rootStr(-b,k,s,a)}]:[])],steps:[`a=${a}, b=${b}, c=${c} を解の公式に代入`,`x=[-${P(b)}±√{${P(b)}^2-4×${a}×${P(c)}}/2×${a}]`,`x=${ans}`],tip:'x＝(−b±√(b²−4ac))/(2a)'};
  }
  return SK.quadeq.gen(2,f);
}});

/* ===== 中3 関数 y=ax² ===== */
def('quadfunc',{g:3,unit:'関数 y=ax²',n:'関数 y=ax²',pre:['prop','rate'],tags:['ax2_a','rate_const','range_end','rate_vs_inc'],
gen(L,f){
  if(L===1){const a=pick([-3,-2,2,3,4,-1]),p=pick([-3,-2,2,3]);
    return{q:`y は x の2乗に比例し、x=${p} のとき y=${a*p*p}`,inst:'y を x の式で表しなさい。',fields:[F(tm(a,'x^2',1),['simp'],'y =')],mis:[{tag:'ax2_a',a:E(`${a*p}x^2`)},{tag:'ax2_a',a:E(`${a*p}x`)}],steps:[`y=ax^2 に代入して　${a*p*p}=a×${P(p)}^2`,`a=${a}`,`y=${tm(a,'x^2',1)}`],tip:'y＝ax² に代入して、a＝y÷x² で求めよう。'}}
  if(L===2){const a=pick([-3,-2,-1,1,2,3]),p=nz(-3,2),r=p+ri(1,3);
    return{q:`関数 y=${tm(a,'x^2',1)} で、x の値が ${p} から ${r} まで増加するとき`,inst:'変化の割合を求めなさい。',fields:[F(`${a*(p+r)}`)],mis:[{tag:'rate_const',a:`${a}`},{tag:'rate_vs_inc',a:`${a*(r*r-p*p)}`}],steps:[`x=${p} のとき y=${a*p*p}、x=${r} のとき y=${a*r*r}`,`[${a*r*r}-${P(a*p*p)}/${r}-${P(p)}]=${a*(p+r)}`],tip:'変化の割合＝(y の増加量)÷(x の増加量)。y の値を2つ求めよう。'}}
  const a=pick([1,2,-1,-2,3]),p=-ri(1,3),r=pick([1,2,3,4].filter(v=>v!==-p)),hi=a*Math.max(p*p,r*r),lo=a*Math.min(p*p,r*r);
  const mn=a>0?0:hi,mx=a>0?hi:0;
  return{q:`関数 y=${tm(a,'x^2',1)} で、x の変域が ${p}≦x≦${r} のとき`,inst:'y の変域を求めなさい。',fields:[F(`${mn}`,['simp'],'y の最小値'),F(`${mx}`,['simp'],'y の最大値')],mis:[{tag:'range_end',a:a>0?[`${lo}`,`${mx}`]:[`${mn}`,`${lo}`]}],steps:[`x=0 のとき y=0（変域に 0 がふくまれる）`,`x=${p*p>r*r?p:r} のとき y=${hi}`,`${mn}≦y≦${mx}`],tip:'グラフをかいて、x＝0 のところ（頂点）を見落とさないようにしよう。'};
}});

const UNITS=[];Object.values(SK).forEach(s=>{let u=UNITS.find(x=>x.g===s.g&&x.n===s.unit);if(!u){u={g:s.g,n:s.unit,sk:[]};UNITS.push(u)}u.sk.push(s.id)});
const rnd=G.PD.rnd;

/* 問題を1つ作る（そろった形にして返す） */
function make(id,L,focus){
  const s=SK[id];let p;
  for(let i=0;i<8;i++){
    try{p=s.gen(L,focus);
      p.fields.forEach(fl=>{val(fl.kind==='set'?'0':fl.ans.replace(/^[a-z]=/,''))});
      // 正解と同じ値になった「つまずき」は使わない
      p.mis=(p.mis||[]).filter(m=>{const arr=Array.isArray(m.a)?m.a:[m.a];return arr.length===p.fields.length&&!arr.every((a,j)=>p.fields[j].kind==='set'?sameSetStr(a,p.fields[j].ans):eqv(a,p.fields[j].ans))});
      break}catch(e){p=null;if(i===7)throw e}
  }
  p.sk=id;p.L=L;p.focus=focus||null;
  return p;
}
function sameSetStr(a,b){try{const A=G.PD.setVals(a).map(x=>x.v),B=G.PD.setVals(b).map(x=>x.v);return A.length===B.length&&A.every(x=>B.some(y=>G.PD.pEq(x,y)))}catch(_){return false}}

G.PDS={TAGS,SK,UNITS,make,LV:['','きほん','ひょうじゅん','チャレンジ']};
})(typeof window!=='undefined'?window:globalThis);
