'use strict';
let S=null,tab='',cart,cat='top',discOpen=false;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>Math.round(n||0).toLocaleString('en-US');
const en=s=>String(s??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const val=id=>en($('#'+id).value.trim()),nv=id=>+val(id).replace(/[,٬،\s]/g,'').replace('٫','.')||0;
const P='fa-IR-u-ca-persian-nu-latn';
const jdate=(t,o={year:'numeric',month:'2-digit',day:'2-digit'})=>new Date(t*1000).toLocaleDateString(P,o);
const date=t=>t?jdate(t)+' '+new Date(t*1000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'—';
const jf=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});
const jparts=d=>{const o={};jf.formatToParts(d).forEach(p=>o[p.type]=parseInt(p.value));return{y:o.year,m:o.month,d:o.day}};
// تبدیل تاریخ شمسی به میلادی
function fromJ(y,m,d){const t=new Date(y+621,2,19,0,0,0,0);t.setDate(t.getDate()+(m<=7?(m-1)*31:(m-1)*30+6)+d-1-3);for(let i=0;i<12;i++){const p=jparts(t);if(p.y==y&&p.m==m&&p.d==d)return t;t.setDate(t.getDate()+1)}return null}
const MONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const opt=(list,cur)=>list.map(([v,n])=>`<option value="${esc(v)}" ${String(v)==String(cur)?'selected':''}>${esc(n)}</option>`).join('');
const jpick=(id,label,d=new Date())=>{const p=jparts(d);return `<label>${label}<span class="row nowrap"><select id="${id}d">${opt([...Array(31)].map((_,i)=>[i+1,i+1]),p.d)}</select><select id="${id}m">${opt(MONTHS.map((n,i)=>[i+1,n]),p.m)}</select><select id="${id}y">${opt([p.y-2,p.y-1,p.y,p.y+1].map(y=>[y,y]),p.y)}</select></span></label>`};
const jread=id=>{const t=fromJ(+val(id+'y'),+val(id+'m'),+val(id+'d'));if(!t){alert('این تاریخ وجود ندارد');throw 0}return t};
const IC={dash:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',pos:'<path d="M6 8h12l-1 12H7zM9 8a3 3 0 016 0"/>',cust:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6"/>',shift:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>',money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',hist:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',cup:'<path d="M5 9h11v5a5 5 0 01-11 0zM16 10h2a2.5 2.5 0 010 5h-2M8 3v3M12 3v3"/>',stock:'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',menu:'<path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h3"/>',price:'<path d="M3 12V3h9l9 9-9 9zM7.5 7.5h.01"/>',rep:'<path d="M5 20V10M12 20V4M19 20v-7"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',exp:'<path d="M3 7h16v12H3zM3 7l13-3v3M15 13h.01"/>',out:'<path d="M10 4H4v16h6M9 12h11M16 8l4 4-4 4"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const TITLES={dash:'داشبورد',pos:'سفارش',bar:'بار',cust:'مشتریان',shift:'شیفت',hist:'فاکتورها',rep:'حسابداری و گزارش',exp:'هزینه‌ها',stock:'انبار',menu:'منو',price:'قیمت‌گذاری',set:'تنظیمات',more:'بیشتر'};
const inp=(id,label,v='',type='text',mode='')=>`<label>${label}<input id="${id}" type="${type}" ${mode?`inputmode="${mode}"`:''} value="${esc(v)}"></label>`;
const card=(t,h)=>`<div class="card">${t?`<h3>${t}</h3>`:''}${h}</div>`;
const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td>موردی نیست</td></tr>'}</table></div>`;
const kv=(k,v,b)=>`<div class="kv ${b?'b':''}"><span>${k}</span><span>${v}</span></div>`;
const chart=data=>{const m=Math.max(1,...data.map(d=>d[1]));return data.map(([k,v])=>`<div class="row nowrap"><span style="width:100px">${esc(k)}</span><div class="sp"><div class="bar" style="width:${Math.max(0,v/m*100)}%"></div></div><span>${fa(v)}</span></div>`).join('')||'<small>داده‌ای نیست</small>'};
async function api(n,d={}){try{return await local(n,d)}catch(e){alert(e instanceof Err?e.message:'خطا در ذخیره اطلاعات');throw e}}
const me=()=>JSON.parse(sessionStorage.getItem('u')||'null');
const isMgr=()=>me()?.role=='manager';
const blank=()=>({id:null,items:{},customer_id:null,customer:'',mobile:'',discount:0,pct:0,useCredit:true,vat:false,note:'',prev:0});
cart=blank();

function look(ui={}){document.body.classList.toggle('dark',!!ui.dark);document.documentElement.style.fontSize=(ui.font||16)+'px';document.documentElement.style.setProperty('--brand',ui.color||'#3b2a1d')}
function header(sub){$('#head').innerHTML=`<div><h1>${TITLES[tab]}</h1><small>${sub||jdate(Date.now()/1000,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></div><em>${isMgr()?'مدیر':'صندوق‌دار'}</em>`}
function nav(){const l=isMgr()?['dash','pos','cust','shift','more']:['pos','bar','out'],on=l.includes(tab)?tab:'more';
 $('#nav').innerHTML=l.map(k=>`<button data-t="${k}" class="${k==on?'on':''}"><i>${icon(k=='bar'?'cup':k)}</i>${k=='out'?'خروج':TITLES[k]}</button>`).join('');
 $$('#nav button').forEach(b=>b.onclick=()=>b.dataset.t=='out'?out():go(b.dataset.t))}
function out(){sessionStorage.clear();logout();cart=blank();login()}
async function go(t){if(!isMgr()&&t!='bar')t='pos';tab=t;S=await api('state');look(S.ui);header();nav();$('#pop').innerHTML='';$('#fab').hidden=true;await V[t]();scrollTo(0,0)}
async function login(){tab='';$('#nav').innerHTML='';$('#head').innerHTML='<div><h1>ورود</h1></div>';$('#fab').hidden=true;$('#pop').innerHTML='';const h=(await api('has_users')).has;
 main.innerHTML=card(h?'خوش آمدید':'ساخت حساب مدیر',`${inp('n','نام کاربری')}${inp('pw','رمز (حداقل 4 رقم)','','password')}<button class="p wide" id="go">${h?'ورود':'ساخت حساب'}</button>`);
 $('#go').onclick=async()=>{await api(h?'login':'setup',{name:val('n'),pin:val('pw')});await go(isMgr()?'dash':'pos')}}
const V={};

V.dash=async()=>{const d=await api('dashboard'),m=Math.max(1,...d.week.map(x=>x.sales)),pts=d.week.map((x,i)=>`${10+i*47},${110-x.sales/m*95}`).join(' ');
 const kpi=(ic,v,t)=>`<div class="card kpi"><i>${icon(ic)}</i><b>${v}</b><small>${t}</small></div>`;
 main.innerHTML=(d.backedUp?'':'<div class="card warn">امروز بکاپ نگرفته‌اید. <button id="bk">رفتن به بکاپ</button></div>')+
 `<div class="grid2">${kpi('money',fa(d.sales),'فروش امروز (ریال)')}${kpi('hist',fa(d.n),'سفارش امروز')}${kpi('cup',esc(d.top),'پرفروش امروز')}${kpi('stock',fa(d.low),'مواد رو به اتمام')}</div>`+
 card('فروش 7 روز',`<svg viewBox="0 0 302 118" width="100%" direction="ltr"><polygon points="10,110 ${pts} 292,110" fill="#b9773c22"/><polyline points="${pts}" fill="none" stroke="#b9773c" stroke-width="3"/></svg><div class="row between"><small>${jdate(d.week[6].day,{weekday:'short'})}</small><small>${jdate(d.week[0].day,{weekday:'short'})}</small></div>`)+
 card('آخرین سفارش‌ها',d.recent.map(i=>kv(`سفارش ${i.no||i.id} ${esc(i.customer||'')}<br><small>${date(i.paid)}</small>`,fa(i.cash+i.card))).join('')||'<small>هنوز سفارشی نیست</small>');
 if($('#bk'))$('#bk').onclick=()=>go('set')};
V.more=()=>{main.innerHTML=`<div class="grid2">${['hist','rep','exp','price','menu','stock','bar','set'].map(k=>`<button class="tile" data-t="${k}"><i>${icon(k=='bar'?'cup':k)}</i>${TITLES[k]}</button>`).join('')}<button class="tile" data-t="out"><i>${icon('out')}</i>خروج</button></div>`;
 $$('#main [data-t]').forEach(b=>b.onclick=()=>b.dataset.t=='out'?out():go(b.dataset.t))};

// ---------- انتخاب و ثبت مشتری ----------
async function picker(box,title,onPick,{withRef=false,exclude=null}={}){
 box.innerHTML=`<div class="sheet"><b>${title}</b><input class="s" placeholder="جستجوی نام یا 4 رقم آخر موبایل"><div class="plist"></div><button class="nw wide">+ ${title} جدید</button><div class="nf"></div></div>`;
 const s=box.querySelector('.s'),pl=box.querySelector('.plist');
 const f=async()=>{const l=(await api('customers',{q:en(s.value.trim())})).filter(c=>c.id!=exclude).slice(0,30);pl.innerHTML=l.map((c,i)=>`<button class="item" data-i="${i}"><span>${esc(c.name)}<br><small>${esc(c.mobile)}${c.referrer?' · معرف: '+esc(c.referrer):''}</small></span><small>اعتبار ${fa(c.credit)}</small></button>`).join('')||'<small>پیدا نشد</small>';
  pl.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>onPick(l[b.dataset.i]))};
 s.oninput=f;await f();
 box.querySelector('.nw').onclick=()=>{const n=box.querySelector('.nf'),typed=en(s.value.trim()),num=/^\d+$/.test(typed);let ref=null;
  n.innerHTML=`<label>نام<input class="nn" value="${num?'':esc(typed)}"></label><label>موبایل<input class="nm" inputmode="numeric" value="${num?esc(typed):''}"></label>${withRef?'<button class="rb wide">انتخاب معرف (اختیاری)</button><div class="rbox"></div>':''}<button class="p wide ok">ثبت و انتخاب</button>`;
  if(withRef)n.querySelector('.rb').onclick=()=>picker(n.querySelector('.rbox'),'معرف',c=>{ref=c;n.querySelector('.rbox').innerHTML='';n.querySelector('.rb').textContent='معرف: '+c.name});
  n.querySelector('.ok').onclick=async()=>{const name=n.querySelector('.nn').value.trim(),mobile=en(n.querySelector('.nm').value.trim());const r=await api('add_customer',{name,mobile,referrer_id:ref?.id});onPick({id:r.id,name,mobile,credit:0})}}}
