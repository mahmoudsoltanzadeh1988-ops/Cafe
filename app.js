let token=sessionStorage.getItem('t'),S=null,tab='pos',cart=blank();
function blank(){return{id:null,items:{},customer_id:null,customer:'',table_no:'',discount:0}}
const $=s=>document.querySelector(s),main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>Math.round(n||0).toLocaleString('en-US');
const date=t=>t?new Date(t*1000).toLocaleString('fa-IR-u-nu-latn',{dateStyle:'short',timeStyle:'short'}):'—';
const en=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const val=id=>en($('#'+id).value.trim());
const nv=id=>+val(id).replace(/[,٬،\s]/g,'')||0;
// لیست مشتریان با جستجو و امکان ساخت مشتری جدید در همان‌جا
async function picker(box,title,onPick){
 box.innerHTML=`<div class="sheet"><b>${title}</b><input class="s" placeholder="جستجوی نام یا موبایل"><div class="plist"></div><button class="nw">+ ${title} جدید</button><div class="nf"></div></div>`;
 const s=box.querySelector('.s'),pl=box.querySelector('.plist');
 const f=async()=>{const l=await api('customers',{q:en(s.value.trim())});pl.innerHTML=l.map((c,i)=>`<button data-i="${i}"><span>${esc(c.name)}<br><small>${esc(c.mobile)}${c.referrer?' · معرف: '+esc(c.referrer):''}</small></span><small>اعتبار ${fa(c.credit)}</small></button>`).join('')||'<small>مشتری پیدا نشد</small>';
  pl.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>onPick(l[b.dataset.i]))};
 s.oninput=f;await f();
 box.querySelector('.nw').onclick=()=>{const n=box.querySelector('.nf'),typed=en(s.value.trim()),isNum=/^\d+$/.test(typed);
  n.innerHTML=`<label>نام<input class="nn" value="${isNum?'':esc(typed)}"></label><label>موبایل<input class="nm" inputmode="numeric" value="${isNum?esc(typed):''}"></label><button class="p ok">ثبت و انتخاب</button>`;
  n.querySelector('.ok').onclick=async()=>{const name=n.querySelector('.nn').value.trim(),mobile=en(n.querySelector('.nm').value.trim());const r=await api('add_customer',{name,mobile});onPick({id:r.id,name,mobile,credit:0})}}}
async function api(n,d={}){try{return await local(n,d)}catch(e){alert(e instanceof Err?e.message:'خطا در ذخیره اطلاعات');throw e}}
const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td>موردی نیست</td></tr>'}</table></div>`;
const chart=data=>{const m=Math.max(1,...data.map(d=>d[1]));return data.map(([k,v])=>`<div class="row" style="flex-wrap:nowrap"><span style="width:95px">${esc(k)}</span><div style="flex:1"><div class="bar" style="width:${Math.max(0,v/m*100)}%"></div></div><span>${fa(v)}</span></div>`).join('')||'<small>داده‌ای نیست</small>'};
const inp=(id,label,v='',type='text')=>`<label>${label}<input id="${id}" type="${type}" value="${esc(v)}"></label>`;

async function login(){$('#nav').innerHTML='';const h=(await api('has_users')).has;
 main.innerHTML=`<div class="card" style="max-width:340px;margin:40px auto"><h3>${h?'ورود':'ساخت حساب مدیر'}</h3>${inp('n','نام')}${inp('pw','رمز (حداقل 4 رقم)','','password')}<div class="row"><button class="p" id="go">${h?'ورود':'ساخت'}</button></div></div>`;
 $('#go').onclick=async()=>{token=(await api(h?'login':'setup',{name:val('n'),pin:val('pw')})).token;sessionStorage.setItem('t',token);go('pos')}}

const TABS=[['pos','سفارش'],['bar','بار'],['cust','مشتریان'],['shift','شیفت'],['hist','فاکتورها'],['exp','هزینه/خرید'],['stock','انبار'],['menu','منو',1],['rep','گزارش',1],['set','تنظیمات',1]];
async function go(t){tab=t;S=await api('state');const m=S.user.role=='manager';
 $('#nav').innerHTML=TABS.filter(x=>m||!x[2]).map(([k,n])=>`<button class="${k==t?'on':''}" onclick="go('${k}')">${n}</button>`).join('')+'<button onclick="token=null;sessionStorage.clear();logout();cart=blank();login()">خروج</button>';
 await V[t]()}
const V={};
const total=()=>Object.entries(cart.items).reduce((s,[p,q])=>s+(S.products.find(x=>x.id==p)?.price||0)*q,0)-cart.discount;

