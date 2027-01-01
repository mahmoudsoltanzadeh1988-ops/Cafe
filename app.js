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
const IC={dash:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',pos:'<path d="M6 8h12l-1 12H7zM9 8a3 3 0 016 0"/>',cust:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6"/>',shift:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',more:'<path d="M4 7h16M4 12h16M4 17h16"/>',money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',hist:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',cup:'<path d="M5 9h11v5a5 5 0 01-11 0zM16 10h2a2.5 2.5 0 010 5h-2M8 3v3M12 3v3"/>',stock:'<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',menu:'<path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h3"/>',price:'<path d="M3 12V3h9l9 9-9 9zM7.5 7.5h.01"/>',rep:'<path d="M5 20V10M12 20V4M19 20v-7"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',exp:'<path d="M3 7h16v12H3zM3 7l13-3v3M15 13h.01"/>',debt:'<path d="M4 5h16v14H4zM8 10h8M8 14h5"/>',log:'<path d="M12 7v5l3 2M4 12a8 8 0 108-8 8 8 0 00-6 3M4 4v4h4"/>',design:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM8 8h8v5H8z"/>',out:'<path d="M10 4H4v16h6M9 12h11M16 8l4 4-4 4"/>',find:'<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>'};
const img=(k,c='ic')=>`<img class="${c}" src="${ICONS[k]}" alt="">`;
const TILE={find:'shift',attend:'attend'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const TITLES={dash:'داشبورد',pos:'سفارش',bar:'بار',cust:'مشتریان',shift:'شیفت',hist:'فاکتورها',rep:'حسابداری و گزارش',exp:'هزینه‌ها',stock:'انبار',menu:'منو',price:'قیمت‌گذاری',set:'تنظیمات',more:'بیشتر',debt:'بدهکارها',log:'اصلاح و ابطال',design:'طراحی فیش',disc:'گزارش تخفیف‌ها',find:'پیدا کردن فیش',attend:'حضور و غیاب'};
const inp=(id,label,v='',type='text',mode='')=>`<label>${label}<input id="${id}" type="${type}" ${mode?`inputmode="${mode}"`:''} value="${esc(v)}"></label>`;
const card=(t,h)=>`<div class="card">${t?`<h3>${t}</h3>`:''}${h}</div>`;
const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td>موردی نیست</td></tr>'}</table></div>`;
const kv=(k,v,b)=>`<div class="kv ${b?'b':''}"><span>${k}</span><span>${v}</span></div>`;
const chart=data=>{const m=Math.max(1,...data.map(d=>d[1]));return data.map(([k,v])=>`<div class="row nowrap"><span style="width:100px">${esc(k)}</span><div class="sp"><div class="bar" style="width:${Math.max(0,v/m*100)}%"></div></div><span>${fa(v)}</span></div>`).join('')||'<small>داده‌ای نیست</small>'};
async function api(n,d={}){try{return await local(n,d)}catch(e){alert(e instanceof Err?e.message:'خطا در ذخیره اطلاعات');throw e}}
const me=()=>JSON.parse(sessionStorage.getItem('u')||'null');
const isMgr=()=>me()?.role=='manager';
const blank=()=>({id:null,items:{},customer_id:null,customer:'',mobile:'',discount:0,pct:0,useCredit:false,vat:false,note:'',prev:0,code:''});
cart=blank();

const FONTS=[['','پیش‌فرض'],['Vazirmatn','وزیرمتن'],['Lalezar','لاله‌زار'],['Markazi Text','مرکزی'],['Noto Sans Arabic','نوتو ساده'],['Noto Naskh Arabic','نوتو نسخ'],['Noto Kufi Arabic','نوتو کوفی'],['Noto Nastaliq Urdu','نستعلیق'],['Mirza','میرزا'],['Gulzar','گلزار'],['Amiri','امیری'],['Cairo','قاهره'],['Tajawal','تجول'],['Almarai','المراعی'],['Rubik','روبیک'],['IBM Plex Sans Arabic','آی‌بی‌ام'],['Readex Pro','ریدکس'],['Alexandria','اسکندریه'],['Baloo Bhaijaan 2','بالو (گرد)'],['Mada','مدی'],['El Messiri','المسیری'],['Changa','چانگا'],['Marhey','مرحی (دست‌نویس)'],['Playpen Sans Arabic','خودمانی'],['Rakkas','رقاص (درشت)'],['Katibeh','کتیبه'],['Aref Ruqaa','رقعه'],['Reem Kufi','کوفی ریم'],['Lateef','لطیف'],['Scheherazade New','شهرزاد'],['Harmattan','هرمتان']];
const fontURL=f=>'https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+'&display=swap';
function loadFont(f){if(!f)return Promise.resolve();const id='f_'+f.replace(/ /g,'');let l=document.getElementById(id);const css=l?l.ready:null;if(!l){l=document.createElement('link');l.id=id;l.rel='stylesheet';l.crossOrigin='anonymous';l.href=fontURL(f);l.ready=new Promise(ok=>{l.onload=ok;l.onerror=()=>{l.remove();ok()};setTimeout(ok,6000)});document.head.appendChild(l)}
 return l.ready.then(()=>Promise.race([Promise.all([document.fonts.load(`20px "${f}"`,'سلام پچژگ 123'),document.fonts.load(`bold 20px "${f}"`,'سلام پچژگ 123')]),new Promise(ok=>setTimeout(ok,5000))])).catch(()=>{})}
let FR='';
function look(ui={}){document.body.classList.toggle('dark',!!ui.dark);document.documentElement.style.fontSize=(ui.font||16)+'px';document.documentElement.style.setProperty('--brand',ui.color||'#3b2a1d')}
const HIC={dash:'dash',pos:'pos',cust:'cust',shift:'shift',more:'set',find:'hist',attend:'attend'};
let headH=0,headT=0;
function headScroll(){headT=0;const h=$('#head'),k=Math.max(0,Math.min(1,scrollY/90));h.style.setProperty('--k',k.toFixed(3));h.style.marginBottom=Math.max(0,headH-h.offsetHeight)+'px'}
function headReset(){const h=$('#head');h.style.setProperty('--k',0);h.style.marginBottom='0px';headH=h.offsetHeight;headScroll()}
addEventListener('scroll',()=>{if(!headT)headT=requestAnimationFrame(headScroll)},{passive:true});
const roots=()=>isMgr()?['dash','pos','cust','shift','more']:['pos','bar','debt','find','out'];
const parent=()=>!tab||roots().includes(tab)?null:tab=='disc'?'rep':tab=='attend'?'set':isMgr()?'more':'pos';
function header(sub){const up=parent();$('#head').innerHTML=`${up?'<button id="back">› برگشت</button>':''}<img class="hic" src="${ICONS[HIC[tab]||tab]||ICONS.dash}" alt=""><div class="sp"><h1>${TITLES[tab]}</h1><small>${sub||jdate(Date.now()/1000,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></div><em>${isMgr()?'مدیر':'صندوق‌دار'}</em>`;headReset();if(up)$('#back').onclick=()=>go(up)}
let pill=0;
function nav(){const l=roots(),on=l.includes(tab)?tab:'more',at=l.indexOf(on),from=Math.min(pill,l.length-1);pill=at;
 $('#nav').innerHTML=`<span id="pill" style="width:calc((100% - 12px)/${l.length});right:calc(6px + ${from}*(100% - 12px)/${l.length})"></span>`+l.map(k=>`<button data-t="${k}" class="${k==on?'on':''}"><i>${icon(k=='bar'?'cup':k)}</i>${k=='out'?'خروج':k=='find'?'فیش‌ها':TITLES[k]}</button>`).join('');
 const p=$('#pill');p.offsetWidth;if(from!=at){p.classList.add('move');p.style.right=`calc(6px + ${at}*(100% - 12px)/${l.length})`}
 $$('#nav button').forEach(b=>b.onclick=()=>b.dataset.t=='out'?out():go(b.dataset.t))}
// موج شیشه‌ای هنگام لمس
document.addEventListener('pointerdown',e=>{const b=e.target.closest('#nav button,.chips button,.tile,.prod,.opt');if(!b)return;b.classList.remove('lq');b.offsetWidth;b.classList.add('lq');setTimeout(()=>b.classList.remove('lq'),550)});
// کشیدن انگشت از چپ به راست = برگشت
let touch=null;
document.addEventListener('touchstart',e=>{const t=e.target;touch=e.touches.length==1&&!t.closest('input,select,textarea,.chips,.scroll')?[e.touches[0].clientX,e.touches[0].clientY,Date.now()]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!touch)return;const c=e.changedTouches[0],dx=c.clientX-touch[0],dy=Math.abs(c.clientY-touch[1]),fast=Date.now()-touch[2]<800;touch=null;if(dx>70&&dy<50&&fast)back()},{passive:true});
function back(){if($('#pop .modal')){const b=$('#pop #sno')||$('#pop #close')||$('#pop #no')||$('#pop #pno')||$('#pop #itno')||$('#pop #dno');b?b.click():$('#pop').innerHTML='';return}const up=parent();if(up)go(up)}
const draft=c=>{try{c?localStorage.setItem('draft',JSON.stringify(c)):localStorage.removeItem('draft')}catch{}};
async function restoreDraft(){try{const c=JSON.parse(localStorage.getItem('draft'));if(!c||!Object.keys(c.items||{}).length)return;if(c.id&&(await api('invoice',{id:c.id})).status!='open')return draft();cart={...blank(),...c}}catch{draft()}}
function out(){draft();sessionStorage.clear();logout();cart=blank();login()}
async function go(t){if(!isMgr()&&!['bar','debt','find'].includes(t))t='pos';tab=t;S=await api('state');look(S.ui);useFonts(S.fonts);header();nav();$('#pop').innerHTML='';$('#fab').hidden=true;await V[t]();scrollTo(0,0)}
function useFonts(f={}){FR=f.receipt||'';loadFont(f.receipt);loadFont(f.app);document.documentElement.style.setProperty('--font',f.app?`"${f.app}",Vazirmatn,Tahoma,sans-serif`:'Vazirmatn,Tahoma,sans-serif')}
async function login(){tab='';$('#nav').innerHTML='';$('#head').innerHTML='<div><h1>ورود</h1></div>';$('#fab').hidden=true;$('#pop').innerHTML='';const h=(await api('has_users')).has;
 main.innerHTML=card(h?'خوش آمدید':'ساخت حساب مدیر',`${inp('n','نام کاربری')}${inp('pw','رمز (حداقل 4 رقم)','','password')}<button class="p wide" id="go">${h?'ورود':'ساخت حساب'}</button>`);
 $('#go').onclick=async()=>{await api(h?'login':'setup',{name:val('n'),pin:val('pw')});await go(isMgr()?'dash':'pos')}}
const V={};

V.dash=async()=>{const d=await api('dashboard'),m=Math.max(1,...d.week.map(x=>x.sales)),pts=d.week.map((x,i)=>`${10+i*47},${110-x.sales/m*95}`).join(' ');
 const kpi=(ic,v,t)=>`<div class="card kpi">${img(ic)}<b>${v}</b><small>${t}</small></div>`;
 main.innerHTML=(d.backedUp?'':'<div class="card warn">امروز بکاپ نگرفته‌اید. <button id="bk">رفتن به بکاپ</button></div>')+
 `<div class="grid2">${kpi('chart',fa(d.sales),'فروش امروز (ریال)')}${kpi('hist',fa(d.n),'سفارش امروز')}${kpi('pos',esc(d.top),'پرفروش امروز')}${kpi('stock',fa(d.low),'مواد رو به اتمام')}</div>`+(d.wait.n?`<div class="card warn">در انتظار (کمتر از 15 دقیقه): ${d.wait.n} سفارش · ${fa(d.wait.sum)} ریال</div>`:'')+
 card('فروش 7 روز',`<svg viewBox="0 0 302 118" width="100%" direction="ltr"><polygon points="10,110 ${pts} 292,110" fill="#b9773c22"/><polyline points="${pts}" fill="none" stroke="#b9773c" stroke-width="3"/></svg><div class="row between"><small>${jdate(d.week[6].day,{weekday:'short'})}</small><small>${jdate(d.week[0].day,{weekday:'short'})}</small></div>`)+
 card('آخرین سفارش‌ها',d.recent.map(i=>kv(`سفارش ${i.no||i.id} ${esc(i.customer||'')}<br><small>${date(i.paid)}</small>`,fa(i.cash+i.card))).join('')||'<small>هنوز سفارشی نیست</small>');
 if($('#bk'))$('#bk').onclick=()=>go('set')};
V.more=()=>{main.innerHTML=`<div class="grid3">${['debt','find','hist','log','rep','exp','price','menu','stock','bar','design','set','out'].map(k=>`<button class="tile" data-t="${k}">${img(TILE[k]||k,'ic big-ic')}${k=='out'?'خروج':TITLES[k]}</button>`).join('')}</div>`;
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
 $('#form').innerHTML=card(c?'ویرایش مشتری':'مشتری جدید',`${inp('cn','نام',c?.name)}${inp('cm','موبایل',c?.mobile,'text','numeric')}${inp('cc','کد ملی (اختیاری)',c?.national_code,'text','numeric')}${birthSel(c?.birth)}${inp('ca','آدرس (اختیاری)',c?.address)}<label>توضیحات (اختیاری)<textarea id="cnt" rows="3">${esc(c?.note||'')}</textarea></label><div class="row"><button class="sp" id="rf"></button><button id="rx">حذف معرف</button></div><div id="rbox"></div><button class="p wide" id="sv">ذخیره</button><button class="wide" id="cxl">بستن</button>${c?'<button class="d wide" id="del">حذف مشتری</button>':''}`);
 const show=()=>{$('#rf').textContent=ref?'معرف: '+ref.name:'انتخاب معرف';$('#rx').hidden=!ref};show();
 $('#rf').onclick=()=>picker($('#rbox'),'معرف',x=>{ref=x;$('#rbox').innerHTML='';show()},{exclude:c?.id});$('#rx').onclick=()=>{ref=null;show()};
 $('#cxl').onclick=()=>$('#form').innerHTML='';
 $('#sv').onclick=async()=>{const note=$('#cnt').value,saved=await api(c?'edit_customer':'add_customer',{id:c?.id,name:val('cn'),mobile:val('cm'),national_code:val('cc'),birth:birthRead($('#form')),address:$('#ca').value,referrer_id:ref?.id});await api('set_note',{id:c?.id||saved.id,note});done()};
 if(c)$('#del').onclick=async()=>{if(confirm(`${c.name} حذف شود؟ اعتبارش هم از بین می‌رود.`)){await api('delete_customer',{id:c.id});done()}};
 $('#form').scrollIntoView()}
const birthSel=(v='')=>{const [y,m,d]=v.split('/').map(Number),now=jparts(new Date()).y,o=(t,l,c)=>`<option value="">${t}</option>`+opt(l,c);
 return `<label>تاریخ تولد (اختیاری)<span class="row nowrap"><select class="bd">${o('روز',[...Array(31)].map((_,i)=>[i+1,i+1]),d)}</select><select class="bm">${o('ماه',MONTHS.map((n,i)=>[i+1,n]),m)}</select><select class="by">${o('سال',[...Array(90)].map((_,i)=>[now-i,now-i]),y)}</select></span></label>`};
const birthRead=box=>{const [y,m,d]=['.by','.bm','.bd'].map(c=>+box.querySelector(c).value);if(!y&&!m&&!d)return'';if(!y||!m||!d){alert('تاریخ تولد را کامل کنید یا خالی بگذارید');throw 0}return `${y}/${String(m).padStart(2,'0')}/${String(d).padStart(2,'0')}`};
const daysSince=t=>{if(!t)return null;const a=new Date(t*1000);a.setHours(0,0,0,0);const b=new Date();b.setHours(0,0,0,0);return Math.round((b-a)/864e5)};
const away=d=>d==null?'هنوز خرید نکرده':d==0?'امروز آمده':`${d} روز است نیامده`;
let group='all';
V.cust=async()=>{const all=(await api('customers')).map(c=>({...c,days:daysSince(c.last)}));
 const G=[['all','همه',()=>true],['today','امروز آمده',c=>c.days==0],['w','1 تا 7 روز',c=>c.days>=1&&c.days<=7],['mo','8 روز تا 1 ماه',c=>c.days>7&&c.days<30],['y','1 ماه تا 1 سال',c=>c.days>=30&&c.days<365],['old','1 سال و بیشتر',c=>c.days>=365],['never','بدون خرید',c=>c.days==null]];
 if(!G.some(g=>g[0]==group))group='all';
 const count=n=>all.filter(c=>c.days!=null&&c.days>=n).length;
 main.innerHTML=`${isMgr()?'<button class="p wide" id="new">+ مشتری جدید</button><div id="form"></div>':''}`+card('مشتریانی که نیامده‌اند',kv('7 روز اخیر و بیشتر',count(7)+' نفر')+kv('1 ماه و بیشتر',count(30)+' نفر')+kv('1 سال و بیشتر',count(365)+' نفر'))+
 `<div class="chips">${G.map(([k,n,f])=>`<button data-g="${k}" class="${k==group?'on':''}">${n} (${all.filter(f).length})</button>`).join('')}</div><input id="q" class="full" placeholder="جستجوی نام یا موبایل"><div id="list"></div>`;
 const draw=()=>{const q=val('q'),f=G.find(g=>g[0]==group)[2],l=all.filter(c=>f(c)&&(c.name.includes(q)||c.mobile.includes(q)));
  $('#list').innerHTML=l.map(c=>`<button class="item" data-id="${c.id}"><span><b>${esc(c.name)}</b> <small class="${c.days>=30?'red':''}">· ${away(c.days)}</small><br><small>${esc(c.mobile)}${c.referrer?' · معرف: '+esc(c.referrer):''}</small></span><span>${fa(c.credit)}<br><small>اعتبار · ${c.refs} معرفی</small></span></button>`).join('')||'<small>موردی نیست</small>';
  $$('#list [data-id]').forEach(b=>b.onclick=()=>{ctab='buy';detail(+b.dataset.id)})};
 $$('[data-g]').forEach(b=>b.onclick=()=>{group=b.dataset.g;$$('[data-g]').forEach(x=>x.classList.toggle('on',x==b));draw()});$('#q').oninput=draw;draw();
 if($('#new'))$('#new').onclick=()=>custForm(null,'',()=>go('cust'))};
let ctab='buy';
async function detail(id){const c=await api('customer',{id}),x=c.stats,u=c.info,d=daysSince(x.last);
 const T={buy:'خریدها',an:'تحلیل',info:'مشخصات',note:'توضیحات'};
 const body={buy:()=>c.history.map(i=>`<div class="box"><div class="row between"><b>سفارش ${i.no}</b><span>${fa(i.total)}</span></div><small>${date(i.at)}${i.status=='debt'?' · نسیه':i.status=='refunded'?' · مرجوع':''}</small>${i.items.map(y=>`<div>${y.qty} × ${esc(y.name)}</div>`).join('')}</div>`).join('')||'<small>هنوز خریدی ندارد</small>',
  an:()=>kv('آخرین خرید',x.last?jdate(x.last)+' · '+away(d):'—')+kv('اولین خرید',x.first?jdate(x.first):'—')+kv('تعداد سفارش',x.orders)+kv('تعداد روز مراجعه',x.visits)+kv('جمع خرید',fa(x.spent)+' ریال',1)+kv('میانگین هر سفارش',fa(x.avg))+kv('هر چند روز می‌آید',x.gap==null?'—':'حدود '+x.gap+' روز')+kv('ساعت همیشگی',x.hour==null?'—':x.hour+':00')+(x.gap&&d>x.gap*2?`<div class="warn">دیرتر از همیشه است؛ شاید پیام یا پیشنهادی لازم باشد.</div>`:'')+'<b>بیشترین سفارش</b>'+chart(c.favorites.map(y=>[y.name,y.qty])),
  info:()=>kv('نام',esc(u.name))+kv('موبایل',esc(u.mobile))+kv('کد ملی',esc(u.national_code||'—'))+kv('تاریخ تولد',u.birth||'—')+kv('آدرس',esc(u.address||'—'))+kv('معرف',esc(c.referrer||'ندارد'))+(c.owed?kv('<b class="red">بدهی</b>',fa(c.owed),1):'')+kv('اعتبار',fa(c.credit)+' ریال',1)+c.lots.map(l=>kv('<small>انقضا '+jdate(l.expires)+(l.reason?' · '+esc(l.reason):'')+'</small>',fa(l.remaining))).join('')+`<b>معرفی‌شده‌ها (${c.refs.filter(r=>!r.deleted).length})</b>${table(['نام','موبایل'],c.refs.filter(r=>!r.deleted).map(r=>[esc(r.name),esc(r.mobile)]))}${isMgr()?`<button class="wide withic" id="cadd">${img('gift','ic mini-ic')} افزودن یا کم کردن اعتبار</button><div id="cbox"></div><button class="p wide" id="ed">ویرایش یا حذف</button>`:''}`,
  note:()=>`<label>توضیحات این مشتری<textarea id="cnote" rows="6">${esc(u.note||'')}</textarea></label>${isMgr()?'<button class="p wide" id="ns">ذخیره</button>':''}`};
 $('#pop').innerHTML=`<div class="modal"><div class="card tall"><h3>${esc(u.name)} <small>${away(d)}</small></h3>${c.bday?'<div class="warn">🎂 تولدش نزدیک است</div>':''}<div class="chips">${Object.entries(T).map(([k,n])=>`<button data-ct="${k}" class="${k==ctab?'on':''}">${n}</button>`).join('')}</div>${body[ctab]()}<button class="wide" id="close">بستن</button></div></div>`;
 $$('[data-ct]').forEach(b=>b.onclick=()=>{ctab=b.dataset.ct;detail(id)});$('#close').onclick=()=>$('#pop').innerHTML='';
 if($('#ns'))$('#ns').onclick=async()=>{await api('set_note',{id,note:$('#cnote').value});alert('ذخیره شد')};
 if($('#cadd'))$('#cadd').onclick=()=>{$('#cbox').innerHTML=`<div class="box">${inp('cam','مبلغ (ریال)','','text','numeric')}${inp('cdy','مهلت (روز)',30,'text','numeric')}${inp('crs','علت')}<div class="row seg"><button class="p" id="cplus">اضافه کن</button><button class="d" id="cminus">کم کن</button></div></div>`;
  const run=async n=>{if(!confirm(`${n=='add_credit'?'اضافه':'کم'} شود: ${fa(nv('cam'))} ریال؟`))return;await api(n,{id,amount:nv('cam'),days:nv('cdy'),reason:val('crs')});detail(id)};$('#cplus').onclick=()=>run('add_credit');$('#cminus').onclick=()=>run('remove_credit')};
 if($('#ed'))$('#ed').onclick=()=>{$('#pop').innerHTML='';custForm(u,c.referrer,()=>go('cust'))}}

// ---------- سفارش ----------
const base=k=>String(k).split('|')[0],noteOf=k=>String(k).split('|').slice(1).join(' ');
const prod=k=>S.products.find(p=>p.id==base(k).split(':')[0]);
const SIZES=[['s','کوچک',.72],['','متوسط',.88],['l','بزرگ',1.05]];
const sizeIn=k=>(base(k).split(':')[1]||'').split(',').find(t=>t=='s'||t=='l')||'';
const basePrice=(p,s)=>(s&&p?.sizes?p.sizes[s].price:p?.price)||0;
const adds=k=>(base(k).split(':')[1]||'').split(',').filter(Boolean).map(i=>S.addons.find(a=>a.id==i)).filter(Boolean);
const price=k=>basePrice(prod(k),sizeIn(k))+adds(k).reduce((s,a)=>s+a.price,0);
const label=k=>[(prod(k)?.name||'آیتم حذف‌شده')+(prod(k)?.sizes?' ('+SIZES.find(z=>z[0]==sizeIn(k))[1]+')':''),...adds(k).map(a=>a.name)].join(' + ');
const keyOf=(x,note=x.note)=>{const t=[...(x.addons||[])].sort((a,b)=>a-b);if(x.size)t.push(x.size);return x.product_id+(t.length?':'+t.join(','):'')+(note?'|'+String(note).replace(/\|/g,' ').trim():'')};
const lines=()=>Object.entries(cart.items).map(([k,qty])=>({product_id:+base(k).split(':')[0],addons:(base(k).split(':')[1]||'').split(',').filter(t=>+t).map(Number),size:sizeIn(k),note:noteOf(k),qty}));
const subtotal=()=>Object.entries(cart.items).reduce((s,[k,q])=>s+price(k)*q,0);
const discountNow=()=>cart.pct>0?Math.round(subtotal()*cart.pct/100):0;
const vatOf=()=>cart.vat?Math.round((subtotal()-discountNow())*0.1):0;
const total=()=>subtotal()-discountNow()+vatOf();
const smsLink=(m,t)=>`sms:${m}&body=${encodeURIComponent(t)}`;
const mins=i=>Math.max(1,Math.ceil((i.first_paid+900-Date.now()/1000)/60));
let recentOpen=false;
function recentHtml(){return S.recent.length?`<details class="card" id="rec" ${recentOpen?'open':''}><summary><b>فیش‌های قابل اصلاح (${S.recent.length})</b></summary>`+S.recent.map(i=>`<div class="box"><div>سفارش ${i.no||i.id} ${esc(i.customer||'')} · ${i.status=='debt'?'نسیه':fa(i.cash+i.card)+' ریال'} <small>(${mins(i)} دقیقه)</small></div><div class="row"><button data-ed="${i.id}">اصلاح</button><button class="d" data-cx="${i.id}" data-am="${i.cash+i.card}">لغو</button><button data-pr="${i.id}">فیش</button></div></div>`).join('')+'</details>':''}
function bindRecent(){if($('#rec'))$('#rec').ontoggle=e=>recentOpen=e.target.open;$$('[data-ed]').forEach(b=>b.onclick=()=>editPaid(+b.dataset.ed));$$('[data-cx]').forEach(b=>b.onclick=()=>cancelPaid(+b.dataset.cx,+b.dataset.am));$$('[data-pr]').forEach(b=>b.onclick=()=>tickets(+b.dataset.pr))}
// سفارش ثبت‌نشده قبل از باز کردن فیش دیگر نگه داشته می‌شود
async function keep(id){if(Object.keys(cart.items).length&&cart.id!=id&&S.shift)await save()}
async function openOrder(id){await keep(id);S=await api('state');await V.pos();await load(id)}
async function editPaid(id){if(!confirm('فیش برای اصلاح باز شود؟ بعد از تغییر دوباره تسویه کنید.'))return;await keep(id);await api('edit_paid',{id});cart=blank();await go('pos');await load(id);$('#cart').scrollIntoView()}
async function cancelPaid(id,a){if(!confirm(`فیش لغو شود؟${a?'\nمبلغ '+fa(a)+' ریال را به مشتری برگردانید (کارت را دستی).':''}`))return;await api('cancel_paid',{id});cart=blank();go('pos')}
V.pos=()=>{if(!S.shift){main.innerHTML=card('شیفت باز نیست',`${inp('oc','موجودی اولیه صندوق (ریال)',0,'text','numeric')}<button class="p wide" id="os">باز کردن شیفت</button>`);$('#os').onclick=async()=>{await api('open_shift',{cash:nv('oc')});go('pos')};return}
 main.innerHTML=(S.low.length?`<div class="card warn">رو به اتمام: ${S.low.map(x=>esc(x.name)).join('، ')}</div>`:'')+`<div id="recent">${recentHtml()}</div>`+
 (S.open.length?card('سفارش‌های باز (تسویه‌نشده)',S.open.map(o=>`<button class="item" data-o="${o.id}"><span><b>${o.no||o.id}</b> ${esc(o.customer||'')}<br><small>${o.items.map(x=>x.qty+' × '+esc(x.name)).join('، ')}</small></span><span>${fa(o.subtotal-o.discount+(o.vat||0))}</span></button>`).join('')):'')+
 `<input id="fq" class="full" type="search" placeholder="جستجوی آیتم" value="${esc(find)}"><div class="chips" id="chips"></div><div id="prods"></div><div class="row seg tools"><button id="om"></button><button id="cm">برداشت / واریز نقد</button></div><div class="card" id="cart"></div>`;
 $('#om').onclick=()=>{outMode=!outMode;drawProds();marks()};$('#cm').onclick=moveBox;
 bindRecent();$$('[data-o]').forEach(b=>b.onclick=()=>openOrder(+b.dataset.o));$('#fq').oninput=e=>{find=e.target.value;drawProds();marks()};drawProds();drawCart()};
let outMode=false;
function moveBox(){$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>نقد صندوق</h3>${inp('mam','مبلغ (ریال)','','text','numeric')}${inp('mtt','علت')}<div class="row seg"><button class="d" id="mout">برداشت</button><button class="p" id="min">واریز</button></div><button class="wide" id="close">بستن</button></div></div>`;
 const run=async type=>{await api('cash_move',{type,amount:nv('mam'),title:val('mtt')});$('#pop').innerHTML='';alert('ثبت شد')};$('#mout').onclick=()=>run('out');$('#min').onclick=()=>run('in');$('#close').onclick=()=>$('#pop').innerHTML=''}
let find='';
const norm=t=>String(t).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/‌/g,' ').trim();
function drawProds(){if($('#om')){$('#om').textContent=outMode?'✓ تمام شد (پایان)':'علامت «تمام شد»';$('#om').classList.toggle('p',outMode)}const cats=[...new Set(S.products.map(p=>p.category))];
 $('#chips').innerHTML=[['top','پرفروش'],...cats.map(c=>[c,c])].map(([v,n])=>`<button class="${v==cat?'on':''}" data-c="${esc(v)}">${esc(n)}</button>`).join('');
 $$('#chips button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;drawProds();marks()});
 let l=cat=='top'?S.top.map(id=>S.products.find(p=>p.id==id)).filter(Boolean):S.products.filter(p=>p.category==cat);if(!l.length)l=S.products;if(norm(find))l=S.products.filter(p=>norm(p.name).includes(norm(find)));
 $('#prods').innerHTML=l.map(p=>`<button class="prod ${p.out?'gone':''}" data-p="${p.id}"><b>${esc(p.name)}</b><small>${p.out?'تمام شد':fa(p.price)}</small></button>`).join('');
 $$('[data-p]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.p,p=S.products.find(x=>x.id==id);if(outMode){await api('toggle_out',{id});p.out=p.out?0:1;drawProds();return marks()}if(p.out)return alert('این آیتم تمام شده است');tap(id)})}
const GROUPS=[['milk','نوع شیر'],['syrup','سیروپ'],['extra','افزودنی']];
const optsFor=p=>S.addons.filter(a=>(p?.opts||[]).includes(a.group));
function tap(id){const p=prod(id);if(!optsFor(p).length&&!p.sizes)return add(String(id),1);
 optBox(p,{ids:[],size:'',note:'',qty:1,max:20,ok:'اضافه کن'},(ids,note,n,size)=>add(keyOf({product_id:id,addons:ids,size},note),n))}
function optBox(p,o,done){const set=new Set(o.ids),box=$('#pop');let note=o.note,qty=o.qty,size=p?.sizes?o.size:'';const list=optsFor(p);
 const draw=()=>{const unit=basePrice(p,size)+[...set].reduce((s,i)=>s+(S.addons.find(a=>a.id==i)?.price||0),0),btn=(a,on,v,name,pr)=>`<button class="opt ${on?'on':''}" ${a}="${v}">${esc(name)}${pr?`<small>+${fa(pr)}</small>`:''}</button>`;
  box.innerHTML=`<div class="modal"><div class="card"><h3>${esc(p?.name||'')}</h3>${p?.sizes?`<div class="sizes">${SIZES.map(([k,n,sc])=>`<button class="opt ${size==k?'on':''}" data-z="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="transform:scale(${sc})"><path d="M6 8h12l-1.5 13h-9zM5 5h14v3H5z"/></svg><b>${n}</b><small>${fa(basePrice(p,k))}</small></button>`).join('')}</div>`:''}${GROUPS.map(([g,t])=>{const l=list.filter(a=>a.group==g);return l.length?`<b>${t}</b><div class="opts">${g=='milk'?btn('data-m',!l.some(a=>set.has(a.id)),0,'معمولی'):''}${l.map(a=>btn(g=='milk'?'data-m':'data-a',set.has(a.id),a.id,a.name,a.price)).join('')}</div>`:''}).join('')}<label>توضیح<input id="pnote" value="${esc(note)}"></label>${o.max>1?`<div class="row nowrap"><span class="sp">تعداد${o.of?' (از '+o.of+')':''}</span><button id="qm">−</button><b id="qv">${qty}</b><button id="qp">+</button></div>`:''}<button class="p wide" id="padd">${o.ok} · ${fa(unit*qty)}</button><button class="wide" id="pno">انصراف</button></div></div>`;
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=+b.dataset.a;set.has(a)?set.delete(a):set.add(a);draw()});
  box.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{list.filter(a=>a.group=='milk').forEach(a=>set.delete(a.id));if(+b.dataset.m)set.add(+b.dataset.m);draw()});
  box.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{size=b.dataset.z;draw()});
  $('#pnote').oninput=e=>note=e.target.value;if(o.max>1){$('#qm').onclick=()=>{if(qty>1){qty--;draw()}};$('#qp').onclick=()=>{if(qty<o.max){qty++;draw()}}}
  $('#padd').onclick=()=>{box.innerHTML='';done([...set],note.trim(),qty,size)};$('#pno').onclick=()=>box.innerHTML=''};draw()}
