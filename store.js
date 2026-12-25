// موتور برنامه روی خود گوشی؛ اطلاعات در IndexedDB
const {local,restore,Err,logout}=(()=>{
const DAY=86400,now=()=>Date.now()/1000;
const TABLES=['users','customers','products','materials','shifts','invoices','lots','expenses','sms'];
let DB=null,USER=null,QUEUE=Promise.resolve(),FAILS=[0,0];
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('cafe',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function read(){const d=await idb();return new Promise((ok,no)=>{const r=d.transaction('kv').objectStore('kv').get('db');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function write(v){const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,'db');t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}
function fresh(){const db={seq:100,settings:{cafe:'کافه'}};TABLES.forEach(t=>db[t]=[]);
 [['اسپرسو','قهوه',70000],['آمریکانو','قهوه',85000],['لاته','قهوه',120000],['کاپوچینو','قهوه',115000],['موکا','قهوه',135000],['چای','دمنوش',50000],['دمنوش','دمنوش',80000],['لیموناد','نوشیدنی سرد',110000],['کیک شکلاتی','خوراکی',130000],['چیزکیک','خوراکی',150000]]
 .forEach(([name,category,price],i)=>db.products.push({id:i+1,name,category,price,active:1,recipe:[]}));return db}
class Err extends Error{}
const need=(c,m)=>{if(!c)throw new Err(m)};
const num=(v,n='عدد',lo=0)=>{const f=Number(v||0);need(Number.isFinite(f)&&f>=lo&&f<1e12,n+' نامعتبر است');return f};
const money=(v,n='مبلغ')=>Math.trunc(num(v,n));
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
async function hpin(p,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
 const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:100000,hash:'SHA-256'},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const add=(db,t,o)=>{o.id=++db.seq;db[t].push(o);return o};
const by=(db,t,id)=>db[t].find(x=>x.id==id);
const openShift=db=>db.shifts.find(s=>!s.closed);
const activeLots=(db,cid)=>db.lots.filter(l=>l.customer_id==cid&&l.remaining>0&&l.expires>now()).sort((a,b)=>a.expires-b.expires);
const balance=(db,cid)=>sum(activeLots(db,cid),l=>l.remaining);
const sms=(db,mobile,text)=>add(db,'sms',{mobile,text,status:'pending',created:now()});
const stockMove=(db,inv,sign)=>inv.items.forEach(it=>(by(db,'products',it.product_id)?.recipe||[]).forEach(r=>{const m=by(db,'materials',r.material_id);if(m)m.stock+=sign*r.qty*it.qty}));
const extraMove=(db,inv,sign)=>inv.items.forEach(it=>(it.extra||[]).forEach(a=>{const m=by(db,'materials',a.material_id);if(m)m.stock+=sign*(a.qty||0)*it.qty}));
const withName=(db,i)=>{const c=by(db,'customers',i.customer_id);return{...i,customer:c?.name||null,mobile:c?.mobile||''}};
function byName(list){const m={};list.forEach(i=>i.items.forEach(x=>{const r=m[x.name]??={name:x.name,qty:0,total:0,cost:0};r.qty+=x.qty;r.total+=x.qty*x.price;r.cost+=x.qty*x.cost}));return Object.values(m).sort((a,b)=>b.qty-a.qty)}
function shiftReport(db,sid){const s=by(db,'shifts',sid);need(s,'شیفت پیدا نشد');
 const inv=db.invoices.filter(i=>i.shift_id==s.id&&['paid','refunded'].includes(i.status)),ex=db.expenses.filter(e=>e.shift_id==s.id);
 const sums={n:inv.length,cash:sum(inv,i=>i.cash),card:sum(inv,i=>i.card),credit:sum(inv,i=>i.credit_used),discount:sum(inv,i=>i.discount),vat:sum(inv,i=>i.vat||0)};
 return{shift:{...s,user:by(db,'users',s.user_id)?.name},sums,items:byName(db.invoices.filter(i=>i.shift_id==s.id&&i.status=='paid')),
  expected_cash:s.open_cash+sums.cash-sum(ex.filter(e=>e.from_cash),e=>e.amount),expected_card:sums.card-sum(ex.filter(e=>!e.from_cash&&e.category=='مرجوعی'),e=>e.amount)}}
const costOf=(db,p)=>{if(!p.recipe.length)return null;let c=0;for(const r of p.recipe){const m=by(db,'materials',r.material_id);if(!m||!m.unit_cost)return null;c+=r.qty*m.unit_cost}return Math.round(c)};
function reprice(db){const step=db.settings.round||1000;db.products.forEach(p=>{const c=costOf(db,p);if(c==null||!p.pv||!['pct','mul'].includes(p.pm))return;p.price=Math.ceil((p.pm=='pct'?c*(100+p.pv)/100:c*p.pv)/step-1e-9)*step})}
function seed(db){if(db.settings.seeded)return;db.settings.seeded=1;[['شات اسپرسو','شات'],['شیر','میلی‌لیتر'],['لیوان','عدد'],['سیروپ','میلی‌لیتر']].forEach(([name,unit])=>{if(!db.materials.some(m=>m.name==name))add(db,'materials',{name,unit,stock:0,min_stock:0,unit_cost:0})})}
const MANAGER=['save_addon','pricing','save_price','save_pricing','refund','cancel','expenses','save_material','products','save_product','report','users','add_user','settings','export'];
const CASHIER=['state','invoice','save_invoice','pay','customers','customer','add_customer','open_shift','bar','bar_done','invoice_sms','sms_done'];
const H={
 pricing(db){seed(db);return{materials:db.materials,round:db.settings.round||1000,products:db.products.filter(p=>p.active).map(p=>({...p,pm:p.pm||'manual',cost:costOf(db,p)}))}},
 save_price(db,d){const m=by(db,'materials',d.id),q=num(d.qty,'مقدار'),pr=money(d.price,'قیمت');need(m&&q>0&&pr>0,'مقدار و قیمت را وارد کنید');Object.assign(m,{pack_qty:q,pack_price:pr,unit_cost:pr/q});return{}},
 save_pricing(db,d){if(d.round!=null){db.settings.round=Math.max(1,money(d.round))}
  const set=(p,x)=>{if(x.pm!='manual')need(num(x.pv,'درصد یا ضریب')>0,'درصد یا ضریب را وارد کنید');p.pm=x.pm;p.pv=Number(x.pv)||0};
  if(d.all)db.products.forEach(p=>set(p,d.all));
  if(d.id){const p=by(db,'products',d.id);need(p,'آیتم پیدا نشد');p.recipe=d.recipe.map(r=>({material_id:r.material_id,qty:num(r.qty,'مقدار')}));set(p,d)}return{}},
 state:db=>({user:USER,shift:openShift(db)||null,products:db.products.filter(p=>p.active).sort((a,b)=>a.category.localeCompare(b.category,'fa')),open:db.invoices.filter(i=>i.status=='open').map(i=>withName(db,i)),low:db.materials.filter(m=>m.min_stock>0&&m.stock<=m.min_stock),cafe:db.settings.cafe,addons:db.addons||[],
  top:(()=>{const n={};db.invoices.filter(i=>i.status=='paid').slice(-500).forEach(i=>i.items.forEach(x=>n[x.product_id]=(n[x.product_id]||0)+x.qty));const l=Object.keys(n).sort((a,b)=>n[b]-n[a]).map(Number);[3,2,4,1,6,8].forEach(i=>l.includes(i)||l.push(i));return l.slice(0,6)})()}),
 invoice:(db,d)=>{const i=by(db,'invoices',d.id);need(i,'فاکتور پیدا نشد');return withName(db,i)},
 save_invoice(db,d){need(d.items?.length,'سفارش خالی است');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  let inv=d.id?by(db,'invoices',d.id):null;need(!d.id||inv?.status=='open','این فاکتور قابل ویرایش نیست');
  const key=x=>x.product_id+':'+[...(x.addons||[])].sort((a,b)=>a-b).join(','),count=l=>l.reduce((m,x)=>(m[key(x)]=(m[key(x)]||0)+Math.trunc(num(x.qty,'تعداد',1)),m),{});
  const want=count(d.items),old=count(inv?.items||[]),mgr=USER.role=='manager';
  need(mgr||Object.entries(old).every(([k,q])=>(want[k]||0)>=q),'حذف از سفارش ثبت‌شده فقط با مدیر است');
  const items=Object.entries(want).map(([k,qty])=>{const [pid,ids]=k.split(':'),p=by(db,'products',pid);need(p,'آیتم پیدا نشد');
   const ad=ids.split(',').filter(Boolean).map(a=>(db.addons||[]).find(z=>z.id==a)||(inv?.items.flatMap(x=>x.extra||[]).find(z=>z.id==a)));need(ad.every(Boolean),'افزودنی پیدا نشد');
   const unit=id=>by(db,'materials',id)?.unit_cost||0;
   return{product_id:p.id,name:[p.name,...ad.map(a=>a.name)].join(' + '),qty,price:p.price+sum(ad,a=>a.price),cost:sum(p.recipe,r=>r.qty*unit(r.material_id))+sum(ad,a=>(a.qty||0)*unit(a.material_id)),addons:ad.map(a=>a.id),extra:ad.map(a=>({...a}))}});
  const subtotal=sum(items,x=>x.price*x.qty),discount=money(d.discount,'تخفیف');
  need(mgr||discount==(inv?.discount||0),'تخفیف فقط با مدیر است');need(discount<=subtotal,'تخفیف بیشتر از مبلغ فاکتور است');
  const customer_id=d.customer_id||null;need(!customer_id||by(db,'customers',customer_id),'مشتری پیدا نشد');
  const changed=!inv||JSON.stringify(Object.entries(old).sort())!=JSON.stringify(Object.entries(want).sort());
  if(!inv){const day=new Date().toDateString(),no=1+Math.max(0,...db.invoices.filter(i=>new Date(i.created*1000).toDateString()==day).map(i=>i.no||0));
   inv=add(db,'invoices',{no,shift_id:sh.id,user_id:USER.id,status:'open',credit_used:0,cash:0,card:0,created:now(),uses:[],bar_done:0})}
  Object.assign(inv,{customer_id,table_no:'',subtotal,discount,items,vat:d.vat?Math.round((subtotal-discount)*0.1):0,note:String(d.note||'').slice(0,200)});if(changed)inv.bar_done=0;return{id:inv.id}},
 pay(db,d){const inv=by(db,'invoices',d.id);need(inv?.status=='open','فاکتور باز نیست');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  const vat=inv.vat||0,total=inv.subtotal-inv.discount+vat,credit=money(d.credit),cash=money(d.cash),card=money(d.card),cust=by(db,'customers',inv.customer_id);
  if(credit){need(cust,'مشتری را انتخاب کنید');need(credit<=Math.floor(total/2),'با اعتبار حداکثر 50٪ فاکتور قابل پرداخت است');need(credit<=balance(db,cust.id),'اعتبار کافی نیست')}
  need(credit+cash+card==total,'جمع پرداخت‌ها با مبلغ فاکتور برابر نیست');
  let left=credit;if(cust)for(const l of activeLots(db,cust.id)){const t=Math.min(left,l.remaining);if(!t)break;l.remaining-=t;left-=t;inv.uses.push({lot_id:l.id,amount:t})}
  Object.assign(inv,{status:'paid',credit_used:credit,cash,card,paid:now(),shift_id:sh.id});stockMove(db,inv,-1);extraMove(db,inv,-1);
  const reward=total?Math.floor((cash+card)*(total-vat)/total*5/100):0,ref=cust&&by(db,'customers',cust.referrer_id);
  if(ref&&reward){const off=Math.min(ref.debt,reward);ref.debt-=off;add(db,'lots',{customer_id:ref.id,invoice_id:inv.id,amount:reward,remaining:reward-off,created:now(),expires:now()+30*DAY});
   sms(db,ref.mobile,`${ref.name} عزیز، ${(reward-off).toLocaleString('en-US')} ریال اعتبار خرید به شما اضافه شد (مهلت: 30 روز).`)}
  return{id:inv.id}},
 refund(db,d){const inv=by(db,'invoices',d.id);need(inv?.status=='paid','فقط فاکتور پرداخت‌شده مرجوع می‌شود');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  inv.uses.forEach(u=>by(db,'lots',u.lot_id).remaining+=u.amount);
  for(const lot of db.lots.filter(l=>l.invoice_id==inv.id)){const spent=sum(db.invoices.filter(i=>i.status=='paid'),i=>sum(i.uses.filter(u=>u.lot_id==lot.id),u=>u.amount));
   const off=Math.max(0,lot.amount-lot.remaining-spent);lot.amount=lot.remaining=0;let owe=spent;
   for(const o of activeLots(db,lot.customer_id)){const t=Math.min(owe,o.remaining);owe-=t;o.remaining-=t}
   by(db,'customers',lot.customer_id).debt+=owe+off}
  if(d.restock){stockMove(db,inv,1);extraMove(db,inv,1)}inv.status='refunded';inv.refunded=now();
  for(const [amount,fc,label] of [[inv.cash,1,'نقدی'],[inv.card,0,'کارتی (دستی برگردانید)']])if(amount)add(db,'expenses',{shift_id:sh.id,category:'مرجوعی',title:`برگشت ${label} فاکتور ${inv.id}`,amount,from_cash:fc,created:now()});return{}},
 cancel(db,d){const i=by(db,'invoices',d.id);need(i?.status=='open','فاکتور باز نیست');i.status='cancelled';return{}},
 history:db=>db.invoices.filter(i=>['paid','refunded'].includes(i.status)).sort((a,b)=>b.paid-a.paid).slice(0,100).map(i=>withName(db,i)),
 bar:db=>db.invoices.filter(i=>!i.bar_done&&['open','paid'].includes(i.status)&&i.created>now()-DAY).map(i=>withName(db,i)),
 addons:db=>db.addons||[],
 save_addon(db,d){db.addons??=[];if(d.remove){db.addons=db.addons.filter(a=>a.id!=d.id);return{}}need(d.name,'نام افزودنی را وارد کنید');const v={name:d.name,price:money(d.price,'قیمت'),material_id:d.material_id||null,qty:num(d.qty,'مقدار')};d.id?Object.assign(db.addons.find(a=>a.id==d.id),v):db.addons.push({id:++db.seq,...v});return{}},
 invoice_sms(db,d){const l=db.lots.find(x=>x.invoice_id==d.id),c=l&&by(db,'customers',l.customer_id);if(!c)return null;return db.sms.filter(m=>m.status=='pending'&&m.mobile==c.mobile).at(-1)||null},
 bar_done(db,d){const i=by(db,'invoices',d.id);if(i)i.bar_done=1;return{}},
 customers(db,d){const q=String(d.q||'');return db.customers.filter(c=>c.name.includes(q)||c.mobile.includes(q)).map(c=>({...c,referrer:by(db,'customers',c.referrer_id)?.name,refs:db.customers.filter(x=>x.referrer_id==c.id).length,credit:balance(db,c.id),last:Math.max(0,...db.invoices.filter(i=>i.customer_id==c.id&&i.status=='paid').map(i=>i.paid))||null}))},
 customer(db,d){const u=by(db,'customers',d.id);need(u,'مشتری پیدا نشد');return{referrer:by(db,'customers',u.referrer_id)?.name||null,usual:db.invoices.filter(i=>i.customer_id==u.id&&i.status=='paid').at(-1)?.items||[],info:u,credit:balance(db,u.id),lots:activeLots(db,u.id),refs:db.customers.filter(x=>x.referrer_id==u.id),favorites:byName(db.invoices.filter(i=>i.customer_id==u.id&&i.status=='paid')).slice(0,10)}},
 add_customer(db,d){const name=String(d.name||'').trim(),mobile=String(d.mobile||'').trim(),ref=String(d.referrer||'').trim();need(name,'نام را وارد کنید');need(/^09\d{9}$/.test(mobile),'موبایل باید 11 رقم و با 09 باشد');need(!db.customers.some(c=>c.mobile==mobile),'این موبایل قبلاً ثبت شده');
  let r=null;if(ref){r=db.customers.find(c=>c.mobile==ref||(c.national_code&&c.national_code==ref));need(r,'معرف پیدا نشد')}
  return{id:add(db,'customers',{name,mobile,national_code:String(d.national_code||'').trim(),referrer_id:r?.id||null,debt:0,created:now()}).id}},
 open_shift(db,d){need(!openShift(db),'یک شیفت باز است');add(db,'shifts',{user_id:USER.id,opened:now(),open_cash:money(d.cash)});return{}},
 close_shift(db,d){const s=openShift(db);need(s,'شیفت بازی نیست');need(!db.invoices.some(i=>i.status=='open'),'اول سفارش‌های باز را تسویه یا لغو کنید');Object.assign(s,{closed:now(),close_cash:money(d.cash),close_pos:money(d.card),note:d.note||''});return shiftReport(db,s.id)},
 shift_report:(db,d)=>shiftReport(db,d.id||db.shifts.at(-1)?.id),
 shifts:db=>db.shifts.slice(-60).reverse().map(s=>({...s,user:by(db,'users',s.user_id)?.name})),
 expense(db,d){const s=openShift(db),fc=d.from_cash?1:0;need(s||!fc,'برای برداشت از صندوق باید شیفت باز باشد');const amount=money(d.amount);need(amount>0,'مبلغ را وارد کنید');let category=d.category||'سایر';need(category!='مرجوعی','دسته نامعتبر');
  if(d.material_id){const m=by(db,'materials',d.material_id),q=num(d.qty,'مقدار');need(m&&q>0,'مقدار خرید را وارد کنید');m.unit_cost=amount/q;m.pack_qty=q;m.pack_price=amount;m.stock+=q;category='خرید مواد'}
  add(db,'expenses',{shift_id:s?.id||null,category,title:d.title||'',amount,from_cash:fc,created:now()});return{}},
 expenses:db=>db.expenses.slice(-100).reverse(),
 materials:db=>db.materials,
 save_material(db,d){const v={name:String(d.name||'').trim(),unit:d.unit||'',stock:num(d.stock,'موجودی',-1e11),min_stock:num(d.min_stock,'حداقل'),unit_cost:num(d.unit_cost,'قیمت واحد')};need(v.name,'نام ماده را وارد کنید');d.id?Object.assign(by(db,'materials',d.id),v):add(db,'materials',v);return{}},
 products:db=>db.products,
 save_product(db,d){const v={name:String(d.name||'').trim(),category:d.category||'',price:money(d.price,'قیمت'),active:d.active?1:0,recipe:(d.recipe||[]).map(r=>({material_id:+r.material_id,qty:num(r.qty,'مقدار')}))};need(v.name,'نام را وارد کنید');d.id?Object.assign(by(db,'products',d.id),v):add(db,'products',v);return{}},
 report(db,d){const inv=db.invoices.filter(i=>i.status=='paid'&&i.paid>=d.from&&i.paid<d.to).sort((a,b)=>a.paid-b.paid);
  const s={n:inv.length,sales:sum(inv,i=>i.cash+i.card-(i.vat||0)),credit:sum(inv,i=>i.credit_used),discount:sum(inv,i=>i.discount)},products=byName(inv),daily={},hours=Array(24).fill(0),ex={};
  inv.forEach(i=>{const t=new Date(i.paid*1000),k=[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');daily[k]=(daily[k]||0)+i.cash+i.card-(i.vat||0);hours[t.getHours()]++});
  db.expenses.filter(e=>e.created>=d.from&&e.created<d.to&&e.category!='مرجوعی').forEach(e=>ex[e.category]=(ex[e.category]||0)+e.amount);
  const cogs=Math.round(sum(products,p=>p.cost)),purchases=ex['خرید مواد']||0,other=sum(Object.values(ex),x=>x)-purchases;
  return{vat:sum(inv,i=>i.vat||0),sums:s,products,daily,hours,cogs,purchases,other,discount:s.discount,profit:s.sales-cogs-other}},
 users:db=>db.users.map(({id,name,role})=>({id,name,role})),
 async add_user(db,d){const name=String(d.name||'').trim(),pin=String(d.pin||'');need(name&&pin.length>=4,'نام و رمز حداقل 4 رقمی لازم است');need(!db.users.some(u=>u.name==name),'این نام ثبت شده');const salt=crypto.randomUUID();add(db,'users',{name,salt,pin:await hpin(pin,salt),role:d.role=='manager'?'manager':'cashier'});return{}},
 settings(db,d){if('cafe'in d)db.settings.cafe=String(d.cafe);return{cafe:db.settings.cafe,pending:db.sms.filter(m=>m.status=='pending')}},
 sms_done(db,d){const m=by(db,'sms',d.id);if(m)m.status='sent';return{}},
 export:db=>db
};
function defaults(db){if(db.addons)return;seed(db);const id=n=>db.materials.find(m=>m.name==n)?.id||null;
 db.addons=[['شات اضافه',30000,'شات اسپرسو',1],['سیروپ',25000,'سیروپ',20],['شیر گیاهی',35000,null,0]].map(([name,price,m,qty])=>({id:++db.seq,name,price,material_id:m?id(m):null,qty}))}
function toRial(db){if(db.settings.rial)return;db.settings.rial=1;const x=(o,...k)=>k.forEach(n=>{if(o[n])o[n]*=10});
 db.products.forEach(p=>x(p,'price'));db.materials.forEach(m=>x(m,'unit_cost','pack_price'));(db.addons||[]).forEach(a=>x(a,'price'));
 db.invoices.forEach(i=>{x(i,'subtotal','discount','credit_used','cash','card','vat');(i.uses||[]).forEach(u=>x(u,'amount'));(i.items||[]).forEach(t=>{x(t,'price','cost');(t.extra||[]).forEach(e=>x(e,'price'))})});
 db.lots.forEach(l=>x(l,'amount','remaining'));db.customers.forEach(c=>x(c,'debt'));db.shifts.forEach(h=>x(h,'open_cash','close_cash','close_pos'));db.expenses.forEach(e=>x(e,'amount'));db.settings.round=(db.settings.round||1000)*10}
async function run(name,d){
 const db=(await read())||fresh();defaults(db);toRial(db);
 if(name=='has_users')return{has:db.users.length>0};
 if(name=='setup'||name=='login'){
  if(name=='setup'){need(!db.users.length,'قبلاً راه‌اندازی شده');await H.add_user(db,{...d,role:'manager'});await write(db)}
  need(FAILS[0]<5||now()-FAILS[1]>60,'تلاش زیاد؛ یک دقیقه صبر کنید');
  const u=db.users.find(x=>x.name==String(d.name).trim());
  if(!u||await hpin(String(d.pin),u.salt)!=u.pin){FAILS=[FAILS[0]+1,now()];throw new Err('نام یا رمز اشتباه است')}
  FAILS=[0,0];USER={id:u.id,name:u.name,role:u.role};sessionStorage.setItem('u',JSON.stringify(USER));return{token:'local'}}
 USER??=JSON.parse(sessionStorage.getItem('u'));need(USER,'دوباره وارد شوید');
 need(USER.role=='manager'||CASHIER.includes(name),'این بخش فقط برای مدیر است');
 const out=await H[name](db,d);if(name=='state'&&USER.role!='manager')out.low=[];if(['save_price','save_pricing','save_material','save_product','expense'].includes(name))reprice(db);await write(db);return out}
// درخواست‌ها به ترتیب اجرا می‌شوند؛ اگر خطا بدهد چیزی ذخیره نمی‌شود
function local(name,d){const p=QUEUE.then(()=>run(name,d));QUEUE=p.catch(()=>{});return p}
async function restore(file){const db=JSON.parse(await file.text());need(TABLES.every(t=>Array.isArray(db[t]))&&db.settings,'فایل بکاپ معتبر نیست');await write(db)}
return{local,restore,Err,logout(){USER=null}}})();