V.pos=()=>{if(!S.shift){main.innerHTML='<div class="card">شیفت باز نیست. <button class="p" onclick="go(\'shift\')">باز کردن شیفت</button></div>';return}
 main.innerHTML=(S.low.length?`<div class="card warn">⚠️ رو به اتمام: ${S.low.map(x=>esc(x.name)+' ('+fa(x.stock)+' '+esc(x.unit)+')').join('، ')}</div>`:'')+
 (S.open.length?`<div class="card"><b>سفارش‌های باز:</b> ${S.open.map(o=>`<button onclick="load(${o.id})">#${fa(o.id)} ${o.table_no?'میز '+esc(o.table_no):esc(o.customer||'')}</button>`).join(' ')}</div>`:'')+
 `<div class="cols"><div>${[...new Set(S.products.map(p=>p.category))].map(c=>`<div class="card"><h3>${esc(c)}</h3><div class="grid">${S.products.filter(p=>p.category==c).map(p=>`<button data-p="${p.id}" onclick="add(${p.id},1)">${esc(p.name)}<br><small>${fa(p.price)}</small></button>`).join('')}</div></div>`).join('')}</div><div class="card" id="cart"></div></div><button id="fab" class="p" onclick="$('#cart').scrollIntoView({behavior:'smooth'})"></button>`;drawCart()};
function add(p,n){cart.items[p]=(cart.items[p]||0)+n;if(cart.items[p]<=0)delete cart.items[p];drawCart()}
function drawCart(){const m=S.user.role=='manager';
 $('#cart').innerHTML=`<h3>${cart.id?'فاکتور #'+fa(cart.id):'سفارش جدید'}</h3>
 <div class="row"><input placeholder="شماره میز" size="8" value="${esc(cart.table_no)}" oninput="cart.table_no=this.value"><button onclick="pick()">${cart.customer_id?'👤 '+esc(cart.customer):'انتخاب مشتری'}</button></div><div id="pick"></div><div id="cred"></div>
 ${Object.entries(cart.items).map(([p,q])=>{const x=S.products.find(y=>y.id==p);return `<div class="row"><span class="sp">${esc(x?.name)}</span><button onclick="add(${p},-1)">−</button><b>${fa(q)}</b><button onclick="add(${p},1)">+</button><span>${fa((x?.price||0)*q)}</span></div>`}).join('')}
 ${m?`<div class="row">تخفیف (ریال) <input size="8" inputmode="numeric" value="${cart.discount||''}" onchange="cart.discount=+en(this.value)||0;drawCart()"></div>`:''}
 <h3>جمع: ${fa(total())} ریال</h3>
 <div class="row"><button onclick="save().then(()=>{cart=blank();go('pos')})">ثبت و ارسال به بار</button><button class="p" onclick="checkout()">تسویه</button><button onclick="cart=blank();go('pos')">جدید</button>${m&&cart.id?'<button class="d" onclick="cancel()">لغو فاکتور</button>':''}</div>`;marks();showCredit()}
function pick(){picker($('#pick'),'مشتری',c=>{cart.customer_id=c.id;cart.customer=c.name;drawCart()})}
async function showCredit(){const id=cart.customer_id,box=$('#cred');if(!box)return;if(!id)return box.innerHTML='';const c=await api('customer',{id});if(cart.customer_id!=id||!box.isConnected)return;
 box.innerHTML=`<div class="credit">اعتبار مشتری: <b>${fa(c.credit)}</b> ریال<br><small>در این فاکتور تا ${fa(Math.max(0,Math.min(c.credit,Math.floor(total()/2))))} ریال کم می‌شود</small></div>`}
function marks(){const n=Object.values(cart.items).reduce((a,b)=>a+b,0);document.querySelectorAll('[data-p]').forEach(b=>b.dataset.n=cart.items[b.dataset.p]?fa(cart.items[b.dataset.p]):'');const f=$('#fab');if(f){f.hidden=!n;f.textContent=`مشاهده سفارش (${fa(n)}) · ${fa(total())} ریال`;new IntersectionObserver((e,o)=>{if(!f.isConnected)return o.disconnect();f.style.visibility=e[0].isIntersecting?'hidden':''},{threshold:.2}).observe($('#cart'))}}
async function save(){const r=await api('save_invoice',{...cart,items:Object.entries(cart.items).map(([p,q])=>({product_id:p,qty:q}))});cart.id=r.id;return r.id}
async function load(id){const i=await api('invoice',{id});cart={id,items:{},customer_id:i.customer_id,customer:i.customer,table_no:i.table_no,discount:i.discount};i.items.forEach(x=>cart.items[x.product_id]=x.qty);drawCart()}
async function cancel(){if(confirm('فاکتور لغو شود؟')){await api('cancel',{id:cart.id});cart=blank();go('pos')}}
async function checkout(){const id=await save(),t=total(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,max=c?Math.max(0,Math.min(c.credit,Math.floor(t/2))):0;
 let use=max>0,method='card';
 main.innerHTML=`<div class="card" style="max-width:420px;margin:auto"><h3>تسویه فاکتور #${fa(id)}</h3><p>مبلغ فاکتور: <b>${fa(t)}</b> ریال</p>
 ${c?`<div class="credit">${esc(c.info.name)} — اعتبار: <b>${fa(c.credit)}</b> ریال${max?`<label class="chk"><input type="checkbox" id="use" checked> کسر ${fa(max)} ریال از اعتبار</label>`:''}</div>`:''}
 <div class="row seg"><button data-m="card">کارت</button><button data-m="cash">نقد</button><button data-m="mix">ترکیبی</button></div><div id="mix" hidden>${inp('cash','مبلغ نقدی','')}</div><h3 id="rest"></h3>
 <button class="p wide" id="ok">پرداخت شد</button><button class="wide" id="okp">پرداخت شد + چاپ فیش</button><button class="wide" onclick="go('pos')">بازگشت</button></div>`;
 $('#cash').inputMode='numeric';
 const calc=()=>{const credit=use?max:0,due=t-credit,cash=method=='cash'?due:method=='mix'?nv('cash'):0;return{credit,cash,card:due-cash,due}};
 const upd=()=>{const x=calc();main.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m==method));$('#mix').hidden=method!='mix';
  $('#rest').textContent=method=='cash'?'دریافت نقدی: '+fa(x.cash):method=='card'?'روی پوز بزنید: '+fa(x.card):'روی پوز بزنید: '+fa(x.card)+' · نقد: '+fa(x.cash)};
 if($('#use'))$('#use').onchange=e=>{use=e.target.checked;upd()};$('#cash').oninput=upd;
 main.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{method=b.dataset.m;upd()});upd();
 const done=async print=>{const x=calc();if(x.card<0)return alert('مبلغ نقدی بیشتر از فاکتور است');await api('pay',{id,credit:x.credit,cash:x.cash,card:x.card});cart=blank();if(print)await receipt(id);go('pos')};
 $('#ok').onclick=()=>done(false);$('#okp').onclick=()=>done(true);scrollTo(0,0)}
async function receipt(id){const i=await api('invoice',{id});$('#print').innerHTML=`<center><h3>${esc(S.cafe)}</h3>فاکتور ${fa(i.id)} · ${date(i.paid||i.created)}${i.table_no?' · میز '+esc(i.table_no):''}</center><hr>
 ${table(['آیتم','تعداد','مبلغ'],i.items.map(x=>[esc(x.name),fa(x.qty),fa(x.qty*x.price)]))}<p>جمع: ${fa(i.subtotal)}<br>تخفیف: ${fa(i.discount)}<br>از اعتبار: ${fa(i.credit_used)}<br><b>پرداختی: ${fa(i.cash+i.card)} ریال</b></p>`;window.print()}

V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>`<div class="card"><h3>#${fa(o.id)} ${o.table_no?'— میز '+esc(o.table_no):''}</h3>${o.items.map(i=>`<div>${fa(i.qty)} × ${esc(i.name)}</div>`).join('')}<div class="row"><button class="p" onclick="api('bar_done',{id:${o.id}}).then(V.bar)">آماده شد</button></div></div>`).join('')||'<div class="card">سفارشی در صف نیست</div>'};
setInterval(()=>{if(token&&tab=='bar')V.bar()},5000);

V.cust=async()=>{let ref=null;main.innerHTML=`<div class="card"><h3>مشتری جدید</h3>${inp('cn','نام')}${inp('cm','موبایل')}${inp('cc','کد ملی (اختیاری)')}<div class="row"><button id="rf">انتخاب معرف (اختیاری)</button><button id="rx" hidden>حذف معرف</button></div><div id="rbox"></div><button class="p wide" id="addc">ثبت مشتری</button></div><div class="card"><div class="row"><input id="q" placeholder="جستجو"><button id="lost">30 روز نیامده‌اند</button></div><div id="list"></div></div><div id="det"></div>`;
 $('#cm').inputMode=$('#cc').inputMode='numeric';
 const setRef=c=>{ref=c;$('#rbox').innerHTML='';$('#rf').textContent=c?'معرف: '+c.name:'انتخاب معرف (اختیاری)';$('#rx').hidden=!c};
 $('#rf').onclick=()=>picker($('#rbox'),'معرف',setRef);$('#rx').onclick=()=>setRef(null);
 let only=false;const f=async()=>{let l=await api('customers',{q:val('q')});if(only)l=l.filter(c=>!c.last||c.last<Date.now()/1000-30*86400);
  $('#list').innerHTML=l.map(c=>`<button class="item" onclick="detail(${c.id})"><span><b>${esc(c.name)}</b><br><small>${esc(c.mobile)}${c.referrer?' · معرف: '+esc(c.referrer):''}</small></span><span>${fa(c.credit)}<br><small>${fa(c.refs)} زیرمجموعه</small></span></button>`).join('')||'<small>مشتری‌ای نیست</small>'};
 $('#q').oninput=f;$('#lost').onclick=()=>{only=!only;f()};
 $('#addc').onclick=async()=>{await api('add_customer',{name:val('cn'),mobile:val('cm'),national_code:val('cc'),referrer:ref?.mobile||''});go('cust')};await f()};