function add(k,n){cart.items[k]=(cart.items[k]||0)+n;if(cart.items[k]<=0)delete cart.items[k];drawCart()}
// تغییر یک ردیف، برای همه یا چند تا از آن
function editRow(k){const q=cart.items[k],p=prod(k);if(!p)return;const many=q>1;
 optBox(p,{ids:adds(k).map(a=>a.id),size:sizeIn(k),note:noteOf(k),qty:1,max:q,of:many?q:0,ok:'ثبت'},(ids,note,n,size)=>{const nk=keyOf({product_id:p.id,addons:ids,size},note);if(nk==k)return;cart.items[k]-=n;if(!cart.items[k])delete cart.items[k];cart.items[nk]=(cart.items[nk]||0)+n;drawCart()})}
function marks(){const c={};let n=0;Object.entries(cart.items).forEach(([k,q])=>{const i=parseInt(k);c[i]=(c[i]||0)+q;n+=q});$$('[data-p]').forEach(b=>b.dataset.n=c[b.dataset.p]||'');
 const f=$('#fab');f.hidden=!n;f.textContent=`مشاهده سفارش (${n}) · ${fa(total())} ریال`;f.onclick=()=>$('#cart').scrollIntoView({behavior:'smooth'})}
new IntersectionObserver(e=>{const f=$('#fab');f.style.visibility=e[0].isIntersecting?'hidden':''}).observe($('#navspace'));
function drawCart(){const m=isMgr(),has=Object.keys(cart.items).length;draft(cart);
 $('#cart').innerHTML=`<h3>${cart.id?'سفارش باز':'سفارش جدید'}</h3><div class="row nowrap">${cart.customer_id?`<button class="sp" id="pc">${esc(cart.customer)}</button><button id="nc">✕</button>`:'<input id="cq" placeholder="4 رقم آخر موبایل یا اسم"><button id="pc">مشتری جدید</button>'}</div><div id="cres"></div><div id="pick"></div><div id="cred"></div>
 ${Object.entries(cart.items).map(([k,q])=>`<div class="row nowrap"><span class="sp">${esc(label(k))}<br><small>${fa(price(k)*q)}</small>${noteOf(k)?`<br><small class="inote">◂ ${esc(noteOf(k))}</small>`:''}</span><button data-n="${esc(k)}">✎</button><button data-k="${esc(k)}" data-d="-1">−</button><b>${q}</b><button data-k="${esc(k)}" data-d="1">+</button></div>`).join('')||'<small>روی آیتم‌ها بزنید</small>'}
 ${has?`<button class="wide" id="cbtn">خرج از اعتبار</button><details id="dbox" ${discOpen?'open':''}><summary>تخفیف${discountNow()?' · '+fa(discountNow()):''}</summary>${m?inp('pct','درصد تخفیف (0 تا 100)',cart.pct||'','text','decimal'):`<div class="row nowrap"><input id="code" inputmode="numeric" placeholder="کد تخفیف از مدیر" value="${esc(cart.code)}"><button id="cok">اعمال</button></div>${cart.pct?`<small>تخفیف ${cart.pct}٪ اعمال شده</small>`:''}`}</details>
 <label class="chk"><input type="checkbox" id="vat" ${cart.vat?'checked':''}> مالیات بر ارزش افزوده 10٪ ${cart.vat?'('+fa(vatOf())+')':''}</label>${inp('note','توضیحات کل فاکتور',cart.note)}<div id="sum"></div>
 <div class="row seg"><button class="p" id="qc">کارت</button><button class="p" id="qn">نقد</button></div><div class="row seg"><button id="mix">ترکیبی (نقد و کارت)</button><button id="hold">نگه دار</button></div><div class="row seg"><button id="split">دنگی</button><button id="debt">نسیه</button></div><button class="wide" id="clr">${cart.id?'لغو سفارش':'پاک کردن'}</button>`:''}`;
 $('#pc').onclick=()=>picker($('#pick'),'مشتری',c=>{cart.customer_id=c.id;cart.customer=c.name;cart.mobile=c.mobile;drawCart()},{withRef:true});
 if($('#cq'))$('#cq').oninput=async()=>{const q=val('cq'),num=/^\d+$/.test(q);if(q.length<2||(num&&q.length<4)){$('#cres').innerHTML='';return}const l=(await api('customers',{q:num?'':q})).filter(c=>!num||(q.length==4?c.mobile.endsWith(q):c.mobile.includes(q))).slice(0,4);if(val('cq')!=q||!$('#cres'))return;
  $('#cres').innerHTML=l.map((c,i)=>`<button class="item" data-c="${i}"><span>${esc(c.name)} <small>${esc(c.mobile)}</small></span><small>اعتبار ${fa(c.credit)}</small></button>`).join('')||'<small>پیدا نشد</small>';$$('#cres [data-c]').forEach(b=>b.onclick=()=>{const c=l[b.dataset.c];cart.customer_id=c.id;cart.customer=c.name;cart.mobile=c.mobile;drawCart()})};
 if($('#nc'))$('#nc').onclick=()=>{cart.customer_id=null;cart.customer=cart.mobile='';drawCart()};
 $$('#cart [data-n]').forEach(b=>b.onclick=()=>editRow(b.dataset.n));
 $$('#cart [data-k]').forEach(b=>b.onclick=()=>add(b.dataset.k,+b.dataset.d));
 if(has){$('#dbox').ontoggle=e=>discOpen=e.target.open;
  if(m)$('#pct').onchange=()=>{cart.pct=Math.min(100,Math.max(0,nv('pct')));cart.code='';if(cart.pct)cart.useCredit=false;drawCart()};
  else $('#cok').onclick=async()=>{cart.code=val('code');if(!cart.code)return;try{await save()}catch{cart.code='';return}const i=await api('invoice',{id:cart.id});cart.pct=i.pct;if(cart.pct)cart.useCredit=false;drawCart()};
  $('#split').onclick=split;$('#debt').onclick=debt;
  $('#vat').onchange=e=>{cart.vat=e.target.checked;drawCart()};$('#note').oninput=e=>cart.note=e.target.value;
  $('#qc').onclick=()=>quick('card');$('#qn').onclick=()=>quick('cash');$('#mix').onclick=mix;
  $('#hold').onclick=async()=>{await save();cart=blank();go('pos')};
  $('#clr').onclick=async()=>{if(!confirm('سفارش پاک شود؟'))return;if(cart.id)await api('cancel',{id:cart.id});cart=blank();go('pos')}}
 marks();fill()}
