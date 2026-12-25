let token=sessionStorage.getItem('t'),S=null,tab='pos',cart=blank();
function blank(){return{id:null,items:{},customer_id:null,customer:'',table_no:'',discount:0}}
const $=s=>document.querySelector(s),main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>Math.round(n||0).toLocaleString('fa-IR');
const date=t=>t?new Date(t*1000).toLocaleString('fa-IR',{dateStyle:'short',timeStyle:'short'}):'—';
const en=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const val=id=>en($('#'+id).value.trim());
async function api(n,d={}){try{return await local(n,d)}catch(e){alert(e instanceof Err?e.message:'خطا در ذخیره اطلاعات');throw e}}
const table=(head,rows)=>`<div class="scroll"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td>موردی نیست</td></tr>'}</table></div>`;
const chart=data=>{const m=Math.max(1,...data.map(d=>d[1]));return data.map(([k,v])=>`<div class="row" style="flex-wrap:nowrap"><span style="width:95px">${esc(k)}</span><div style="flex:1"><div class="bar" style="width:${Math.max(0,v/m*100)}%"></div></div><span>${fa(v)}</span></div>`).join('')||'<small>داده‌ای نیست</small>'};
const inp=(id,label,v='',type='text')=>`<label>${label}<input id="${id}" type="${type}" value="${esc(v)}"></label>`;

async function login(){$('#nav').innerHTML='';const h=(await api('has_users')).has;
 main.innerHTML=`<div class="card" style="max-width:340px;margin:40px auto"><h3>${h?'ورود':'ساخت حساب مدیر'}</h3>${inp('n','نام')}${inp('pw','رمز (حداقل ۴ رقم)','','password')}<div class="row"><button class="p" id="go">${h?'ورود':'ساخت'}</button></div></div>`;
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
 `<div class="cols"><div>${[...new Set(S.products.map(p=>p.category))].map(c=>`<div class="card"><h3>${esc(c)}</h3><div class="grid">${S.products.filter(p=>p.category==c).map(p=>`<button onclick="add(${p.id},1)">${esc(p.name)}<br><small>${fa(p.price)}</small></button>`).join('')}</div></div>`).join('')}</div><div class="card" id="cart"></div></div>`;drawCart()};
function add(p,n){cart.items[p]=(cart.items[p]||0)+n;if(cart.items[p]<=0)delete cart.items[p];drawCart()}
function drawCart(){const m=S.user.role=='manager';
 $('#cart').innerHTML=`<h3>${cart.id?'فاکتور #'+fa(cart.id):'سفارش جدید'}</h3>
 <div class="row"><input placeholder="شماره میز" size="8" value="${esc(cart.table_no)}" oninput="cart.table_no=this.value"><button onclick="pick()">${cart.customer_id?'👤 '+esc(cart.customer):'انتخاب مشتری'}</button></div><div id="pick"></div>
 ${Object.entries(cart.items).map(([p,q])=>{const x=S.products.find(y=>y.id==p);return `<div class="row"><span class="sp">${esc(x?.name)}</span><button onclick="add(${p},-1)">−</button><b>${fa(q)}</b><button onclick="add(${p},1)">+</button><span>${fa((x?.price||0)*q)}</span></div>`}).join('')}
 ${m?`<div class="row">تخفیف (تومان) <input size="8" inputmode="numeric" value="${cart.discount||''}" onchange="cart.discount=+en(this.value)||0;drawCart()"></div>`:''}
 <h3>جمع: ${fa(total())} تومان</h3>
 <div class="row"><button onclick="save().then(()=>{cart=blank();go('pos')})">ثبت و ارسال به بار</button><button class="p" onclick="checkout()">تسویه</button><button onclick="cart=blank();go('pos')">جدید</button>${m&&cart.id?'<button class="d" onclick="cancel()">لغو فاکتور</button>':''}</div>`}