async function detail(id){const c=await api('customer',{id});$('#det').innerHTML=`<div class="card"><h3>${esc(c.info.name)} — اعتبار ${fa(c.credit)} ریال</h3>
 <b>انقضای اعتبار</b>${table(['مبلغ','تا'],c.lots.map(l=>[fa(l.remaining),date(l.expires)]))}<b>زیرمجموعه‌ها (${fa(c.refs.length)})</b>${table(['نام','موبایل'],c.refs.map(r=>[esc(r.name),esc(r.mobile)]))}<b>بیشترین سفارش‌ها</b>${chart(c.favorites.map(x=>[x.name,x.qty]))}</div>`;$('#det').scrollIntoView()}

V.shift=async()=>{const l=await api('shifts');main.innerHTML=`<div class="card">${S.shift?`<h3>بستن شیفت</h3><div class="row">${inp('cash','نقد شمرده‌شده در صندوق')}${inp('card','جمع تسویه کارت‌خوان')}${inp('note','توضیح')}<button class="d" id="cl">بستن شیفت</button></div>`:`<h3>باز کردن شیفت</h3><div class="row">${inp('cash','موجودی اولیه صندوق',0)}<button class="p" id="op">باز کن</button></div>`}</div>
 <div class="card">گزارش شیفت: <select id="sel">${l.map(s=>`<option value="${s.id}">#${s.id} ${date(s.opened)} ${esc(s.user)}</option>`).join('')}</select></div><div id="rp"></div>`;
 const show=async id=>{const r=await api('shift_report',{id}),s=r.shift;$('#rp').innerHTML=`<div class="card"><h3>شیفت ${fa(s.id)} — ${esc(s.user)}</h3><p>${fa(r.sums.n)} فاکتور · نقد ${fa(r.sums.cash)} · کارت ${fa(r.sums.card)} · اعتبار ${fa(r.sums.credit)} · تخفیف ${fa(r.sums.discount)}</p>
  <p>نقد مورد انتظار صندوق: <b>${fa(r.expected_cash)}</b> · کارت مورد انتظار: <b>${fa(r.expected_card)}</b>${s.closed?`<br>مغایرت نقد: ${fa(s.close_cash-r.expected_cash)} · مغایرت کارت: ${fa(s.close_pos-r.expected_card)} (منفی = کسری)`:''}</p>
  <b>ریز فروش (جمعاً ${fa(r.items.reduce((a,x)=>a+x.qty,0))} عدد)</b>${table(['آیتم','تعداد','مبلغ'],r.items.map(x=>[esc(x.name),fa(x.qty),fa(x.total)]))}${chart(r.items.map(x=>[x.name,x.qty]))}</div>`};
 if($('#op'))$('#op').onclick=async()=>{await api('open_shift',{cash:val('cash')});go('pos')};
 if($('#cl'))$('#cl').onclick=async()=>{if(!confirm('شیفت بسته شود؟'))return;await api('close_shift',{cash:val('cash'),card:val('card'),note:val('note')});go('shift')};
 $('#sel').onchange=e=>show(e.target.value);if(l.length)show(l[0].id)};

V.hist=async()=>{const l=await api('history'),m=S.user.role=='manager';main.innerHTML='<div class="card">'+table(['#','زمان','مشتری','پرداختی','اعتبار',''],l.map(i=>[fa(i.id),date(i.paid),esc(i.customer||'—'),fa(i.cash+i.card),fa(i.credit_used),`<button onclick="receipt(${i.id})">فیش</button> ${i.status=='refunded'?'مرجوع شده':m?`<button class="d" onclick="refund(${i.id})">مرجوع</button>`:''}`]))+'</div>'};
async function refund(id){if(!confirm('فاکتور مرجوع شود؟ اعتبار مربوط هم برمی‌گردد.'))return;await api('refund',{id,restock:confirm('مواد مصرفی به انبار برگردد؟ (OK = بله)')});go('hist')}

V.exp=async()=>{const mats=await api('materials'),m=S.user.role=='manager',l=m?await api('expenses'):[];
 main.innerHTML=`<div class="card"><h3>ثبت هزینه یا خرید</h3><div class="row"><label>دسته<select id="ec">${['سایر','اجاره','حقوق','قبض','تعمیرات','خرید مواد'].map(x=>`<option>${x}</option>`).join('')}</select></label>${inp('et','شرح')}${inp('ea','مبلغ (ریال)')}
 <label>ماده انبار (برای خرید)<select id="em"><option value="">—</option>${mats.map(x=>`<option value="${x.id}">${esc(x.name)} (${esc(x.unit)})</option>`).join('')}</select></label>${inp('eq','مقدار خرید')}<label>از صندوق؟<select id="ef"><option value="1">بله</option><option value="">خیر</option></select></label><button class="p" id="es">ثبت</button></div></div>${m?'<div class="card">'+table(['زمان','دسته','شرح','مبلغ'],l.map(e=>[date(e.created),esc(e.category),esc(e.title),fa(e.amount)]))+'</div>':''}`;
 $('#es').onclick=async()=>{await api('expense',{category:val('ec'),title:val('et'),amount:val('ea'),material_id:val('em'),qty:val('eq'),from_cash:val('ef')});alert('ثبت شد');go('exp')}};

V.stock=async()=>{const l=await api('materials'),m=S.user.role=='manager';main.innerHTML=(m?`<div class="card"><h3 id="mt">ماده جدید</h3><div class="row">${inp('mn','نام')}${inp('mu','واحد (گرم، میلی‌لیتر…)')}${inp('ms','موجودی',0)}${inp('mm','حداقل هشدار',0)}${inp('mc','قیمت هر واحد',0)}<button class="p" id="mv">ذخیره</button></div></div>`:'')+
 '<div class="card">'+table(['ماده','موجودی','حداقل','قیمت واحد',''],l.map(x=>[esc(x.name),fa(x.stock)+' '+esc(x.unit)+(x.stock<=x.min_stock?' ⚠️':''),fa(x.min_stock),x.unit_cost.toLocaleString('en-US'),m?`<button data-id="${x.id}">ویرایش</button>`:'']))+'</div>';
 let id=null;main.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const x=l.find(y=>y.id==b.dataset.id);id=x.id;$('#mt').textContent='ویرایش '+x.name;$('#mn').value=x.name;$('#mu').value=x.unit;$('#ms').value=x.stock;$('#mm').value=x.min_stock;$('#mc').value=x.unit_cost;scrollTo(0,0)});
 if(m)$('#mv').onclick=async()=>{await api('save_material',{id,name:val('mn'),unit:val('mu'),stock:val('ms'),min_stock:val('mm'),unit_cost:val('mc')});go('stock')}};