async function fill(){const id=cart.customer_id,c=id?await api('customer',{id}):null;if(cart.customer_id!=id||!$('#cred'))return;
 const max=c?maxCredit(c):0,use=cart.useCredit?max:0;
 $('#cred').innerHTML=c?`${c.bday?'<div class="warn">🎂 تولد مشتری است! فیش تولد چاپ می‌شود.</div>':''}<div class="credit">معرف: <b>${esc(c.referrer||'ندارد')}</b><br>اعتبار: <b>${fa(c.credit)}</b> ریال${max?`<br>حداکثر قابل استفاده در این فاکتور: <b>${fa(max)}</b>`:''}${c.usual.length?'<button class="wide" id="again">تکرار سفارش قبلی</button>':''}</div>`:'';
 if($('#again'))$('#again').onclick=()=>{c.usual.forEach(x=>{if(!S.products.some(p=>p.id==x.product_id))return;const k=keyOf({product_id:x.product_id,note:x.note,size:x.size,addons:(x.addons||[]).filter(a=>S.addons.some(z=>z.id==a))});cart.items[k]=(cart.items[k]||0)+x.qty});drawCart()};
 if($('#cbtn')){$('#cbtn').textContent=use?`✓ از اعتبار: ${fa(use)} ریال`:'خرج از اعتبار';$('#cbtn').onclick=()=>creditBox(c,max)}
 if($('#sum'))$('#sum').innerHTML=kv('جمع',fa(subtotal()))+(discountNow()?kv('تخفیف','−'+fa(discountNow())):'')+(cart.vat?kv('مالیات',fa(vatOf())):'')+(use?kv('از اعتبار','−'+fa(use)):'')+kv('قابل پرداخت',fa(total()-use)+' ریال',1)}
const maxCredit=c=>Math.max(0,Math.min(c.credit,Math.floor((subtotal()+(cart.vat?Math.round(subtotal()*0.1):0))/2)));
function creditBox(c,max){$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>خرج از اعتبار</h3>${!c?'<small>اول مشتری را انتخاب کنید.</small>':!max?'<small>این مشتری اعتبار قابل استفاده ندارد.</small>':`${kv('اعتبار مشتری',fa(c.credit))}<button class="p wide" id="cuse">استفاده از ${fa(max)} ریال</button><small>حداکثر نصف فاکتور.${cart.pct?' با انتخاب اعتبار، تخفیف برداشته می‌شود.':''}</small><button class="wide" id="cnot">استفاده نشود</button>`}<button class="wide" id="close">بستن</button></div></div>`;
 $('#close').onclick=()=>$('#pop').innerHTML='';if($('#cuse'))$('#cuse').onclick=()=>{cart.useCredit=true;cart.pct=0;cart.code='';$('#pop').innerHTML='';drawCart()};if($('#cnot'))$('#cnot').onclick=()=>{cart.useCredit=false;$('#pop').innerHTML='';drawCart()}}
async function save(){const r=await api('save_invoice',{nodisc:cart.useCredit&&!cart.pct,id:cart.id,customer_id:cart.customer_id,items:lines(),pct:cart.pct,code:cart.code,vat:cart.vat,note:cart.note});cart.id=r.id;return r.id}
async function load(id){const i=await api('invoice',{id});cart={...blank(),id,customer_id:i.customer_id,customer:i.customer,mobile:i.mobile,pct:i.pct||0,vat:!!i.vat,note:i.note||'',prev:i.prev||0};i.items.forEach(x=>{const k=keyOf(x);cart.items[k]=(cart.items[k]||0)+x.qty});drawCart();$('#cart').scrollIntoView()}
async function amounts(){const id=await save(),t=total(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,credit=c&&cart.useCredit&&!cart.pct?Math.max(0,Math.min(c.credit,Math.floor(t/2))):0;return{id,credit,due:t-credit}}
const diff=due=>cart.prev?`\nقبلاً ${fa(cart.prev)} دریافت شده؛ ${due>=cart.prev?'تفاوت را بگیرید':'برگردانید'}: ${fa(Math.abs(due-cart.prev))}`:'';
function payAsk(title,body,onOk,okText='پرداخت شد'){$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${title}</h3>${body}<div id="fail"></div><button class="p wide" id="ok">${okText}</button><button class="d wide" id="bad">تراکنش ناموفق</button><button class="wide" id="no">بازگشت</button></div></div>`;
 $('#no').onclick=()=>$('#pop').innerHTML='';$('#bad').onclick=()=>{snd('err');$('#fail').innerHTML='<div class="net neg"><span>پرداخت نشد! دوباره امتحان کنید.</span></div>'};
 let busy=false;$('#ok').onclick=async()=>{if(busy)return;busy=true;ac();try{await onOk();snd('ok')}finally{busy=false}}}
async function quick(m){const{id,credit,due}=await amounts();payAsk(m=='card'?'روی پوز بزنید':'نقد بگیرید',`<div class="big center">${fa(due)}</div><p class="center">ریال${credit?`<br>${fa(credit)} از اعتبار کم می‌شود`:''}${diff(due).replace('\n','<br>')}</p>`,async()=>{await api('pay',{id,credit,cash:m=='cash'?due:0,card:m=='card'?due:0});$('#pop').innerHTML='';cart=blank();await done(id)})}
async function mix(){const{id,credit,due}=await amounts();$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>پرداخت ترکیبی</h3>${kv('قابل پرداخت',fa(due),1)}${inp('cash','مبلغ نقدی','','text','numeric')}<h3 id="rest"></h3><div id="fail"></div><button class="p wide" id="ok">پرداخت شد</button><button class="d wide" id="bad">تراکنش ناموفق</button><button class="wide" id="no">بازگشت</button></div></div>`;
 $('#bad').onclick=()=>{snd('err');$('#fail').innerHTML='<div class="net neg"><span>پرداخت نشد! دوباره امتحان کنید.</span></div>'};
 const upd=()=>$('#rest').textContent='روی پوز بزنید: '+fa(due-nv('cash'));$('#cash').oninput=upd;upd();$('#no').onclick=()=>$('#pop').innerHTML='';
 $('#ok').onclick=async()=>{const cash=nv('cash');if(cash>due)return alert('مبلغ نقدی بیشتر از فاکتور است');ac();await api('pay',{id,credit,cash,card:due-cash});snd('ok');$('#pop').innerHTML='';cart=blank();await done(id)}}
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
  ${sh.map((a,i)=>`<div class="box">${kv('نفر '+(i+1),fa(a),1)}${!a?'':P.paid[i]?`<div class="row"><span class="sp">✓ ${P.paid[i]=='cash'?'نقد':'کارت'} دریافت شد</span><button data-undo="${i}">برگشت</button></div>`:`<div class="row seg"><button data-pay="${i}" data-w="card">با کارت داد</button><button data-pay="${i}" data-w="cash">نقد داد</button><button class="d" data-bad>ناموفق</button></div>`}</div>`).join('')}
  <button class="p wide" id="fin" ${ready?'':'disabled style="opacity:.4"'}>ثبت نهایی</button><button class="wide" id="sno">بستن</button></div></div>`;
  if(!locked){$('#meq').onclick=()=>{P.mode='eq';draw()};$('#mit').onclick=()=>{P.mode='it';draw()};$('#nm').onclick=()=>{if(P.n>2){P.n--;P.units.forEach(u=>u.who=Math.min(u.who,P.n-1));draw()}};$('#np').onclick=()=>{if(P.n<20){P.n++;draw()}};$$('[data-u]').forEach(s=>s.onchange=()=>{P.units[s.dataset.u].who=+s.value;draw()})}
  $$('[data-bad]').forEach(b=>b.onclick=()=>snd('err'));$$('[data-pay]').forEach(b=>b.onclick=()=>{snd('ok');P.paid[b.dataset.pay]=b.dataset.w;draw()});$$('[data-undo]').forEach(b=>b.onclick=()=>{delete P.paid[b.dataset.undo];draw()});
  $('#sno').onclick=()=>{if(locked&&!confirm('دنگ‌های دریافت‌شده هنوز ثبت نهایی نشده. بسته شود؟'))return;$('#pop').innerHTML=''};
  $('#fin').onclick=async()=>{const sp=sh.map((a,i)=>({name:'نفر '+(i+1),amount:a,method:P.paid[i]})).filter(x=>x.amount),m=w=>sp.filter(x=>x.method==w).reduce((s,x)=>s+x.amount,0);await api('pay',{id,credit,cash:m('cash'),card:m('card'),split:sp});parts=null;$('#pop').innerHTML='';cart=blank();await done(id)}};draw()}
async function done(id){draft();S=await api('state');$('#fab').hidden=true;const i=await api('invoice',{id}),msg=await api('invoice_sms',{id});
 const invite=i.mobile&&`${i.customer} عزیز، ممنون از خریدت! دوستت را معرفی کن؛ 5٪ هر خریدش اعتبار خرید تو می‌شود (مهلت استفاده هر اعتبار 30 روز).`;
 const isDebt=i.status=='debt';main.innerHTML=`<div class="card center"><h3>${isDebt?'در بدهکارها ثبت شد ✓':'پرداخت شد ✓'}</h3><small>شماره سفارش</small><div class="big">${i.no||i.id}</div><p>${esc(i.customer||'')}</p>
 <button class="p wide" id="pn">چاپ و سفارش بعدی</button><button class="wide" id="pr">انتخاب فیش و پیش‌نمایش</button>${invite&&!isDebt?`<a class="btn" href="${smsLink(i.mobile,invite)}">پیامک دعوت به مشتری</a>`:''}${msg?`<a class="btn" id="ref" href="${smsLink(msg.mobile,msg.text)}">خبر اعتبار به معرف</a>`:''}
 <div class="row seg"><button id="ed">اصلاح فیش</button><button class="d" id="cx">لغو فیش</button></div><small>تا 15 دقیقه قابل تغییر است، بعد وارد فاکتورها و گزارش می‌شود.</small><button class="wide" id="nx">سفارش بعدی بدون چاپ</button></div>`;
 $('#pr').onclick=()=>tickets(id);$('#nx').onclick=()=>go('pos');$('#ed').onclick=()=>editPaid(id);$('#cx').onclick=()=>cancelPaid(id,i.cash+i.card);
 if($('#ref'))$('#ref').onclick=()=>setTimeout(()=>api('sms_done',{id:msg.id}),800);scrollTo(0,0);const t=await makeTickets(id),w=want(),files=[t.a&&w.c?t.a.file('receipt.png'):null,w.k?t.k.file('kitchen.png'):null].filter(Boolean);
 $('#pn').onclick=()=>{if(!files.length)return go('pos');share(files);go('pos')}}
async function makeTickets(id){await loadFont(FR);const i=await api('invoice',{id}),debt=i.status=='debt',c=!debt&&i.customer_id?await api('customer',{id:i.customer_id}):null;return{i,a:debt?null:receipt(i,S.receipt,S.cafe,i.credit_left??c?.credit,themeFor(i,S.occasion)),k:kitchen(i,S.receipt)}}

// ---------- فیش (تصویر) ----------
const IP={cup:'M5 9h11v5a5 5 0 01-11 0zM16 10h2a2.5 2.5 0 010 5h-2M8 2v4M12 2v4M4 22h14',ig:'M8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5zM16 12a4 4 0 11-8 0 4 4 0 018 0zM17.5 6.5h.01',ph:'M5 3h4l2 5-3 2a12 12 0 006 6l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 5a2 2 0 012-2z'};
const RD={design:1,width:80,size:'normal',ksize:'normal'};
const RF=[['logo','نام و نشان کافه'],['no','شماره سفارش'],['customer','نام مشتری'],['date','تاریخ و ساعت'],['note','توضیحات فاکتور'],['credit','اعتبار باقی‌مانده مشتری']];
// رسم فیش: هر بخش یک تابع رسم با ارتفاع مشخص است
// [نام، قاب، سرآیند، خط جداکننده، نقش، جمع قاب‌دار]
const DS={1:['ساده',0,'plain','',0,0],2:['دو خط گرد',1,'box','dash',0,1],3:['مُهر گرد',0,'stamp','dash',0,0],4:['مینیمال',0,'plain','dot',0,0],5:['رسمی',0,'box','double',0,1],6:['دانه قهوه',0,'plain','wave','bean',0],
7:['قاب ضخیم',2,'plain','',0,1],8:['قاب ظریف',3,'box','dot','bean',0],9:['خط‌چین',4,'plain','dash',0,1],10:['نقطه‌چین',5,'box','dot',0,0],11:['دو مربع',6,'plain','double',0,1],12:['ضخیم و نازک',7,'stamp','double',0,0],
13:['گوشه‌دار',8,'box','dash','star',0],14:['هلالی',9,'plain','wave','flower',0],15:['دندانه‌دار',10,'box','dash',0,1],16:['موج',11,'plain','wave','leaf',0],17:['گوشه‌بریده',12,'stamp','',0,1],18:['مهره‌ای',13,'plain','dot','heart',0],19:['بلیت',14,'box','dash',0,1],20:['گلدار',15,'plain','dash','flower',0]};
function drawFrame(x,f,W,H){const path=pts=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.stroke()},rr=(m,r,w)=>{x.lineWidth=w;x.beginPath();x.roundRect(m,m,W-2*m,H-2*m,r);x.stroke()},dot=(cx,cy,r)=>{x.beginPath();x.arc(cx,cy,r,0,7);x.fill()};
 const edge=(m,step,fn)=>{const nx=Math.round((W-2*m)/step),ny=Math.round((H-2*m)/step);for(let i=0;i<nx;i++){const a=m+(W-2*m)*i/nx,b=m+(W-2*m)*(i+1)/nx;fn(a,m,b,m,0,-1);fn(a,H-m,b,H-m,0,1)}for(let i=0;i<ny;i++){const a=m+(H-2*m)*i/ny,b=m+(H-2*m)*(i+1)/ny;fn(m,a,m,b,-1,0);fn(W-m,a,W-m,b,1,0)}};
 x.save();x.lineWidth=2.5;
 if(f==1){rr(5,18,3);rr(12,12,1.5)}if(f==2)rr(7,10,7);if(f==3)rr(9,6,1.5);
 if(f==4){x.setLineDash([14,9]);rr(8,14,3)}if(f==5){x.lineCap='round';x.setLineDash([0,11]);rr(9,14,5)}
 if(f==6){x.lineWidth=2.5;x.strokeRect(5,5,W-10,H-10);x.strokeRect(13,13,W-26,H-26)}if(f==7){x.lineWidth=6;x.strokeRect(6,6,W-12,H-12);x.lineWidth=1.5;x.strokeRect(15,15,W-30,H-30)}
 if(f==8){x.lineWidth=1;x.strokeRect(12,12,W-24,H-24);x.lineWidth=6;for(const [cx,cy,dx,dy] of [[6,6,1,1],[W-6,6,-1,1],[6,H-6,1,-1],[W-6,H-6,-1,-1]]){x.beginPath();x.moveTo(cx+38*dx,cy);x.lineTo(cx,cy);x.lineTo(cx,cy+38*dy);x.stroke()}}
 if(f==9)edge(14,22,(a,b,c,d,ox,oy)=>{const r=Math.hypot(c-a,d-b)/2,t=Math.atan2(oy,ox);x.beginPath();x.arc((a+c)/2,(b+d)/2,r,t-Math.PI/2,t+Math.PI/2);x.stroke()});
 if(f==10||f==11)edge(12,f==10?16:28,(a,b,c,d,ox,oy)=>{x.beginPath();x.moveTo(a,b);const mx=(a+c)/2+ox*8,my=(b+d)/2+oy*8;f==10?(x.lineTo(mx,my),x.lineTo(c,d)):x.quadraticCurveTo(mx,my,c,d);x.stroke()});
 if(f==12){for(const m of[6,13]){const k=26-m/2;x.lineWidth=m==6?3:1.5;path([[m+k,m],[W-m-k,m],[W-m,m+k],[W-m,H-m-k],[W-m-k,H-m],[m+k,H-m],[m,H-m-k],[m,m+k]])}}
 if(f==13)edge(11,19,(a,b)=>dot(a,b,4));
 if(f==14){x.lineWidth=2.5;x.strokeRect(9,9,W-18,H-18);for(let y=H*.18;y<H;y+=H*.64)for(const cx of[9,W-9]){x.fillStyle='#fff';dot(cx,y,11);x.fillStyle='#000';x.beginPath();x.arc(cx,y,11,0,7);x.stroke()}}
 if(f==15){rr(14,20,2);for(const [cx,cy] of [[15,15],[W-15,15],[15,H-15],[W-15,H-15]]){x.fillStyle='#fff';dot(cx,cy,14);x.fillStyle='#000';for(let i=0;i<6;i++)dot(cx+8*Math.cos(i*1.047),cy+8*Math.sin(i*1.047),4);x.fillStyle='#fff';dot(cx,cy,3);x.fillStyle='#000'}}
 x.restore()}