function custForm(c,refName,done){let ref=c?.referrer_id?{id:c.referrer_id,name:refName}:null;
 $('#form').innerHTML=card(c?'ویرایش مشتری':'مشتری جدید',`${inp('cn','نام',c?.name)}${inp('cm','موبایل',c?.mobile,'text','numeric')}${inp('cc','کد ملی (اختیاری)',c?.national_code,'text','numeric')}<div class="row"><button class="sp" id="rf"></button><button id="rx">حذف معرف</button></div><div id="rbox"></div><button class="p wide" id="sv">ذخیره</button><button class="wide" id="cxl">بستن</button>${c?'<button class="d wide" id="del">حذف مشتری</button>':''}`);
 const show=()=>{$('#rf').textContent=ref?'معرف: '+ref.name:'انتخاب معرف';$('#rx').hidden=!ref};show();
 $('#rf').onclick=()=>picker($('#rbox'),'معرف',x=>{ref=x;$('#rbox').innerHTML='';show()},{exclude:c?.id});$('#rx').onclick=()=>{ref=null;show()};
 $('#cxl').onclick=()=>$('#form').innerHTML='';
 $('#sv').onclick=async()=>{await api(c?'edit_customer':'add_customer',{id:c?.id,name:val('cn'),mobile:val('cm'),national_code:val('cc'),referrer_id:ref?.id});done()};
 if(c)$('#del').onclick=async()=>{if(confirm(`${c.name} حذف شود؟ اعتبارش هم از بین می‌رود.`)){await api('delete_customer',{id:c.id});done()}};
 $('#form').scrollIntoView()}
const daysSince=t=>{if(!t)return null;const a=new Date(t*1000);a.setHours(0,0,0,0);const b=new Date();b.setHours(0,0,0,0);return Math.round((b-a)/864e5)};
const away=d=>d==null?'هنوز خرید نکرده':d==0?'امروز آمده':`${d} روز است نیامده`;
let group='all';
V.cust=async()=>{const all=(await api('customers')).map(c=>({...c,days:daysSince(c.last)}));
 const G=[['all','همه',()=>true],...[1,2,3,4,5,6].map(n=>['d'+n,n+' روز',c=>c.days==n]),['w','7 تا 29 روز',c=>c.days>=7&&c.days<30],['mo','1 ماه و بیشتر',c=>c.days>=30&&c.days<365],['y','1 سال و بیشتر',c=>c.days>=365],['never','بدون خرید',c=>c.days==null]];
 const count=n=>all.filter(c=>c.days!=null&&c.days>=n).length;
 main.innerHTML=`${isMgr()?'<button class="p wide" id="new">+ مشتری جدید</button><div id="form"></div>':''}`+card('مشتریانی که نیامده‌اند',kv('7 روز اخیر و بیشتر',count(7)+' نفر')+kv('1 ماه و بیشتر',count(30)+' نفر')+kv('1 سال و بیشتر',count(365)+' نفر'))+
 `<div class="chips">${G.map(([k,n,f])=>`<button data-g="${k}" class="${k==group?'on':''}">${n} (${all.filter(f).length})</button>`).join('')}</div><input id="q" class="full" placeholder="جستجوی نام یا موبایل"><div id="list"></div>`;
 const draw=()=>{const q=val('q'),f=G.find(g=>g[0]==group)[2],l=all.filter(c=>f(c)&&(c.name.includes(q)||c.mobile.includes(q)));
  $('#list').innerHTML=l.map(c=>`<button class="item" data-id="${c.id}"><span><b>${esc(c.name)}</b><br><small class="${c.days>=30?'red':''}">${away(c.days)}</small><br><small>${esc(c.mobile)}${c.referrer?' · معرف: '+esc(c.referrer):''}</small></span><span>${fa(c.credit)}<br><small>اعتبار · ${c.refs} معرفی</small></span></button>`).join('')||'<small>موردی نیست</small>';
  $$('#list [data-id]').forEach(b=>b.onclick=()=>detail(+b.dataset.id))};
 $$('[data-g]').forEach(b=>b.onclick=()=>{group=b.dataset.g;$$('[data-g]').forEach(x=>x.classList.toggle('on',x==b));draw()});$('#q').oninput=draw;draw();
 if($('#new'))$('#new').onclick=()=>custForm(null,'',()=>go('cust'))};
