{
const $=i=>document.getElementById(i),T=['heart','bone','check','diary'],KEY='checkup-diary';
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};

/* ---- 탭 ---- */
let tab='heart';
const show=(t,top)=>{if(!T.includes(t))t='heart';tab=t;T.forEach(x=>{const on=x===t;$('p-'+x).hidden=!on;$('t-'+x).setAttribute('aria-selected',on);$('t-'+x).tabIndex=on?0:-1});document.querySelector('footer').hidden=t==='diary';mem('checkup-tab',t);if(top)scrollTo(0,0)};
T.forEach((t,n)=>{$('t-'+t).onclick=()=>{history.replaceState(null,'','#'+t);show(t,true)};$('t-'+t).onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:3}[e.key];if(s){const b=$('t-'+T[(n+s)%4]);b.click();b.focus()}}});
addEventListener('hashchange',()=>show(location.hash.slice(1),true));

/* ---- 건강일지 ---- */
const today=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
let store=null,list=[],edit=null,touched=false,last=null,F={},max=100,loaded=false;
const say=(m,bad,undo)=>{$('msg').textContent=m;$('msg').className=bad?'bad':'';$('undo').hidden=!undo};
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const has=(a,b)=>String(a||'').toLowerCase().includes(b.toLowerCase());
const match=r=>(!F.a||r.date>=F.a)&&(!F.b||r.date<=F.b)&&(!F.i||has(r.item,F.i))&&(!F.q||has(r.text,F.q));
const found=()=>list.filter(match);
const draw=()=>{if(!loaded)return;const all=found(),any=Object.values(F).some(Boolean);
 $('rows').replaceChildren(...all.slice(0,max).map(r=>{const tr=mk('tr'),a=mk('td','a'),e=mk('button','lk','수정'),x=mk('button','lk del','삭제');e.onclick=()=>startEdit(r);x.onclick=()=>del(r,x);a.append(e,x);tr.append(mk('td','',r.date),mk('td','i',r.item),mk('td','c',r.text),a);return tr}));
 $('tb').hidden=!all.length;$('empty').hidden=!!all.length;$('empty').textContent=any?'조건에 맞는 기록이 없습니다. 기간이나 검색어를 바꿔 보세요.':'아직 기록이 없습니다. 위에서 첫 기록을 저장해 보세요.';
 $('cnt').textContent=all.length?(any?'조회 결과 ':'전체 ')+all.length+'건':'';$('more').hidden=all.length<=max;$('copy').disabled=!all.length};
const receive=rows=>{list=rows.sort((a,b)=>String(b.date).localeCompare(String(a.date))||(b.at||0)-(a.at||0));if(!loaded){loaded=true;$('save').disabled=false;say(edit?'기록을 수정하고 있습니다.':'')}draw()};
const reset=()=>{edit=null;touched=false;$('d').value=today();$('i').value='';$('c').value='';$('save').textContent='저장';$('cancel').hidden=true};
const startEdit=r=>{edit=r.id;touched=true;$('d').value=r.date;$('i').value=r.item;$('c').value=r.text;$('save').textContent='수정 저장';$('cancel').hidden=false;say('기록을 수정하고 있습니다.');scrollTo(0,0);$('c').focus({preventScroll:true})};
const del=async(r,b)=>{b.disabled=true;try{await store.del(r.id);last=r;if(edit===r.id)reset();say(r.date+' '+r.item+' 기록을 삭제했습니다.',false,true)}catch{b.disabled=false;say('삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.',true)}scrollTo(0,0)};
$('undo').onclick=async()=>{const {id,...v}=last;$('undo').hidden=true;try{await store.put(id,v);say('삭제한 기록을 되돌렸습니다.')}catch{say('되돌리지 못했습니다. 다시 눌러 주세요.',true,true)}};
$('d').oninput=()=>touched=true;
document.addEventListener('visibilitychange',()=>{if(!touched&&!document.hidden)$('d').value=today()});
$('cancel').onclick=()=>{reset();say('수정을 취소했습니다.')};
$('add').onsubmit=async e=>{e.preventDefault();if(!store||$('save').disabled)return;
 const item=$('i').value.trim(),text=$('c').value.trim();if(!item||!text){say('항목과 내용을 입력해 주세요.',true);return}
 const old=edit&&list.find(r=>r.id===edit),id=edit||Date.now().toString(36)+Math.random().toString(36).slice(2,8),v={date:touched?$('d').value:today(),item,text,at:old?old.at:Date.now()};
 $('save').disabled=true;say('저장하는 중입니다.');
 try{await store.put(id,v);reset();if(!match(v)){F={};$('find').reset()}say(v.date+' '+item+' 기록을 저장했습니다.');draw()}catch{say('저장하지 못했습니다. 입력한 내용은 그대로 있으니 다시 눌러 주세요.',true)}
 $('save').disabled=false};