V.menu=async()=>{const l=await api('products'),mats=await api('materials');
 main.innerHTML=`<div class="card" id="ed"></div><div class="card">${table(['آیتم','دسته','قیمت','تمام‌شده','سود',''],l.map(p=>{const c=p.recipe.reduce((s,r)=>s+r.qty*(mats.find(m=>m.id==r.material_id)?.unit_cost||0),0);return[esc(p.name)+(p.active?'':' (غیرفعال)'),esc(p.category),fa(p.price),p.recipe.length?fa(c):'—',p.recipe.length?fa(p.price-c):'—',`<button data-id="${p.id}">ویرایش</button>`]}))}</div>`;
 const edit=p=>{$('#ed').innerHTML=`<h3>${p.id?'ویرایش آیتم':'آیتم جدید'}</h3><div class="row">${inp('pn','نام',p.name)}${inp('pc','دسته',p.category)}${inp('pp','قیمت',p.price)}<label>فعال<select id="pa"><option value="1">بله</option><option value="" ${p.active?'':'selected'}>خیر</option></select></label></div><b>دستور تهیه (مقدار مصرف برای یک عدد)</b><div class="row">${mats.map(m=>`<label>${esc(m.name)} (${esc(m.unit)})<input size="7" data-m="${m.id}" value="${p.recipe.find(r=>r.material_id==m.id)?.qty||''}"></label>`).join('')||'<small>اول در بخش انبار مواد را تعریف کنید</small>'}</div><button class="p" id="ps">ذخیره</button>`;
  $('#ps').onclick=async()=>{await api('save_product',{id:p.id,name:val('pn'),category:val('pc'),price:val('pp'),active:val('pa'),recipe:[...document.querySelectorAll('[data-m]')].filter(i=>+en(i.value)>0).map(i=>({material_id:i.dataset.m,qty:en(i.value)}))});go('menu')}};
 edit({name:'',category:'',price:'',active:1,recipe:[]});main.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{edit(l.find(p=>p.id==b.dataset.id));scrollTo(0,0)})};

V.rep=async()=>{main.innerHTML=`<div class="card row">${[[1,'امروز'],[7,'7 روز'],[30,'30 روز'],[365,'یک سال']].map(([d,n])=>`<button onclick="rep(${d})">${n}</button>`).join('')}</div><div id="rp"></div>`;rep(1)};
async function rep(days){const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-days+1);const r=await api('report',{from:a/1000,to:Date.now()/1000+60});
 $('#rp').innerHTML=`<div class="card"><h3>سود تقریبی: ${fa(r.profit)} ریال</h3><p>فروش دریافتی ${fa(r.sums.sales)} (${fa(r.sums.n)} فاکتور) − قیمت تمام‌شده مواد ${fa(r.cogs)} − هزینه‌ها ${fa(r.other)}</p><small>خرید مواد در این بازه: ${fa(r.purchases)} · تخفیف: ${fa(r.discount)} · پرداخت با اعتبار: ${fa(r.sums.credit)}</small></div>
 <div class="card"><h3>فروش روزانه</h3>${chart(Object.entries(r.daily).map(([k,v])=>[new Date(k+'T12:00').toLocaleDateString('fa-IR-u-nu-latn'),v]))}</div><div class="card"><h3>تعداد سفارش هر آیتم</h3>${chart(r.products.map(p=>[p.name,p.qty]))}</div>
 <div class="card"><h3>ساعت‌های شلوغ (تعداد فاکتور)</h3>${chart(r.hours.map((v,h)=>[fa(h)+':00',v]).filter(x=>x[1]))}</div><div class="card"><h3>سود هر آیتم (قبل از تخفیف)</h3>${table(['آیتم','فروش','مواد','سود'],r.products.map(p=>[esc(p.name),fa(p.total),fa(p.cost),fa(p.total-p.cost)]))}</div>`}