async function detail(id){const c=await api('customer',{id});$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${esc(c.info.name)}</h3>${kv('موبایل',esc(c.info.mobile))}${kv('معرف',esc(c.referrer||'ندارد'))}${kv('اعتبار',fa(c.credit)+' ریال',1)}
 ${c.lots.map(l=>kv('<small>انقضا '+jdate(l.expires)+'</small>',fa(l.remaining))).join('')}<b>معرفی‌شده‌ها (${c.refs.filter(r=>!r.deleted).length})</b>${table(['نام','موبایل'],c.refs.filter(r=>!r.deleted).map(r=>[esc(r.name),esc(r.mobile)]))}<b>بیشترین سفارش</b>${chart(c.favorites.map(x=>[x.name,x.qty]))}
 ${isMgr()?'<button class="p wide" id="ed">ویرایش یا حذف</button>':''}<button class="wide" id="close">بستن</button></div></div>`;
 $('#close').onclick=()=>$('#pop').innerHTML='';if($('#ed'))$('#ed').onclick=()=>{$('#pop').innerHTML='';custForm(c.info,c.referrer,()=>go('cust'))}}

// ---------- سفارش ----------
const prod=k=>S.products.find(p=>p.id==String(k).split(':')[0]);
const adds=k=>(String(k).split(':')[1]||'').split(',').filter(Boolean).map(i=>S.addons.find(a=>a.id==i)).filter(Boolean);
const price=k=>(prod(k)?.price||0)+adds(k).reduce((s,a)=>s+a.price,0);
const label=k=>[prod(k)?.name||'آیتم حذف‌شده',...adds(k).map(a=>a.name)].join(' + ');
const keyOf=x=>x.product_id+(x.addons?.length?':'+[...x.addons].sort((a,b)=>a-b).join(','):'');
const lines=()=>Object.entries(cart.items).map(([k,qty])=>({product_id:+k.split(':')[0],addons:(k.split(':')[1]||'').split(',').filter(Boolean).map(Number),qty}));
const subtotal=()=>Object.entries(cart.items).reduce((s,[k,q])=>s+price(k)*q,0);
const discountNow=()=>cart.pct>0?Math.round(subtotal()*cart.pct/100):cart.discount;
const vatOf=()=>cart.vat?Math.round((subtotal()-discountNow())*0.1):0;
const total=()=>subtotal()-discountNow()+vatOf();
const smsLink=(m,t)=>`sms:${m}&body=${encodeURIComponent(t)}`;
const mins=i=>Math.max(1,Math.ceil((i.first_paid+900-Date.now()/1000)/60));
function recentHtml(){return S.recent.length?card('فیش‌های قابل اصلاح',S.recent.map(i=>`<div class="box"><div>سفارش ${i.no||i.id} ${esc(i.customer||'')} · ${fa(i.cash+i.card)} ریال <small>(${mins(i)} دقیقه)</small></div><div class="row"><button data-ed="${i.id}">اصلاح</button><button class="d" data-cx="${i.id}" data-am="${i.cash+i.card}">لغو</button><button data-pr="${i.id}">فیش</button></div></div>`).join('')):''}
function bindRecent(){$$('[data-ed]').forEach(b=>b.onclick=()=>editPaid(+b.dataset.ed));$$('[data-cx]').forEach(b=>b.onclick=()=>cancelPaid(+b.dataset.cx,+b.dataset.am));$$('[data-pr]').forEach(b=>b.onclick=()=>tickets(+b.dataset.pr))}
async function editPaid(id){if(!confirm('فیش برای اصلاح باز شود؟ بعد از تغییر دوباره تسویه کنید.'))return;await api('edit_paid',{id});cart=blank();await go('pos');await load(id);$('#cart').scrollIntoView()}
async function cancelPaid(id,a){if(!confirm(`فیش لغو شود؟${a?'\nمبلغ '+fa(a)+' ریال را به مشتری برگردانید (کارت را دستی).':''}`))return;await api('cancel_paid',{id});cart=blank();go('pos')}
V.pos=()=>{if(!S.shift){main.innerHTML=card('شیفت باز نیست',`${inp('oc','موجودی اولیه صندوق (ریال)',0,'text','numeric')}<button class="p wide" id="os">باز کردن شیفت</button>`);$('#os').onclick=async()=>{await api('open_shift',{cash:nv('oc')});go('pos')};return}
 main.innerHTML=(S.low.length?`<div class="card warn">رو به اتمام: ${S.low.map(x=>esc(x.name)).join('، ')}</div>`:'')+`<div id="recent">${recentHtml()}</div>`+
 (S.open.length?card('سفارش‌های باز (تسویه‌نشده)',S.open.map(o=>`<button data-o="${o.id}">${o.no||o.id} ${esc(o.customer||'')}</button>`).join(' ')):'')+
 `<div class="chips" id="chips"></div><div class="grid2" id="prods"></div><div class="card" id="cart"></div>`;
 bindRecent();$$('[data-o]').forEach(b=>b.onclick=()=>load(+b.dataset.o));drawProds();drawCart()};
function drawProds(){const cats=[...new Set(S.products.map(p=>p.category))];
 $('#chips').innerHTML=[['top','پرفروش'],...cats.map(c=>[c,c])].map(([v,n])=>`<button class="${v==cat?'on':''}" data-c="${esc(v)}">${esc(n)}</button>`).join('');
 $$('#chips button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;drawProds();marks()});
 let l=cat=='top'?S.top.map(id=>S.products.find(p=>p.id==id)).filter(Boolean):S.products.filter(p=>p.category==cat);if(!l.length)l=S.products;
 $('#prods').innerHTML=l.map(p=>`<button class="prod" data-p="${p.id}"><i>${icon('cup')}</i><b>${esc(p.name)}</b><small>${fa(p.price)}</small></button>`).join('');
 $$('[data-p]').forEach(b=>b.onclick=()=>tap(+b.dataset.p))}
function tap(id){const p=prod(id);if(!S.addons.length||p.category=='چای و دمنوش')return add(String(id),1);
 const set=new Set(),box=$('#pop');const draw=()=>{const k=keyOf({product_id:id,addons:[...set]});box.innerHTML=`<div class="modal"><div class="card"><h3>${esc(p.name)}</h3>${S.addons.map(a=>`<button class="item ${set.has(a.id)?'sel':''}" data-a="${a.id}"><span>${set.has(a.id)?'✓ ':''}${esc(a.name)}</span><span>+${fa(a.price)}</span></button>`).join('')}<button class="p wide" id="padd">اضافه کن · ${fa(price(k))}</button><button class="wide" id="pno">انصراف</button></div></div>`;
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=+b.dataset.a;set.has(a)?set.delete(a):set.add(a);draw()});$('#padd').onclick=()=>{box.innerHTML='';add(k,1)};$('#pno').onclick=()=>box.innerHTML=''};draw()}
function add(k,n){cart.items[k]=(cart.items[k]||0)+n;if(cart.items[k]<=0)delete cart.items[k];drawCart()}
function marks(){const c={};let n=0;Object.entries(cart.items).forEach(([k,q])=>{const i=k.split(':')[0];c[i]=(c[i]||0)+q;n+=q});$$('[data-p]').forEach(b=>b.dataset.n=c[b.dataset.p]||'');
 const f=$('#fab');f.hidden=!n;f.textContent=`مشاهده سفارش (${n}) · ${fa(total())} ریال`;f.onclick=()=>$('#cart').scrollIntoView({behavior:'smooth'})}
new IntersectionObserver(e=>{const f=$('#fab');f.style.visibility=e[0].isIntersecting?'hidden':''}).observe($('#navspace'));
function drawCart(){const m=isMgr(),has=Object.keys(cart.items).length;
 $('#cart').innerHTML=`<h3>${cart.id?'سفارش باز':'سفارش جدید'}</h3><div class="row"><button class="sp" id="pc">${cart.customer_id?esc(cart.customer):'انتخاب مشتری'}</button>${cart.customer_id?'<button id="nc">✕</button>':''}</div><div id="pick"></div><div id="cred"></div>
 ${Object.entries(cart.items).map(([k,q])=>`<div class="row nowrap"><span class="sp">${esc(label(k))}<br><small>${fa(price(k)*q)}</small></span><button data-k="${k}" data-d="-1">−</button><b>${q}</b><button data-k="${k}" data-d="1">+</button></div>`).join('')||'<small>روی آیتم‌ها بزنید</small>'}
 ${has?`<details id="dbox" ${discOpen?'open':''}><summary>تخفیف و اعتبار${discountNow()?' · تخفیف '+fa(discountNow()):''}</summary><div id="ucr"></div>${m?`${inp('pct','درصد تخفیف (0 تا 100)',cart.pct||'','text','decimal')}${inp('amt','یا مبلغ تخفیف (ریال)',!cart.pct&&cart.discount?cart.discount:'','text','numeric')}`:''}</details>
 <label class="chk"><input type="checkbox" id="vat" ${cart.vat?'checked':''}> مالیات بر ارزش افزوده 10٪ ${cart.vat?'('+fa(vatOf())+')':''}</label>${inp('note','توضیحات',cart.note)}<div id="sum"></div>
 <div class="row seg"><button class="p" id="qc">کارت</button><button class="p" id="qn">نقد</button></div><div class="row seg"><button id="mix">ترکیبی (نقد و کارت)</button><button id="hold">نگه دار</button></div><button class="wide" id="clr">${cart.id&&m?'لغو سفارش':'پاک کردن'}</button>`:''}`;
 $('#pc').onclick=()=>picker($('#pick'),'مشتری',c=>{cart.customer_id=c.id;cart.customer=c.name;cart.mobile=c.mobile;drawCart()},{withRef:true});
 if($('#nc'))$('#nc').onclick=()=>{cart.customer_id=null;cart.customer=cart.mobile='';drawCart()};
 $$('#cart [data-k]').forEach(b=>b.onclick=()=>add(b.dataset.k,+b.dataset.d));
 if(has){$('#dbox').ontoggle=e=>discOpen=e.target.open;
  if(m){$('#pct').onchange=()=>{cart.pct=Math.min(100,Math.max(0,nv('pct')));cart.discount=0;drawCart()};$('#amt').onchange=()=>{cart.pct=0;cart.discount=Math.min(subtotal(),nv('amt'));drawCart()}}
  $('#vat').onchange=e=>{cart.vat=e.target.checked;drawCart()};$('#note').oninput=e=>cart.note=e.target.value;
  $('#qc').onclick=()=>quick('card');$('#qn').onclick=()=>quick('cash');$('#mix').onclick=mix;
  $('#hold').onclick=async()=>{await save();cart=blank();go('pos')};
  $('#clr').onclick=async()=>{if(!confirm('سفارش پاک شود؟'))return;if(cart.id&&m)await api('cancel',{id:cart.id});cart=blank();go('pos')}}
 marks();fill()}
async function fill(){const id=cart.customer_id,c=id?await api('customer',{id}):null;if(cart.customer_id!=id||!$('#cred'))return;
 const max=c?Math.max(0,Math.min(c.credit,Math.floor(total()/2))):0,use=cart.useCredit?max:0;
 $('#cred').innerHTML=c?`<div class="credit">معرف: <b>${esc(c.referrer||'ندارد')}</b><br>اعتبار: <b>${fa(c.credit)}</b> ریال${max?`<br>حداکثر قابل استفاده در این فاکتور: <b>${fa(max)}</b>`:''}${c.usual.length?'<button class="wide" id="again">تکرار سفارش قبلی</button>':''}</div>`:'';
 if($('#again'))$('#again').onclick=()=>{c.usual.forEach(x=>{if(!S.products.some(p=>p.id==x.product_id))return;const k=keyOf({product_id:x.product_id,addons:(x.addons||[]).filter(a=>S.addons.some(z=>z.id==a))});cart.items[k]=(cart.items[k]||0)+x.qty});drawCart()};
 if($('#ucr')){$('#ucr').innerHTML=max?`<label class="chk"><input type="checkbox" id="usec" ${cart.useCredit?'checked':''}> استفاده از اعتبار (${fa(max)})</label>`:`<small>${c?'اعتباری برای استفاده ندارد':'برای اعتبار، مشتری را انتخاب کنید'}</small>`;
  if($('#usec'))$('#usec').onchange=e=>{cart.useCredit=e.target.checked;drawCart()}}
 if($('#sum'))$('#sum').innerHTML=kv('جمع',fa(subtotal()))+(discountNow()?kv('تخفیف','−'+fa(discountNow())):'')+(cart.vat?kv('مالیات',fa(vatOf())):'')+(use?kv('از اعتبار','−'+fa(use)):'')+kv('قابل پرداخت',fa(total()-use)+' ریال',1)}
async function save(){const r=await api('save_invoice',{id:cart.id,customer_id:cart.customer_id,items:lines(),discount:cart.discount,pct:cart.pct,vat:cart.vat,note:cart.note});cart.id=r.id;return r.id}
async function load(id){const i=await api('invoice',{id});cart={...blank(),id,customer_id:i.customer_id,customer:i.customer,mobile:i.mobile,discount:i.pct?0:i.discount,pct:i.pct||0,vat:!!i.vat,note:i.note||'',prev:i.prev||0};i.items.forEach(x=>{const k=keyOf(x);cart.items[k]=(cart.items[k]||0)+x.qty});drawCart();$('#cart').scrollIntoView()}
async function amounts(){const id=await save(),t=total(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,credit=c&&cart.useCredit?Math.max(0,Math.min(c.credit,Math.floor(t/2))):0;return{id,credit,due:t-credit}}
const diff=due=>cart.prev?`\nقبلاً ${fa(cart.prev)} دریافت شده؛ ${due>=cart.prev?'تفاوت را بگیرید':'برگردانید'}: ${fa(Math.abs(due-cart.prev))}`:'';
async function quick(m){const{id,credit,due}=await amounts();if(!confirm(`${m=='card'?'روی پوز بزنید':'نقد بگیرید'}: ${fa(due)} ریال${credit?`\n(${fa(credit)} از اعتبار کم می‌شود)`:''}${diff(due)}\nپرداخت شد؟`))return;await api('pay',{id,credit,cash:m=='cash'?due:0,card:m=='card'?due:0});cart=blank();await done(id)}
async function mix(){const{id,credit,due}=await amounts();$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>پرداخت ترکیبی</h3>${kv('قابل پرداخت',fa(due),1)}${inp('cash','مبلغ نقدی','','text','numeric')}<h3 id="rest"></h3><button class="p wide" id="ok">پرداخت شد</button><button class="wide" id="no">بازگشت</button></div></div>`;
 const upd=()=>$('#rest').textContent='روی پوز بزنید: '+fa(due-nv('cash'));$('#cash').oninput=upd;upd();$('#no').onclick=()=>$('#pop').innerHTML='';
 $('#ok').onclick=async()=>{const cash=nv('cash');if(cash>due)return alert('مبلغ نقدی بیشتر از فاکتور است');await api('pay',{id,credit,cash,card:due-cash});$('#pop').innerHTML='';cart=blank();await done(id)}}