async function pick(){const d=$('#pick');d.innerHTML='<input id="pq" placeholder="نام یا موبایل"><div id="pr"></div>';
 const f=async()=>{const l=await api('customers',{q:val('pq')});$('#pr').innerHTML=l.slice(0,6).map((c,i)=>`<button data-i="${i}">${esc(c.name)} · ${esc(c.mobile)}</button>`).join(' ')||'<button onclick="go(\'cust\')">مشتری جدید</button>';
  $('#pr').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const c=l[b.dataset.i];cart.customer_id=c.id;cart.customer=c.name;drawCart()})};$('#pq').oninput=f;f()}
async function save(){const r=await api('save_invoice',{...cart,items:Object.entries(cart.items).map(([p,q])=>({product_id:p,qty:q}))});cart.id=r.id;return r.id}
async function load(id){const i=await api('invoice',{id});cart={id,items:{},customer_id:i.customer_id,customer:i.customer,table_no:i.table_no,discount:i.discount};i.items.forEach(x=>cart.items[x.product_id]=x.qty);drawCart()}
async function cancel(){if(confirm('فاکتور لغو شود؟')){await api('cancel',{id:cart.id});cart=blank();go('pos')}}
async function checkout(){const id=await save(),t=total(),c=cart.customer_id?await api('customer',{id:cart.customer_id}):null,max=c?Math.min(c.credit,Math.floor(t/2)):0;
 main.innerHTML=`<div class="card" style="max-width:420px;margin:auto"><h3>تسویه فاکتور #${fa(id)}</h3><p>مبلغ: <b>${fa(t)}</b> تومان</p>
 ${c?`<p>اعتبار مشتری: ${fa(c.credit)} (قابل استفاده: ${fa(max)})</p>`+inp('cr','پرداخت از اعتبار',0):'<input id="cr" type="hidden" value="0">'}
 ${inp('cash','نقدی',0)}<h3 id="rest"></h3><small>مبلغ کارت را روی پوز وارد کنید (اتصال خودکار بعد از دریافت SDK پوز)</small>
 <div class="row"><button class="p" id="ok">پرداخت شد + چاپ فیش</button><button onclick="go('pos')">بازگشت</button></div></div>`;
 const rest=()=>t-(+val('cr')||0)-(+val('cash')||0);const upd=()=>$('#rest').textContent='مبلغ کارت‌خوان: '+fa(rest())+' تومان';
 main.querySelectorAll('input').forEach(i=>i.oninput=upd);upd();
 $('#ok').onclick=async()=>{await api('pay',{id,credit:+val('cr')||0,cash:+val('cash')||0,card:rest()});cart=blank();await receipt(id);go('pos')}}
async function receipt(id){const i=await api('invoice',{id});$('#print').innerHTML=`<center><h3>${esc(S.cafe)}</h3>فاکتور ${fa(i.id)} · ${date(i.paid||i.created)}${i.table_no?' · میز '+esc(i.table_no):''}</center><hr>
 ${table(['آیتم','تعداد','مبلغ'],i.items.map(x=>[esc(x.name),fa(x.qty),fa(x.qty*x.price)]))}<p>جمع: ${fa(i.subtotal)}<br>تخفیف: ${fa(i.discount)}<br>از اعتبار: ${fa(i.credit_used)}<br><b>پرداختی: ${fa(i.cash+i.card)} تومان</b></p>`;window.print()}

V.bar=async()=>{const l=await api('bar');if(tab!='bar')return;main.innerHTML=l.map(o=>`<div class="card"><h3>#${fa(o.id)} ${o.table_no?'— میز '+esc(o.table_no):''}</h3>${o.items.map(i=>`<div>${fa(i.qty)} × ${esc(i.name)}</div>`).join('')}<div class="row"><button class="p" onclick="api('bar_done',{id:${o.id}}).then(V.bar)">آماده شد</button></div></div>`).join('')||'<div class="card">سفارشی در صف نیست</div>'};
setInterval(()=>{if(token&&tab=='bar')V.bar()},5000);

