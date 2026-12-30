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
const IC={dash:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',pos:'<path d="M6 8h12l-1 12H7zM9 8a3 3 0 016 0"/>',cust:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6"/>',shift:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>',money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',hist:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',cup:'<path d="M5 9h11v5a5 5 0 01-11 0zM16 10h2a2.5 2.5 0 010 5h-2M8 3v3M12 3v3"/>',stock:'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',menu:'<path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h3"/>',price:'<path d="M3 12V3h9l9 9-9 9zM7.5 7.5h.01"/>',rep:'<path d="M5 20V10M12 20V4M19 20v-7"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',exp:'<path d="M3 7h16v12H3zM3 7l13-3v3M15 13h.01"/>',debt:'<path d="M4 5h16v14H4zM8 10h8M8 14h5"/>',log:'<path d="M12 7v5l3 2M4 12a8 8 0 108-8 8 8 0 00-6 3M4 4v4h4"/>',design:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM8 8h8v5H8z"/>',out:'<path d="M10 4H4v16h6M9 12h11M16 8l4 4-4 4"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const TITLES={dash:'داشبورد',pos:'سفارش',bar:'بار',cust:'مشتریان',shift:'شیفت',hist:'فاکتورها',rep:'حسابداری و گزارش',exp:'هزینه‌ها',stock:'انبار',menu:'منو',price:'قیمت‌گذاری',set:'تنظیمات',more:'بیشتر',debt:'بدهکارها',log:'اصلاح و ابطال',design:'طراحی فیش',disc:'گزارش تخفیف‌ها'};
const inp=(id,label,v='',type='text',mode='')=>`<label>${label}<input id="${id}" type="${type}" ${mode?`inputmode="${mode}"`:''} value="${esc(v)}"></label>`;
const card=(t,h)=>`<div class="card">${t?`<h3>${t}</h3>`:''}${h}</div>`;
const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td>موردی نیست</td></tr>'}</table></div>`;
const kv=(k,v,b)=>`<div class="kv ${b?'b':''}"><span>${k}</span><span>${v}</span></div>`;
const chart=data=>{const m=Math.max(1,...data.map(d=>d[1]));return data.map(([k,v])=>`<div class="row nowrap"><span style="width:100px">${esc(k)}</span><div class="sp"><div class="bar" style="width:${Math.max(0,v/m*100)}%"></div></div><span>${fa(v)}</span></div>`).join('')||'<small>داده‌ای نیست</small>'};
async function api(n,d={}){try{return await local(n,d)}catch(e){alert(e instanceof Err?e.message:'خطا در ذخیره اطلاعات');throw e}}
const me=()=>JSON.parse(sessionStorage.getItem('u')||'null');
const isMgr=()=>me()?.role=='manager';
const blank=()=>({id:null,items:{},customer_id:null,customer:'',mobile:'',discount:0,pct:0,useCredit:true,vat:false,note:'',prev:0,code:''});
cart=blank();

function look(ui={}){document.body.classList.toggle('dark',!!ui.dark);document.documentElement.style.fontSize=(ui.font||16)+'px';document.documentElement.style.setProperty('--brand',ui.color||'#3b2a1d')}
function header(sub){$('#head').innerHTML=`<div><h1>${TITLES[tab]}</h1><small>${sub||jdate(Date.now()/1000,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></div><em>${isMgr()?'مدیر':'صندوق‌دار'}</em>`}
function nav(){const l=isMgr()?['dash','pos','cust','shift','more']:['pos','bar','debt','out'],on=l.includes(tab)?tab:'more';
 $('#nav').innerHTML=l.map(k=>`<button data-t="${k}" class="${k==on?'on':''}"><i>${icon(k=='bar'?'cup':k)}</i>${k=='out'?'خروج':TITLES[k]}</button>`).join('');
 $$('#nav button').forEach(b=>b.onclick=()=>b.dataset.t=='out'?out():go(b.dataset.t))}
function out(){sessionStorage.clear();logout();cart=blank();login()}
async function go(t){if(!isMgr()&&t!='bar'&&t!='debt')t='pos';tab=t;S=await api('state');look(S.ui);header();nav();$('#pop').innerHTML='';$('#fab').hidden=true;await V[t]();scrollTo(0,0)}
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
V.more=()=>{main.innerHTML=`<div class="grid2">${['debt','hist','log','rep','exp','price','menu','stock','bar','design','set'].map(k=>`<button class="tile" data-t="${k}"><i>${icon(k=='bar'?'cup':k)}</i>${TITLES[k]}</button>`).join('')}<button class="tile" data-t="out"><i>${icon('out')}</i>خروج</button></div>`;
 $$('#main [data-t]').forEach(b=>b.onclick=()=>b.dataset.t=='out'?out():go(b.dataset.t))};

// ---------- انتخاب و ثبت مشتری ----------
async function picker(box,title,onPick,{withRef=false,exclude=null}={}){
 box.innerHTML=`<div class="sheet"><b>${title}</b><input class="s" placeholder="جستجوی نام یا 4 رقم آخر موبایل"><div class="plist"></div><button class="nw wide">+ ${title} جدید</button><div class="nf"></div></div>`;
 const s=box.querySelector('.s'),pl=box.querySelector('.plist');
 const f=async()=>{const l=(await api('customers',{q:en(s.value.trim())})).filter(c=>c.id!=exclude).slice(0,30);pl.innerHTML=l.map((c,i)=>`<button class="item" data-i="${i}"><span>${esc(c.name)}<br><small>${esc(c.mobile)}${c.referrer?' · معرف: '+esc(c.referrer):''}</small></span><small>اعتبار ${fa(c.credit)}</small></button>`).join('')||'<small>پیدا نشد</small>';
  pl.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>onPick(l[b.dataset.i]))};
 s.oninput=f;await f();
 box.querySelector('.nw').onclick=()=>{const n=box.querySelector('.nf'),typed=en(s.value.trim()),num=/^\d+$/.test(typed);let ref=null;
  n.innerHTML=`<label>نام<input class="nn" value="${num?'':esc(typed)}"></label><label>موبایل<input class="nm" inputmode="numeric" value="${num?esc(typed):''}"></label>${withRef?birthSel()+'<label>آدرس (اختیاری)<input class="na"></label>':''}${withRef?'<button class="rb wide">انتخاب معرف (اختیاری)</button><div class="rbox"></div>':''}<button class="p wide ok">ثبت و انتخاب</button>`;
  if(withRef)n.querySelector('.rb').onclick=()=>picker(n.querySelector('.rbox'),'معرف',c=>{ref=c;n.querySelector('.rbox').innerHTML='';n.querySelector('.rb').textContent='معرف: '+c.name});
  n.querySelector('.ok').onclick=async()=>{const name=n.querySelector('.nn').value.trim(),mobile=en(n.querySelector('.nm').value.trim());const r=await api('add_customer',{name,mobile,referrer_id:ref?.id,birth:withRef?birthRead(n):'',address:withRef?n.querySelector('.na').value:''});onPick({id:r.id,name,mobile,credit:0})}}}
function custForm(c,refName,done){let ref=c?.referrer_id?{id:c.referrer_id,name:refName}:null;
 $('#form').innerHTML=card(c?'ویرایش مشتری':'مشتری جدید',`${inp('cn','نام',c?.name)}${inp('cm','موبایل',c?.mobile,'text','numeric')}${inp('cc','کد ملی (اختیاری)',c?.national_code,'text','numeric')}${birthSel(c?.birth)}${inp('ca','آدرس (اختیاری)',c?.address)}<div class="row"><button class="sp" id="rf"></button><button id="rx">حذف معرف</button></div><div id="rbox"></div><button class="p wide" id="sv">ذخیره</button><button class="wide" id="cxl">بستن</button>${c?'<button class="d wide" id="del">حذف مشتری</button>':''}`);
 const show=()=>{$('#rf').textContent=ref?'معرف: '+ref.name:'انتخاب معرف';$('#rx').hidden=!ref};show();
 $('#rf').onclick=()=>picker($('#rbox'),'معرف',x=>{ref=x;$('#rbox').innerHTML='';show()},{exclude:c?.id});$('#rx').onclick=()=>{ref=null;show()};
 $('#cxl').onclick=()=>$('#form').innerHTML='';
 $('#sv').onclick=async()=>{await api(c?'edit_customer':'add_customer',{id:c?.id,name:val('cn'),mobile:val('cm'),national_code:val('cc'),birth:birthRead($('#form')),address:$('#ca').value,referrer_id:ref?.id});done()};
 if(c)$('#del').onclick=async()=>{if(confirm(`${c.name} حذف شود؟ اعتبارش هم از بین می‌رود.`)){await api('delete_customer',{id:c.id});done()}};
 $('#form').scrollIntoView()}