async function done(id){S=await api('state');$('#fab').hidden=true;const i=await api('invoice',{id}),msg=await api('invoice_sms',{id});
 const invite=i.mobile&&`${i.customer} عزیز، ممنون از خریدت! دوستت را معرفی کن؛ 5٪ هر خریدش اعتبار خرید تو می‌شود (مهلت استفاده هر اعتبار 30 روز).`;
 main.innerHTML=`<div class="card center"><h3>پرداخت شد ✓</h3><small>شماره سفارش</small><div class="big">${i.no||i.id}</div><p>${esc(i.customer||'')}</p>
 <button class="p wide" id="pr">چاپ فیش مشتری و آشپزخانه</button>${invite?`<a class="btn" href="${smsLink(i.mobile,invite)}">پیامک دعوت به مشتری</a>`:''}${msg?`<a class="btn" id="ref" href="${smsLink(msg.mobile,msg.text)}">خبر اعتبار به معرف</a>`:''}
 <div class="row seg"><button id="ed">اصلاح فیش</button><button class="d" id="cx">لغو فیش</button></div><small>تا 15 دقیقه قابل تغییر است، بعد وارد فاکتورها و گزارش می‌شود.</small><button class="wide" id="nx">سفارش بعدی</button></div>`;
 $('#pr').onclick=()=>tickets(id);$('#nx').onclick=()=>go('pos');$('#ed').onclick=()=>editPaid(id);$('#cx').onclick=()=>cancelPaid(id,i.cash+i.card);
 if($('#ref'))$('#ref').onclick=()=>setTimeout(()=>api('sms_done',{id:msg.id}),800);scrollTo(0,0);await tickets(id)}