V.cust=async()=>{main.innerHTML=`<div class="card"><h3>مشتری جدید</h3><div class="row">${inp('cn','نام')}${inp('cm','موبایل')}${inp('cc','کد ملی (اختیاری)')}${inp('cr','معرف (موبایل یا کد ملی)')}<button class="p" id="addc">ثبت</button></div></div><div class="card"><div class="row"><input id="q" placeholder="جستجو"><button id="lost">۳۰ روز نیامده‌اند</button></div><div id="list"></div></div><div id="det"></div>`;
 let only=false;const f=async()=>{let l=await api('customers',{q:val('q')});if(only)l=l.filter(c=>!c.last||c.last<Date.now()/1000-30*86400);
  $('#list').innerHTML=table(['نام','موبایل','معرف','زیرمجموعه','اعتبار','آخرین خرید'],l.map(c=>[`<button onclick="detail(${c.id})">${esc(c.name)}</button>`,esc(c.mobile),esc(c.referrer||'—'),fa(c.refs),fa(c.credit),date(c.last)]))};
 $('#q').oninput=f;$('#lost').onclick=()=>{only=!only;f()};
 $('#addc').onclick=async()=>{await api('add_customer',{name:val('cn'),mobile:val('cm'),national_code:val('cc'),referrer:val('cr')});go('cust')};await f()};