function sheet(width,size,frame){const W=width==58?384:576,k={compact:.86,normal:1,large:1.2}[size]||1,lh=size=='compact'?1.32:1.6,pad=frame?30:14,ops=[],probe=document.createElement('canvas').getContext('2d');
 const fs=n=>Math.max(19,Math.round(n*k*(W==384?.92:1))),font=(n,b)=>`${b?'bold ':''}${n}px ${FR?`"${FR}",`:''}Vazirmatn,Tahoma,sans-serif`,inner=W-pad*2;
 const wrap=(t,n,b,max)=>{probe.font=font(n,b);const out=[];let cur='';for(const w of String(t).split(' ')){const x=cur?cur+' '+w:w;if(cur&&probe.measureText(x).width>max){out.push(cur);cur=w}else cur=x}out.push(cur);return out};
 const push=(h,f)=>ops.push({h,f});
 const text=(t,n=24,o={})=>{n=fs(n);probe.font=font(n,o.b);const vw=o.v?probe.measureText(o.v).width+14:0;wrap(t,n,o.b,inner-vw-(o.indent||0)).forEach((l,i)=>push(n*lh,(x,y)=>{x.font=font(n,o.b);const b=y+n*lh*.72;x.textAlign=o.c?'center':'right';x.fillText(l,o.c?W/2:W-pad-(o.indent||0),b,inner);if(o.v&&!i){x.textAlign='left';x.fillText(o.v,pad,b)}}))};
 const line=style=>push(size=='compact'?12:20,(x,y)=>{const m=y+(size=='compact'?6:10);x.setLineDash(style=='dash'?[9,7]:style=='dot'?[0,9]:[]);x.lineCap=style=='dot'?'round':'butt';x.lineWidth=style=='dot'?4:2;x.beginPath();x.moveTo(pad,m);if(style=='wave')for(let a=pad;a<W-pad-6;a+=16){x.quadraticCurveTo(a+4,m-6,a+8,m);x.quadraticCurveTo(a+12,m+6,a+16,m)}else x.lineTo(W-pad,m);x.stroke();x.lineCap='butt';if(style=='double'){x.beginPath();x.moveTo(pad,m+6);x.lineTo(W-pad,m+6);x.stroke()}x.setLineDash([])});
 const icon=(x,d,cx,cy,s)=>{x.save();x.translate(cx-s/2,cy-s/2);x.scale(s/24,s/24);x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(d));x.restore()};
 const logo=n=>push(n+8,(x,y)=>icon(x,IP.cup,W/2,y+n/2,n));
 const boxed=(label,v,n)=>{n=fs(n);const h=Math.round(n*(size=='compact'?1.6:2));push(h+8,(x,y)=>{x.lineWidth=2.5;x.beginPath();x.roundRect(pad,y+2,inner,h,12);x.stroke();x.font=font(n,1);x.textAlign='right';x.fillText(label,W-pad-12,y+h*.68);x.textAlign='left';x.fillText(v,pad+12,y+h*.68)})};
 const contact=(d,t)=>{const n=fs(22);push(n*lh,(x,y)=>{x.font=font(n);x.direction='ltr';x.textAlign='left';const w=x.measureText(t).width,x0=(W-w-n-10)/2;icon(x,d,x0+n/2,y+n*.75,n);x.fillText(t,x0+n+10,y+n*1.05,inner-n-10);x.direction='rtl'})};
 const render=()=>{const cv=document.createElement('canvas'),x=cv.getContext('2d'),top=frame?32:14;cv.width=W;cv.height=Math.ceil(ops.reduce((h,o)=>h+o.h,0))+top*2;x.fillStyle='#fff';x.fillRect(0,0,W,cv.height);x.fillStyle=x.strokeStyle='#000';x.direction='rtl';
  let y=top;for(const o of ops){o.f(x,y);y+=o.h}if(frame)drawFrame(x,frame,W,cv.height);
  const url=cv.toDataURL('image/png'),bin=atob(url.split(',')[1]);return{url,height:cv.height,file:n=>new File([Uint8Array.from(bin,c=>c.charCodeAt(0))],n,{type:'image/png'})}};
 const band=k=>{const n=size=='compact'?26:36;push(n+12,(x,y)=>{for(let j=0;j<7;j++){const cx=pad+n/2+j*(inner-n)/6;if(j%2){x.beginPath();x.arc(cx,y+6+n/2,3.5,0,7);x.fill()}else icon(x,TH_ICON[k],cx,y+6+n/2,n)}})};
 return{W,fs,pad,lh,push,text,line,logo,boxed,contact,icon,font,band,render}}
function receipt(i,r,cafe,credit,th){r={...RD,...r};const on=k=>r[k]!==false,D=DS[+r.design]||DS[1],[,frame,head,sep,deco,tbox]=D,cmp=r.size=='compact',s=sheet(r.width,r.size,frame),no=String(i.no||i.id);
 if(head=='stamp'){const h=cmp?92:s.fs(104);s.push(h+10,(x,y)=>{if(on('no')){x.lineWidth=3;x.setLineDash([8,6]);x.beginPath();x.arc(s.pad+h/2+2,y+h/2+2,h/2,0,7);x.stroke();x.setLineDash([]);x.textAlign='center';x.font=s.font(Math.max(19,Math.round(h*.18)),1);x.fillText('سفارش',s.pad+h/2+2,y+h*.32);x.font=s.font(Math.round(h*.42),1);x.fillText(no,s.pad+h/2+2,y+h*.76)}
   if(on('logo')){x.textAlign='right';x.font=s.font(s.fs(cmp?30:36),1);x.fillText(cafe||'',s.W-s.pad,y+h*(cmp?.62:.82),s.W-s.pad*2-h-14);if(!cmp)s.icon(x,IP.cup,s.W-s.pad-24,y+h*.3,44)}})}
 else{if(on('logo')){if(!cmp)s.logo(52);if(cafe)s.text(cafe,cmp?28:40,{c:1,b:1})}if(+r.design==2&&!cmp)s.text('✦  ✦  ✦',18,{c:1})}
 if(deco&&!cmp&&!th)s.band(deco);
 if(th){s.band(th.icon);s.text(th.title,cmp?28:36,{c:1,b:1});if(!cmp)s.text(th.wish,21,{c:1});s.line('dash')}
 if(r.header)s.text(r.header,22,{c:1});
 if(head!='stamp'&&on('no')){if(head=='box')s.boxed('سفارش',no,cmp?28:36);else if(cmp)s.text('سفارش '+no,32,{c:1,b:1});else{s.text('شماره سفارش',20,{c:1});s.text(no,70,{c:1,b:1})}}
 if(on('customer')&&i.customer)s.text('مشتری: '+i.customer,22);if(on('date'))s.text('تاریخ: '+date(i.paid||i.debt_at),21);
 s.line(sep);
 i.items.forEach(x=>{s.text(`${x.qty} × ${x.name}`,24,{v:fa(x.qty*x.price)});if(x.note)s.text('◂ '+x.note,20,{indent:20})});
 s.line(sep);
 if(i.discount||i.vat||i.credit_used){s.text('جمع',22,{v:fa(i.subtotal)});if(i.discount)s.text('تخفیف'+(i.pct?` ${i.pct}٪`:''),22,{v:fa(i.discount)});if(i.vat)s.text('مالیات 10٪',22,{v:fa(i.vat)});if(i.credit_used)s.text('از اعتبار',22,{v:fa(i.credit_used)})}
 if(tbox)s.boxed('پرداختی (ریال)',fa(i.cash+i.card),28);else{s.text('پرداختی (ریال)',29,{v:fa(i.cash+i.card),b:1});if(head=='stamp')s.line('double')}
 (i.split||[]).forEach(p=>s.text(`${p.name} (${p.method=='cash'?'نقد':'کارت'})`,20,{v:fa(p.amount)}));
 if(credit!=null&&on('credit'))s.text('اعتبار باقی‌مانده',20,{v:fa(credit)});if(on('note')&&i.note)s.text('توضیحات: '+i.note,22);
 const foot=String(r.footer||'').split('\n').filter(x=>x.trim());
 if(r.instagram||r.phone||r.address||foot.length)s.line(sep);
 if(r.instagram)s.contact(IP.ig,r.instagram);if(r.phone)s.contact(IP.ph,r.phone);if(r.address)s.text(r.address,20,{c:1});if(foot.length)s.text(foot[(i.no||i.id)%foot.length],22,{c:1});
 if(th)s.band(th.icon);else if(deco&&!cmp)s.band(deco);if(+r.design==2&&!cmp)s.text('✦  نوش جان  ✦',20,{c:1});
 return s.render()}
function kitchen(i,r){r={...RD,...r};const s=sheet(r.width,r.ksize,false),cmp=r.ksize=='compact';
 s.text('آشپزخانه / بار',cmp?22:30,{c:1,b:1});s.text(String(i.no||i.id),cmp?44:72,{c:1,b:1});if(i.customer)s.text(i.customer,26,{c:1});s.text(date(i.paid||i.debt_at),20,{c:1});s.line();
 i.items.forEach(x=>{s.text(`${x.qty} × ${x.name}`,32,{b:1});if(x.note)s.text('◂ '+x.note,28,{indent:24})});if(i.note){s.line();s.text('توضیحات: '+i.note,28,{b:1})}return s.render()}
function share(f){const l=[f].flat();if(navigator.canShare?.({files:l}))return navigator.share({files:l}).catch(()=>{});l.forEach(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()})}
const want=()=>{try{return{c:true,k:true,...JSON.parse(localStorage.getItem('tk'))}}catch{return{c:true,k:true}}};
async function tickets(id){const i=await api('invoice',{id});if(!['paid','refunded','debt'].includes(i.status))return alert('تا تسویه نشود فیش چاپ نمی‌شود');
 const{a,k}=await makeTickets(id),fr=a?.file('receipt.png'),fk=k.file('kitchen.png'),w=want();
 $('#pop').innerHTML=`<div class="modal"><div class="card">${a?`<label class="chk"><input type="checkbox" id="tc" ${w.c?'checked':''}> فیش مشتری</label>`:'<div class="warn">نسیه است؛ فیش مشتری بعد از تسویه چاپ می‌شود.</div>'}<label class="chk"><input type="checkbox" id="tk" ${w.k?'checked':''}> فیش آشپزخانه</label><button class="p wide" id="sp">چاپ</button><button class="wide" id="close">بستن</button>${a?`<img src="${a.url}" class="ticket" id="ic">`:''}<img src="${k.url}" class="ticket" id="ik"></div></div>`;
 const sync=()=>{const x={c:a?$('#tc').checked:w.c,k:$('#tk').checked};try{localStorage.setItem('tk',JSON.stringify(x))}catch{}if(a)$('#ic').hidden=!x.c;$('#ik').hidden=!x.k;const on=(a&&x.c)||x.k;$('#sp').disabled=!on;$('#sp').style.opacity=on?1:.4};
 $$('#pop input[type=checkbox]').forEach(e=>e.onchange=sync);sync();
 $('#sp').onclick=()=>share([a&&$('#tc').checked?fr:null,$('#tk').checked?fk:null].filter(Boolean));$('#close').onclick=()=>$('#pop').innerHTML=''}
V.design=async()=>{const st=await api('settings'),r={...RD,...st.receipt};
 main.innerHTML=card('شکل فیش',`<input type="hidden" id="design" value="${r.design}"><b>طرح فیش (لمس کنید)</b><small> 15 قاب‌دار و 5 بدون قاب</small><div id="gal"></div><label>عرض کاغذ<select id="width">${opt([[80,'8 سانت'],[58,'5.8 سانت']],r.width)}</select></label><label>اندازه فیش مشتری<select id="size">${opt([['compact','فشرده (کم‌مصرف)'],['normal','معمولی'],['large','بزرگ']],r.size)}</select></label><label>اندازه فیش آشپزخانه<select id="ksize">${opt([['compact','فشرده'],['normal','معمولی'],['large','بزرگ']],r.ksize)}</select></label>`)+
 card('فیش مناسبتی',occHtml(st.occasion))+
 card('پیش‌نمایش','<label>پیش‌نمایش مناسبت<select id="pv"><option value="">بدون مناسبت</option>'+opt(Object.entries(TH).map(([k,v])=>[k,v.name]))+'</select></label><small id="plen"></small><img id="p1" class="ticket"><img id="p2" class="ticket">')+
 card('محتوای فیش',RF.map(([k,n])=>`<label class="chk"><input type="checkbox" data-f="${k}" ${r[k]!==false?'checked':''}> ${n}</label>`).join('')+inp('sc','نام کافه',st.cafe)+inp('r_header','متن بالای فیش',r.header)+inp('r_instagram','اینستاگرام',r.instagram)+inp('r_phone','شماره کافه',r.phone)+inp('r_address','آدرس',r.address)+`<label>متن تبلیغاتی پایین فیش (هر خط یکی؛ نوبتی چاپ می‌شود)<textarea id="r_footer" rows="3">${esc(r.footer)}</textarea></label>`)+'<button class="p wide" id="rsv">ذخیره</button>';
 const read=()=>{const x={design:+val('design'),width:+val('width'),size:val('size'),ksize:val('ksize')};$$('[data-f]').forEach(c=>x[c.dataset.f]=c.checked);['header','instagram','phone','address','footer'].forEach(k=>x[k]=$('#r_'+k).value.trim());return x};
 const sample={id:1,no:24,customer:'مریم',paid:Date.now()/1000,items:[{name:'لته کلاسیک',qty:1,price:3000000,note:'داغ‌تر باشد'},{name:'دبل اسپرسو',qty:2,price:2100000}],subtotal:7200000,discount:720000,pct:10,cash:0,card:6480000,note:''};
 const prev=()=>{const x=read(),a=receipt(sample,x,$('#sc').value,0,TH[val('pv')]),k=kitchen(sample,x);$('#p1').src=a.url;$('#p2').src=k.url;$('#p1').style.width=$('#p2').style.width=x.width==58?'70%':'100%';$('#plen').textContent=`طول تقریبی فیش مشتری: ${Math.round(a.height/8/10*10)/10} سانت`};
 const gal=async()=>{await loadFont(FR);if(!$('#gal'))return;const mini={id:1,no:24,paid:Date.now()/1000,items:[{name:'لته',qty:1,price:3000000},{name:'اسپرسو',qty:2,price:2100000}],subtotal:7200000,discount:0,cash:7200000,card:0};
  $('#gal').innerHTML=[true,false].map(fr=>`<small>${fr?'قاب‌دار':'بدون قاب'}</small><div class="gal">${Object.entries(DS).filter(([,d])=>!!d[1]==fr).map(([k,d])=>`<button data-ds="${k}" class="${k==val('design')?'on':''}"><img src="${receipt(mini,{design:+k,width:58},$('#sc').value||'کافه').url}" alt=""><small>${d[0]}</small></button>`).join('')}</div>`).join('');
  $$('[data-ds]').forEach(b=>b.onclick=()=>{$('#design').value=b.dataset.ds;$$('[data-ds]').forEach(z=>z.classList.toggle('on',z==b));prev()})};gal();
 $$('#main select,#main input,#main textarea').forEach(e=>e.oninput=e.onchange=prev);prev();
 $('#rsv').onclick=async()=>{await api('settings',{cafe:$('#sc').value,receipt:read(),occasion:occRead()});S=await api('state');alert('ذخیره شد')}};

V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>{const w=Math.floor((Date.now()/1000-o.created)/60);return card(`سفارش ${o.no||o.id} ${esc(o.customer||'')}`,`<div class="${w>=10?'red':''}">⏱ ${w} دقیقه انتظار</div>${o.items.map(i=>`<div>${i.qty} × ${esc(i.name)}</div>`).join('')}${o.note?`<div class="warn">${esc(o.note)}</div>`:''}<button class="p wide" data-b="${o.id}">آماده شد</button>`)}).join('')||card('','سفارشی در صف نیست');
 $$('[data-b]').forEach(b=>b.onclick=async()=>{await api('bar_done',{id:+b.dataset.b});V.bar()})};
setInterval(async()=>{if(tab=='bar')V.bar();if(tab=='pos'&&$('#recent')){S.recent=(await api('state')).recent;if($('#recent')){$('#recent').innerHTML=recentHtml();bindRecent()}}},15000);