const birthSel=(v='')=>{const [y,m,d]=v.split('/').map(Number),now=jparts(new Date()).y,o=(t,l,c)=>`<option value="">${t}</option>`+opt(l,c);
 return `<label>تاریخ تولد (اختیاری)<span class="row nowrap"><select class="bd">${o('روز',[...Array(31)].map((_,i)=>[i+1,i+1]),d)}</select><select class="bm">${o('ماه',MONTHS.map((n,i)=>[i+1,n]),m)}</select><select class="by">${o('سال',[...Array(90)].map((_,i)=>[now-i,now-i]),y)}</select></span></label>`};
const birthRead=box=>{const [y,m,d]=['.by','.bm','.bd'].map(c=>+box.querySelector(c).value);if(!y&&!m&&!d)return'';if(!y||!m||!d){alert('تاریخ تولد را کامل کنید یا خالی بگذارید');throw 0}return `${y}/${String(m).padStart(2,'0')}/${String(d).padStart(2,'0')}`};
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
async function detail(id){const c=await api('customer',{id});$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${esc(c.info.name)}</h3>${kv('موبایل',esc(c.info.mobile))}${c.info.birth?kv('تاریخ تولد',c.info.birth):''}${c.info.address?kv('آدرس',esc(c.info.address)):''}${c.owed?kv('<b class="red">بدهی</b>',fa(c.owed)+' ریال',1):''}${kv('معرف',esc(c.referrer||'ندارد'))}${kv('اعتبار',fa(c.credit)+' ریال',1)}
 ${c.lots.map(l=>kv('<small>انقضا '+jdate(l.expires)+'</small>',fa(l.remaining))).join('')}<b>معرفی‌شده‌ها (${c.refs.filter(r=>!r.deleted).length})</b>${table(['نام','موبایل'],c.refs.filter(r=>!r.deleted).map(r=>[esc(r.name),esc(r.mobile)]))}<b>بیشترین سفارش</b>${chart(c.favorites.map(x=>[x.name,x.qty]))}
 ${isMgr()?'<button class="p wide" id="ed">ویرایش یا حذف</button>':''}<button class="wide" id="close">بستن</button></div></div>`;
 $('#close').onclick=()=>$('#pop').innerHTML='';if($('#ed'))$('#ed').onclick=()=>{$('#pop').innerHTML='';custForm(c.info,c.referrer,()=>go('cust'))}}

// ---------- سفارش ----------
const base=k=>String(k).split('|')[0],noteOf=k=>String(k).split('|').slice(1).join(' ');
const prod=k=>S.products.find(p=>p.id==base(k).split(':')[0]);
const adds=k=>(base(k).split(':')[1]||'').split(',').filter(Boolean).map(i=>S.addons.find(a=>a.id==i)).filter(Boolean);
const price=k=>(prod(k)?.price||0)+adds(k).reduce((s,a)=>s+a.price,0);
const label=k=>[prod(k)?.name||'آیتم حذف‌شده',...adds(k).map(a=>a.name)].join(' + ');
const keyOf=(x,note=x.note)=>x.product_id+(x.addons?.length?':'+[...x.addons].sort((a,b)=>a-b).join(','):'')+(note?'|'+String(note).replace(/\|/g,' ').trim():'');
const lines=()=>Object.entries(cart.items).map(([k,qty])=>({product_id:+base(k).split(':')[0],addons:(base(k).split(':')[1]||'').split(',').filter(Boolean).map(Number),note:noteOf(k),qty}));
const subtotal=()=>Object.entries(cart.items).reduce((s,[k,q])=>s+price(k)*q,0);
const discountNow=()=>cart.pct>0?Math.round(subtotal()*cart.pct/100):0;
const vatOf=()=>cart.vat?Math.round((subtotal()-discountNow())*0.1):0;
const total=()=>subtotal()-discountNow()+vatOf();
const smsLink=(m,t)=>`sms:${m}&body=${encodeURIComponent(t)}`;
const mins=i=>Math.max(1,Math.ceil((i.first_paid+900-Date.now()/1000)/60));
function recentHtml(){return S.recent.length?card('فیش‌های قابل اصلاح',S.recent.map(i=>`<div class="box"><div>سفارش ${i.no||i.id} ${esc(i.customer||'')} · ${i.status=='debt'?'نسیه':fa(i.cash+i.card)+' ریال'} <small>(${mins(i)} دقیقه)</small></div><div class="row"><button data-ed="${i.id}">اصلاح</button><button class="d" data-cx="${i.id}" data-am="${i.cash+i.card}">لغو</button><button data-pr="${i.id}">فیش</button></div></div>`).join('')):''}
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
 const set=new Set(),box=$('#pop');let nt='';const draw=()=>{const k=keyOf({product_id:id,addons:[...set]});box.innerHTML=`<div class="modal"><div class="card"><h3>${esc(p.name)}</h3>${S.addons.map(a=>`<button class="item ${set.has(a.id)?'sel':''}" data-a="${a.id}"><span>${set.has(a.id)?'✓ ':''}${esc(a.name)}</span><span>+${fa(a.price)}</span></button>`).join('')}<label>توضیح این آیتم<input id="pnote" value="${esc(nt)}"></label><button class="p wide" id="padd">اضافه کن · ${fa(price(k))}</button><button class="wide" id="pno">انصراف</button></div></div>`;
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=+b.dataset.a;set.has(a)?set.delete(a):set.add(a);draw()});$('#pnote').oninput=e=>nt=e.target.value;$('#padd').onclick=()=>{box.innerHTML='';add(keyOf({product_id:id,addons:[...set]},nt.trim()),1)};$('#pno').onclick=()=>box.innerHTML=''};draw()}
function add(k,n){cart.items[k]=(cart.items[k]||0)+n;if(cart.items[k]<=0)delete cart.items[k];drawCart()}
function noteBox(k){const q=cart.items[k];$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${esc(label(k))}</h3>${inp('itn','توضیح (در فیش و بار چاپ می‌شود)',noteOf(k))}${q>1?inp('itq',`برای چند تا از ${q} تا؟`,q,'text','numeric'):''}<button class="p wide" id="itok">ثبت</button><button class="wide" id="itno">انصراف</button></div></div>`;
 $('#itno').onclick=()=>$('#pop').innerHTML='';$('#itok').onclick=()=>{const n=q>1?Math.min(q,Math.max(1,nv('itq'))):1,nk=base(k)+($('#itn').value.trim()?'|'+$('#itn').value.replace(/\|/g,' ').trim():'');$('#pop').innerHTML='';if(nk==k)return;cart.items[k]-=n;if(!cart.items[k])delete cart.items[k];cart.items[nk]=(cart.items[nk]||0)+n;drawCart()}}
function marks(){const c={};let n=0;Object.entries(cart.items).forEach(([k,q])=>{const i=k.split(':')[0];c[i]=(c[i]||0)+q;n+=q});$$('[data-p]').forEach(b=>b.dataset.n=c[b.dataset.p]||'');
 const f=$('#fab');f.hidden=!n;f.textContent=`مشاهده سفارش (${n}) · ${fa(total())} ریال`;f.onclick=()=>$('#cart').scrollIntoView({behavior:'smooth'})}