V.set=async()=>{const s=await api('settings',{}),u=await api('users');main.innerHTML=`<div class="card"><h3>تنظیمات</h3>${inp('sc','نام کافه',s.cafe)}<div class="row"><button class="p" id="sv">ذخیره</button></div></div>
 <div class="card"><h3>بکاپ</h3><p><small>هر شب بکاپ بگیر و در Files یا iCloud نگه دار.</small></p><div class="row"><button class="p" id="bk">گرفتن بکاپ</button></div><label>بازیابی از فایل بکاپ<input type="file" id="rs" accept=".json"></label></div>
 <div class="card"><h3>پیامک‌های ارسال‌نشده</h3>${table(['موبایل','متن',''],s.pending.map(m=>[esc(m.mobile),esc(m.text),`<a href="sms:${esc(m.mobile)}&body=${encodeURIComponent(m.text)}" data-s="${m.id}">ارسال</a>`]))}</div>
 <div class="card"><h3>کاربران</h3>${table(['نام','نقش'],u.map(x=>[esc(x.name),x.role=='manager'?'مدیر':'صندوق‌دار']))}<div class="row">${inp('un','نام')}${inp('up','رمز','','password')}<label>نقش<select id="ur"><option value="cashier">صندوق‌دار</option><option value="manager">مدیر</option></select></label><button class="p" id="ua">افزودن</button></div></div>`;
 $('#sv').onclick=async()=>{await api('settings',{cafe:$('#sc').value});go('set')};
 const data=JSON.stringify(await api('export'));
 $('#bk').onclick=async()=>{const f=new File([data],'cafe-backup-'+new Date().toISOString().slice(0,10)+'.json',{type:'application/json'});
  if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
 $('#rs').onchange=async e=>{if(!confirm('اطلاعات فعلی با بکاپ جایگزین شود؟'))return;try{await restore(e.target.files[0]);alert('بازیابی شد');location.reload()}catch(x){alert('فایل بکاپ معتبر نیست')}};
 document.querySelectorAll('[data-s]').forEach(a=>a.onclick=()=>{setTimeout(async()=>{if(confirm('ارسال شد؟')){await api('sms_done',{id:+a.dataset.s});go('set')}},1500)});
 $('#ua').onclick=async()=>{await api('add_user',{name:val('un'),pin:val('up'),role:val('ur')});go('set')}};

// ---------- قیمت‌گذاری ----------
TABS.splice(TABS.findIndex(x=>x[0]=='rep'),0,['price','قیمت‌گذاری',1]);
const ICONS={pos:'🧾',bar:'☕',cust:'👥',shift:'⏱️',hist:'📄',exp:'💸',stock:'📦',menu:'📋',price:'🏷️',rep:'📊',set:'⚙️'};
TABS.forEach(t=>t[1]=`<span class="ic">${ICONS[t[0]]}</span>${t[1]}`);
const opts=(mode,manual)=>[...(manual?[['manual','دستی']]:[]),['pct','درصد سود'],['mul','ضریب']].map(([v,n])=>`<option value="${v}" ${v==mode?'selected':''}>${n}</option>`).join('');
V.price=async()=>{const d=await api('pricing');
 main.innerHTML=`<div class="card"><h3>1) قیمت خرید مواد</h3><small>قیمت کل بسته و مقدارش را بزن. مثلاً شیر: 1000 میلی‌لیتر. قهوه: تعداد شاتی که از یک کیلو درمی‌آید.</small>
 ${d.materials.map(m=>`<div class="box" data-mat="${m.id}"><b>${esc(m.name)}</b> <small>هر ${esc(m.unit)}: ${fa(m.unit_cost)} ریال</small><div class="row"><input class="q" inputmode="decimal" size="9" placeholder="مقدار (${esc(m.unit)})" value="${m.pack_qty||''}"><input class="c" inputmode="numeric" size="11" placeholder="قیمت بسته" value="${m.pack_price||''}"><button class="p">ثبت</button></div></div>`).join('')}
 <div class="row"><input id="xn" size="12" placeholder="ماده جدید"><input id="xu" size="8" placeholder="واحد"><button id="xa">افزودن</button></div></div>
 <div class="card"><h3>2) سود همه آیتم‌ها</h3><div class="row"><select id="am">${opts('pct')}</select><input id="av" inputmode="decimal" size="6" placeholder="مثلاً 60"><button class="p" id="aa">اعمال روی همه</button></div><div class="row">رند کردن قیمت به بالا <input id="rd" inputmode="numeric" size="7" value="${d.round}"><button id="rs">ثبت</button></div></div>
 <div class="card"><h3>3) آیتم‌ها</h3>${d.products.map(p=>`<div class="box" data-pr="${p.id}"><b>${esc(p.name)}</b><div>مواد: ${p.cost==null?'—':fa(p.cost)} · فروش: <b>${fa(p.price)}</b> · سود: ${p.cost==null?'—':fa(p.price-p.cost)}</div>
 ${p.pm!='manual'&&p.cost==null?'<div class="warn">دستور تهیه یا قیمت مواد ناقص است؛ قیمت تغییر نکرد</div>':''}
 <details><summary>تنظیم</summary><small>مقدار مصرف برای یک عدد:</small>${d.materials.map(m=>`<div class="row"><span class="sp">${esc(m.name)} (${esc(m.unit)})</span><input data-m="${m.id}" inputmode="decimal" size="6" value="${p.recipe.find(r=>r.material_id==m.id)?.qty||''}"></div>`).join('')}
 <div class="row"><select class="md">${opts(p.pm,true)}</select><input class="vl" inputmode="decimal" size="6" value="${p.pv||''}"><button class="p">ذخیره</button></div></details></div>`).join('')}</div>`;
 const n=s=>+en(s).replace(/[,٬،\s]/g,'').replace('٫','.')||0;
 const redraw=async()=>{const y=scrollY,open=[...document.querySelectorAll('[data-pr] details[open]')].map(x=>x.closest('[data-pr]').dataset.pr);await V.price();open.forEach(i=>{const e=$(`[data-pr="${i}"] details`);if(e)e.open=true});scrollTo(0,y)};
 main.querySelectorAll('[data-mat]').forEach(b=>b.querySelector('button').onclick=async()=>{await api('save_price',{id:b.dataset.mat,qty:n(b.querySelector('.q').value),price:n(b.querySelector('.c').value)});await redraw()});
 $('#xa').onclick=async()=>{await api('save_material',{name:val('xn'),unit:val('xu'),min_stock:0});await redraw()};
 $('#aa').onclick=async()=>{if(!confirm('روی همه آیتم‌ها اعمال شود؟'))return;await api('save_pricing',{all:{pm:$('#am').value,pv:n($('#av').value)}});await redraw()};
 $('#rs').onclick=async()=>{await api('save_pricing',{round:n($('#rd').value)});await redraw()};
 main.querySelectorAll('[data-pr]').forEach(b=>b.querySelector('button').onclick=async()=>{await api('save_pricing',{id:b.dataset.pr,pm:b.querySelector('.md').value,pv:n(b.querySelector('.vl').value),recipe:[...b.querySelectorAll('[data-m]')].map(i=>({material_id:+i.dataset.m,qty:n(i.value)})).filter(r=>r.qty>0)});await redraw();alert('ذخیره شد')})};

// ---------- نسخه بیرون‌بر: کار سریع ----------
blank=()=>({id:null,items:{},customer_id:null,customer:'',mobile:'',table_no:'',discount:0});cart=blank();
let cat='top',sel=null;
const prod=k=>S.products.find(p=>p.id==String(k).split(':')[0]);
const adds=k=>(String(k).split(':')[1]||'').split(',').filter(Boolean).map(i=>S.addons.find(a=>a.id==i)).filter(Boolean);
const price=k=>(prod(k)?.price||0)+adds(k).reduce((s,a)=>s+a.price,0);
const label=k=>[prod(k)?.name,...adds(k).map(a=>a.name)].join(' + ');
const keyOf=x=>x.product_id+(x.addons?.length?':'+[...x.addons].sort((a,b)=>a-b).join(','):'');
const lines=()=>Object.entries(cart.items).map(([k,qty])=>({product_id:+k.split(':')[0],addons:(k.split(':')[1]||'').split(',').filter(Boolean).map(Number),qty}));
const smsLink=(m,t)=>`sms:${m}&body=${encodeURIComponent(t)}`;
let total2=()=>Object.entries(cart.items).reduce((s,[k,q])=>s+price(k)*q,0)-cart.discount;

go=async function(t){tab=t;sel=null;S=await api('state');const m=S.user.role=='manager';
 const main4=['pos','cust','shift'];
 $('#nav').innerHTML=TABS.filter(x=>main4.includes(x[0])).map(([k,n])=>`<button class="${k==t?'on':''}" onclick="go('${k}')">${n}</button>`).join('')+`<button class="${main4.includes(t)?'':'on'}" onclick="more()"><span class="ic">☰</span>بیشتر</button>`;
 await V[t]();scrollTo(0,0)};
function more(){const m=S.user.role=='manager';sel=null;
 [...$('#nav').children].forEach((b,i,a)=>b.classList.toggle('on',i==a.length-1));
 main.innerHTML=`<div class="card grid">${TABS.filter(x=>!['pos','cust','shift'].includes(x[0])&&(m||!x[2])).map(([k,n])=>`<button onclick="go('${k}')">${n}</button>`).join('')}<button id="out"><span class="ic">🚪</span>خروج</button></div>`;
 $('#fab')?.remove();$('#out').onclick=()=>{token=null;sessionStorage.clear();logout();cart=blank();login()}}

V.pos=()=>{if(!S.shift){main.innerHTML='<div class="card">شیفت باز نیست. <button class="p wide" onclick="go(\'shift\')">باز کردن شیفت</button></div>';return}
 main.innerHTML=(S.low.length?`<div class="card warn">⚠️ رو به اتمام: ${S.low.map(x=>esc(x.name)).join('، ')}</div>`:'')+
 (S.open.length?`<div class="card">سفارش‌های باز: ${S.open.map(o=>`<button onclick="load(${o.id})">${fa(o.no||o.id)} ${esc(o.customer||'')}</button>`).join(' ')}</div>`:'')+
 `<div class="chips" id="chips"></div><div class="cols"><div><div class="grid" id="prods"></div></div><div class="card" id="cart"></div></div><div id="pop"></div>`;drawProds();drawCart()};
function drawProds(){const cats=[...new Set(S.products.map(p=>p.category))];
 $('#chips').innerHTML=[['top','⭐ پرفروش'],...cats.map(c=>[c,c])].map(([v,n])=>`<button class="${v==cat?'on':''}" data-c="${esc(v)}">${esc(n)}</button>`).join('');
 $('#chips').querySelectorAll('button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;drawProds();marks()});
 let l=cat=='top'?S.top.map(id=>S.products.find(p=>p.id==id)).filter(Boolean):S.products.filter(p=>p.category==cat);
 if(!l.length)l=S.products;
 $('#prods').innerHTML=l.map(p=>`<button data-p="${p.id}" onclick="tapP(${p.id})">${esc(p.name)}<br><small>${fa(p.price)}</small></button>`).join('')}
function tapP(id){const p=prod(id);if(p.category!='قهوه'||!S.addons.length)return add(String(id),1);
 const chosen=new Set();const box=$('#pop');
 const draw=()=>{const k=keyOf({product_id:id,addons:[...chosen]});box.innerHTML=`<div class="modal"><div class="card"><h3>${esc(p.name)}</h3>${S.addons.map(a=>`<button class="item ${chosen.has(a.id)?'sel':''}" data-a="${a.id}"><span>${chosen.has(a.id)?'✓ ':''}${esc(a.name)}</span><span>+${fa(a.price)}</span></button>`).join('')}<button class="p wide" id="padd">اضافه کن · ${fa(price(k))}</button><button class="wide" id="pno">انصراف</button></div></div>`;
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=+b.dataset.a;chosen.has(a)?chosen.delete(a):chosen.add(a);draw()});
  $('#padd').onclick=()=>{box.innerHTML='';add(k,1)};$('#pno').onclick=()=>box.innerHTML=''};draw()}