V.shift=async()=>{const l=await api('shifts');main.innerHTML=(S.shift?card('بستن شیفت',`${inp('cash','نقد شمرده‌شده','','text','numeric')}${inp('crd','جمع تسویه کارت‌خوان','','text','numeric')}${inp('snote','توضیح')}<button class="d wide" id="cls">بستن شیفت</button>`):card('باز کردن شیفت',`${inp('cash','موجودی اولیه صندوق',0,'text','numeric')}<button class="p wide" id="op">باز کن</button>`))+
 card('گزارش شیفت',`<select id="sel" class="full">${l.map(s=>`<option value="${s.id}">${date(s.opened)} · ${esc(s.user)}</option>`).join('')}</select>`)+'<div id="rp"></div>';
 const show=async id=>{const r=await api('shift_report',{id}),s=r.shift;$('#rp').innerHTML=card('',kv('تعداد فاکتور',r.sums.n)+kv('فروش',fa(r.sales),1)+kv('سود ناخالص',fa(r.sales-r.cogs),1)+kv('اعتبار خرج‌شده',fa(r.sums.credit))+kv('هزینه‌های ثبت‌شده',fa(r.spent))+kv('سود پس از هزینه',fa(r.sales-r.cogs-r.spent))+kv('نقد',fa(r.sums.cash))+kv('کارت',fa(r.sums.card))+kv('مالیات',fa(r.sums.vat))+kv('تخفیف',fa(r.sums.discount))+kv(`نسیه داده‌شده (${r.debtGiven.n})`,fa(r.debtGiven.sum),1)+kv(`بدهی تسویه‌شده (${r.settled.n} فیش)`,fa(r.settled.cash+r.settled.card),1)+kv('از آن: نقد / کارت',fa(r.settled.cash)+' / '+fa(r.settled.card))+(r.settled.credit?kv('تسویه با اعتبار',fa(r.settled.credit)):'')+(r.wait.n?kv(`در انتظار (${r.wait.n})`,fa(r.wait.sum)):'')+(r.moves.length?kv('واریز به صندوق',fa(r.moveIn))+kv('برداشت از صندوق',fa(r.moveOut))+r.moves.map(m=>`<div class="box"><small>${m.type=='in'?'واریز':'برداشت'} ${fa(m.amount)} · ${esc(m.title)} · ${esc(m.user)} · ${date(m.at)}</small></div>`).join(''):'')+kv('نقد مورد انتظار',fa(r.expected_cash))+(s.closed?kv('مغایرت نقد',fa(s.close_cash-r.expected_cash))+kv('مغایرت کارت',fa(s.close_pos-r.expected_card)):'')+'<small>سود ناخالص = فروش منهای قیمت مواد مصرفی. فیش‌های کمتر از 15 دقیقه بعداً اضافه می‌شوند.</small>')+card('ریز فروش',table(['آیتم','تعداد','مبلغ'],r.items.map(x=>[esc(x.name),x.qty,fa(x.total)])))};
 if($('#op'))$('#op').onclick=async()=>{await api('open_shift',{cash:nv('cash')});go('pos')};
 if($('#cls'))$('#cls').onclick=async()=>{if(!confirm('شیفت بسته شود؟'))return;await api('close_shift',{cash:nv('cash'),card:nv('crd'),note:val('snote')});await go('shift');await askBackup()};
 $('#sel').onchange=e=>show(+e.target.value);if(l.length)show(l[0].id)};

V.debt=async()=>{const l=await api('debtors'),done_=await api('settled'),mgr=isMgr(),custs=mgr?await api('customers'):[];
 main.innerHTML=card('',kv('جمع کل طلب‌ها',fa(l.reduce((s,c)=>s+c.total,0))+' ریال',1))+(mgr?card('تعیین سقف بدهی',`<label>مشتری<select id="lc">${opt(custs.map(c=>[c.id,c.name+' · '+c.mobile]))}</select></label>${inp('lv','سقف (ریال) · خالی = بدون سقف','','text','numeric')}<button class="p wide" id="ls">ذخیره سقف</button>`):'')+
 (l.map(c=>`<div class="card"><b>${esc(c.name)}</b> <small>${esc(c.mobile)}</small>${kv('بدهی',fa(c.total)+' ریال',1)}${c.limit!=null?kv('سقف بدهی',fa(c.limit)):''}${c.invoices.map(i=>`<div class="box"><small>سفارش ${i.no} · ${date(i.at)} · ثبت: ${esc(i.by)}</small>${i.items.map(x=>`<div>${x.qty} × ${esc(x.name)}</div>`).join('')}<div>${fa(i.total)} ریال</div></div>`).join('')}${c.total?`<button class="p wide" data-pay="${c.id}">تسویه کامل</button>`:''}</div>`).join('')||card('','بدهکاری نیست'))+
 card('تسویه‌شده‌ها',done_.map((g,k)=>`<div class="box"><b>${esc(g.customer)}</b> · سفارش ${g.nos.join('، ')}<br><small>${date(g.at)} · تسویه: ${esc(g.by)}</small>${kv('نقد / کارت',fa(g.cash)+' / '+fa(g.card))}${g.credit?kv('اعتبار',fa(g.credit)):''}${mgr&&!g.refunded?`<button class="mini" data-fx="${k}">اصلاح تسویه</button>`:''}</div>`).join('')||'<small>هنوز تسویه‌ای نیست</small>');
 if(mgr){const fill=()=>{const c=l.find(x=>x.id==$('#lc').value);$('#lv').value=c?.limit??''};if($('#lc').value){fill();$('#lc').onchange=fill}$('#ls').onclick=async()=>{await api('set_limit',{id:+$('#lc').value,limit:val('lv').replace(/[,٬،\s]/g,'')});alert('ذخیره شد');go('debt')}}
 $$('[data-fx]').forEach(b=>b.onclick=()=>{const g=done_[b.dataset.fx];$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>اصلاح تسویه ${esc(g.customer)}</h3>${kv('مبلغ دریافتی',fa(g.cash+g.card),1)}${inp('fc','مبلغ نقدی درست (بقیه کارت)',g.cash,'text','numeric')}<button class="p wide" id="fm">ذخیره نقد/کارت</button><button class="d wide" id="fr">تسویه اشتباه بود؛ برگرد به بدهی</button><button class="wide" id="close">بستن</button></div></div>`;
  $('#close').onclick=()=>$('#pop').innerHTML='';$('#fm').onclick=async()=>{await api('fix_settle',{ids:g.ids,cash:nv('fc')});go('debt')};$('#fr').onclick=async()=>{if(!confirm('این تسویه لغو شود و مبلغ دوباره بدهی شود؟'))return;await api('fix_settle',{ids:g.ids,action:'revert'});go('debt')}});
 $$('[data-pay]').forEach(b=>b.onclick=()=>{const c=l.find(x=>x.id==b.dataset.pay);let use=0;
  payAsk('تسویه '+esc(c.name),`${kv('کل بدهی',fa(c.total),1)}${c.credit?`<button class="wide" id="uc">خرج از اعتبار: ${fa(c.credit)}</button>`:''}${inp('cash','مبلغ نقدی (بقیه با کارت)',0,'text','numeric')}<h3 id="rest"></h3>`,async()=>{const cash=nv('cash');if(cash>c.total-use){alert('مبلغ نقدی بیشتر از بدهی است');throw 0}const r=await api('settle',{id:c.id,cash,card:c.total-use-cash,credit:use});await go('debt');
    $('#pop').innerHTML=`<div class="modal"><div class="card"><h3>تسویه شد ✓</h3>${r.ids.map((id,k)=>`<button class="p wide" data-pr="${id}">فیش سفارش ${r.nos[k]}</button>`).join('')}<button class="wide" id="close">بستن</button></div></div>`;bindRecent();$('#close').onclick=()=>$('#pop').innerHTML=''},'دریافت شد');
  const upd=()=>$('#rest').textContent='روی پوز بزنید: '+fa(c.total-use-nv('cash'));$('#cash').oninput=upd;upd();
  if($('#uc'))$('#uc').onclick=()=>{use=use?0:c.credit;$('#uc').textContent=use?`✓ از اعتبار: ${fa(use)} (برای حذف بزنید)`:`خرج از اعتبار: ${fa(c.credit)}`;upd()}})};
const TYPES={edit:'اصلاح',cancel:'ابطال',discount:'تخفیف',refund:'مرجوع',settle:'تسویه',credit:'اعتبار'};
const snapHtml=(s,t)=>s?`<div class="box"><b>${t}</b>${s.items.map(x=>`<div>${x.qty} × ${esc(x.name)} <small>${fa(x.qty*x.price)}</small>${x.note?` <small>(${esc(x.note)})</small>`:''}</div>`).join('')}${s.discount?kv('تخفیف',fa(s.discount)):''}${kv(s.debt?'مبلغ (نسیه)':'مبلغ',fa(s.total),1)}</div>`:'';
let ltype='all';
V.log=async()=>{const l=await api('audit');main.innerHTML=`<div class="chips">${[['all','همه'],...Object.entries(TYPES)].map(([k,n])=>`<button data-l="${k}" class="${k==ltype?'on':''}">${n}</button>`).join('')}</div><div id="list"></div>`;
 const draw=()=>{const x=l.filter(e=>ltype=='all'||e.type==ltype);$('#list').innerHTML=x.map(e=>`<button class="item" data-e="${e.id}"><span><b>${TYPES[e.type]}</b>${e.no?' · سفارش '+e.no:''} ${esc(e.customer)}<br><small>${date(e.at)}</small></span><span>${esc(e.type=='discount'?e.after.by||e.user:e.user)}</span></button>`).join('')||card('','موردی نیست');
  $$('[data-e]').forEach(b=>b.onclick=()=>{const e=l.find(x=>x.id==b.dataset.e);if(e.type=='settle'||e.type=='credit'){const a=e.after,x=e.before;$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${TYPES[e.type]} · ${esc(e.customer)}</h3>${kv('تاریخ و ساعت',date(e.at))}${kv('حساب کاربری',esc(e.user))}${e.type=='credit'?kv(a.amount<0?'کم شد':'اضافه شد',fa(Math.abs(a.amount)),1)+(a.days?kv('مهلت',a.days+' روز'):'')+kv('علت',esc(a.reason)):kv('سفارش',e.no)+kv('تسویه‌کننده',esc(x.by))+kv('تاریخ تسویه',date(x.at))+kv('قبل: نقد / کارت',fa(x.cash)+' / '+fa(x.card))+(a.revert?'<div class="warn">تسویه لغو شد و مبلغ دوباره بدهی شد.</div>':kv('بعد: نقد / کارت',fa(a.cash)+' / '+fa(a.card)))}<button class="wide" id="close">بستن</button></div></div>`;$('#close').onclick=()=>$('#pop').innerHTML='';return}$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${TYPES[e.type]} · سفارش ${e.no}</h3>${kv('تاریخ و ساعت',date(e.at))}${kv('حساب کاربری',esc(e.user))}${e.customer?kv('مشتری',esc(e.customer)):''}${e.type=='discount'?kv('تخفیف‌دهنده',esc(e.after.by||e.user))+kv('درصد',e.after.pct+'٪')+(e.after.code?kv('کد',e.after.code):''):''}
   ${e.type=='edit'?snapHtml(e.before,'فیش اولیه')+snapHtml(e.after,'تغییر به'):e.type=='discount'?snapHtml(e.after,'فیش'):snapHtml(e.before,e.type=='cancel'?'فیش باطل‌شده':'فیش مرجوع‌شده')}<button class="wide" id="close">بستن</button></div></div>`;$('#close').onclick=()=>$('#pop').innerHTML=''})};
 $$('[data-l]').forEach(b=>b.onclick=()=>{ltype=b.dataset.l;$$('[data-l]').forEach(y=>y.classList.toggle('on',y==b));draw()});draw()};
let dp='1';
V.disc=async()=>{main.innerHTML=`<div class="chips">${[['1','1 روز'],['7','1 هفته'],['30','1 ماه'],['365','1 سال'],['c','بازه دلخواه']].map(([k,n])=>`<button data-dp="${k}" class="${k==dp?'on':''}">${n}</button>`).join('')}</div><div id="range"></div><div id="rp"></div>`;
 $$('[data-dp]').forEach(b=>b.onclick=()=>{dp=b.dataset.dp;V.disc()});
 const show=async(from,to)=>{const r=await api('discounts',{from,to});$('#rp').innerHTML=`<div class="net"><span>جمع تخفیف (ریال)</span><b>${fa(r.sum)}</b></div><small>از ${jdate(from)} تا ${jdate(to-60)} · ${r.list.length} فیش</small>`+r.list.map(i=>`<button class="item" data-pr="${i.id}"><span><b>سفارش ${i.no}</b> ${esc(i.customer||'')}<br><small>${date(i.at)} · ${esc(i.disc_by||'')}${i.code?' · کد '+i.code:''}</small></span><span>${fa(i.discount)}<br><small>${i.pct?i.pct+'٪':''}${i.status=='debt'?' · نسیه':''}</small></span></button>`).join('');
  $$('#rp [data-pr]').forEach(b=>b.onclick=async()=>{const i=r.list.find(x=>x.id==b.dataset.pr);$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>سفارش ${i.no}</h3>${snapHtml({items:i.items,discount:i.discount,total:i.total,debt:i.status=='debt'},date(i.at))}<button class="wide" id="close">بستن</button></div></div>`;$('#close').onclick=()=>$('#pop').innerHTML=''})};
 if(dp=='c'){$('#range').innerHTML=card('',`${jpick('a','از تاریخ')}${jpick('b','تا تاریخ')}<button class="p wide" id="run">نمایش</button>`);$('#run').onclick=()=>{const x=jread('a'),y=jread('b');y.setHours(23,59,59);if(y<x)return alert('پایان باید بعد از شروع باشد');show(x/1000,y/1000)};return}
 const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-(+dp-1));await show(a/1000,Date.now()/1000+60)};
let hn=100;
V.hist=async()=>{const h=await api('history',{n:hn}),l=h.list,x=await api('cancelled');main.innerHTML=(l.map(i=>`<div class="card"><b>سفارش ${i.no||i.id}</b> ${esc(i.customer||'')} <small>${date(i.paid)}</small>${kv('پرداختی',fa(i.cash+i.card))}${i.credit_used?kv('اعتبار',fa(i.credit_used)):''}<div class="row"><button data-pr="${i.id}">فیش</button>${i.status=='refunded'?'مرجوع شده':`<button class="d" data-rf="${i.id}">مرجوع</button>`}</div></div>`).join('')||card('','فاکتوری نیست'))+(x.length?card('لغو شده‌ها',x.map(i=>`<div class="box row"><span class="sp">سفارش ${i.no||i.id}<br><small>${date(i.cancelled)}</small></span><span>${fa(i.subtotal)}</span><button class="d mini" data-rm="${i.id}">حذف</button></div>`).join('')):'');
 $$('[data-rm]').forEach(b=>b.onclick=async()=>{if(!confirm('این فیش باطل‌شده حذف شود؟ سابقه‌اش در «اصلاح و ابطال» می‌ماند.'))return;await api('delete_cancelled',{id:+b.dataset.rm});go('hist')});
 if(h.total>l.length){main.insertAdjacentHTML('beforeend','<button class="wide" id="mh">فیش‌های قدیمی‌تر</button>');$('#mh').onclick=()=>{hn+=100;go('hist')}}
 bindRecent();$$('[data-rf]').forEach(b=>b.onclick=async()=>{if(!confirm('فاکتور مرجوع شود؟'))return;await api('refund',{id:+b.dataset.rf,restock:confirm('مواد به انبار برگردد؟')});go('hist')})};

// ---------- حسابداری ----------
let period='day';
const CATS=['اجاره','حقوق پرسنل','خرید مواد','آب','برق','گاز','تعمیرات','سایر'];
V.rep=()=>{main.innerHTML=`<div class="grid2"><button class="tile" id="gd">${img('disc')}گزارش تخفیف‌ها</button><button class="tile" id="mm">${img('chart')}مقایسه با ماه قبل</button></div><div class="chips">${[['day','امروز'],['week','این هفته'],['month','این ماه'],['pick','انتخاب روز'],['custom','بازه دلخواه']].map(([k,n])=>`<button data-pe="${k}" class="${k==period?'on':''}">${n}</button>`).join('')}</div><div id="range"></div><div id="rp"></div>`;
 $('#gd').onclick=()=>go('disc');$('#mm').onclick=compare;$$('[data-pe]').forEach(b=>b.onclick=()=>{period=b.dataset.pe;V.rep()});
 const a=new Date();a.setHours(0,0,0,0);const now=Date.now()/1000+60;
 if(period=='pick')return pickDay();
 if(period=='custom'){$('#range').innerHTML=card('',`${jpick('a','از تاریخ')}${inp('ta','از ساعت','00:00','time')}${jpick('b','تا تاریخ')}${inp('tb','تا ساعت','23:59','time')}<button class="p wide" id="run">نمایش گزارش</button>`);
  const at=(p,t)=>{const d=jread(p),[h,m]=val(t).split(':');d.setHours(+h||0,+m||0,0,0);return d/1000};
  $('#run').onclick=()=>{const x=at('a','ta'),y=at('b','tb')+60;if(!(y>x))return alert('پایان باید بعد از شروع باشد');report(x,y)};return}
 if(period=='week')a.setDate(a.getDate()-(a.getDay()+1)%7);if(period=='month')a.setDate(a.getDate()-jparts(a).d+1);report(a/1000,now)};
const median=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2};
function matrix(products){const l=products.filter(p=>p.cost>0&&p.qty).map(p=>({...p,m:(p.total-p.cost)/p.qty}));if(l.length<2)return'<small>برای این تحلیل، قیمت مواد حداقل 2 آیتم فروخته‌شده را در «قیمت‌گذاری» وارد کنید.</small>';
 const q=median(l.map(p=>p.qty)),m=median(l.map(p=>p.m));return[['پرفروش و پرسود (نگهش دار)',p=>p.qty>=q&&p.m>=m],['پرفروش و کم‌سود (قیمت را بررسی کن)',p=>p.qty>=q&&p.m<m],['کم‌فروش و پرسود (تبلیغ کن)',p=>p.qty<q&&p.m>=m],['کم‌فروش و کم‌سود (شاید حذف)',p=>p.qty<q&&p.m<m]].map(([t,f])=>{const x=l.filter(f);return`<div class="box"><b>${t}</b>${x.map(p=>kv(esc(p.name)+` <small>${p.qty} عدد</small>`,'<small>سود هر عدد</small> '+fa(p.m))).join('')||'<br><small>—</small>'}</div>`}).join('')}