new IntersectionObserver(e=>{const f=$('#fab');f.style.visibility=e[0].isIntersecting?'hidden':''}).observe($('#navspace'));
function drawCart(){const m=isMgr(),has=Object.keys(cart.items).length;
 $('#cart').innerHTML=`<h3>${cart.id?'سفارش باز':'سفارش جدید'}</h3><div class="row"><button class="sp" id="pc">${cart.customer_id?esc(cart.customer):'انتخاب مشتری'}</button>${cart.customer_id?'<button id="nc">✕</button>':''}</div><div id="pick"></div><div id="cred"></div>
 ${Object.entries(cart.items).map(([k,q])=>`<div class="row nowrap"><span class="sp">${esc(label(k))}<br><small>${fa(price(k)*q)}</small>${noteOf(k)?`<br><small class="inote">◂ ${esc(noteOf(k))}</small>`:''}</span><button data-n="${esc(k)}">✎</button><button data-k="${esc(k)}" data-d="-1">−</button><b>${q}</b><button data-k="${esc(k)}" data-d="1">+</button></div>`).join('')||'<small>روی آیتم‌ها بزنید</small>'}
 ${has?`<details id="dbox" ${discOpen?'open':''}><summary>تخفیف و اعتبار${discountNow()?' · تخفیف '+fa(discountNow()):''}</summary><div id="ucr"></div>${m?inp('pct','درصد تخفیف (0 تا 100)',cart.pct||'','text','decimal'):`<div class="row nowrap"><input id="code" inputmode="numeric" placeholder="کد تخفیف از مدیر" value="${esc(cart.code)}"><button id="cok">اعمال</button></div>${cart.pct?`<small>تخفیف ${cart.pct}٪ اعمال شده</small>`:''}`}</details>
 <label class="chk"><input type="checkbox" id="vat" ${cart.vat?'checked':''}> مالیات بر ارزش افزوده 10٪ ${cart.vat?'('+fa(vatOf())+')':''}</label>${inp('note','توضیحات کل فاکتور',cart.note)}<div id="sum"></div>
 <div class="row seg"><button class="p" id="qc">کارت</button><button class="p" id="qn">نقد</button></div><div class="row seg"><button id="mix">ترکیبی (نقد و کارت)</button><button id="hold">نگه دار</button></div><div class="row seg"><button id="split">دنگی</button><button id="debt">نسیه</button></div><button class="wide" id="clr">${cart.id?'لغو سفارش':'پاک کردن'}</button>`:''}`;
 $('#pc').onclick=()=>picker($('#pick'),'مشتری',c=>{cart.customer_id=c.id;cart.customer=c.name;cart.mobile=c.mobile;drawCart()},{withRef:true});
 if($('#nc'))$('#nc').onclick=()=>{cart.customer_id=null;cart.customer=cart.mobile='';drawCart()};
 $$('#cart [data-n]').forEach(b=>b.onclick=()=>noteBox(b.dataset.n));
 $$('#cart [data-k]').forEach(b=>b.onclick=()=>add(b.dataset.k,+b.dataset.d));
 if(has){$('#dbox').ontoggle=e=>discOpen=e.target.open;
  if(m)$('#pct').onchange=()=>{cart.pct=Math.min(100,Math.max(0,nv('pct')));cart.code='';drawCart()};
  else $('#cok').onclick=async()=>{cart.code=val('code');if(!cart.code)return;try{await save()}catch{cart.code='';return}const i=await api('invoice',{id:cart.id});cart.pct=i.pct;drawCart()};
  $('#split').onclick=split;$('#debt').onclick=debt;
  $('#vat').onchange=e=>{cart.vat=e.target.checked;drawCart()};$('#note').oninput=e=>cart.note=e.target.value;
  $('#qc').onclick=()=>quick('card');$('#qn').onclick=()=>quick('cash');$('#mix').onclick=mix;
  $('#hold').onclick=async()=>{await save();cart=blank();go('pos')};
  $('#clr').onclick=async()=>{if(!confirm('سفارش پاک شود؟'))return;if(cart.id)await api('cancel',{id:cart.id});cart=blank();go('pos')}}
 marks();fill()}
async function fill(){const id=cart.customer_id,c=id?await api('customer',{id}):null;if(cart.customer_id!=id||!$('#cred'))return;
 const max=c?Math.max(0,Math.min(c.credit,Math.floor(total()/2))):0,use=cart.useCredit?max:0;
 $('#cred').innerHTML=c?`<div class="credit">معرف: <b>${esc(c.referrer||'ندارد')}</b><br>اعتبار: <b>${fa(c.credit)}</b> ریال${max?`<br>حداکثر قابل استفاده در این فاکتور: <b>${fa(max)}</b>`:''}${c.usual.length?'<button class="wide" id="again">تکرار سفارش قبلی</button>':''}</div>`:'';
 if($('#again'))$('#again').onclick=()=>{c.usual.forEach(x=>{if(!S.products.some(p=>p.id==x.product_id))return;const k=keyOf({product_id:x.product_id,note:x.note,addons:(x.addons||[]).filter(a=>S.addons.some(z=>z.id==a))});cart.items[k]=(cart.items[k]||0)+x.qty});drawCart()};
 if($('#ucr')){$('#ucr').innerHTML=max?`<label class="chk"><input type="checkbox" id="usec" ${cart.useCredit?'checked':''}> استفاده از اعتبار (${fa(max)})</label>`:`<small>${c?'اعتباری برای استفاده ندارد':'برای اعتبار، مشتری را انتخاب کنید'}</small>`;
  if($('#usec'))$('#usec').onchange=e=>{cart.useCredit=e.target.checked;drawCart()}}
 if($('#sum'))$('#sum').innerHTML=kv('جمع',fa(subtotal()))+(discountNow()?kv('تخفیف','−'+fa(discountNow())):'')+(cart.vat?kv('مالیات',fa(vatOf())):'')+(use?kv('از اعتبار','−'+fa(use)):'')+kv('قابل پرداخت',fa(total()-use)+' ریال',1)}