// ---------- فیش (تصویر، بدون آدرس سایت) ----------
function draw(L){const W=576,cv=document.createElement('canvas'),x=cv.getContext('2d'),font=l=>`${l.b?'bold ':''}${l.size}px Tahoma,sans-serif`,rows=[];
 for(const l of L){x.font=font(l);if(l.t=='-'){rows.push(l);continue}const max=W-40-(l.v?x.measureText(l.v).width+20:0);let cur='',first=true;
  for(const w of String(l.t).split(' ')){const t=cur?cur+' '+w:w;if(cur&&x.measureText(t).width>max){rows.push({...l,t:cur,v:first?l.v:''});first=false;cur=w}else cur=t}rows.push({...l,t:cur,v:first?l.v:''})}
 cv.width=W;cv.height=rows.reduce((h,l)=>h+l.size*1.6,50);x.fillStyle='#fff';x.fillRect(0,0,W,cv.height);x.fillStyle='#000';x.direction='rtl';let y=20;
 for(const l of rows){y+=l.size*1.6;if(l.t=='-'){x.fillRect(20,y-l.size*.8,W-40,2);continue}x.font=font(l);x.textAlign=l.c?'center':'right';x.fillText(l.t,l.c?W/2:W-20,y-l.size*.3,W-40);if(l.v){x.textAlign='left';x.fillText(l.v,20,y-l.size*.3)}}
 const url=cv.toDataURL('image/png'),bin=atob(url.split(',')[1]);return{url,file:n=>new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],n,{type:'image/png'})}}
function share(f){if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}
const RF=[['logo','نام کافه'],['no','شماره سفارش'],['customer','نام مشتری'],['date','تاریخ و ساعت'],['note','توضیحات'],['credit','اعتبار باقی‌مانده مشتری']];
async function tickets(id){const i=await api('invoice',{id});if(i.status!='paid'&&i.status!='refunded')return alert('تا تسویه نشود فیش چاپ نمی‌شود');
 const r=S.receipt,on=k=>r[k]!==false,c=i.customer_id&&on('credit')?await api('customer',{id:i.customer_id}):null;
 let L=[],line=(t,size=24,o={})=>L.push({t,size,...o});
 if(on('logo')&&S.cafe)line(S.cafe,40,{c:1,b:1});if(r.header)line(r.header,24,{c:1});if(on('no'))line(String(i.no||i.id),64,{c:1,b:1});if(on('customer')&&i.customer)line(i.customer,28,{c:1});if(on('date'))line(date(i.paid),22,{c:1});line('-');
 i.items.forEach(x=>line(`${x.qty} × ${x.name}`,26,{v:fa(x.qty*x.price)}));line('-');line('جمع',24,{v:fa(i.subtotal)});if(i.discount)line('تخفیف',24,{v:fa(i.discount)});if(i.vat)line('مالیات 10٪',24,{v:fa(i.vat)});if(i.credit_used)line('از اعتبار',24,{v:fa(i.credit_used)});
 line('پرداختی (ریال)',30,{v:fa(i.cash+i.card),b:1});if(c)line('اعتبار باقی‌مانده',22,{v:fa(c.credit)});if(on('note')&&i.note)line('توضیحات: '+i.note,24);line('-');
 if(r.instagram)line('اینستاگرام: \u2066'+r.instagram+'\u2069',24,{c:1});if(r.phone)line('تلفن: \u2066'+r.phone+'\u2069',24,{c:1});if(r.address)line(r.address,22,{c:1});
 const foot=String(r.footer||'').split('\n').filter(x=>x.trim());if(foot.length)line(foot[(i.no||i.id)%foot.length],24,{c:1});const a=draw(L);
 L=[];line('آشپزخانه / بار',30,{c:1,b:1});line(String(i.no||i.id),72,{c:1,b:1});if(i.customer)line(i.customer,30,{c:1});line(date(i.paid),22,{c:1});line('-');i.items.forEach(x=>line(`${x.qty} × ${x.name}`,34,{b:1}));if(i.note){line('-');line('توضیحات: '+i.note,30,{b:1})}const k=draw(L);
 const fa1=a.file('receipt.png'),fk=k.file('kitchen.png');
 $('#pop').innerHTML=`<div class="modal"><div class="card"><button class="p wide" id="s1">چاپ فیش مشتری</button><button class="p wide" id="s2">چاپ فیش آشپزخانه</button><button class="wide" id="close">بستن</button><img src="${a.url}" class="ticket"><img src="${k.url}" class="ticket"></div></div>`;
 $('#s1').onclick=()=>share(fa1);$('#s2').onclick=()=>share(fk);$('#close').onclick=()=>$('#pop').innerHTML=''}