async function report(from,to){const r=await api('report',{from,to}),days=[...new Set([...Object.keys(r.daily),...Object.keys(r.expDaily)])].sort();if(!$('#rp'))return;
 const ops=Object.keys(r.byCategory).filter(c=>c!='خرید مواد');
 $('#rp').innerHTML=card('سود و زیان',`<small>از ${date(from)} تا ${date(to-60)}</small>`+kv('فروش',fa(r.sums.sales),1)+kv('− قیمت مواد مصرف‌شده',fa(r.cogs))+kv('سود ناخالص',fa(r.sums.sales-r.cogs),1)+ops.map(c=>kv('− '+esc(c),fa(r.byCategory[c]))).join('')+kv('جمع هزینه‌های جاری',fa(r.other),1)+`<div class="net ${r.profit<0?'neg':''}"><span>${r.profit<0?'زیان':'سود خالص'} (ریال)</span><b>${fa(Math.abs(r.profit))}</b></div>`+(r.noCost.length?`<div class="warn">قیمت مواد این‌ها وارد نشده، پس سود بیشتر از واقع دیده می‌شود: ${r.noCost.slice(0,8).map(esc).join('، ')}${r.noCost.length>8?' و…':''}</div>`:''))+
 (to-from<=90000?'<button class="p wide" id="sum1">ارسال خلاصه‌ی روز</button>':'')+
 card('خرید انبار و پول نقد',kv('خرید مواد (موجودی انبار)',fa(r.purchases))+kv('فروش منهای همه پرداخت‌ها',fa(r.sums.sales-r.total),1)+'<small>خرید مواد در سود خالص دوباره کم نمی‌شود؛ چون مواد وقتی مصرف شود حساب می‌شود.</small>')+
 card('اطلاعات بیشتر',kv('تعداد فاکتور',r.sums.n)+(r.wait.n?kv(`در انتظار (${r.wait.n}، هنوز در فروش نیست)`,fa(r.wait.sum)):'')+kv(`نسیه داده‌شده (${r.debtGiven.n})`,fa(r.debtGiven.sum))+kv('مالیات دریافتی',fa(r.vat))+kv('تخفیف داده‌شده',fa(r.discount))+kv('اعتبار خرج‌شده',fa(r.sums.credit))+kv('جمع کل اعتبار مشتریان (الان)',fa(r.creditTotal),1))+
 card('بدهی‌های تسویه‌شده',r.settled.map(g=>`<div class="box">${kv(esc(g.customer)+' <small>سفارش '+g.nos.join('، ')+'</small>',fa(g.cash+g.card+g.credit))}<small>${date(g.at)} · تسویه: ${esc(g.by)}</small></div>`).join('')||'<small>در این بازه تسویه‌ای نیست</small>')+
 card('ماتریس محصولات',matrix(r.products))+
 card('روز به روز',table(['تاریخ','فروش','هزینه پرداختی'],days.map(k=>[jdate(new Date(k+'T12:00')/1000),fa(r.daily[k]||0),fa(r.expDaily[k]||0)])))+card('ریز فروش',table(['آیتم','تعداد','مبلغ'],r.products.map(p=>[esc(p.name),p.qty,fa(p.total)])))+card('ساعت‌های شلوغ',chart(r.hours.map((v,h)=>[h+':00',v]).filter(x=>x[1])));
 if($('#sum1'))$('#sum1').onclick=()=>{const text=[`خلاصه‌ی ${jdate(from,{weekday:'long',day:'numeric',month:'long'})}`,`فروش: ${fa(r.sums.sales)} ریال`,`تعداد سفارش: ${r.sums.n}`,`هزینه‌های جاری: ${fa(r.other)}`,`سود خالص: ${fa(r.profit)}`,`نسیه داده‌شده: ${fa(r.debtGiven.sum)}`,`تخفیف: ${fa(r.discount)}`,`پرفروش: ${r.products.slice(0,3).map(p=>p.name+' ('+p.qty+')').join('، ')||'—'}`].join('\n');
  navigator.share?navigator.share({text}).catch(()=>{}):navigator.clipboard?.writeText(text).then(()=>alert('کپی شد'),()=>alert('ارسال روی این دستگاه ممکن نیست'))}}