async function save(){const r=await api('save_invoice',{id:cart.id,customer_id:cart.customer_id,items:lines(),pct:cart.pct,code:cart.code,vat:cart.vat,note:cart.note});cart.id=r.id;return r.id}
async function load(id){const i=await api('invoice',{id});cart={...blank(),id,customer_id:i.customer_id,customer:i.customer,mobile:i.mobile,pct:i.pct||0,vat:!!i.vat,note:i.note||'',prev:i.prev||0};i.items.forEach(x=>{const k=keyOf(x);cart.items[k]=(cart.items[k]||0)+x.qty});drawCart();$('#cart').scrollIntoView()}
async function amounts(){const id=await save(),t=total(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,credit=c&&cart.useCredit?Math.max(0,Math.min(c.credit,Math.floor(t/2))):0;return{id,credit,due:t-credit}}
const diff=due=>cart.prev?`\nقبلاً ${fa(cart.prev)} دریافت شده؛ ${due>=cart.prev?'تفاوت را بگیرید':'برگردانید'}: ${fa(Math.abs(due-cart.prev))}`:'';
async function quick(m){const{id,credit,due}=await amounts();if(!confirm(`${m=='card'?'روی پوز بزنید':'نقد بگیرید'}: ${fa(due)} ریال${credit?`\n(${fa(credit)} از اعتبار کم می‌شود)`:''}${diff(due)}\nپرداخت شد؟`))return;await api('pay',{id,credit,cash:m=='cash'?due:0,card:m=='card'?due:0});cart=blank();await done(id)}
async function mix(){const{id,credit,due}=await amounts();$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>پرداخت ترکیبی</h3>${kv('قابل پرداخت',fa(due),1)}${inp('cash','مبلغ نقدی','','text','numeric')}<h3 id="rest"></h3><button class="p wide" id="ok">پرداخت شد</button><button class="wide" id="no">بازگشت</button></div></div>`;
 const upd=()=>$('#rest').textContent='روی پوز بزنید: '+fa(due-nv('cash'));$('#cash').oninput=upd;upd();$('#no').onclick=()=>$('#pop').innerHTML='';
 $('#ok').onclick=async()=>{const cash=nv('cash');if(cash>due)return alert('مبلغ نقدی بیشتر از فاکتور است');await api('pay',{id,credit,cash,card:due-cash});$('#pop').innerHTML='';cart=blank();await done(id)}}
async function debt(){const t=total();if(!cart.customer_id)return alert('برای نسیه اول مشتری را انتخاب کنید');
 $('#pop').innerHTML=`<div class="modal"><div class="card"><h3>ثبت نسیه</h3>${kv('مشتری',esc(cart.customer))}${kv('مبلغ',fa(t)+' ریال',1)}<small>اعتبار مشتری در نسیه استفاده نمی‌شود.</small>${isMgr()?'':inp('dcode','کد نسیه از مدیر','','text','numeric')}<button class="p wide" id="dok">ثبت در بدهکارها</button><button class="wide" id="dno">بازگشت</button></div></div>`;
 $('#dno').onclick=()=>$('#pop').innerHTML='';$('#dok').onclick=async()=>{const code=isMgr()?'':val('dcode'),id=await save();await api('credit_sale',{id,code});$('#pop').innerHTML='';cart=blank();await done(id)}}
let parts=null;
async function split(){const{id,credit,due}=await amounts(),units=[];Object.entries(cart.items).forEach(([k,q])=>{for(let i=0;i<q;i++)units.push({name:label(k),price:price(k),who:0})});
 if(!parts||parts.id!=id||parts.due!=due)parts={id,due,mode:'eq',n:2,units,paid:{}};const P=parts;
 const shares=()=>{if(P.mode=='eq')return[...Array(P.n)].map((_,i)=>Math.floor(due/P.n)+(i<due%P.n?1:0));
  const sub=[...Array(P.n)].map((_,i)=>P.units.filter(u=>u.who==i).reduce((s,u)=>s+u.price,0)),all=sub.reduce((a,b)=>a+b,0)||1,out=sub.map(x=>Math.floor(due*x/all));let rest=due-out.reduce((a,b)=>a+b,0);const last=sub.map(x=>x>0).lastIndexOf(true);out[Math.max(0,last)]+=rest;return out};
 const draw=()=>{const sh=shares(),ready=sh.every((a,i)=>!a||P.paid[i]),locked=Object.keys(P.paid).length>0;
  $('#pop').innerHTML=`<div class="modal"><div class="card"><h3>پرداخت دنگی · ${fa(due)} ریال</h3>${locked?'':`<div class="chips"><button id="meq" class="${P.mode=='eq'?'on':''}">مساوی</button><button id="mit" class="${P.mode=='it'?'on':''}">هر کس سفارش خودش</button></div><div class="row nowrap"><span class="sp">تعداد نفرات</span><button id="nm">−</button><b>${P.n}</b><button id="np">+</button></div>`}
  ${P.mode=='it'&&!locked?P.units.map((u,i)=>`<label>${esc(u.name)} · ${fa(u.price)}<select data-u="${i}">${opt([...Array(P.n)].map((_,j)=>[j,'نفر '+(j+1)]),u.who)}</select></label>`).join(''):''}
  ${sh.map((a,i)=>`<div class="box">${kv('نفر '+(i+1),fa(a),1)}${!a?'':P.paid[i]?`<div class="row"><span class="sp">✓ ${P.paid[i]=='cash'?'نقد':'کارت'} دریافت شد</span><button data-undo="${i}">برگشت</button></div>`:`<div class="row seg"><button data-pay="${i}" data-w="card">با کارت داد</button><button data-pay="${i}" data-w="cash">نقد داد</button></div>`}</div>`).join('')}
  <button class="p wide" id="fin" ${ready?'':'disabled style="opacity:.4"'}>ثبت نهایی</button><button class="wide" id="sno">بستن</button></div></div>`;
  if(!locked){$('#meq').onclick=()=>{P.mode='eq';draw()};$('#mit').onclick=()=>{P.mode='it';draw()};$('#nm').onclick=()=>{if(P.n>2){P.n--;P.units.forEach(u=>u.who=Math.min(u.who,P.n-1));draw()}};$('#np').onclick=()=>{if(P.n<20){P.n++;draw()}};$$('[data-u]').forEach(s=>s.onchange=()=>{P.units[s.dataset.u].who=+s.value;draw()})}
  $$('[data-pay]').forEach(b=>b.onclick=()=>{P.paid[b.dataset.pay]=b.dataset.w;draw()});$$('[data-undo]').forEach(b=>b.onclick=()=>{delete P.paid[b.dataset.undo];draw()});
  $('#sno').onclick=()=>{if(locked&&!confirm('دنگ‌های دریافت‌شده هنوز ثبت نهایی نشده. بسته شود؟'))return;$('#pop').innerHTML=''};
  $('#fin').onclick=async()=>{const sp=sh.map((a,i)=>({name:'نفر '+(i+1),amount:a,method:P.paid[i]})).filter(x=>x.amount),m=w=>sp.filter(x=>x.method==w).reduce((s,x)=>s+x.amount,0);await api('pay',{id,credit,cash:m('cash'),card:m('card'),split:sp});parts=null;$('#pop').innerHTML='';cart=blank();await done(id)}};draw()}
async function done(id){S=await api('state');$('#fab').hidden=true;const i=await api('invoice',{id}),msg=await api('invoice_sms',{id});
 const invite=i.mobile&&`${i.customer} عزیز، ممنون از خریدت! دوستت را معرفی کن؛ 5٪ هر خریدش اعتبار خرید تو می‌شود (مهلت استفاده هر اعتبار 30 روز).`;
 const isDebt=i.status=='debt';main.innerHTML=`<div class="card center"><h3>${isDebt?'در بدهکارها ثبت شد ✓':'پرداخت شد ✓'}</h3><small>شماره سفارش</small><div class="big">${i.no||i.id}</div><p>${esc(i.customer||'')}</p>
 <button class="p wide" id="pr">${isDebt?'چاپ فیش آشپزخانه':'چاپ فیش مشتری و آشپزخانه'}</button>${invite&&!isDebt?`<a class="btn" href="${smsLink(i.mobile,invite)}">پیامک دعوت به مشتری</a>`:''}${msg?`<a class="btn" id="ref" href="${smsLink(msg.mobile,msg.text)}">خبر اعتبار به معرف</a>`:''}
 <div class="row seg"><button id="ed">اصلاح فیش</button><button class="d" id="cx">لغو فیش</button></div><small>تا 15 دقیقه قابل تغییر است، بعد وارد فاکتورها و گزارش می‌شود.</small><button class="wide" id="nx">سفارش بعدی</button></div>`;
 $('#pr').onclick=()=>tickets(id);$('#nx').onclick=()=>go('pos');$('#ed').onclick=()=>editPaid(id);$('#cx').onclick=()=>cancelPaid(id,i.cash+i.card);
 if($('#ref'))$('#ref').onclick=()=>setTimeout(()=>api('sms_done',{id:msg.id}),800);scrollTo(0,0);await tickets(id)}

// ---------- فیش (تصویر) ----------
const IP={cup:'M5 9h11v5a5 5 0 01-11 0zM16 10h2a2.5 2.5 0 010 5h-2M8 2v4M12 2v4M4 22h14',ig:'M8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5zM16 12a4 4 0 11-8 0 4 4 0 018 0zM17.5 6.5h.01',ph:'M5 3h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z'};
const RD={design:1,width:80,size:'normal',ksize:'normal'};
const RF=[['logo','نام و نشان کافه'],['no','شماره سفارش'],['customer','نام مشتری'],['date','تاریخ و ساعت'],['note','توضیحات فاکتور'],['credit','اعتبار باقی‌مانده مشتری']];
// رسم فیش: هر بخش یک تابع رسم با ارتفاع مشخص است
function sheet(width,size,frame){const W=width==58?384:576,k={compact:.86,normal:1,large:1.2}[size]||1,lh=size=='compact'?1.32:1.6,pad=frame?26:14,ops=[],probe=document.createElement('canvas').getContext('2d');
 const fs=n=>Math.max(19,Math.round(n*k*(W==384?.92:1))),font=(n,b)=>`${b?'bold ':''}${n}px Vazirmatn,Tahoma,sans-serif`,inner=W-pad*2;
 const wrap=(t,n,b,max)=>{probe.font=font(n,b);const out=[];let cur='';for(const w of String(t).split(' ')){const x=cur?cur+' '+w:w;if(cur&&probe.measureText(x).width>max){out.push(cur);cur=w}else cur=x}out.push(cur);return out};
 const push=(h,f)=>ops.push({h,f});
 const text=(t,n=24,o={})=>{n=fs(n);probe.font=font(n,o.b);const vw=o.v?probe.measureText(o.v).width+14:0;wrap(t,n,o.b,inner-vw-(o.indent||0)).forEach((l,i)=>push(n*lh,(x,y)=>{x.font=font(n,o.b);const b=y+n*lh*.72;x.textAlign=o.c?'center':'right';x.fillText(l,o.c?W/2:W-pad-(o.indent||0),b,inner);if(o.v&&!i){x.textAlign='left';x.fillText(o.v,pad,b)}}))};
 const line=style=>push(size=='compact'?12:20,(x,y)=>{const m=y+(size=='compact'?6:10);x.setLineDash(style=='dash'?[9,7]:[]);x.lineWidth=2;x.beginPath();x.moveTo(pad,m);x.lineTo(W-pad,m);x.stroke();if(style=='double'){x.beginPath();x.moveTo(pad,m+6);x.lineTo(W-pad,m+6);x.stroke()}x.setLineDash([])});
 const icon=(x,d,cx,cy,s)=>{x.save();x.translate(cx-s/2,cy-s/2);x.scale(s/24,s/24);x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(d));x.restore()};
 const logo=n=>push(n+8,(x,y)=>icon(x,IP.cup,W/2,y+n/2,n));
 const boxed=(label,v,n)=>{n=fs(n);const h=Math.round(n*(size=='compact'?1.6:2));push(h+8,(x,y)=>{x.lineWidth=2.5;x.beginPath();x.roundRect(pad,y+2,inner,h,12);x.stroke();x.font=font(n,1);x.textAlign='right';x.fillText(label,W-pad-12,y+h*.68);x.textAlign='left';x.fillText(v,pad+12,y+h*.68)})};
 const contact=(d,t)=>{const n=fs(22);push(n*lh,(x,y)=>{x.font=font(n);x.direction='ltr';x.textAlign='left';const w=x.measureText(t).width,x0=(W-w-n-10)/2;icon(x,d,x0+n/2,y+n*.75,n);x.fillText(t,x0+n+10,y+n*1.05,inner-n-10);x.direction='rtl'})};
 const render=()=>{const cv=document.createElement('canvas'),x=cv.getContext('2d'),top=frame?28:14;cv.width=W;cv.height=Math.ceil(ops.reduce((h,o)=>h+o.h,0))+top*2;x.fillStyle='#fff';x.fillRect(0,0,W,cv.height);x.fillStyle=x.strokeStyle='#000';x.direction='rtl';
  let y=top;for(const o of ops){o.f(x,y);y+=o.h}if(frame){x.lineWidth=3;x.beginPath();x.roundRect(5,5,W-10,cv.height-10,18);x.stroke();x.lineWidth=1.5;x.beginPath();x.roundRect(12,12,W-24,cv.height-24,12);x.stroke()}
  const url=cv.toDataURL('image/png'),bin=atob(url.split(',')[1]);return{url,height:cv.height,file:n=>new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],n,{type:'image/png'})}};
 return{W,fs,pad,lh,push,text,line,logo,boxed,contact,icon,font,render}}
function receipt(i,r,cafe,credit){r={...RD,...r};const on=k=>r[k]!==false,dz=+r.design,cmp=r.size=='compact',s=sheet(r.width,r.size,dz==2),no=String(i.no||i.id);
 if(dz==3){const h=cmp?92:s.fs(104);s.push(h+10,(x,y)=>{if(on('no')){x.lineWidth=3;x.setLineDash([8,6]);x.beginPath();x.arc(s.pad+h/2+2,y+h/2+2,h/2,0,7);x.stroke();x.setLineDash([]);x.textAlign='center';x.font=s.font(Math.max(19,Math.round(h*.18)),1);x.fillText('سفارش',s.pad+h/2+2,y+h*.32);x.font=s.font(Math.round(h*.42),1);x.fillText(no,s.pad+h/2+2,y+h*.76)}
   if(on('logo')){x.textAlign='right';x.font=s.font(s.fs(cmp?30:36),1);x.fillText(cafe||'',s.W-s.pad,y+h*(cmp?.62:.82),s.W-s.pad*2-h-14);if(!cmp)s.icon(x,IP.cup,s.W-s.pad-24,y+h*.3,44)}})}
 else{if(on('logo')){if(!cmp)s.logo(52);if(cafe)s.text(cafe,cmp?28:40,{c:1,b:1})}if(dz==2&&!cmp)s.text('✦  ✦  ✦',18,{c:1});}
 if(r.header)s.text(r.header,22,{c:1});
 if(dz!=3&&on('no')){if(dz==2)s.boxed('سفارش',no,cmp?28:36);else if(cmp)s.text('سفارش '+no,32,{c:1,b:1});else{s.text('شماره سفارش',20,{c:1});s.text(no,70,{c:1,b:1})}}
 if(on('customer')&&i.customer)s.text('مشتری: '+i.customer,22);if(on('date'))s.text('تاریخ: '+date(i.paid||i.debt_at),21);
 s.line(dz==1?'':'dash');
 i.items.forEach(x=>{s.text(`${x.qty} × ${x.name}`,24,{v:fa(x.qty*x.price)});if(x.note)s.text('◂ '+x.note,20,{indent:20})});
 s.line(dz==1?'':'dash');
 if(i.discount||i.vat||i.credit_used){s.text('جمع',22,{v:fa(i.subtotal)});if(i.discount)s.text('تخفیف'+(i.pct?` ${i.pct}٪`:''),22,{v:fa(i.discount)});if(i.vat)s.text('مالیات 10٪',22,{v:fa(i.vat)});if(i.credit_used)s.text('از اعتبار',22,{v:fa(i.credit_used)})}
 if(dz==2)s.boxed('پرداختی (ریال)',fa(i.cash+i.card),28);else{s.text('پرداختی (ریال)',29,{v:fa(i.cash+i.card),b:1});if(dz==3)s.line('double')}
 (i.split||[]).forEach(p=>s.text(`${p.name} (${p.method=='cash'?'نقد':'کارت'})`,20,{v:fa(p.amount)}));
 if(credit!=null&&on('credit'))s.text('اعتبار باقی‌مانده',20,{v:fa(credit)});if(on('note')&&i.note)s.text('توضیحات: '+i.note,22);
 const foot=String(r.footer||'').split('\n').filter(x=>x.trim());
 if(r.instagram||r.phone||r.address||foot.length)s.line(dz==1?'':'dash');
 if(r.instagram)s.contact(IP.ig,r.instagram);if(r.phone)s.contact(IP.ph,r.phone);if(r.address)s.text(r.address,20,{c:1});if(foot.length)s.text(foot[(i.no||i.id)%foot.length],22,{c:1});
 if(dz==2&&!cmp)s.text('✦  نوش جان  ✦',20,{c:1});
 return s.render()}
function kitchen(i,r){r={...RD,...r};const s=sheet(r.width,r.ksize,false),cmp=r.ksize=='compact';
 s.text('آشپزخانه / بار',cmp?22:30,{c:1,b:1});s.text(String(i.no||i.id),cmp?44:72,{c:1,b:1});if(i.customer)s.text(i.customer,26,{c:1});s.text(date(i.paid||i.debt_at),20,{c:1});s.line();
 i.items.forEach(x=>{s.text(`${x.qty} × ${x.name}`,32,{b:1});if(x.note)s.text('◂ '+x.note,28,{indent:24})});if(i.note){s.line();s.text('توضیحات: '+i.note,28,{b:1})}return s.render()}
function share(f){if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}
async function tickets(id){const i=await api('invoice',{id});if(!['paid','refunded','debt'].includes(i.status))return alert('تا تسویه نشود فیش چاپ نمی‌شود');
 const r=S.receipt,debt=i.status=='debt',c=!debt&&i.customer_id?await api('customer',{id:i.customer_id}):null,a=debt?null:receipt(i,r,S.cafe,c?.credit),k=kitchen(i,r),fr=a?.file('receipt.png'),fk=k.file('kitchen.png');
 $('#pop').innerHTML=`<div class="modal"><div class="card">${a?'<button class="p wide" id="s1">چاپ فیش مشتری</button>':'<div class="warn">نسیه است؛ فیش مشتری بعد از تسویه چاپ می‌شود.</div>'}<button class="p wide" id="s2">چاپ فیش آشپزخانه</button><button class="wide" id="close">بستن</button>${a?`<img src="${a.url}" class="ticket">`:''}<img src="${k.url}" class="ticket"></div></div>`;
 if(a)$('#s1').onclick=()=>share(fr);$('#s2').onclick=()=>share(fk);$('#close').onclick=()=>$('#pop').innerHTML=''}
V.design=async()=>{const st=await api('settings'),r={...RD,...st.receipt};
 main.innerHTML=card('شکل فیش',`<label>طرح<select id="design">${opt([[1,'طرح 1 · ساده'],[2,'طرح 2 · قاب‌دار'],[3,'طرح 3 · مُهر گرد']],r.design)}</select></label><label>عرض کاغذ<select id="width">${opt([[80,'8 سانت'],[58,'5.8 سانت']],r.width)}</select></label><label>اندازه فیش مشتری<select id="size">${opt([['compact','فشرده (کم‌مصرف)'],['normal','معمولی'],['large','بزرگ']],r.size)}</select></label><label>اندازه فیش آشپزخانه<select id="ksize">${opt([['compact','فشرده'],['normal','معمولی'],['large','بزرگ']],r.ksize)}</select></label>`)+
 card('پیش‌نمایش','<small id="plen"></small><img id="p1" class="ticket"><img id="p2" class="ticket">')+
 card('محتوای فیش',RF.map(([k,n])=>`<label class="chk"><input type="checkbox" data-f="${k}" ${r[k]!==false?'checked':''}> ${n}</label>`).join('')+inp('sc','نام کافه',st.cafe)+inp('r_header','متن بالای فیش',r.header)+inp('r_instagram','اینستاگرام',r.instagram)+inp('r_phone','شماره کافه',r.phone)+inp('r_address','آدرس',r.address)+`<label>متن تبلیغاتی پایین فیش (هر خط یکی؛ نوبتی چاپ می‌شود)<textarea id="r_footer" rows="3">${esc(r.footer)}</textarea></label>`)+'<button class="p wide" id="rsv">ذخیره</button>';
 const read=()=>{const x={design:+val('design'),width:+val('width'),size:val('size'),ksize:val('ksize')};$$('[data-f]').forEach(c=>x[c.dataset.f]=c.checked);['header','instagram','phone','address','footer'].forEach(k=>x[k]=$('#r_'+k).value.trim());return x};
 const sample={id:1,no:24,customer:'مریم',paid:Date.now()/1000,items:[{name:'لته کلاسیک',qty:1,price:3000000,note:'داغ‌تر باشد'},{name:'دبل اسپرسو',qty:2,price:2100000}],subtotal:7200000,discount:720000,pct:10,cash:0,card:6480000,note:''};
 const prev=()=>{const x=read(),a=receipt(sample,x,$('#sc').value,0),k=kitchen(sample,x);$('#p1').src=a.url;$('#p2').src=k.url;$('#p1').style.width=$('#p2').style.width=x.width==58?'70%':'100%';$('#plen').textContent=`طول تقریبی فیش مشتری: ${Math.round(a.height/8/10*10)/10} سانت`};
 $$('#main select,#main input,#main textarea').forEach(e=>e.oninput=e.onchange=prev);prev();
 $('#rsv').onclick=async()=>{await api('settings',{cafe:$('#sc').value,receipt:read()});S=await api('state');alert('ذخیره شد')}};

V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>card(`سفارش ${o.no||o.id} ${esc(o.customer||'')}`,`${o.items.map(i=>`<div>${i.qty} × ${esc(i.name)}</div>`).join('')}${o.note?`<div class="warn">${esc(o.note)}</div>`:''}<button class="p wide" data-b="${o.id}">آماده شد</button>`)).join('')||card('','سفارشی در صف نیست');
 $$('[data-b]').forEach(b=>b.onclick=async()=>{await api('bar_done',{id:+b.dataset.b});V.bar()})};
setInterval(async()=>{if(tab=='bar')V.bar();if(tab=='pos'&&$('#recent')){S.recent=(await api('state')).recent;if($('#recent')){$('#recent').innerHTML=recentHtml();bindRecent()}}},15000);

V.shift=async()=>{const l=await api('shifts');main.innerHTML=(S.shift?card('بستن شیفت',`${inp('cash','نقد شمرده‌شده','','text','numeric')}${inp('crd','جمع تسویه کارت‌خوان','','text','numeric')}${inp('snote','توضیح')}<button class="d wide" id="cls">بستن شیفت</button>`):card('باز کردن شیفت',`${inp('cash','موجودی اولیه صندوق',0,'text','numeric')}<button class="p wide" id="op">باز کن</button>`))+
 card('گزارش شیفت',`<select id="sel" class="full">${l.map(s=>`<option value="${s.id}">${date(s.opened)} · ${esc(s.user)}</option>`).join('')}</select>`)+'<div id="rp"></div>';
 const show=async id=>{const r=await api('shift_report',{id}),s=r.shift;$('#rp').innerHTML=card('',kv('تعداد فاکتور',r.sums.n)+kv('فروش',fa(r.sales),1)+kv('سود ناخالص',fa(r.sales-r.cogs),1)+kv('اعتبار خرج‌شده',fa(r.sums.credit))+kv('هزینه‌های ثبت‌شده',fa(r.spent))+kv('سود پس از هزینه',fa(r.sales-r.cogs-r.spent))+kv('نقد',fa(r.sums.cash))+kv('کارت',fa(r.sums.card))+kv('مالیات',fa(r.sums.vat))+kv('تخفیف',fa(r.sums.discount))+kv('نقد مورد انتظار',fa(r.expected_cash))+(s.closed?kv('مغایرت نقد',fa(s.close_cash-r.expected_cash))+kv('مغایرت کارت',fa(s.close_pos-r.expected_card)):'')+'<small>سود ناخالص = فروش منهای قیمت مواد مصرفی. فیش‌های کمتر از 15 دقیقه بعداً اضافه می‌شوند.</small>')+card('ریز فروش',table(['آیتم','تعداد','مبلغ'],r.items.map(x=>[esc(x.name),x.qty,fa(x.total)])))};
 if($('#op'))$('#op').onclick=async()=>{await api('open_shift',{cash:nv('cash')});go('pos')};
 if($('#cls'))$('#cls').onclick=async()=>{if(!confirm('شیفت بسته شود؟'))return;await api('close_shift',{cash:nv('cash'),card:nv('crd'),note:val('snote')});go('shift')};
 $('#sel').onchange=e=>show(+e.target.value);if(l.length)show(l[0].id)};

V.debt=async()=>{const l=await api('debtors'),mgr=isMgr(),custs=mgr?await api('customers'):[];
 main.innerHTML=card('',kv('جمع کل طلب‌ها',fa(l.reduce((s,c)=>s+c.total,0))+' ریال',1))+(mgr?card('تعیین سقف بدهی',`<label>مشتری<select id="lc">${opt(custs.map(c=>[c.id,c.name+' · '+c.mobile]))}</select></label>${inp('lv','سقف (ریال) · خالی = بدون سقف','','text','numeric')}<button class="p wide" id="ls">ذخیره سقف</button>`):'')+
 (l.map(c=>`<div class="card"><b>${esc(c.name)}</b> <small>${esc(c.mobile)}</small>${kv('بدهی',fa(c.total)+' ریال',1)}${c.limit!=null?kv('سقف بدهی',fa(c.limit)):''}${c.invoices.map(i=>`<div class="box"><small>سفارش ${i.no} · ${date(i.at)} · ثبت: ${esc(i.by)}</small>${i.items.map(x=>`<div>${x.qty} × ${esc(x.name)}</div>`).join('')}<div>${fa(i.total)} ریال</div></div>`).join('')}${c.total?`<button class="p wide" data-pay="${c.id}">تسویه کامل</button>`:''}</div>`).join('')||card('','بدهکاری نیست'));
 if(mgr){const fill=()=>{const c=l.find(x=>x.id==$('#lc').value);$('#lv').value=c?.limit??''};if($('#lc').value){fill();$('#lc').onchange=fill}$('#ls').onclick=async()=>{await api('set_limit',{id:+$('#lc').value,limit:val('lv').replace(/[,٬،\s]/g,'')});alert('ذخیره شد');go('debt')}}
 $$('[data-pay]').forEach(b=>b.onclick=()=>{const c=l.find(x=>x.id==b.dataset.pay);$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>تسویه ${esc(c.name)}</h3>${kv('کل بدهی',fa(c.total),1)}${inp('cash','مبلغ نقدی (بقیه با کارت)',0,'text','numeric')}<h3 id="rest"></h3><button class="p wide" id="ok">دریافت شد</button><button class="wide" id="no">بازگشت</button></div></div>`;
  const upd=()=>$('#rest').textContent='روی پوز بزنید: '+fa(c.total-nv('cash'));$('#cash').oninput=upd;upd();$('#no').onclick=()=>$('#pop').innerHTML='';
  $('#ok').onclick=async()=>{const cash=nv('cash');if(cash>c.total)return alert('مبلغ نقدی بیشتر از بدهی است');const r=await api('settle',{id:c.id,cash,card:c.total-cash});await go('debt');
   $('#pop').innerHTML=`<div class="modal"><div class="card"><h3>تسویه شد ✓</h3>${r.ids.map((id,k)=>`<button class="p wide" data-pr="${id}">فیش سفارش ${c.invoices[k]?.no??''}</button>`).join('')}<button class="wide" id="no">بستن</button></div></div>`;bindRecent();$('#no').onclick=()=>$('#pop').innerHTML=''}})};