V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>card(`سفارش ${o.no||o.id} ${esc(o.customer||'')}`,`${o.items.map(i=>`<div>${i.qty} × ${esc(i.name)}</div>`).join('')}${o.note?`<div class="warn">${esc(o.note)}</div>`:''}<button class="p wide" data-b="${o.id}">آماده شد</button>`)).join('')||card('','سفارشی در صف نیست');
 $$('[data-b]').forEach(b=>b.onclick=async()=>{await api('bar_done',{id:+b.dataset.b});V.bar()})};
setInterval(async()=>{if(tab=='bar')V.bar();if(tab=='pos'&&$('#recent')){S.recent=(await api('state')).recent;if($('#recent')){$('#recent').innerHTML=recentHtml();bindRecent()}}},15000);

V.shift=async()=>{const l=await api('shifts');main.innerHTML=(S.shift?card('بستن شیفت',`${inp('cash','نقد شمرده‌شده','','text','numeric')}${inp('crd','جمع تسویه کارت‌خوان','','text','numeric')}${inp('snote','توضیح')}<button class="d wide" id="cls">بستن شیفت</button>`):card('باز کردن شیفت',`${inp('cash','موجودی اولیه صندوق',0,'text','numeric')}<button class="p wide" id="op">باز کن</button>`))+
 card('گزارش شیفت',`<select id="sel" class="full">${l.map(s=>`<option value="${s.id}">${date(s.opened)} · ${esc(s.user)}</option>`).join('')}</select>`)+'<div id="rp"></div>';
 const show=async id=>{const r=await api('shift_report',{id}),s=r.shift;$('#rp').innerHTML=card('',kv('تعداد فاکتور',r.sums.n)+kv('فروش',fa(r.sales),1)+kv('سود ناخالص',fa(r.sales-r.cogs),1)+kv('اعتبار خرج‌شده',fa(r.sums.credit))+kv('هزینه‌های ثبت‌شده',fa(r.spent))+kv('سود پس از هزینه',fa(r.sales-r.cogs-r.spent))+kv('نقد',fa(r.sums.cash))+kv('کارت',fa(r.sums.card))+kv('مالیات',fa(r.sums.vat))+kv('تخفیف',fa(r.sums.discount))+kv('نقد مورد انتظار',fa(r.expected_cash))+(s.closed?kv('مغایرت نقد',fa(s.close_cash-r.expected_cash))+kv('مغایرت کارت',fa(s.close_pos-r.expected_card)):'')+'<small>سود ناخالص = فروش منهای قیمت مواد مصرفی. فیش‌های کمتر از 15 دقیقه بعداً اضافه می‌شوند.</small>')+card('ریز فروش',table(['آیتم','تعداد','مبلغ'],r.items.map(x=>[esc(x.name),x.qty,fa(x.total)])))};
 if($('#op'))$('#op').onclick=async()=>{await api('open_shift',{cash:nv('cash')});go('pos')};
 if($('#cls'))$('#cls').onclick=async()=>{if(!confirm('شیفت بسته شود؟'))return;await api('close_shift',{cash:nv('cash'),card:nv('crd'),note:val('snote')});go('shift')};
 $('#sel').onchange=e=>show(+e.target.value);if(l.length)show(l[0].id)};

V.hist=async()=>{const l=await api('history'),x=await api('cancelled');main.innerHTML=(l.map(i=>`<div class="card"><b>سفارش ${i.no||i.id}</b> ${esc(i.customer||'')} <small>${date(i.paid)}</small>${kv('پرداختی',fa(i.cash+i.card))}${i.credit_used?kv('اعتبار',fa(i.credit_used)):''}<div class="row"><button data-pr="${i.id}">فیش</button>${i.status=='refunded'?'مرجوع شده':`<button class="d" data-rf="${i.id}">مرجوع</button>`}</div></div>`).join('')||card('','فاکتوری نیست'))+(x.length?card('لغو شده‌ها',table(['سفارش','زمان','مبلغ'],x.map(i=>[i.no||i.id,date(i.cancelled),fa(i.subtotal)]))):'');
 bindRecent();$$('[data-rf]').forEach(b=>b.onclick=async()=>{if(!confirm('فاکتور مرجوع شود؟'))return;await api('refund',{id:+b.dataset.rf,restock:confirm('مواد به انبار برگردد؟')});go('hist')})};

// ---------- حسابداری ----------
let period='day';
const CATS=['اجاره','حقوق پرسنل','خرید مواد','آب','برق','گاز','تعمیرات','سایر'];
V.rep=()=>{main.innerHTML=`<div class="chips">${[['day','امروز'],['week','این هفته'],['month','این ماه'],['custom','تاریخ دلخواه']].map(([k,n])=>`<button data-pe="${k}" class="${k==period?'on':''}">${n}</button>`).join('')}</div><div id="range"></div><div id="rp"></div>`;
 $$('[data-pe]').forEach(b=>b.onclick=()=>{period=b.dataset.pe;V.rep()});
 const a=new Date();a.setHours(0,0,0,0);const now=Date.now()/1000+60;
 if(period=='custom'){$('#range').innerHTML=card('',`${jpick('a','از تاریخ')}${inp('ta','از ساعت','00:00','time')}${jpick('b','تا تاریخ')}${inp('tb','تا ساعت','23:59','time')}<button class="p wide" id="run">نمایش گزارش</button>`);
  const at=(p,t)=>{const d=jread(p),[h,m]=val(t).split(':');d.setHours(+h||0,+m||0,0,0);return d/1000};
  $('#run').onclick=()=>{const x=at('a','ta'),y=at('b','tb')+60;if(!(y>x))return alert('پایان باید بعد از شروع باشد');report(x,y)};return}
 if(period=='week')a.setDate(a.getDate()-(a.getDay()+1)%7);if(period=='month')a.setDate(a.getDate()-jparts(a).d+1);report(a/1000,now)};
async function report(from,to){const r=await api('report',{from,to}),days=[...new Set([...Object.keys(r.daily),...Object.keys(r.expDaily)])].sort();
 $('#rp').innerHTML=card('سود و زیان',`<small>از ${date(from)} تا ${date(to-60)}</small>`+kv('فروش',fa(r.sums.sales),1)+CATS.map(c=>kv(c,fa(r.byCategory[c]||0))).join('')+Object.keys(r.byCategory).filter(c=>!CATS.includes(c)).map(c=>kv(esc(c),fa(r.byCategory[c]))).join('')+kv('جمع هزینه‌ها',fa(r.total),1)+`<div class="net ${r.net<0?'neg':''}"><span>${r.net<0?'زیان':'سود خالص'} (ریال)</span><b>${fa(Math.abs(r.net))}</b></div><small>سود خالص = فروش منهای همه هزینه‌هایی که در این بازه ثبت شده. مالیات جزو فروش نیست.</small>`)+
 card('اطلاعات بیشتر',kv('تعداد فاکتور',r.sums.n)+kv('سود ناخالص (فروش − مواد مصرفی)',fa(r.sums.sales-r.cogs))+kv('مالیات دریافتی',fa(r.vat))+kv('تخفیف داده‌شده',fa(r.discount))+kv('اعتبار خرج‌شده',fa(r.sums.credit))+kv('جمع کل اعتبار مشتریان (الان)',fa(r.creditTotal),1))+
 card('روز به روز',table(['تاریخ','فروش','هزینه','سود'],days.map(k=>{const s=r.daily[k]||0,e=r.expDaily[k]||0;return[jdate(new Date(k+'T12:00')/1000),fa(s),fa(e),fa(s-e)]})))+card('ریز فروش',table(['آیتم','تعداد','مبلغ'],r.products.map(p=>[esc(p.name),p.qty,fa(p.total)])))+card('ساعت‌های شلوغ',chart(r.hours.map((v,h)=>[h+':00',v]).filter(x=>x[1])))}