$('find').onsubmit=e=>{e.preventDefault();const a=$('f1').value,b=$('f2').value;if(a&&b&&a>b){$('cnt').textContent='시작일이 종료일보다 늦습니다. 날짜를 확인해 주세요.';return}F={a,b,i:$('fi').value.trim(),q:$('fq').value.trim()};max=100;draw();if(loaded)$('cnt').scrollIntoView({block:'center'})};
$('all').onclick=()=>{$('find').reset();F={};max=100;draw()};
$('more').onclick=()=>{max+=100;draw()};
$('copy').onclick=async()=>{const q=s=>{s=String(s);if(/^[=+\-@]/.test(s))s="'"+s;return /[\t\n"]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};const b=$('copy');try{await navigator.clipboard.writeText([['일자','항목','내용'],...found().map(r=>[r.date,r.item,r.text])].map(r=>r.map(q).join('\t')).join('\n'));b.textContent='복사했습니다'}catch{b.textContent='복사하지 못했습니다'}setTimeout(()=>b.textContent='결과 복사',2000)};

/* ---- 저장소: Claude에서는 계정에, GitHub 등 그 밖의 곳에서는 이 브라우저에 저장 ---- */
const connectLocal=()=>{
 const read=()=>JSON.parse(localStorage.getItem(KEY)||'{}');
 const all=o=>Object.entries(o).map(([id,v])=>({...v,id}));
 const write=o=>{localStorage.setItem(KEY,JSON.stringify(o));receive(all(o))};
 $('where').textContent='기록은 지금 쓰는 휴대폰(브라우저)에만 저장됩니다. 방문 기록을 지우면 함께 사라질 수 있으니 가끔 ‘결과 복사’로 옮겨 두세요.';
 try{const o=read();store={put:async(id,v)=>{const x=read();x[id]=v;write(x)},del:async id=>{const x=read();delete x[id];write(x)}};receive(all(o))}
 catch{say('이 브라우저에서는 저장할 수 없습니다. 비공개 창이라면 일반 창으로 열어 주세요.',true)}
 addEventListener('storage',e=>{if(e.key===KEY)try{receive(all(read()))}catch{}});
};
const connectClaude=async()=>{
 $('where').textContent='기록은 로그인한 본인 계정에 저장되어 다른 기기에서도 볼 수 있고, 이 페이지를 공유해도 상대방의 화면에는 보이지 않습니다.';
 const fail=()=>{if(!loaded)say('일지 저장소에 연결하지 못했습니다. Claude에 로그인했는지 확인하고 페이지를 새로 열어 주세요.',true)};
 const timer=setTimeout(fail,10000);
 try{const [d,u]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);const id=d&&u?await u.id():null;
  if(!id){clearTimeout(timer);fail();return}
  const base='data/users/'+id;
  d.collection(base).onSnapshot(s=>{clearTimeout(timer);store={put:(k,v)=>d.doc(base+'/'+k).set(v),del:k=>d.doc(base+'/'+k).delete()};receive(s.docs.map(x=>({...x.data(),id:x.id})))},()=>{clearTimeout(timer);loaded?say('최신 기록을 받지 못했습니다. 페이지를 새로 열어 주세요.',true):fail()});
 }catch{clearTimeout(timer);fail()}};

const start=s=>{s=s||{};reset();$('copy').disabled=true;
 if(s.tab){touched=!!s.touched;if(touched)$('d').value=s.d;$('i').value=s.i;$('c').value=s.c;if(s.edit){edit=s.edit;$('save').textContent='수정 저장';$('cancel').hidden=false}}
 show(location.hash.slice(1)||s.tab||mem('checkup-tab')||'heart');window.claude?.use?connectClaude():connectLocal()};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({tab,touched,edit,d:$('d').value,i:$('i').value,c:$('c').value}));
hot?.ready?hot.ready(start):start(hot?.data);
}