const TYPES={edit:'اصلاح',cancel:'ابطال',discount:'تخفیف',refund:'مرجوع'};
const snapHtml=(s,t)=>s?`<div class="box"><b>${t}</b>${s.items.map(x=>`<div>${x.qty} × ${esc(x.name)} <small>${fa(x.qty*x.price)}</small>${x.note?` <small>(${esc(x.note)})</small>`:''}</div>`).join('')}${s.discount?kv('تخفیف',fa(s.discount)):''}${kv(s.debt?'مبلغ (نسیه)':'مبلغ',fa(s.total),1)}</div>`:'';
let ltype='all';
V.log=async()=>{const l=await api('audit');main.innerHTML=`<div class="chips">${[['all','همه'],...Object.entries(TYPES)].map(([k,n])=>`<button data-l="${k}" class="${k==ltype?'on':''}">${n}</button>`).join('')}</div><div id="list"></div>`;
 const draw=()=>{const x=l.filter(e=>ltype=='all'||e.type==ltype);$('#list').innerHTML=x.map(e=>`<button class="item" data-e="${e.id}"><span><b>${TYPES[e.type]}</b> · سفارش ${e.no} ${esc(e.customer)}<br><small>${date(e.at)}</small></span><span>${esc(e.type=='discount'?e.after.by||e.user:e.user)}</span></button>`).join('')||card('','موردی نیست');
  $$('[data-e]').forEach(b=>b.onclick=()=>{const e=l.find(x=>x.id==b.dataset.e);$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${TYPES[e.type]} · سفارش ${e.no}</h3>${kv('تاریخ و ساعت',date(e.at))}${kv('حساب کاربری',esc(e.user))}${e.customer?kv('مشتری',esc(e.customer)):''}${e.type=='discount'?kv('تخفیف‌دهنده',esc(e.after.by||e.user))+kv('درصد',e.after.pct+'٪')+(e.after.code?kv('کد',e.after.code):''):''}
   ${e.type=='edit'?snapHtml(e.before,'فیش اولیه')+snapHtml(e.after,'تغییر به'):e.type=='discount'?snapHtml(e.after,'فیش'):snapHtml(e.before,e.type=='cancel'?'فیش باطل‌شده':'فیش مرجوع‌شده')}<button class="wide" id="close">بستن</button></div></div>`;$('#close').onclick=()=>$('#pop').innerHTML=''})};
 $$('[data-l]').forEach(b=>b.onclick=()=>{ltype=b.dataset.l;$$('[data-l]').forEach(y=>y.classList.toggle('on',y==b));draw()});draw()};
let dp='1';
V.disc=async()=>{main.innerHTML=`<div class="chips">${[['1','1 روز'],['7','1 هفته'],['30','1 ماه'],['365','1 سال'],['c','بازه دلخواه']].map(([k,n])=>`<button data-dp="${k}" class="${k==dp?'on':''}">${n}</button>`).join('')}</div><div id="range"></div><div id="rp"></div>`;
 $$('[data-dp]').forEach(b=>b.onclick=()=>{dp=b.dataset.dp;V.disc()});
 const show=async(from,to)=>{const r=await api('discounts',{from,to});$('#rp').innerHTML=`<div class="net"><span>جمع تخفیف (ریال)</span><b>${fa(r.sum)}</b></div><small>از ${jdate(from)} تا ${jdate(to-60)} · ${r.list.length} فیش</small>`+r.list.map(i=>`<button class="item" data-pr="${i.id}"><span><b>سفارش ${i.no}</b> ${esc(i.customer||'')}<br><small>${date(i.at)} · ${esc(i.disc_by||'')}${i.code?' · کد '+i.code:''}</small></span><span>${fa(i.discount)}<br><small>${i.pct?i.pct+'٪':''}${i.status=='debt'?' · نسیه':''}</small></span></button>`).join('');
  $$('#rp [data-pr]').forEach(b=>b.onclick=async()=>{const i=r.list.find(x=>x.id==b.dataset.pr);$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>سفارش ${i.no}</h3>${snapHtml({items:i.items,discount:i.discount,total:i.total,debt:i.status=='debt'},date(i.at))}<button class="wide" id="close">بستن</button></div></div>`;$('#close').onclick=()=>$('#pop').innerHTML=''})};
 if(dp=='c'){$('#range').innerHTML=card('',`${jpick('a','از تاریخ')}${jpick('b','تا تاریخ')}<button class="p wide" id="run">نمایش</button>`);$('#run').onclick=()=>{const x=jread('a'),y=jread('b');y.setHours(23,59,59);if(y<x)return alert('پایان باید بعد از شروع باشد');show(x/1000,y/1000)};return}
 const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-(+dp-1));await show(a/1000,Date.now()/1000+60)};