V.exp=async()=>{const mats=await api('materials'),l=await api('expenses');
 main.innerHTML=card('ثبت هزینه',`<label>دسته<select id="ec">${opt(CATS.map(c=>[c,c]))}</select></label>${inp('et','شرح')}${inp('ea','مبلغ (ریال)','','text','numeric')}${jpick('dt','تاریخ')}<label>ماده انبار (برای خرید)<select id="em"><option value="">—</option>${opt(mats.map(x=>[x.id,x.name+' ('+x.unit+')']))}</select></label>${inp('eq','مقدار خرید','','text','decimal')}<label class="chk"><input type="checkbox" id="ef"> از نقد صندوق پرداخت شد</label><button class="p wide" id="es">ثبت</button>`)+
 card('آخرین هزینه‌ها',l.map(e=>`<div class="box">${kv(esc(e.category)+' '+esc(e.title)+'<br><small>'+jdate(e.created)+'</small>',fa(e.amount))}${e.category=='مرجوعی'?'':`<button data-x="${e.id}">حذف</button>`}</div>`).join('')||'<small>هزینه‌ای ثبت نشده</small>');
 $('#es').onclick=async()=>{const d=jread('dt'),n=new Date();d.setHours(n.getHours(),n.getMinutes(),n.getSeconds());await api('expense',{category:val('ec'),title:val('et'),amount:nv('ea'),material_id:+val('em')||null,qty:nv('eq'),from_cash:$('#ef').checked,at:d/1000});alert('ثبت شد');go('exp')};
 $$('[data-x]').forEach(b=>b.onclick=async()=>{if(confirm('این هزینه حذف شود؟')){await api('delete_expense',{id:+b.dataset.x});go('exp')}})};

V.stock=async()=>{const l=await api('materials');let id=null;main.innerHTML=card('<span id="mt">ماده جدید</span>',`${inp('mn','نام')}${inp('mu','واحد')}${inp('ms','موجودی',0,'text','decimal')}${inp('mm','حداقل هشدار',0,'text','decimal')}${inp('mc','قیمت هر واحد (ریال)',0,'text','decimal')}<button class="p wide" id="mv">ذخیره</button>`)+card('',l.map(x=>`<button class="item" data-id="${x.id}"><span>${esc(x.name)}<br><small>قیمت واحد ${fa(x.unit_cost)}</small></span><span>${fa(x.stock)} ${esc(x.unit)}</span></button>`).join(''));
 $$('[data-id]').forEach(b=>b.onclick=()=>{const x=l.find(y=>y.id==b.dataset.id);id=x.id;$('#mt').textContent='ویرایش '+x.name;$('#mn').value=x.name;$('#mu').value=x.unit;$('#ms').value=x.stock;$('#mm').value=x.min_stock;$('#mc').value=x.unit_cost;scrollTo(0,0)});
 $('#mv').onclick=async()=>{await api('save_material',{id,name:val('mn'),unit:val('mu'),stock:nv('ms'),min_stock:nv('mm'),unit_cost:nv('mc')});go('stock')}};

V.menu=async()=>{const l=await api('products'),mats=await api('materials'),addons=await api('addons');
 main.innerHTML=card('<span id="ft">آیتم جدید</span>',`${inp('pn','نام')}${inp('pc','دسته')}${inp('pp','قیمت (ریال)','','text','numeric')}<label class="chk"><input type="checkbox" id="pa" checked> در منو نمایش داده شود</label><button class="p wide" id="ps">ذخیره</button>`)+
 card('افزودنی‌ها',[...addons,{id:'',name:'',price:'',material_id:'',qty:''}].map(a=>`<div class="box" data-ad="${a.id}"><div class="row nowrap"><input class="an" placeholder="افزودنی جدید" value="${esc(a.name)}"><input class="ap" inputmode="numeric" placeholder="قیمت" value="${a.price}"></div><div class="row nowrap"><select class="am"><option value="">بدون کسر انبار</option>${opt(mats.map(m=>[m.id,m.name]),a.material_id)}</select><input class="aq" inputmode="decimal" placeholder="مقدار" value="${a.qty||''}"></div><button class="p sv">ذخیره</button> ${a.id?'<button class="d rm">حذف</button>':''}</div>`).join(''))+
 card('منوی QR','<small>فایل را بگیرید و در GitHub داخل Cafe آپلود کنید. بعد از تغییر قیمت دوباره انجام دهید.</small><button class="p wide" id="mf">گرفتن menu.html</button>')+
 card('آیتم‌های منو',l.map(p=>`<button class="item" data-id="${p.id}"><span>${esc(p.name)}<br><small>${esc(p.category)}${p.active?'':' · مخفی'}</small></span><span>${fa(p.price)}</span></button>`).join(''));
 let id=null;$$('#main [data-id]').forEach(b=>b.onclick=()=>{const p=l.find(x=>x.id==b.dataset.id);id=p.id;$('#ft').textContent='ویرایش '+p.name;$('#pn').value=p.name;$('#pc').value=p.category;$('#pp').value=p.price;$('#pa').checked=!!p.active;scrollTo(0,0)});
 $('#ps').onclick=async()=>{await api('save_product',{id,name:val('pn'),category:val('pc'),price:nv('pp'),active:$('#pa').checked,recipe:l.find(p=>p.id==id)?.recipe});go('menu')};
 $$('[data-ad]').forEach(b=>{const aid=+b.dataset.ad||null,q=s=>b.querySelector(s);q('.sv').onclick=async()=>{await api('save_addon',{id:aid,name:q('.an').value.trim(),price:+en(q('.ap').value)||0,material_id:+q('.am').value||null,qty:+en(q('.aq').value)||0});go('menu')};if(q('.rm'))q('.rm').onclick=async()=>{if(confirm('حذف شود؟')){await api('save_addon',{id:aid,remove:1});go('menu')}}});
 const st=await api('state'),items=st.products;
 const html=`<!DOCTYPE html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>منو</title><style>body{font-family:Tahoma,sans-serif;background:#f6f1ea;color:#2b2118;max-width:500px;margin:auto;padding:16px}h1{text-align:center}h2{border-bottom:2px solid #b9773c}p{display:flex;justify-content:space-between;gap:12px}</style><h1>منو</h1>${[...new Set(items.map(p=>p.category))].map(c=>`<h2>${esc(c)}</h2>`+items.filter(p=>p.category==c).map(p=>`<p><span>${esc(p.name)}</span><b>${fa(p.price)}</b></p>`).join('')).join('')}<center><small>قیمت‌ها به ریال</small></center></html>`;
 $('#mf').onclick=()=>share(new File([html],'menu.html',{type:'text/html'}))};