// انتخاب روز: دستی یا از روی تقویم
let pm='cal',cal=null,sel=null;
const dayReport=d=>{const a=new Date(d);a.setHours(0,0,0,0);const b=new Date(a);b.setDate(b.getDate()+1);sel=a.getTime();report(a/1000,b/1000)};
async function pickDay(){const t=new Date();t.setHours(12,0,0,0);sel??=new Date().setHours(0,0,0,0);cal??=jparts(t);
 const tabs=`<div class="row seg"><button data-pm="cal" class="${pm=='cal'?'p':''}">تقویم</button><button data-pm="hand" class="${pm=='hand'?'p':''}">دستی</button></div>`;
 const bind=()=>$$('[data-pm]').forEach(b=>b.onclick=()=>{pm=b.dataset.pm;pickDay()});
 if(pm=='hand'){$('#range').innerHTML=card('',tabs+jpick('dd','تاریخ',new Date(sel))+'<button class="p wide" id="run">نمایش</button>');bind();$('#run').onclick=()=>dayReport(jread('dd'));return dayReport(sel)}
 const{y,m}=cal,first=fromJ(y,m,1),len=m<=6?31:m<=11?30:fromJ(y,12,30)?30:29,start=new Date(first);start.setHours(0,0,0,0);
 const r=await api('report',{from:start/1000,to:start/1000+len*86400+3600});if(!$('#range'))return;const has=d=>{const x=new Date(first);x.setDate(x.getDate()+d-1);return{x,sales:r.daily[[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')]}};
 $('#range').innerHTML=card('',tabs+`<div class="row between"><button id="pv">› قبلی</button><b>${MONTHS[m-1]} ${y}</b><button id="nx">بعدی ‹</button></div><div class="cal">${['ش','ی','د','س','چ','پ','ج'].map(w=>`<small>${w}</small>`).join('')}${'<span></span>'.repeat((first.getDay()+1)%7)}${Array.from({length:len},(_,i)=>{const{x,sales}=has(i+1);x.setHours(0,0,0,0);return`<button data-day="${i+1}" class="${x.getTime()==sel?'on':''} ${sales?'has':''}">${i+1}</button>`}).join('')}</div>`);
 bind();const step=n=>{let mm=m+n,yy=y;if(mm<1){mm=12;yy--}if(mm>12){mm=1;yy++}cal={y:yy,m:mm};pickDay()};$('#pv').onclick=()=>step(-1);$('#nx').onclick=()=>step(1);
 $$('[data-day]').forEach(b=>b.onclick=()=>{$$('[data-day]').forEach(z=>z.classList.toggle('on',z==b));dayReport(has(+b.dataset.day).x)});dayReport(sel)}
// مقایسه این ماه با همین تعداد روز از ماه قبل
async function compare(){const now=new Date(),jd=jparts(now).d,day=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};const a=new Date(now);a.setHours(0,0,0,0);const s2=day(a,1-jd),e1=day(s2,-1),len=jparts(e1).d,s1=day(e1,1-len),to1=jd>len?s2:new Date(day(s1,jd-1).setHours(now.getHours(),now.getMinutes()));
 const x=await api('report',{from:s1/1000,to:to1/1000}),y=await api('report',{from:s2/1000,to:now/1000+60});
 const pct=(a,b)=>a?` <small class="${b<a?'red':''}">${b>=a?'▲':'▼'} ${Math.round(Math.abs(b-a)/Math.abs(a)*100)}٪</small>`:'',row=(t,a,b)=>[t,fa(a),fa(b)+pct(a,b)];
 const n1=x.sums.n,n2=y.sums.n,v1=n1?x.sums.sales/n1:0,v2=n2?y.sums.sales/n2:0,d=y.sums.sales-x.sums.sales,byN=(n2-n1)*v1,byV=d-byN;
 const names=[...new Set([...x.products,...y.products].map(p=>p.name))],ch=names.map(n=>[n,(y.products.find(p=>p.name==n)?.total||0)-(x.products.find(p=>p.name==n)?.total||0)]).sort((a,b)=>b[1]-a[1]);
 const why=!n1?'ماه قبل در این روزها فروشی ثبت نشده، پس مقایسه ممکن نیست.':`فروش ${fa(Math.abs(d))} ریال ${d>=0?'بیشتر':'کمتر'} شده. اثر تعداد سفارش (${n1} ← ${n2}): ${byN>=0?'+':'−'}${fa(Math.abs(byN))}. اثر مبلغ هر سفارش (${fa(v1)} ← ${fa(v2)}): ${byV>=0?'+':'−'}${fa(Math.abs(byV))}.`;
 $('#range').innerHTML='';$$('[data-pe]').forEach(b=>b.classList.remove('on'));
 $('#rp').innerHTML=card('مقایسه ماه',`<small>${jdate(s1/1000)} تا ${jdate(to1/1000-60)} با ${jdate(s2/1000)} تا امروز</small>`+table(['','ماه قبل','این ماه'],[row('فروش',x.sums.sales,y.sums.sales),row('تعداد سفارش',n1,n2),row('میانگین سفارش',v1,v2),row('قیمت مواد',x.cogs,y.cogs),row('هزینه جاری',x.other,y.other),row('سود خالص',x.profit,y.profit)])+`<div class="credit"><b>دلیل تغییر:</b> ${why}</div>`)+
 card('بیشترین رشد',ch.filter(c=>c[1]>0).slice(0,5).map(c=>kv(esc(c[0]),'+'+fa(c[1]))).join('')||'<small>—</small>')+card('بیشترین افت',ch.filter(c=>c[1]<0).slice(-5).reverse().map(c=>kv(esc(c[0]),'−'+fa(-c[1]))).join('')||'<small>—</small>')}

V.exp=async()=>{const mats=await api('materials'),l=await api('expenses');
 main.innerHTML=card('ثبت هزینه',`<label>دسته<select id="ec">${opt(CATS.map(c=>[c,c]))}</select></label>${inp('et','شرح')}${inp('ea','مبلغ (ریال)','','text','numeric')}${jpick('dt','تاریخ')}<label>ماده انبار (برای خرید)<select id="em"><option value="">—</option>${opt(mats.map(x=>[x.id,x.name+' ('+x.unit+')']))}</select></label>${inp('eq','مقدار خرید','','text','decimal')}<label class="chk"><input type="checkbox" id="ef"> از نقد صندوق پرداخت شد</label><button class="p wide" id="es">ثبت</button>`)+
 card('آخرین هزینه‌ها',l.map(e=>`<div class="box">${kv(esc(e.category)+' '+esc(e.title)+'<br><small>'+jdate(e.created)+'</small>',fa(e.amount))}${e.category=='مرجوعی'?'':`<button data-x="${e.id}">حذف</button>`}</div>`).join('')||'<small>هزینه‌ای ثبت نشده</small>');
 $('#es').onclick=async()=>{const d=jread('dt'),n=new Date();d.setHours(n.getHours(),n.getMinutes(),n.getSeconds());await api('expense',{category:val('ec'),title:val('et'),amount:nv('ea'),material_id:+val('em')||null,qty:nv('eq'),from_cash:$('#ef').checked,at:d/1000});alert('ثبت شد');go('exp')};
 $$('[data-x]').forEach(b=>b.onclick=async()=>{if(confirm('این هزینه حذف شود؟')){await api('delete_expense',{id:+b.dataset.x});go('exp')}})};

let ud=7;
async function showUse(){const r=await api('usage',{from:Date.now()/1000-ud*86400});if(!$('#use'))return;$$('[data-ud]').forEach(b=>b.classList.toggle('on',+b.dataset.ud==ud));
 $('#use').innerHTML=r.list.map(x=>`<div class="box">${kv(esc(x.name),fa(x.used)+' '+esc(x.unit),1)}<small class="${x.left<7?'red':''}">موجودی ${fa(x.stock)} · تقریباً برای ${x.left} روز</small></div>`).join('')+(r.list.length?`<small>میانگین بر اساس ${r.days} روز</small>`:'<small>هنوز مصرفی نیست. مقدار مصرف هر آیتم را در «قیمت‌گذاری» وارد کنید.</small>')}
V.stock=async()=>{const l=await api('materials');let id=null;main.innerHTML=card('مصرف مواد',`<div class="chips">${[[7,'هفته'],[30,'ماه'],[365,'سال']].map(([d,n])=>`<button data-ud="${d}">${n}</button>`).join('')}</div><div id="use"></div>`)+card('<span id="mt">ماده جدید</span>',`${inp('mn','نام')}${inp('mu','واحد')}${inp('ms','موجودی',0,'text','decimal')}${inp('mm','حداقل هشدار',0,'text','decimal')}${inp('mc','قیمت هر واحد (ریال)',0,'text','decimal')}<button class="p wide" id="mv">ذخیره</button>`)+card('',l.map(x=>`<button class="item" data-id="${x.id}"><span>${esc(x.name)}<br><small>قیمت واحد ${fa(x.unit_cost)}</small></span><span>${fa(x.stock)} ${esc(x.unit)}</span></button>`).join(''));
 $$('[data-id]').forEach(b=>b.onclick=()=>{const x=l.find(y=>y.id==b.dataset.id);id=x.id;$('#mt').textContent='ویرایش '+x.name;$('#mn').value=x.name;$('#mu').value=x.unit;$('#ms').value=x.stock;$('#mm').value=x.min_stock;$('#mc').value=x.unit_cost;$('#mt').scrollIntoView()});
 $$('[data-ud]').forEach(b=>b.onclick=()=>{ud=+b.dataset.ud;showUse()});showUse();
 $('#mv').onclick=async()=>{await api('save_material',{id,name:val('mn'),unit:val('mu'),stock:nv('ms'),min_stock:nv('mm'),unit_cost:nv('mc')});go('stock')}};

V.menu=async()=>{const l=await api('products'),mats=await api('materials'),addons=await api('addons'),milk=(await api('milk')).id;
 const form=p=>`<div class="edit"><div>${inp('pn','نام',p?.name)}${inp('pc','دسته',p?.category)}${inp('pp','قیمت متوسط (ریال)',p?.price,'text','numeric')}<label class="chk"><input type="checkbox" id="pz" ${p?.sizes?'checked':''}> سایز دارد</label><div id="pzb" class="row nowrap" ${p?.sizes?'':'hidden'}><input id="ps_s" inputmode="numeric" placeholder="قیمت کوچک" value="${p?.sizes?.s.price||''}"><input id="ps_l" inputmode="numeric" placeholder="قیمت بزرگ" value="${p?.sizes?.l.price||''}"></div><b>هنگام سفارش پرسیده شود:</b>${GROUPS.map(([g,t])=>`<label class="chk"><input type="checkbox" data-og="${g}" ${(p?.opts||[]).includes(g)?'checked':''}> ${t}</label>`).join('')}<label class="chk"><input type="checkbox" id="pa" ${!p||p.active?'checked':''}> در منو نمایش داده شود</label><button class="p wide" id="ps">ذخیره</button>${p?'<button class="d wide" id="pdel">حذف آیتم</button>':''}</div></div>`;
 const BULK=[['size','سایز (کوچک، متوسط، بزرگ)'],...GROUPS];
 main.innerHTML=card('تنظیم گروهی',`<small>یکی را بزنید و آیتم‌ها را تیک بزنید.</small>${BULK.map(([g,t])=>`<button class="item" data-bulk="${g}"><span>${t}</span><small>${l.filter(p=>g=='size'?p.sizes:(p.opts||[]).includes(g)).length} از ${l.length} آیتم ‹</small></button>`).join('')}`)+
 card('آیتم‌های منو',`<button class="item" data-id="0"><span>+ آیتم جدید</span></button>`+l.map(p=>`<button class="item" data-id="${p.id}"><span>${esc(p.name)}<br><small>${esc(p.category)}${p.active?'':' · مخفی'}${p.sizes?' · سه سایز':''}${(p.opts||[]).map(o=>' · '+(GROUPS.find(g=>g[0]==o)||[])[1]).join('')}</small></span><span>${fa(p.price)}</span></button>`).join(''))+
 card('گزینه‌های سفارش (شیر، سیروپ، افزودنی)',`<div class="warn">قیمت هر گزینه مبلغی است که به آیتم اضافه می‌شود. تا وارد نکنید صفر است.</div><label>ماده‌ی شیر معمولی<select id="mk"><option value="0">—</option>${opt(mats.map(m=>[m.id,m.name]),milk)}</select></label><small>برای شیرهای دیگر، همان مقدارِ شیرِ دستور آیتم (قیمت‌گذاری) کم می‌شود.</small>`+[...addons,{id:'',name:'',price:'',material_id:'',qty:'',group:'syrup'}].map(a=>`<div class="box" data-ad="${a.id}"><select class="ag">${opt(GROUPS,a.group)}</select><div class="row nowrap"><input class="an" placeholder="گزینه‌ی جدید" value="${esc(a.name)}"><input class="ap" inputmode="numeric" placeholder="قیمت" value="${a.price}"></div><div class="row nowrap"><select class="am"><option value="">بدون کسر انبار</option>${opt(mats.map(m=>[m.id,m.name]),a.material_id)}</select><input class="aq" inputmode="decimal" placeholder="مقدار" value="${a.qty||''}"></div><button class="p sv">ذخیره</button> ${a.id?'<button class="d rm">حذف</button>':''}</div>`).join(''))+
 card('منوی QR','<small>فایل را بگیرید و در GitHub داخل Cafe آپلود کنید. بعد از تغییر قیمت دوباره انجام دهید.</small><button class="p wide" id="mf">گرفتن menu.html</button>')+
 card('آیتم‌های منو',l.map(p=>`<button class="item" data-id="${p.id}"><span>${esc(p.name)}<br><small>${esc(p.category)}${p.active?'':' · مخفی'}</small></span><span>${fa(p.price)}</span></button>`).join(''));
 const open=(b)=>{const was=b.classList.contains('open');$$('#main .edit').forEach(e=>{e.removeAttribute('id');e.classList.remove('in');setTimeout(()=>e.remove(),300)});$$('#main [data-id]').forEach(x=>x.classList.remove('open'));if(was)return;
  // فرم قبلی را فوراً از نظر شناسه خالی کن تا فرم جدید تداخل نداشته باشد
  $$('#main .edit [id]').forEach(e=>e.removeAttribute('id'));
  const id=+b.dataset.id,p=l.find(x=>x.id==id);b.classList.add('open');b.insertAdjacentHTML('afterend',form(p));const box=b.nextElementSibling;requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('in')));
  $('#pz').onchange=e=>$('#pzb').hidden=!e.target.checked;
  if(p)$('#pdel').onclick=async()=>{if(confirm('این آیتم از منو حذف شود؟')){await api('delete_product',{id});redo()}};
  $('#ps').onclick=async()=>{await api('save_product',{id:id||undefined,name:val('pn'),category:val('pc')||'سایر',price:nv('pp'),active:$('#pa').checked,recipe:p?.recipe,opts:[...box.querySelectorAll('[data-og]')].filter(c=>c.checked).map(c=>c.dataset.og),sizes:$('#pz').checked?{s:nv('ps_s'),l:nv('ps_l')}:null});redo()}};
 const redo=async()=>{const y=scrollY;S=await api('state');await go('menu');scrollTo(0,y)};
 $$('#main [data-id]').forEach(b=>b.onclick=()=>open(b));
 $$('#main [data-bulk]').forEach(b=>b.onclick=()=>bulkBox(b.dataset.bulk,BULK.find(x=>x[0]==b.dataset.bulk)[1],l,redo));
 $$('[data-ad]').forEach(b=>{const aid=+b.dataset.ad||null,q=s=>b.querySelector(s);q('.sv').onclick=async()=>{await api('save_addon',{id:aid,group:q('.ag').value,name:q('.an').value.trim(),price:+en(q('.ap').value)||0,material_id:+q('.am').value||null,qty:+en(q('.aq').value)||0});go('menu')};if(q('.rm'))q('.rm').onclick=async()=>{if(confirm('حذف شود؟')){await api('save_addon',{id:aid,remove:1});go('menu')}}});
 $('#mk').onchange=async e=>{await api('set_milk',{id:e.target.value});alert('ذخیره شد')};
 const st=await api('state'),items=st.products;
 const html=`<!DOCTYPE html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>منو</title><style>body{font-family:Tahoma,sans-serif;background:#f6f1ea;color:#2b2118;max-width:500px;margin:auto;padding:16px}h1{text-align:center}h2{border-bottom:2px solid #b9773c}p{display:flex;justify-content:space-between;gap:12px}</style><h1>منو</h1>${[...new Set(items.map(p=>p.category))].map(c=>`<h2>${esc(c)}</h2>`+items.filter(p=>p.category==c).map(p=>`<p><span>${esc(p.name)}</span><b>${p.sizes?`کوچک ${fa(p.sizes.s.price)} · متوسط ${fa(p.price)} · بزرگ ${fa(p.sizes.l.price)}`:fa(p.price)}</b></p>`).join('')).join('')}<center><small>قیمت‌ها به ریال</small></center></html>`;
 $('#mf').onclick=()=>share(new File([html],'menu.html',{type:'text/html'}))};

function bulkBox(g,title,l,done){const size=g=='size',on=new Set(l.filter(p=>size?p.sizes:(p.opts||[]).includes(g)).map(p=>p.id));
 $('#pop').innerHTML=`<div class="modal"><div class="card"><h3>${title}</h3>${size?`<small>برای آیتم‌هایی که تازه تیک می‌خورند و قیمت سایز ندارند:</small><div class="row nowrap"><label>کوچک چند٪ ارزان‌تر<input id="bs" inputmode="numeric" placeholder="مثلاً 20"></label><label>بزرگ چند٪ گران‌تر<input id="bl" inputmode="numeric" placeholder="مثلاً 25"></label></div>`:''}<div class="row seg"><button id="ball">همه</button><button id="bnone">هیچ‌کدام</button></div><div class="tick">${l.map(p=>`<button data-b="${p.id}" class="opt ${on.has(p.id)?'on':''}">${esc(p.name)}</button>`).join('')}</div><button class="p wide" id="bok">ذخیره</button><button class="wide" id="bx">انصراف</button></div></div>`;
 const paint=()=>$$('#pop [data-b]').forEach(x=>x.classList.toggle('on',on.has(+x.dataset.b)));
 $$('#pop [data-b]').forEach(x=>x.onclick=()=>{const i=+x.dataset.b;on.has(i)?on.delete(i):on.add(i);paint()});
 $('#ball').onclick=()=>{l.forEach(p=>on.add(p.id));paint()};$('#bnone').onclick=()=>{on.clear();paint()};$('#bx').onclick=()=>$('#pop').innerHTML='';
 $('#bok').onclick=async()=>{await api(size?'bulk_sizes':'bulk_opts',{group:g,ids:[...on],small:size?+en($('#bs').value)||0:0,large:size?+en($('#bl').value)||0:0});$('#pop').innerHTML='';done()}}
V.price=async()=>{const d=await api('pricing'),mode=(cur)=>opt([['manual','قیمت دستی'],['pct','درصد سود'],['mul','ضریب']],cur);
 main.innerHTML=card('قیمت خرید مواد',d.materials.map(m=>`<div class="box" data-mat="${m.id}"><b>${esc(m.name)}</b> <small>هر ${esc(m.unit)}: ${fa(m.unit_cost)}</small> <button class="mini" data-me="${m.id}">ویرایش</button> <button class="mini" data-md="${m.id}">حذف</button><div class="row nowrap"><input class="q" inputmode="decimal" placeholder="مقدار (${esc(m.unit)})" value="${m.pack_qty||''}"><input class="c" inputmode="numeric" placeholder="قیمت بسته" value="${m.pack_price||''}"><button class="p set">ثبت</button></div></div>`).join('')+`<button class="p wide" id="mnew">+ ماده جدید</button><div id="mform"></div>`)+
 card('گران / ارزان کردن گروهی',`<div class="row nowrap"><select id="bc"><option value="">همه‌ی منو</option>${opt([...new Set(d.products.map(p=>p.category))].map(c=>[c,c]))}</select><input id="bp" inputmode="decimal" placeholder="درصد، مثلاً 10"></div><div class="row seg"><button class="p" data-up="1">گران کن</button><button data-up="-1">ارزان کن</button></div><small>روی قیمت فعلی و هر سه سایز اعمال می‌شود. قیمت شیر و سیروپ تغییر نمی‌کند.</small>`)+
 card('سود همه آیتم‌ها',`<div class="row nowrap"><select id="am">${opt([['pct','درصد سود'],['mul','ضریب']])}</select><input id="av" inputmode="decimal" placeholder="مثلاً 60"><button class="p" id="aa">اعمال</button></div><div class="row nowrap">رند به بالا <input id="rd" inputmode="numeric" value="${d.round}"><button id="rs">ثبت</button></div>`)+
 card('آیتم‌ها (ویرایش و حذف)',`<input id="pq" class="full" placeholder="جستجوی آیتم"><details class="box"><summary><b>+ آیتم جدید</b></summary>${inp('nn1','نام')}${inp('nc1','دسته')}${inp('np1','قیمت (ریال)','','text','numeric')}<button class="p wide" id="nadd">افزودن به منو</button></details>`+d.products.map(p=>`<details class="box" data-it="${p.id}"><summary>${esc(p.name)} · <b>${fa(p.price)}</b>${p.cost!=null?` <small>مواد ${fa(p.cost)} · سود ${fa(p.price-p.cost)}</small>`:''}</summary><label>نام<input class="nm1" value="${esc(p.name)}"></label><label>دسته<input class="ct1" value="${esc(p.category)}"></label><label class="chk"><input type="checkbox" class="ac1" ${p.active?'checked':''}> در منو نمایش داده شود</label><small>مقدار مصرف برای یک عدد:</small>${d.materials.map(m=>`<div class="row nowrap"><span class="sp">${esc(m.name)} (${esc(m.unit)})</span><input data-m="${m.id}" inputmode="decimal" class="short" value="${p.recipe.find(r=>r.material_id==m.id)?.qty||''}"></div>`).join('')}<label class="chk"><input type="checkbox" class="sz" ${p.sizes?'checked':''}> سایز دارد (کوچک، متوسط، بزرگ)</label><div class="szbox" ${p.sizes?'':'hidden'}><small>قیمت متوسط همان «قیمت دستی» پایین است و مصرفِ بالا برای متوسط. برای کوچک و بزرگ:</small><div class="row nowrap"><input class="ps" inputmode="numeric" placeholder="قیمت کوچک" value="${p.sizes?.s.price||''}"><input class="pl" inputmode="numeric" placeholder="قیمت بزرگ" value="${p.sizes?.l.price||''}"></div><small>مصرف مواد هر سایز: خانه‌ی خالی مثل متوسط حساب می‌شود و 0 یعنی مصرف ندارد (مثلاً لیوانِ متوسط برای سایز بزرگ: 0، و لیوان بزرگ: 1).</small>${d.materials.map(m=>`<div class="row nowrap"><span class="sp">${esc(m.name)}</span>${['s','l'].map(z=>`<input data-${z}="${m.id}" inputmode="decimal" class="short2" placeholder="${z=='s'?'کوچک':'بزرگ'}" value="${p.sizes?.[z].recipe.find(r=>r.material_id==m.id)?.qty??''}">`).join('')}</div>`).join('')}</div><label>روش قیمت<select class="md">${mode(p.pm)}</select></label><label>قیمت دستی (ریال)<input class="man" inputmode="numeric" value="${p.price}"></label><label>درصد یا ضریب<input class="vl" inputmode="decimal" value="${p.pv||''}"></label><button class="p wide sv1">ذخیره</button><button class="d wide del1">حذف آیتم</button></details>`).join(''));
 $$('[data-it] .sz').forEach(c=>c.onchange=()=>c.closest('[data-it]').querySelector('.szbox').hidden=!c.checked);
 $('#pq').oninput=()=>$$('[data-it]').forEach(b=>b.hidden=!b.querySelector('summary').textContent.includes(val('pq')));
 $('#nadd').onclick=async()=>{if(!nv('np1'))return alert('قیمت را وارد کنید');await api('save_product',{name:val('nn1'),category:val('nc1')||'سایر',price:nv('np1'),active:true});go('price')};
 const n=s=>+en(s).replace(/[,٬،\s]/g,'').replace('٫','.')||0;
 $$('[data-mat]').forEach(b=>b.querySelector('button.set').onclick=async()=>{await api('save_price',{id:+b.dataset.mat,qty:n(b.querySelector('.q').value),price:n(b.querySelector('.c').value)});go('price')});
 const mform=m=>{$('#mform').innerHTML=`<div class="box"><b>${m?'ویرایش ماده':'ماده جدید'}</b>${inp('xn','نام',m?.name)}${inp('xu','واحد (مثلاً میلی‌لیتر، عدد)',m?.unit)}<button class="p wide" id="xs">ذخیره</button></div>`;$('#xs').onclick=async()=>{await api('save_material',{id:m?.id,name:val('xn'),unit:val('xu'),stock:m?.stock||0,min_stock:m?.min_stock||0,unit_cost:m?.unit_cost||0});go('price')};$('#mform').scrollIntoView({block:'center'})};
 $('#mnew').onclick=()=>mform();$$('[data-me]').forEach(b=>b.onclick=()=>mform(d.materials.find(m=>m.id==b.dataset.me)));
 $$('[data-md]').forEach(b=>b.onclick=async()=>{const m=d.materials.find(m=>m.id==b.dataset.md);if(confirm(`«${m.name}» حذف شود؟ از دستور آیتم‌ها هم برداشته می‌شود.`)){await api('delete_material',{id:m.id});go('price')}});
 $$('[data-up]').forEach(b=>b.onclick=async()=>{const p=+en($('#bp').value).replace('٫','.'),cat=val('bc');if(!(p>0))return alert('درصد را وارد کنید');if(!confirm(`${cat||'همه‌ی منو'}: ${p}٪ ${b.dataset.up>0?'گران':'ارزان'} شود؟`))return;const r=await api('bulk_price',{cat,pct:p*b.dataset.up});alert(`قیمت ${r.n} آیتم تغییر کرد`);S=await api('state');go('price')});
 $('#aa').onclick=async()=>{if(!confirm('روی همه اعمال شود؟'))return;await api('save_pricing',{all:{pm:val('am'),pv:nv('av')}});go('price')};
 $('#rs').onclick=async()=>{await api('save_pricing',{round:nv('rd')});go('price')};
 $$('[data-it]').forEach(b=>b.querySelector('.del1').onclick=async()=>{if(confirm('این آیتم از منو حذف شود؟ گزارش‌های قبلی می‌ماند.')){await api('delete_product',{id:+b.dataset.it});go('price')}});
 $$('[data-it]').forEach(b=>b.querySelector('.sv1').onclick=async()=>{const rec=z=>[...b.querySelectorAll(`[data-${z}]`)].map(i=>({material_id:+i.dataset[z],qty:n(i.value),raw:i.value.trim()})).filter(r=>r.raw!=='').map(({material_id,qty})=>({material_id,qty}));await api('save_pricing',{sizes:b.querySelector('.sz').checked?{s:{price:n(b.querySelector('.ps').value),recipe:rec('s')},l:{price:n(b.querySelector('.pl').value),recipe:rec('l')}}:null,name:b.querySelector('.nm1').value,category:b.querySelector('.ct1').value,active:b.querySelector('.ac1').checked,id:+b.dataset.it,pm:b.querySelector('.md').value,price:n(b.querySelector('.man').value),pv:n(b.querySelector('.vl').value),recipe:[...b.querySelectorAll('[data-m]')].map(i=>({material_id:+i.dataset.m,qty:n(i.value)})).filter(r=>r.qty>0)});alert('ذخیره شد');go('price')})};

V.set=async()=>{const s=await api('settings'),u=await api('users'),codes=await api('codes'),prices=await api('prices'),ui=s.ui,data=JSON.stringify(await api('export'));
 const mgrs=u.filter(x=>x.role=='manager').length,used=codes.filter(c=>c.used),free=codes.filter(c=>!c.used),kind=c=>c.type=='debt'?'نسیه':'تخفیف '+c.pct+'٪';
 const fold=(t,h,open,ic)=>`<details class="card" ${open?'open':''}><summary>${ic?img(ic,'ic mini-ic'):''} <b>${t}</b></summary>${h}</details>`;
 const sn=(l,c)=>opt(l.map((x,i)=>[i,(i+1)+' · '+x[0]]),c);
 main.innerHTML=`<button class="item" id="att"><span class="withic">${img('attend')} حضور و غیاب و حقوق</span><span>‹</span></button>`+fold('بکاپ',`<button class="p wide" id="bk">گرفتن بکاپ</button><label>بازیابی از فایل<input type="file" id="rsf" accept=".json"></label>`,1,'backup')+
 fold('فونت',`<label>فونت داخل اپ<select id="fa1">${opt(FONTS,s.fonts.app||'')}</select></label><label>فونت روی فیش<select id="fr1">${opt(FONTS,s.fonts.receipt||'')}</select></label><div id="fpv" class="fpv"></div><small>بار اول هر فونت با اینترنت دانلود می‌شود. قبل از انتخاب، پ چ ژ گ و عددها را در نمونه ببین.</small>`,0,'design')+fold('صدای پرداخت',`<label>صدای پرداخت موفق<select id="so">${sn(OKS,s.sounds.ok)}</select></label><label>صدای تراکنش ناموفق<select id="se">${sn(ERS,s.sounds.err)}</select></label><small>با انتخاب هر کدام پخش می‌شود. اگر دکمه‌ی بی‌صدای گوشی روشن باشد صدا نمی‌آید.</small>`,0,'bar')+
 fold('کدهای یک‌بارمصرف',`${inp('cpct','درصد تخفیف (10 تا 100)',10,'text','numeric')}<button class="p wide" id="cd">ساخت کد تخفیف</button><button class="p wide" id="cb">ساخت کد نسیه</button><small>هر کد فقط یک بار کار می‌کند. چند کد بسازید و پیش خودتان نگه دارید تا تلفنی بدهید.</small><h3>استفاده‌نشده (${free.length})</h3>${free.map(c=>`<div class="box row"><b class="code">${c.code}</b><span class="sp">${kind(c)}</span><button data-cx="${c.id}">حذف</button></div>`).join('')||'<small>ندارید</small>'}<h3>استفاده‌شده (${used.length})</h3>${used.slice(0,50).map(c=>`<div class="box"><b>${c.code}</b> · ${kind(c)}<br><small>${date(c.used.at)} · صندوق‌دار: ${esc(c.used.user)} · مشتری: ${esc(c.used.customer||'—')} · سفارش ${c.used.no} · ${fa(c.used.amount)} ریال</small></div>`).join('')||'<small>هنوز هیچ</small>'}`)+
 fold(`حساب‌های کاربری (${u.length})`,`<small>مدیر: ${mgrs} از 2 · صندوق‌دار: ${u.length-mgrs}</small>${u.map(x=>`<div class="box row"><span class="sp">${esc(x.name)} <small>${x.role=='manager'?'مدیر':'صندوق‌دار'}${x.id==me().id?' (شما)':''}</small></span>${x.id==me().id?'':`<button data-role="${x.id}" data-r="${x.role=='manager'?'cashier':'manager'}">${x.role=='manager'?'صندوق‌دار شود':'مدیر شود'}</button><button class="d" data-du="${x.id}">پاک</button>`}</div>`).join('')}
 ${inp('uo','رمز فعلی خودتان (برای هر تغییر لازم است)','','password')}<h3>تغییر نام و رمز</h3><label>کاربر<select id="eu">${opt(u.map(x=>[x.id,x.name]),me().id)}</select></label>${inp('un2','نام کاربری',me().name)}${inp('up2','رمز جدید (خالی = بدون تغییر)','','password')}<button class="p wide" id="cu">ذخیره</button>
 <h3>حساب جدید</h3>${inp('nun','نام')}${inp('nup','رمز','','password')}<label>دسترسی<select id="nur">${opt([['cashier','صندوق‌دار'],['manager','مدیر']])}</select></label><button class="p wide" id="nua">افزودن</button>`)+
 fold('تاریخچه قیمت‌ها',prices.length?table(['تاریخ','نام','قبل','بعد'],prices.map(p=>[`${date(p.at)}<br><small>${esc(p.user)}</small>`,`${esc(p.name)}<br><small>${p.kind=='menu'?'منو':'ماده اولیه'}</small>`,fa(p.old),fa(p.new)])):'<small>از این به بعد هر تغییر قیمت اینجا ثبت می‌شود.</small>')+
 fold('ظاهر',`<label class="chk"><input type="checkbox" id="dk" ${ui.dark?'checked':''}> حالت شب</label><label>اندازه نوشته<select id="fs">${opt([[14,'کوچک'],[16,'معمولی'],[18,'بزرگ']],ui.font||16)}</select></label><label>رنگ اصلی<select id="co">${opt([['#3b2a1d','قهوه‌ای'],['#6b4429','قهوه‌ای روشن'],['#24463a','سبز تیره'],['#1f2a44','سرمه‌ای']],ui.color)}</select></label><button class="p wide" id="uis">ذخیره</button>`)+
 fold(`پیامک‌های ارسال‌نشده (${s.pending.length})`,s.pending.map(m=>`<div class="box">${esc(m.mobile)}<br><small>${esc(m.text)}</small><a class="btn" data-s="${m.id}" href="sms:${esc(m.mobile)}&body=${encodeURIComponent(m.text)}">ارسال</a></div>`).join('')||'<small>موردی نیست</small>');
 const fprev=async f=>{const p=$('#fpv');p.textContent='در حال بارگذاری…';await loadFont(f);p.style.fontFamily=f?`"${f}",Tahoma`:'';p.innerHTML='پسته، چای، ژله و گردو<br>لته کلاسیک · 3,000,000 ریال'};
 const saveF=async f=>{const x={app:val('fa1'),receipt:val('fr1')};S.fonts=x;await api('settings',{fonts:x});useFonts(x);fprev(f)};$('#fa1').onchange=()=>saveF(val('fa1'));$('#fr1').onchange=()=>saveF(val('fr1'));
 $('#bk').onclick=async()=>{await share(backupFile(data));await api('backed_up')};$('#att').onclick=()=>go('attend');
 const saveSnd=async k=>{const x={ok:+val('so'),err:+val('se')};S.sounds=x;snd(k);await api('settings',{sounds:x})};$('#so').onchange=()=>saveSnd('ok');$('#se').onchange=()=>saveSnd('err');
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

const backupFile=data=>new File([data],`cafe-backup-${new Date().toISOString().slice(0,10)}.json`,{type:'application/json'});
async function askBackup(){const f=backupFile(JSON.stringify(await api('export')));$('#pop').innerHTML=`<div class="modal"><div class="card center">${img('backup','ic big-ic')}<h3>شیفت بسته شد. بکاپ بگیرید</h3><button class="p wide" id="bk2">گرفتن بکاپ</button><button class="wide" id="close">بعداً</button></div></div>`;
 $('#close').onclick=()=>$('#pop').innerHTML='';$('#bk2').onclick=async()=>{await share(f);await api('backed_up');$('#pop').innerHTML=''}}

// ---------- پیدا کردن فیش ----------
V.find=async()=>{main.innerHTML='<input id="fq" class="full" placeholder="شماره سفارش، نام مشتری یا 4 رقم موبایل"><div id="list"></div>';
 const draw=async()=>{const l=await api('find',{q:val('fq')});if(!$('#list'))return;$('#list').innerHTML=l.map(i=>`<button class="item" data-pr="${i.id}"><span><b>سفارش ${i.no}</b> ${esc(i.customer||'')}<br><small>${date(i.at)}${i.status=='debt'?' · نسیه':i.status=='refunded'?' · مرجوع':''}</small></span><span>${fa(i.total)}<br><small>چاپ دوباره</small></span></button>`).join('')||card('','پیدا نشد');bindRecent()};
 $('#fq').oninput=draw;await draw()};

// ---------- حضور و غیاب ----------
const hm=h=>{const m=Math.round(h*60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const clockT=t=>new Date(t*1000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
let am=0;
V.attend=async()=>{const d=await api('attendance');const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-jparts(a).d+1);let from=a,to=new Date(Date.now()+60000);
 if(am==1){const e=new Date(a);e.setDate(e.getDate()-1);from=new Date(e);from.setDate(from.getDate()-jparts(e).d+1);to=a}
 const rp=await api('attend_report',{from:from/1000,to:to/1000});
 main.innerHTML=card('ورود و خروج امروز',d.staff.map(x=>`<div class="box row"><span class="sp">${esc(x.name)}${x.open?`<br><small>از ${clockT(x.open.in)} سر کار است</small>`:''}</span><button class="${x.open?'d':'p'}" data-cl="${x.id}">${x.open?'خروج':'ورود'}</button></div>`).join('')||'<small>اول پرسنل را اضافه کنید.</small>')+
 `<div class="chips"><button data-am="0" class="${am==0?'on':''}">این ماه</button><button data-am="1" class="${am==1?'on':''}">ماه قبل</button></div>`+
 card('ساعت کار و حقوق',rp.map((x,k)=>`<div class="box"><b>${esc(x.name)}</b> <small>${x.type=='month'?'ماهانه':'ساعتی'} ${fa(x.wage)}</small>${kv('روز / ساعت',x.days+' روز · '+hm(x.hours))}${x.unpaid?kv('پرداخت‌نشده',hm(x.unpaidHours)+' ساعت · '+fa(x.due)+' ریال',1)+`<button class="p wide" data-sal="${k}">پرداخت حقوق</button>`:x.hours?'<small>✓ پرداخت شده</small>':''}</div>`).join('')||'<small>—</small>')+
 `<details class="card"><summary><b>ثبت یا اصلاح دستی ساعت</b></summary><label>پرسنل<select id="ms">${opt(d.staff.map(x=>[x.id,x.name]))}</select></label>${jpick('at','تاریخ')}${inp('ti','ورود','09:00','time')}${inp('to','خروج','17:00','time')}<small>اگر خروج قبل از ورود باشد، روز بعد حساب می‌شود.</small><button class="p wide" id="ma">ثبت</button>${d.records.map(r=>`<div class="box row"><span class="sp">${esc(r.name)}<br><small>${jdate(r.in)} · ${clockT(r.in)} تا ${r.out?clockT(r.out):'…'}${r.paid?' · پرداخت‌شده':''}</small></span>${r.paid?'':`<button class="d mini" data-ra="${r.id}">حذف</button>`}</div>`).join('')}</details>`+
 `<details class="card" ${d.staff.length?'':'open'}><summary><b>پرسنل</b></summary><label>ویرایش یا جدید<select id="se2"><option value="">+ پرسنل جدید</option>${opt(d.staff.map(x=>[x.id,x.name]))}</select></label>${inp('sn2','نام')}<label>نوع حقوق<select id="sty">${opt([['hour','ساعتی'],['month','ماهانه']])}</select></label>${inp('sw2','دستمزد (ریال)','','text','numeric')}<button class="p wide" id="sv2">ذخیره</button><button class="d wide" id="sd2" hidden>حذف</button></details>`;
 $$('[data-cl]').forEach(b=>b.onclick=async()=>{await api('clock',{id:+b.dataset.cl});V.attend()});
 $$('[data-am]').forEach(b=>b.onclick=()=>{am=+b.dataset.am;V.attend()});
 $$('[data-ra]').forEach(b=>b.onclick=async()=>{if(confirm('این ثبت حذف شود؟')){await api('delete_att',{id:+b.dataset.ra});V.attend()}});
 $('#ma').onclick=async()=>{const day=jread('at'),at=id=>{const [h,m]=val(id).split(':'),x=new Date(day);x.setHours(+h,+m,0,0);return x/1000};const i=at('ti');let o=at('to');if(o<=i)o+=86400;await api('save_att',{staff_id:+val('ms'),in:i,out:o});alert('ثبت شد');V.attend()};
 $('#se2').onchange=()=>{const x=d.staff.find(y=>y.id==$('#se2').value);$('#sn2').value=x?.name||'';$('#sty').value=x?.type||'hour';$('#sw2').value=x?.wage||'';$('#sd2').hidden=!x};
 $('#sv2').onclick=async()=>{await api('save_staff',{id:+val('se2')||null,name:val('sn2'),type:val('sty'),wage:nv('sw2')});V.attend()};
 $('#sd2').onclick=async()=>{if(confirm('حذف شود؟')){await api('delete_staff',{id:+val('se2')});V.attend()}};
 $$('[data-sal]').forEach(b=>b.onclick=()=>{const x=rp[b.dataset.sal];$('#pop').innerHTML=`<div class="modal"><div class="card"><h3>حقوق ${esc(x.name)}</h3>${kv('ساعت پرداخت‌نشده',hm(x.unpaidHours))}${inp('sam','مبلغ پرداختی (ریال)',x.due,'text','numeric')}<label class="chk"><input type="checkbox" id="sfc"> از نقد صندوق</label><button class="p wide" id="ok">پرداخت شد</button><button class="wide" id="no">بازگشت</button></div></div>`;
  $('#no').onclick=()=>$('#pop').innerHTML='';$('#ok').onclick=async()=>{await api('pay_salary',{id:x.id,amount:nv('sam'),from_cash:$('#sfc').checked,from:from/1000,to:to/1000});$('#pop').innerHTML='';V.attend()}})};

// ---------- صدا ----------
// هر نُت: [فرکانس، شروع، مدت، شکل موج، بلندی، فرکانس پایانی]
const coin=(t,f=1975,v=.5)=>[[988,t,.07,'square',v*.6],[f,t+.07,.45,'square',v*.6],[f*2,t+.07,.3,'sine',v*.3]];
const bell=(t,f,v=.6,d=.9)=>[[f,t,d,'sine',v],[f*2.76,t,d*.5,'sine',v*.4],[f*5.4,t,d*.25,'sine',v*.2]];
const clink=(t,f)=>[[f,t,.09,'triangle',.7],[f*1.51,t,.07,'square',.2]];
const OKS=[['سکه کلاسیک',coin(0,1319)],['دو سکه',[...coin(0,1319),...coin(.18,1568)]],['کاچینگ',[...clink(0,1800),...bell(.1,1568)]],['کشوی صندوق',[[180,0,.16,'sawtooth',.6,90],...bell(.17,2093)]],['ریزش سکه',[0,1,2,3,4,5,6].flatMap(i=>clink(i*.07,2200+(i*397)%900))],['سکه روی میز',[...clink(0,3100),...clink(.13,2900),...clink(.22,3000),...bell(.28,2600,.3,.5)]],['زنگ صندوق',bell(0,1760,.8,1.3)],['زنگ دوتایی',[...bell(0,1319),...bell(.22,1760)]],['کلید و زنگ',[...clink(0,900),...clink(.09,1100),...bell(.2,2349)]],['گنج',[1047,1319,1568,2093].flatMap((f,i)=>bell(i*.1,f,.45,.7))]];
const ERS=[['ارور کلاسیک',[[220,0,.22,'square',.8],[165,.25,.4,'square',.8]]],['دو نت پایین',[[440,0,.25,'sawtooth',.8],[294,.27,.45,'sawtooth',.8]]],['رد شد',[[150,0,.18,'sawtooth',1],[150,.24,.35,'sawtooth',1]]],['سه بوق',[0,1,2].map(i=>[950,i*.22,.14,'square',.8])],['افتان',[[700,0,.7,'sawtooth',.8,90]]],['آلارم',[0,1,2,3].flatMap(i=>[[880,i*.3,.15,'square',.8],[660,i*.3+.15,.15,'square',.8]])],['غلط مسابقه',[[110,0,.8,'sawtooth',1],[116,0,.8,'square',.6]]],['خطای سیستم',[[523,0,.12,'square',.8],[523,.15,.12,'square',.8],[262,.3,.5,'square',.8]]],['بوق ممتد',[[1000,0,.9,'square',.7]]],['وا وا',[[311,0,.25,'sawtooth',.8,290],[294,.28,.25,'sawtooth',.8,272],[277,.56,.6,'sawtooth',.8,220]]]];
let AC=null;
function ac(){try{AC??=new (window.AudioContext||window.webkitAudioContext)();if(AC.state!='running')AC.resume()}catch{}return AC}
document.addEventListener('pointerdown',()=>ac());
function snd(k){const x=ac();if(!x)return;const list=k=='ok'?OKS:ERS,seq=(list[S?.sounds?.[k]]||list[0])[1],out=x.createDynamicsCompressor();out.connect(x.destination);
 for(const [f,t,d,w,v,f2] of seq){const o=x.createOscillator(),g=x.createGain(),s=x.currentTime+t+.01;o.type=w;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(out);o.start(s);o.stop(s+d+.02)}}

// ---------- فیش مناسبتی ----------
const TH_ICON={bean:'M12 3c5 0 8 4 8 9s-3 9-8 9-8-4-8-9 3-9 8-9zM14 4c-5 5 1 11-4 16',flower:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 9c-3-2-2-7 0-7s3 5 0 7zM15 12c2-3 7-2 7 0s-5 3-7 0zM12 15c3 2 2 7 0 7s-3-5 0-7zM9 12c-2 3-7 2-7 0s5-3 7 0z',leaf:'M4 20C4 9 11 4 20 4c0 11-7 16-16 16zM4 20L14 10',flame:'M12 2c1 5 7 7 7 13a7 7 0 01-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-7 2-10z',pom:'M12 7a8 7.5 0 100 15 8 7.5 0 000-15zM9 7L8 2l4 3 4-3-1 5M9 13h.01M13 15h.01M10 17h.01',heart:'M12 21C5 15 2 12 2 8a5 5 0 0110-1 5 5 0 0110 1c0 4-3 7-10 13z',star:'M12 2l3 7 7 .5-5.5 4.5 2 7-6.500-4-6.500 4 2-7L2 9.500 9 9z',moon:'M20 15A9 9 0 119 4a7 7 0 0011 11z',cake:'M4 21v-8h16v8zM4 16c3 2 5-2 8 0s5-2 8 0M12 13V8M12 3c2 2 1 4 0 4s-2-2 0-4zM2 21h20',book:'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zM12 6v14',cap:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6'};
const TH={nowruz:{name:'نوروز',icon:'flower',title:'نوروز مبارک',wish:'سالی پر از شادی و حال خوب'},sizdah:{name:'سیزده‌بدر',icon:'leaf',title:'سیزده‌بدر خوش',wish:'روز طبیعت مبارک'},teacher:{name:'روز معلم',icon:'book',title:'روز معلم مبارک',wish:'با سپاس از همه‌ی معلم‌ها'},mehregan:{name:'مهرگان',icon:'leaf',title:'جشن مهرگان فرخنده',wish:'پاییزتان پر از مهر'},student:{name:'روز دانشجو',icon:'cap',title:'روز دانشجو مبارک',wish:'به امید روزهای روشن'},yalda:{name:'شب یلدا',icon:'pom',title:'یلدا مبارک',wish:'بلندترین شب سال، گرم و شیرین'},sepand:{name:'سپندارمذگان',icon:'heart',title:'سپندارمذگان خجسته',wish:'روز عشق و زن و زمین'},suri:{name:'چهارشنبه‌سوری',icon:'flame',title:'چهارشنبه‌سوری مبارک',wish:'زردی من از تو، سرخی تو از من'},valentine:{name:'ولنتاین',icon:'heart',title:'ولنتاین مبارک',wish:'روزتان پر از عشق'},mother:{name:'روز مادر و زن',icon:'flower',title:'روز مادر مبارک',wish:'برای همه‌ی مادران و زنان سرزمینم'},man:{name:'روز مرد و پدر',icon:'star',title:'روز پدر و مرد مبارک',wish:'سایه‌تان همیشه مستدام'},girl:{name:'روز دختر',icon:'flower',title:'روز دختر مبارک',wish:'لبخندت همیشگی'},fitr:{name:'عید فطر',icon:'moon',title:'عید فطر مبارک',wish:'طاعات قبول'},ghadir:{name:'عید غدیر',icon:'star',title:'عید غدیر مبارک',wish:'شاد باشید'},bday:{name:'تولد',icon:'cake',title:'تولدت مبارک!',wish:'امیدواریم سال پیش رو عالی باشد'}};
const FIXED={nowruz:(m,d)=>m==1&&d<=12,sizdah:(m,d)=>m==1&&d==13,teacher:(m,d)=>m==2&&d==12,mehregan:(m,d)=>m==7&&d==16,student:(m,d)=>m==9&&d==16,yalda:(m,d)=>m==9&&d==30,sepand:(m,d)=>m==11&&d==29};
const LUNAR={mother:[6,20],man:[7,13],girl:[11,1],fitr:[10,1],ghadir:[12,18]};
const lf=new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura',{month:'numeric',day:'numeric'});
function occasionOf(t,cfg={}){const d=new Date(t*1000),j=jparts(d),next=n=>jparts(new Date(t*1000+n*864e5)),man=cfg.dates||{};
 // تاریخ دستی برای مناسبت‌های قمری بر محاسبه خودکار مقدم است
 for(const k in LUNAR){const v=man[k];if(v){const [m,x]=v.split('/').map(Number);if(j.m==m&&j.d==x)return k}}
 for(const k in FIXED)if(FIXED[k](j.m,j.d))return k;
 if(j.m==12&&d.getDay()==2&&next(1).m==12&&next(8).m!=12)return'suri';
 if(d.getMonth()==1&&d.getDate()==14)return'valentine';
 const p={};lf.formatToParts(d).forEach(x=>p[x.type]=parseInt(x.value));for(const k in LUNAR)if(!man[k]&&p.month==LUNAR[k][0]&&p.day==LUNAR[k][1])return k;return null}
function themeFor(i,cfg={}){const mode=cfg.mode||'auto';if(mode=='off')return null;if(i.bday&&cfg.bday!==false)return TH.bday;if(mode!='auto')return TH[mode]||null;return TH[occasionOf(i.paid||i.debt_at,cfg)]||null}
const occHtml=(c={})=>`<label>حالت<select id="om">${opt([['auto','خودکار بر اساس تاریخ'],['off','خاموش'],...Object.entries(TH).filter(([k])=>k!='bday').map(([k,v])=>[k,'همیشه: '+v.name])],c.mode||'auto')}</select></label><label class="chk"><input type="checkbox" id="ob" ${c.bday!==false?'checked':''}> فیش تولد (یک روز قبل تا یک روز بعد)</label><details><summary>تاریخ مناسبت‌های قمری</summary><small>خودکار حساب می‌شود ولی ممکن است یک روز با تقویم ایران فرق کند. در صورت نیاز تاریخ شمسی امسال را به شکل ماه/روز بنویسید (مثلاً 9/22).</small>${Object.keys(LUNAR).map(k=>inp('od_'+k,TH[k].name,c.dates?.[k]||'')).join('')}</details>`;
function occRead(){const dates={};for(const k in LUNAR){const v=val('od_'+k);if(/^\d{1,2}\/\d{1,2}$/.test(v))dates[k]=v}return{mode:val('om'),bday:$('#ob').checked,dates}}

navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
me()?restoreDraft().then(()=>go(Object.keys(cart.items).length||!isMgr()?'pos':'dash')).catch(()=>login()):login();