V.hist=async()=>{const l=await api('history'),x=await api('cancelled');main.innerHTML=(l.map(i=>`<div class="card"><b>سفارش ${i.no||i.id}</b> ${esc(i.customer||'')} <small>${date(i.paid)}</small>${kv('پرداختی',fa(i.cash+i.card))}${i.credit_used?kv('اعتبار',fa(i.credit_used)):''}<div class="row"><button data-pr="${i.id}">فیش</button>${i.status=='refunded'?'مرجوع شده':`<button class="d" data-rf="${i.id}">مرجوع</button>`}</div></div>`).join('')||card('','فاکتوری نیست'))+(x.length?card('لغو شده‌ها',table(['سفارش','زمان','مبلغ'],x.map(i=>[i.no||i.id,date(i.cancelled),fa(i.subtotal)]))):'');
 bindRecent();$$('[data-rf]').forEach(b=>b.onclick=async()=>{if(!confirm('فاکتور مرجوع شود؟'))return;await api('refund',{id:+b.dataset.rf,restock:confirm('مواد به انبار برگردد؟')});go('hist')})};

// ---------- حسابداری ----------
let period='day';
const CATS=['اجاره','حقوق پرسنل','خرید مواد','آب','برق','گاز','تعمیرات','سایر'];
V.rep=()=>{main.innerHTML=`<button class="wide" id="gd">گزارش تخفیف‌ها</button><div class="chips">${[['day','امروز'],['week','این هفته'],['month','این ماه'],['custom','تاریخ دلخواه']].map(([k,n])=>`<button data-pe="${k}" class="${k==period?'on':''}">${n}</button>`).join('')}</div><div id="range"></div><div id="rp"></div>`;
 $('#gd').onclick=()=>go('disc');$$('[data-pe]').forEach(b=>b.onclick=()=>{period=b.dataset.pe;V.rep()});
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
 main.innerHTML=card('قیمت خرید مواد',d.materials.map(m=>`<div class="box" data-mat="${m.id}"><b>${esc(m.name)}</b> <small>هر ${esc(m.unit)}: ${fa(m.unit_cost)}</small> <button class="mini" data-me="${m.id}">ویرایش</button> <button class="mini" data-md="${m.id}">حذف</button><div class="row nowrap"><input class="q" inputmode="decimal" placeholder="مقدار (${esc(m.unit)})" value="${m.pack_qty||''}"><input class="c" inputmode="numeric" placeholder="قیمت بسته" value="${m.pack_price||''}"><button class="p set">ثبت</button></div></div>`).join('')+`<button class="p wide" id="mnew">+ ماده جدید</button><div id="mform"></div>`)+
 card('سود همه آیتم‌ها',`<div class="row nowrap"><select id="am">${opt([['pct','درصد سود'],['mul','ضریب']])}</select><input id="av" inputmode="decimal" placeholder="مثلاً 60"><button class="p" id="aa">اعمال</button></div><div class="row nowrap">رند به بالا <input id="rd" inputmode="numeric" value="${d.round}"><button id="rs">ثبت</button></div>`)+
 card('آیتم‌ها',d.products.map(p=>`<details class="box" data-it="${p.id}"><summary>${esc(p.name)} · <b>${fa(p.price)}</b>${p.cost!=null?` <small>مواد ${fa(p.cost)} · سود ${fa(p.price-p.cost)}</small>`:''}</summary><small>مقدار مصرف برای یک عدد:</small>${d.materials.map(m=>`<div class="row nowrap"><span class="sp">${esc(m.name)} (${esc(m.unit)})</span><input data-m="${m.id}" inputmode="decimal" class="short" value="${p.recipe.find(r=>r.material_id==m.id)?.qty||''}"></div>`).join('')}<label>روش قیمت<select class="md">${mode(p.pm)}</select></label><label>قیمت دستی (ریال)<input class="man" inputmode="numeric" value="${p.price}"></label><label>درصد یا ضریب<input class="vl" inputmode="decimal" value="${p.pv||''}"></label><button class="p wide">ذخیره</button></details>`).join(''));
 const n=s=>+en(s).replace(/[,٬،\s]/g,'').replace('٫','.')||0;
 $$('[data-mat]').forEach(b=>b.querySelector('button.set').onclick=async()=>{await api('save_price',{id:+b.dataset.mat,qty:n(b.querySelector('.q').value),price:n(b.querySelector('.c').value)});go('price')});
 const mform=m=>{$('#mform').innerHTML=`<div class="box"><b>${m?'ویرایش ماده':'ماده جدید'}</b>${inp('xn','نام',m?.name)}${inp('xu','واحد (مثلاً میلی‌لیتر، عدد)',m?.unit)}<button class="p wide" id="xs">ذخیره</button></div>`;$('#xs').onclick=async()=>{await api('save_material',{id:m?.id,name:val('xn'),unit:val('xu'),stock:m?.stock||0,min_stock:m?.min_stock||0,unit_cost:m?.unit_cost||0});go('price')};$('#mform').scrollIntoView({block:'center'})};
 $('#mnew').onclick=()=>mform();$$('[data-me]').forEach(b=>b.onclick=()=>mform(d.materials.find(m=>m.id==b.dataset.me)));
 $$('[data-md]').forEach(b=>b.onclick=async()=>{const m=d.materials.find(m=>m.id==b.dataset.md);if(confirm(`«${m.name}» حذف شود؟ از دستور آیتم‌ها هم برداشته می‌شود.`)){await api('delete_material',{id:m.id});go('price')}});
 $('#aa').onclick=async()=>{if(!confirm('روی همه اعمال شود؟'))return;await api('save_pricing',{all:{pm:val('am'),pv:nv('av')}});go('price')};
 $('#rs').onclick=async()=>{await api('save_pricing',{round:nv('rd')});go('price')};
 $$('[data-it]').forEach(b=>b.querySelector('button').onclick=async()=>{await api('save_pricing',{id:+b.dataset.it,pm:b.querySelector('.md').value,price:n(b.querySelector('.man').value),pv:n(b.querySelector('.vl').value),recipe:[...b.querySelectorAll('[data-m]')].map(i=>({material_id:+i.dataset.m,qty:n(i.value)})).filter(r=>r.qty>0)});alert('ذخیره شد');go('price')})};