async function detail(id){const c=await api('customer',{id});$('#det').innerHTML=`<div class="card"><h3>${esc(c.info.name)} — اعتبار ${fa(c.credit)} تومان</h3>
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
 main.innerHTML=`<div class="card"><h3>ثبت هزینه یا خرید</h3><div class="row"><label>دسته<select id="ec">${['سایر','اجاره','حقوق','قبض','تعمیرات','خرید مواد'].map(x=>`<option>${x}</option>`).join('')}</select></label>${inp('et','شرح')}${inp('ea','مبلغ (تومان)')}
 <label>ماده انبار (برای خرید)<select id="em"><option value="">—</option>${mats.map(x=>`<option value="${x.id}">${esc(x.name)} (${esc(x.unit)})</option>`).join('')}</select></label>${inp('eq','مقدار خرید')}<label>از صندوق؟<select id="ef"><option value="1">بله</option><option value="">خیر</option></select></label><button class="p" id="es">ثبت</button></div></div>${m?'<div class="card">'+table(['زمان','دسته','شرح','مبلغ'],l.map(e=>[date(e.created),esc(e.category),esc(e.title),fa(e.amount)]))+'</div>':''}`;
 $('#es').onclick=async()=>{await api('expense',{category:val('ec'),title:val('et'),amount:val('ea'),material_id:val('em'),qty:val('eq'),from_cash:val('ef')});alert('ثبت شد');go('exp')}};

V.stock=async()=>{const l=await api('materials'),m=S.user.role=='manager';main.innerHTML=(m?`<div class="card"><h3 id="mt">ماده جدید</h3><div class="row">${inp('mn','نام')}${inp('mu','واحد (گرم، میلی‌لیتر…)')}${inp('ms','موجودی',0)}${inp('mm','حداقل هشدار',0)}${inp('mc','قیمت هر واحد',0)}<button class="p" id="mv">ذخیره</button></div></div>`:'')+
 '<div class="card">'+table(['ماده','موجودی','حداقل','قیمت واحد',''],l.map(x=>[esc(x.name),fa(x.stock)+' '+esc(x.unit)+(x.stock<=x.min_stock?' ⚠️':''),fa(x.min_stock),x.unit_cost.toLocaleString('fa-IR'),m?`<button data-id="${x.id}">ویرایش</button>`:'']))+'</div>';
 let id=null;main.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const x=l.find(y=>y.id==b.dataset.id);id=x.id;$('#mt').textContent='ویرایش '+x.name;$('#mn').value=x.name;$('#mu').value=x.unit;$('#ms').value=x.stock;$('#mm').value=x.min_stock;$('#mc').value=x.unit_cost;scrollTo(0,0)});
 if(m)$('#mv').onclick=async()=>{await api('save_material',{id,name:val('mn'),unit:val('mu'),stock:val('ms'),min_stock:val('mm'),unit_cost:val('mc')});go('stock')}};

V.menu=async()=>{const l=await api('products'),mats=await api('materials');
 main.innerHTML=`<div class="card" id="ed"></div><div class="card">${table(['آیتم','دسته','قیمت','تمام‌شده','سود',''],l.map(p=>{const c=p.recipe.reduce((s,r)=>s+r.qty*(mats.find(m=>m.id==r.material_id)?.unit_cost||0),0);return[esc(p.name)+(p.active?'':' (غیرفعال)'),esc(p.category),fa(p.price),p.recipe.length?fa(c):'—',p.recipe.length?fa(p.price-c):'—',`<button data-id="${p.id}">ویرایش</button>`]}))}</div>`;
 const edit=p=>{$('#ed').innerHTML=`<h3>${p.id?'ویرایش آیتم':'آیتم جدید'}</h3><div class="row">${inp('pn','نام',p.name)}${inp('pc','دسته',p.category)}${inp('pp','قیمت',p.price)}<label>فعال<select id="pa"><option value="1">بله</option><option value="" ${p.active?'':'selected'}>خیر</option></select></label></div><b>دستور تهیه (مقدار مصرف برای یک عدد)</b><div class="row">${mats.map(m=>`<label>${esc(m.name)} (${esc(m.unit)})<input size="7" data-m="${m.id}" value="${p.recipe.find(r=>r.material_id==m.id)?.qty||''}"></label>`).join('')||'<small>اول در بخش انبار مواد را تعریف کنید</small>'}</div><button class="p" id="ps">ذخیره</button>`;
  $('#ps').onclick=async()=>{await api('save_product',{id:p.id,name:val('pn'),category:val('pc'),price:val('pp'),active:val('pa'),recipe:[...document.querySelectorAll('[data-m]')].filter(i=>+en(i.value)>0).map(i=>({material_id:i.dataset.m,qty:en(i.value)}))});go('menu')}};
 edit({name:'',category:'',price:'',active:1,recipe:[]});main.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{edit(l.find(p=>p.id==b.dataset.id));scrollTo(0,0)})};

V.rep=async()=>{main.innerHTML=`<div class="card row">${[[1,'امروز'],[7,'۷ روز'],[30,'۳۰ روز'],[365,'یک سال']].map(([d,n])=>`<button onclick="rep(${d})">${n}</button>`).join('')}</div><div id="rp"></div>`;rep(1)};
async function rep(days){const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-days+1);const r=await api('report',{from:a/1000,to:Date.now()/1000+60});
 $('#rp').innerHTML=`<div class="card"><h3>سود تقریبی: ${fa(r.profit)} تومان</h3><p>فروش دریافتی ${fa(r.sums.sales)} (${fa(r.sums.n)} فاکتور) − قیمت تمام‌شده مواد ${fa(r.cogs)} − هزینه‌ها ${fa(r.other)}</p><small>خرید مواد در این بازه: ${fa(r.purchases)} · تخفیف: ${fa(r.discount)} · پرداخت با اعتبار: ${fa(r.sums.credit)}</small></div>
 <div class="card"><h3>فروش روزانه</h3>${chart(Object.entries(r.daily).map(([k,v])=>[new Date(k+'T12:00').toLocaleDateString('fa-IR'),v]))}</div><div class="card"><h3>تعداد سفارش هر آیتم</h3>${chart(r.products.map(p=>[p.name,p.qty]))}</div>
 <div class="card"><h3>ساعت‌های شلوغ (تعداد فاکتور)</h3>${chart(r.hours.map((v,h)=>[fa(h)+':۰۰',v]).filter(x=>x[1]))}</div><div class="card"><h3>سود هر آیتم (قبل از تخفیف)</h3>${table(['آیتم','فروش','مواد','سود'],r.products.map(p=>[esc(p.name),fa(p.total),fa(p.cost),fa(p.total-p.cost)]))}</div>`}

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

token?go('pos').catch(()=>{}):login();

navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