add=function(k,n){cart.items[k]=(cart.items[k]||0)+n;if(cart.items[k]<=0)delete cart.items[k];drawCart()};
marks=function(){const c={};Object.entries(cart.items).forEach(([k,q])=>{const i=k.split(':')[0];c[i]=(c[i]||0)+q});document.querySelectorAll('[data-p]').forEach(b=>b.dataset.n=c[b.dataset.p]?fa(c[b.dataset.p]):'')};

drawCart=function(){const m=S.user.role=='manager',has=Object.keys(cart.items).length;
 $('#cart').innerHTML=`<h3>${cart.id?'سفارش باز':'سفارش جدید'}</h3>
 <div class="row"><button class="sp" onclick="pick()">${cart.customer_id?'👤 '+esc(cart.customer):'👤 انتخاب مشتری (نام یا 4 رقم آخر)'}</button>${cart.customer_id?'<button id="nocust">✕</button>':''}</div><div id="pick"></div><div id="cred"></div>
 ${Object.entries(cart.items).map(([k,q])=>`<div class="row nowrap"><span class="sp">${esc(label(k))}<br><small>${fa(price(k)*q)}</small></span><button data-k="${k}" data-d="-1">−</button><b>${fa(q)}</b><button data-k="${k}" data-d="1">+</button></div>`).join('')||'<small>روی آیتم‌ها بزنید</small>'}
 ${has?`${m?`<details><summary>تخفیف</summary><input id="disc" inputmode="numeric" value="${cart.discount||''}"></details>`:''}<h3>جمع: ${fa(total2())} ریال</h3>
 <div class="row seg"><button class="p" id="qc">💳 کارت</button><button class="p" id="qn">💵 نقد</button></div>
 <div class="row seg"><button onclick="checkout()">ترکیبی / چاپ</button><button id="hold">فعلاً نگه دار</button></div>
 <button class="wide" id="clr">${cart.id&&m?'لغو سفارش':'پاک کردن'}</button>`:''}`;
 $('#cart').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>add(b.dataset.k,+b.dataset.d));
 if($('#nocust'))$('#nocust').onclick=()=>{cart.customer_id=null;cart.customer=cart.mobile='';drawCart()};
 if($('#disc'))$('#disc').onchange=e=>{cart.discount=+en(e.target.value)||0;drawCart()};
 if(has){$('#qc').onclick=()=>quick('card');$('#qn').onclick=()=>quick('cash');
  $('#hold').onclick=async()=>{await save();cart=blank();go('pos')};
  $('#clr').onclick=async()=>{if(!confirm('سفارش پاک شود؟'))return;if(cart.id&&m)await api('cancel',{id:cart.id});cart=blank();go('pos')}}
 marks();showCredit()};

pick=function(){picker($('#pick'),'مشتری',async c=>{cart.customer_id=c.id;cart.customer=c.name;cart.mobile=c.mobile;drawCart()})};
showCredit=async function(){const id=cart.customer_id,box=$('#cred');if(!box||!id)return;const c=await api('customer',{id});if(cart.customer_id!=id||!box.isConnected)return;
 box.innerHTML=`<div class="credit">اعتبار: <b>${fa(c.credit)}</b> ریال${c.credit?' <small>(تا نصف فاکتور خودکار کم می‌شود)</small>':''}${c.usual.length?'<button class="wide" id="again">🔁 تکرار سفارش قبلی</button>':''}</div>`;
 if($('#again'))$('#again').onclick=()=>{c.usual.forEach(x=>{const p=S.products.find(y=>y.id==x.product_id);if(!p)return;const k=keyOf({product_id:x.product_id,addons:(x.addons||[]).filter(a=>S.addons.some(z=>z.id==a))});cart.items[k]=(cart.items[k]||0)+x.qty});drawCart()}};
save=async function(){const r=await api('save_invoice',{...cart,items:lines()});cart.id=r.id;return r.id};
load=async function(id){const i=await api('invoice',{id});cart={id,items:{},customer_id:i.customer_id,customer:i.customer,mobile:i.mobile,table_no:'',discount:i.discount};i.items.forEach(x=>{const k=keyOf(x);cart.items[k]=(cart.items[k]||0)+x.qty});drawCart()};