V.set=async()=>{const s=await api('settings'),u=await api('users'),codes=await api('codes'),prices=await api('prices'),ui=s.ui,data=JSON.stringify(await api('export'));
 const mgrs=u.filter(x=>x.role=='manager').length,used=codes.filter(c=>c.used),free=codes.filter(c=>!c.used),kind=c=>c.type=='debt'?'نسیه':'تخفیف '+c.pct+'٪';
 const fold=(t,h,open)=>`<details class="card" ${open?'open':''}><summary><b>${t}</b></summary>${h}</details>`;
 main.innerHTML=fold('بکاپ',`<button class="p wide" id="bk">گرفتن بکاپ</button><label>بازیابی از فایل<input type="file" id="rsf" accept=".json"></label>`,1)+
 fold('کدهای یک‌بارمصرف',`${inp('cpct','درصد تخفیف (10 تا 100)',10,'text','numeric')}<button class="p wide" id="cd">ساخت کد تخفیف</button><button class="p wide" id="cb">ساخت کد نسیه</button><small>هر کد فقط یک بار کار می‌کند. چند کد بسازید و پیش خودتان نگه دارید تا تلفنی بدهید.</small><h3>استفاده‌نشده (${free.length})</h3>${free.map(c=>`<div class="box row"><b class="code">${c.code}</b><span class="sp">${kind(c)}</span><button data-cx="${c.id}">حذف</button></div>`).join('')||'<small>ندارید</small>'}<h3>استفاده‌شده (${used.length})</h3>${used.slice(0,50).map(c=>`<div class="box"><b>${c.code}</b> · ${kind(c)}<br><small>${date(c.used.at)} · صندوق‌دار: ${esc(c.used.user)} · مشتری: ${esc(c.used.customer||'—')} · سفارش ${c.used.no} · ${fa(c.used.amount)} ریال</small></div>`).join('')||'<small>هنوز هیچ</small>'}`)+
 fold(`حساب‌های کاربری (${u.length})`,`<small>مدیر: ${mgrs} از 2 · صندوق‌دار: ${u.length-mgrs}</small>${u.map(x=>`<div class="box row"><span class="sp">${esc(x.name)} <small>${x.role=='manager'?'مدیر':'صندوق‌دار'}${x.id==me().id?' (شما)':''}</small></span>${x.id==me().id?'':`<button data-role="${x.id}" data-r="${x.role=='manager'?'cashier':'manager'}">${x.role=='manager'?'صندوق‌دار شود':'مدیر شود'}</button><button class="d" data-du="${x.id}">پاک</button>`}</div>`).join('')}
 ${inp('uo','رمز فعلی خودتان (برای هر تغییر لازم است)','','password')}<h3>تغییر نام و رمز</h3><label>کاربر<select id="eu">${opt(u.map(x=>[x.id,x.name]),me().id)}</select></label>${inp('un2','نام کاربری',me().name)}${inp('up2','رمز جدید (خالی = بدون تغییر)','','password')}<button class="p wide" id="cu">ذخیره</button>
 <h3>حساب جدید</h3>${inp('nun','نام')}${inp('nup','رمز','','password')}<label>دسترسی<select id="nur">${opt([['cashier','صندوق‌دار'],['manager','مدیر']])}</select></label><button class="p wide" id="nua">افزودن</button>`)+
 fold('تاریخچه قیمت‌ها',prices.length?table(['تاریخ','نام','قبل','بعد'],prices.map(p=>[`${date(p.at)}<br><small>${esc(p.user)}</small>`,`${esc(p.name)}<br><small>${p.kind=='menu'?'منو':'ماده اولیه'}</small>`,fa(p.old),fa(p.new)])):'<small>از این به بعد هر تغییر قیمت اینجا ثبت می‌شود.</small>')+
 fold('ظاهر',`<label class="chk"><input type="checkbox" id="dk" ${ui.dark?'checked':''}> حالت شب</label><label>اندازه نوشته<select id="fs">${opt([[14,'کوچک'],[16,'معمولی'],[18,'بزرگ']],ui.font||16)}</select></label><label>رنگ اصلی<select id="co">${opt([['#3b2a1d','قهوه‌ای'],['#6b4429','قهوه‌ای روشن'],['#24463a','سبز تیره'],['#1f2a44','سرمه‌ای']],ui.color)}</select></label><button class="p wide" id="uis">ذخیره</button>`)+
 fold(`پیامک‌های ارسال‌نشده (${s.pending.length})`,s.pending.map(m=>`<div class="box">${esc(m.mobile)}<br><small>${esc(m.text)}</small><a class="btn" data-s="${m.id}" href="sms:${esc(m.mobile)}&body=${encodeURIComponent(m.text)}">ارسال</a></div>`).join('')||'<small>موردی نیست</small>');
 $('#bk').onclick=async()=>{const t=new Date(),f=new File([data],`cafe-backup-${t.toISOString().slice(0,10)}.json`,{type:'application/json'});await share(f);await api('backed_up')};
 $('#rsf').onchange=async e=>{if(!confirm('اطلاعات فعلی با بکاپ جایگزین شود؟'))return;try{await restore(e.target.files[0]);alert('بازیابی شد');location.reload()}catch(x){alert('فایل بکاپ معتبر نیست')}};
 const mk=async type=>{const r=await api('add_code',{type,pct:nv('cpct')});alert('کد: '+r.code);go('set')};$('#cd').onclick=()=>mk('discount');$('#cb').onclick=()=>mk('debt');
 $$('[data-cx]').forEach(b=>b.onclick=async()=>{if(confirm('کد حذف شود؟')){await api('delete_code',{id:+b.dataset.cx});go('set')}});
 $$('[data-role]').forEach(b=>b.onclick=async()=>{await api('set_role',{id:+b.dataset.role,role:b.dataset.r,old:val('uo')});go('set')});
 $$('[data-du]').forEach(b=>b.onclick=async()=>{if(!confirm('این حساب پاک شود؟ سابقه‌اش می‌ماند.'))return;await api('delete_user',{id:+b.dataset.du,old:val('uo')});go('set')});
 $('#uis').onclick=async()=>{await api('settings',{ui:{dark:$('#dk').checked,font:+val('fs'),color:val('co')}});go('set')};
 $('#eu').onchange=e=>$('#un2').value=u.find(x=>x.id==e.target.value).name;
 $('#cu').onclick=async()=>{await api('change_user',{id:+val('eu'),name:val('un2'),pin:val('up2'),old:val('uo')});alert('ذخیره شد');go('set')};
 $('#nua').onclick=async()=>{await api('add_user',{name:val('nun'),pin:val('nup'),role:val('nur')});go('set')};
 $$('[data-s]').forEach(a=>a.onclick=()=>setTimeout(async()=>{if(confirm('ارسال شد؟')){await api('sms_done',{id:+a.dataset.s});go('set')}},1200))};

navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
me()?go(isMgr()?'dash':'pos').catch(()=>login()):login();