V.price=async()=>{const d=await api('pricing'),mode=(cur)=>opt([['manual','قیمت دستی'],['pct','درصد سود'],['mul','ضریب']],cur);
 main.innerHTML=card('قیمت خرید مواد',d.materials.map(m=>`<div class="box" data-mat="${m.id}"><b>${esc(m.name)}</b> <small>هر ${esc(m.unit)}: ${fa(m.unit_cost)}</small><div class="row nowrap"><input class="q" inputmode="decimal" placeholder="مقدار (${esc(m.unit)})" value="${m.pack_qty||''}"><input class="c" inputmode="numeric" placeholder="قیمت بسته" value="${m.pack_price||''}"><button class="p">ثبت</button></div></div>`).join(''))+
 card('سود همه آیتم‌ها',`<div class="row nowrap"><select id="am">${opt([['pct','درصد سود'],['mul','ضریب']])}</select><input id="av" inputmode="decimal" placeholder="مثلاً 60"><button class="p" id="aa">اعمال</button></div><div class="row nowrap">رند به بالا <input id="rd" inputmode="numeric" value="${d.round}"><button id="rs">ثبت</button></div>`)+
 card('آیتم‌ها',d.products.map(p=>`<details class="box" data-it="${p.id}"><summary>${esc(p.name)} · <b>${fa(p.price)}</b>${p.cost!=null?` <small>مواد ${fa(p.cost)} · سود ${fa(p.price-p.cost)}</small>`:''}</summary><small>مقدار مصرف برای یک عدد:</small>${d.materials.map(m=>`<div class="row nowrap"><span class="sp">${esc(m.name)} (${esc(m.unit)})</span><input data-m="${m.id}" inputmode="decimal" class="short" value="${p.recipe.find(r=>r.material_id==m.id)?.qty||''}"></div>`).join('')}<label>روش قیمت<select class="md">${mode(p.pm)}</select></label><label>قیمت دستی (ریال)<input class="man" inputmode="numeric" value="${p.price}"></label><label>درصد یا ضریب<input class="vl" inputmode="decimal" value="${p.pv||''}"></label><button class="p wide">ذخیره</button></details>`).join(''));
 const n=s=>+en(s).replace(/[,٬،\s]/g,'').replace('٫','.')||0;
 $$('[data-mat]').forEach(b=>b.querySelector('button').onclick=async()=>{await api('save_price',{id:+b.dataset.mat,qty:n(b.querySelector('.q').value),price:n(b.querySelector('.c').value)});go('price')});
 $('#aa').onclick=async()=>{if(!confirm('روی همه اعمال شود؟'))return;await api('save_pricing',{all:{pm:val('am'),pv:nv('av')}});go('price')};
 $('#rs').onclick=async()=>{await api('save_pricing',{round:nv('rd')});go('price')};
 $$('[data-it]').forEach(b=>b.querySelector('button').onclick=async()=>{await api('save_pricing',{id:+b.dataset.it,pm:b.querySelector('.md').value,price:n(b.querySelector('.man').value),pv:n(b.querySelector('.vl').value),recipe:[...b.querySelectorAll('[data-m]')].map(i=>({material_id:+i.dataset.m,qty:n(i.value)})).filter(r=>r.qty>0)});alert('ذخیره شد');go('price')})};

V.set=async()=>{const s=await api('settings'),u=await api('users'),r=s.receipt,ui=s.ui,data=JSON.stringify(await api('export'));
 main.innerHTML=card('بکاپ',`<button class="p wide" id="bk">گرفتن بکاپ</button><label>بازیابی از فایل<input type="file" id="rsf" accept=".json"></label>`)+
 card('ظاهر',`<label class="chk"><input type="checkbox" id="dk" ${ui.dark?'checked':''}> حالت شب</label><label>اندازه نوشته<select id="fs">${opt([[14,'کوچک'],[16,'معمولی'],[18,'بزرگ']],ui.font||16)}</select></label><label>رنگ اصلی<select id="co">${opt([['#3b2a1d','قهوه‌ای'],['#6b4429','قهوه‌ای روشن'],['#24463a','سبز تیره'],['#1f2a44','سرمه‌ای']],ui.color)}</select></label><button class="p wide" id="uis">ذخیره</button>`)+
 card('طراحی فیش',RF.map(([k,n])=>`<label class="chk"><input type="checkbox" data-rf="${k}" ${r[k]!==false?'checked':''}> ${n}</label>`).join('')+inp('sc','نام کافه',s.cafe)+inp('r_header','متن بالای فیش',r.header)+inp('r_instagram','اینستاگرام',r.instagram)+inp('r_phone','شماره کافه',r.phone)+inp('r_address','آدرس',r.address)+`<label>متن تبلیغاتی پایین فیش (هر خط یکی؛ نوبتی چاپ می‌شود)<textarea id="r_footer" rows="4">${esc(r.footer)}</textarea></label><button class="p wide" id="rsv">ذخیره فیش</button>`)+
 card('تغییر نام کاربری و رمز',`<label>کاربر<select id="eu">${opt(u.map(x=>[x.id,x.name]),me().id)}</select></label>${inp('un2','نام کاربری',me().name)}${inp('up2','رمز جدید (خالی = بدون تغییر)','','password')}${inp('uo','رمز فعلی خودتان','','password')}<button class="p wide" id="cu">ذخیره</button>`)+
 card('کاربر جدید',`${inp('nun','نام')}${inp('nup','رمز','','password')}<label>دسترسی<select id="nur">${opt([['cashier','صندوق‌دار'],['manager','مدیر']])}</select></label><button class="p wide" id="nua">افزودن</button>`)+
 card('پیامک‌های ارسال‌نشده',s.pending.map(m=>`<div class="box">${esc(m.mobile)}<br><small>${esc(m.text)}</small><a class="btn" data-s="${m.id}" href="sms:${esc(m.mobile)}&body=${encodeURIComponent(m.text)}">ارسال</a></div>`).join('')||'<small>موردی نیست</small>');
 $('#bk').onclick=async()=>{const t=new Date(),f=new File([data],`cafe-backup-${t.toISOString().slice(0,10)}.json`,{type:'application/json'});await share(f);await api('backed_up')};
 $('#rsf').onchange=async e=>{if(!confirm('اطلاعات فعلی با بکاپ جایگزین شود؟'))return;try{await restore(e.target.files[0]);alert('بازیابی شد');location.reload()}catch(x){alert('فایل بکاپ معتبر نیست')}};
 $('#uis').onclick=async()=>{await api('settings',{ui:{dark:$('#dk').checked,font:+val('fs'),color:val('co')}});go('set')};
 $('#rsv').onclick=async()=>{const x={};$$('[data-rf]').forEach(c=>x[c.dataset.rf]=c.checked);['header','instagram','phone','address','footer'].forEach(k=>x[k]=$('#r_'+k).value.trim());await api('settings',{cafe:$('#sc').value,receipt:x});alert('ذخیره شد')};
 $('#eu').onchange=e=>$('#un2').value=u.find(x=>x.id==e.target.value).name;
 $('#cu').onclick=async()=>{await api('change_user',{id:+val('eu'),name:val('un2'),pin:val('up2'),old:val('uo')});alert('ذخیره شد');go('set')};
 $('#nua').onclick=async()=>{await api('add_user',{name:val('nun'),pin:val('nup'),role:val('nur')});go('set')};
 $$('[data-s]').forEach(a=>a.onclick=()=>setTimeout(async()=>{if(confirm('ارسال شد؟')){await api('sms_done',{id:+a.dataset.s});go('set')}},1200))};

navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
me()?go(isMgr()?'dash':'pos').catch(()=>login()):login();