async function quick(method){const id=await save(),t=total2(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,credit=c?Math.max(0,Math.min(c.credit,Math.floor(t/2))):0,due=t-credit;
 if(!confirm(`${method=='card'?'روی پوز بزنید':'نقد بگیرید'}: ${fa(due)} ریال${credit?`\n(${fa(credit)} از اعتبار کم می‌شود)`:''}\nپرداخت شد؟`))return;
 await api('pay',{id,credit,cash:method=='cash'?due:0,card:method=='card'?due:0});cart=blank();await done(id)}
async function done(id){S=await api('state');const i=await api('invoice',{id}),msg=await api('invoice_sms',{id});
 const invite=i.mobile&&`${i.customer} عزیز، ممنون از خریدت از ${S.cafe}! دوستت را معرفی کن؛ 5٪ هر خریدش تا همیشه اعتبار خرید تو می‌شود (مهلت استفاده هر اعتبار 30 روز).`;
 main.innerHTML=`<div class="card" style="text-align:center"><h3>✅ پرداخت شد</h3><p>شماره سفارش</p><div class="big">${fa(i.no||i.id)}</div><p>${esc(i.customer||'')}</p>
 ${invite?`<a class="btn" href="${smsLink(i.mobile,invite)}">📩 پیامک دعوت به ${esc(i.customer)}</a>`:''}${msg?`<a class="btn" id="ref" href="${smsLink(msg.mobile,msg.text)}">🎁 خبر اعتبار به معرف</a>`:''}
 <button class="wide" id="pr">چاپ فیش</button><button class="p wide" id="nx">سفارش بعدی</button></div>`;
 if($('#ref'))$('#ref').onclick=()=>setTimeout(()=>api('sms_done',{id:msg.id}),1000);
 $('#pr').onclick=()=>receipt(id);$('#nx').onclick=()=>go('pos');scrollTo(0,0)}

checkout=async function(){const id=await save(),t=total2(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,max=c?Math.max(0,Math.min(c.credit,Math.floor(t/2))):0;
 main.innerHTML=`<div class="card"><h3>تسویه ترکیبی</h3><p>مبلغ: <b>${fa(t)}</b></p>${max?`<div class="credit">${fa(max)} ریال از اعتبار کم می‌شود</div>`:''}${inp('cash','مبلغ نقدی','')}<h3 id="rest"></h3><button class="p wide" id="ok">پرداخت شد</button><button class="wide" onclick="go('pos')">بازگشت</button></div>`;
 $('#cash').inputMode='numeric';const upd=()=>$('#rest').textContent='روی پوز بزنید: '+fa(t-max-nv('cash'));$('#cash').oninput=upd;upd();
 $('#ok').onclick=async()=>{const cash=nv('cash'),card=t-max-cash;if(card<0)return alert('مبلغ نقدی بیشتر از فاکتور است');await api('pay',{id,credit:max,cash,card});cart=blank();await done(id)}};

receipt=async function(id){const i=await api('invoice',{id});$('#print').innerHTML=`<center><h3>${esc(S.cafe)}</h3><div class="big">${fa(i.no||i.id)}</div>${esc(i.customer||'')}<br>${date(i.paid||i.created)}</center><hr>${table(['آیتم','تعداد','مبلغ'],i.items.map(x=>[esc(x.name),fa(x.qty),fa(x.qty*x.price)]))}<p>تخفیف: ${fa(i.discount)}<br>از اعتبار: ${fa(i.credit_used)}<br><b>پرداختی: ${fa(i.cash+i.card)} ریال</b></p>`;window.print()};
V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>`<div class="card"><h3>سفارش ${fa(o.no||o.id)} ${esc(o.customer||'')}</h3>${o.items.map(i=>`<div>${fa(i.qty)} × ${esc(i.name)}</div>`).join('')}<button class="p wide" onclick="api('bar_done',{id:${o.id}}).then(V.bar)">آماده شد</button></div>`).join('')||'<div class="card">سفارشی در صف نیست</div>'};

// منو: افزودنی‌ها و فایل منوی QR
const oldMenu=V.menu;
V.menu=async()=>{await oldMenu();const l=await api('addons'),mats=await api('materials');
 const box=document.createElement('div');box.innerHTML=`<div class="card"><h3>افزودنی‌ها</h3>${[...l,{id:'',name:'',price:'',material_id:'',qty:''}].map(a=>`<div class="box" data-ad="${a.id}"><div class="row"><input class="an" size="12" placeholder="افزودنی جدید" value="${esc(a.name)}"><input class="ap" size="8" inputmode="numeric" placeholder="قیمت" value="${a.price}"></div><div class="row"><select class="am"><option value="">بدون کسر انبار</option>${mats.map(m=>`<option value="${m.id}" ${m.id==a.material_id?'selected':''}>${esc(m.name)}</option>`).join('')}</select><input class="aq" size="6" inputmode="decimal" placeholder="مقدار" value="${a.qty||''}"><button class="p">ذخیره</button>${a.id?'<button class="d">حذف</button>':''}</div></div>`).join('')}</div>
 <div class="card"><h3>منوی QR</h3><p><small>فایل منو را بگیر و در GitHub داخل Cafe آپلود کن. بعد از هر تغییر قیمت دوباره همین کار را بکن.</small></p><button class="p wide" id="mf">گرفتن فایل menu.html</button></div>`;
 main.prepend(box);
 box.querySelectorAll('[data-ad]').forEach(b=>{const id=+b.dataset.ad||null,q=s=>b.querySelector(s);
  q('.p').onclick=async()=>{await api('save_addon',{id,name:q('.an').value.trim(),price:+en(q('.ap').value)||0,material_id:+q('.am').value||null,qty:+en(q('.aq').value)||0});go('menu')};
  if(q('.d'))q('.d').onclick=async()=>{if(confirm('حذف شود؟')){await api('save_addon',{id,remove:1});go('menu')}}});
 const st=await api('state'),items=st.products;
 const html=`<!DOCTYPE html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>منوی ${esc(st.cafe)}</title><style>body{font-family:Tahoma,sans-serif;background:#f6f2ec;color:#2b2118;max-width:500px;margin:auto;padding:16px}h1{text-align:center}h2{border-bottom:2px solid #b9773c}p{display:flex;justify-content:space-between}</style><h1>☕ ${esc(st.cafe)}</h1>${[...new Set(items.map(p=>p.category))].map(c=>`<h2>${esc(c)}</h2>`+items.filter(p=>p.category==c).map(p=>`<p><span>${esc(p.name)}</span><b>${fa(p.price)}</b></p>`).join('')).join('')}${st.addons.length?'<h2>افزودنی‌ها</h2>'+st.addons.map(a=>`<p><span>${esc(a.name)}</span><b>${fa(a.price)}</b></p>`).join(''):''}<center><small>قیمت‌ها به ریال</small></center></html>`;
 $('#mf').onclick=()=>{const f=new File([html],'menu.html',{type:'text/html'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}};

// ---------- مالیات، توضیحات، دسترسی‌ها، گزارش ساعتی ----------
blank=()=>({id:null,items:{},customer_id:null,customer:'',mobile:'',table_no:'',discount:0,vat:false,note:''});cart=blank();
const base2=total2;const vatOf=()=>cart.vat?Math.round(base2()*0.1):0;
const vatBox=()=>`<label class="chk"><input type="checkbox" class="vat" ${cart.vat?'checked':''}> مالیات بر ارزش افزوده 10٪${cart.vat?' ('+fa(vatOf())+' ریال)':''}</label>`;

const drawCart0=drawCart;
drawCart=function(){drawCart0();const seg=$('#cart .seg');if(!seg)return;
 seg.previousElementSibling.insertAdjacentHTML('beforebegin',vatBox()+`<label>توضیحات<input id="note" maxlength="200" placeholder="مثلاً بدون شکر" value="${esc(cart.note)}"></label>`);
 $('#cart .vat').onchange=e=>{cart.vat=e.target.checked;drawCart()};$('#note').oninput=e=>cart.note=e.target.value};
const load0=load;
load=async function(id){await load0(id);const i=await api('invoice',{id});cart.vat=!!i.vat;cart.note=i.note||'';drawCart()};
const checkout0=checkout;
checkout=async function(){await checkout0();const h=main.querySelector('h3');h.insertAdjacentHTML('afterend',vatBox()+(cart.note?`<p>توضیحات: ${esc(cart.note)}</p>`:''));
 main.querySelector('.vat').onchange=e=>{cart.vat=e.target.checked;checkout()}};
// total2 در همه‌جا شامل مالیات است
total2=()=>base2()+vatOf();

const credit0=showCredit;
showCredit=async function(){await credit0();const id=cart.customer_id,box=$('#cred .credit');if(!id||!box)return;const c=await api('customer',{id});
 if(cart.customer_id==id&&box.isConnected&&!box.querySelector('.rf'))box.insertAdjacentHTML('afterbegin',`<div class="rf">معرف: <b>${esc(c.referrer||'ندارد')}</b></div>`)};

receipt=async function(id){const i=await api('invoice',{id});$('#print').innerHTML=`<center><h3>${esc(S.cafe)}</h3><div class="big">${fa(i.no||i.id)}</div>${esc(i.customer||'')}<br>${date(i.paid||i.created)}</center><hr>${table(['آیتم','تعداد','مبلغ'],i.items.map(x=>[esc(x.name),fa(x.qty),fa(x.qty*x.price)]))}<p>جمع: ${fa(i.subtotal)}<br>تخفیف: ${fa(i.discount)}${i.vat?`<br>مالیات بر ارزش افزوده (10٪): ${fa(i.vat)}`:''}<br>از اعتبار: ${fa(i.credit_used)}<br><b>پرداختی: ${fa(i.cash+i.card)} ریال</b></p>${i.note?`<p>توضیحات: ${esc(i.note)}</p>`:''}`;window.print()};
V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>`<div class="card"><h3>سفارش ${fa(o.no||o.id)} ${esc(o.customer||'')}</h3>${o.items.map(i=>`<div>${fa(i.qty)} × ${esc(i.name)}</div>`).join('')}${o.note?`<div class="warn">📝 ${esc(o.note)}</div>`:''}<button class="p wide" onclick="api('bar_done',{id:${o.id}}).then(V.bar)">آماده شد</button></div>`).join('')||'<div class="card">سفارشی در صف نیست</div>'};
V.hist=async()=>{const l=await api('history');main.innerHTML=l.map(i=>`<div class="card"><b>سفارش ${fa(i.no||i.id)}</b> ${esc(i.customer||'')} <small>${date(i.paid)}</small><div>پرداختی ${fa(i.cash+i.card)}${i.vat?' (مالیات '+fa(i.vat)+')':''}${i.credit_used?' · اعتبار '+fa(i.credit_used):''}</div>${i.note?`<small>📝 ${esc(i.note)}</small>`:''}<div class="row"><button onclick="receipt(${i.id})">فیش</button>${i.status=='refunded'?'مرجوع شده':`<button class="d" onclick="refund(${i.id})">مرجوع</button>`}</div></div>`).join('')||'<div class="card">فاکتوری نیست</div>'};

// صندوق‌دار: فقط سفارش و بار
const go0=go;
go=async function(t){const u=JSON.parse(sessionStorage.getItem('u')||'null');
 if(u?.role!='cashier')return go0(t);
 tab=t=t=='bar'?'bar':'pos';sel=null;S=await api('state');
 $('#nav').innerHTML=`<button class="${t=='pos'?'on':''}" onclick="go('pos')"><span class="ic">🧾</span>سفارش</button><button class="${t=='bar'?'on':''}" onclick="go('bar')"><span class="ic">☕</span>بار</button><button id="out"><span class="ic">🚪</span>خروج</button>`;
 $('#out').onclick=()=>{token=null;sessionStorage.clear();logout();cart=blank();login()};
 await V[t]();
 if(t=='pos'&&!S.shift){main.innerHTML=`<div class="card"><h3>باز کردن شیفت</h3>${inp('oc','موجودی اولیه صندوق',0)}<button class="p wide" id="os">باز کن</button></div>`;$('#os').onclick=async()=>{await api('open_shift',{cash:nv('oc')});go('pos')}}scrollTo(0,0)};

// گزارش کل روز یا بازه ساعتی
V.rep=async()=>{const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 main.innerHTML=`<div class="card"><label>روز<input type="date" id="rd" value="${today}"></label><div id="jd"></div><div class="row nowrap"><label class="sp">از ساعت<input type="time" id="t1" value="00:00"></label><label class="sp">تا ساعت<input type="time" id="t2" value="23:59"></label></div>
 <button class="p wide" id="rh">گزارش این ساعت‌ها</button><button class="p wide" id="ra">گزارش کل روز</button><div class="row seg"><button data-days="7">7 روز</button><button data-days="30">30 روز</button></div></div><div id="rp"></div>`;
 const at=t=>new Date($('#rd').value+'T'+t).getTime()/1000,jd=()=>new Date($('#rd').value+'T12:00').toLocaleDateString('fa-IR-u-nu-latn',{dateStyle:'full'});
 const lbl=()=>$('#jd').textContent=jd();$('#rd').onchange=lbl;lbl();
 $('#ra').onclick=()=>rep2(at('00:00'),at('00:00')+86400,'کل روز '+jd(),true);
 $('#rh').onclick=()=>{const a=at($('#t1').value),b=at($('#t2').value)+60;if(!(b>a))return alert('ساعت پایان باید بعد از شروع باشد');rep2(a,b,`${jd()} · از ${$('#t1').value} تا ${$('#t2').value}`,false)};
 main.querySelectorAll('[data-days]').forEach(x=>x.onclick=()=>{const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-x.dataset.days+1);rep2(a/1000,Date.now()/1000+60,x.textContent+' اخیر',true)});
 $('#ra').click()};
async function rep2(a,b,title,full){const r=await api('report',{from:a,to:b}),gross=r.sums.sales-r.cogs,missing=r.products.some(p=>!p.cost);
 $('#rp').innerHTML=`<div class="card"><small>${esc(title)}</small><h3>جمع فروش: ${fa(r.sums.sales)} ریال</h3><h3>${full?'سود':'سود ناخالص'}: ${fa(full?r.profit:gross)} ریال</h3>
 <p>${fa(r.sums.n)} فاکتور · قیمت مواد ${fa(r.cogs)}${full?' · هزینه‌ها '+fa(r.other):''}<br>مالیات دریافتی (جدا از فروش): ${fa(r.vat)}<br>تخفیف ${fa(r.discount)} · پرداخت با اعتبار ${fa(r.sums.credit)}</p>
 ${full?'':'<small>در گزارش ساعتی، هزینه‌هایی مثل اجاره و حقوق کم نمی‌شود.</small>'}${missing?'<div class="warn">قیمت مواد بعضی آیتم‌ها ثبت نشده؛ سود بیشتر از واقعیت نشان داده می‌شود.</div>':''}</div>
 <div class="card"><h3>ریز فروش</h3>${table(['آیتم','تعداد','مبلغ'],r.products.map(p=>[esc(p.name),fa(p.qty),fa(p.total)]))}</div><div class="card"><h3>ساعت‌های شلوغ</h3>${chart(r.hours.map((v,h)=>[fa(h)+':00',v]).filter(x=>x[1]))}</div>`}

token?go('pos').catch(()=>{}):login();

navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
