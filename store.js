// موتور برنامه روی خود گوشی؛ اطلاعات در IndexedDB
const {local,restore,Err,logout}=(()=>{
const DAY=86400,now=()=>Date.now()/1000;
const TABLES=['users','customers','products','materials','shifts','invoices','lots','expenses','sms'];
let DB=null,USER=null,QUEUE=Promise.resolve(),FAILS=[0,0];
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('cafe2',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function read(){const d=await idb();return new Promise((ok,no)=>{const r=d.transaction('kv').objectStore('kv').get('db');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function write(v){const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,'db');t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}
function fresh(){const db={seq:1000,settings:{cafe:'کافه',round:10000,seeded:1},addons:[]};TABLES.forEach(t=>db[t]=[]);
 const M={'قهوه':'سینگل اسپرسو:170,دبل اسپرسو:210,اسپرسو ماکیاتو سینگل:230,اسپرسو ماکیاتو دبل:270,کورتادو:330,آمریکانو:280,لته کلاسیک:300,لته مخصوص:370,لته کارامل:360,لته فندق:360,لته وانیل:360,لته نارگیل:360,لته پسته:370,لته پامکین اسپایسی:370,لته کارامل نمکی:370,کاپوچینو:300,کارامل ماکیاتو:360,موکا:360',
 'نوشیدنی گرم':'هات چاکلت کلاسیک:340,دارک چاکلت:340,وایت چاکلت:340,هات چاکلت فندق:360,هات چاکلت کارامل:360,ماسالا:310,شیر عسل و دارچین:300,شیر کارامل:240,شیر کاکائو:280,شیر نسکافه:270,شیر گرم:150',
 'چای و دمنوش':'چای سیاه:150,چای سبز:240,چای ترش:240,چای انگلیسی:360,چای لته:360,دمنوش سلامت (نعنا، آویشن، گل پنیرک):260,دمنوش آرامبخش (گل‌گاوزبان، بادرنجبویه، لیمو):260,دمنوش به و سیب:260,دمنوش سیب و دارچین:260',
 'نوشیدنی سرد':'ایس لته:300,ایس موکا:360,ایس آمریکانو:280,ایس لته فندق:360,ایس لته وانیل:360,ایس لته نارگیل:360,ایس کارامل ماکیاتو:360,ایس ماسالا:310,ایس رومانو:340,شربت لیمو زعفران:340,لیموناد:240,رد لیموناد:290,سوییت فرش:280,کوکو بری:280,بلو شیفت:280'};
 // قیمت منو به هزار تومان است؛ ذخیره به ریال
 for(const [category,list] of Object.entries(M))list.split(',').forEach(x=>{const [name,p]=x.split(':');db.products.push({id:++db.seq,name,category,price:p*10000,active:1,recipe:[]})});
 [['شات اسپرسو','شات'],['شیر','میلی‌لیتر'],['لیوان','عدد'],['سیروپ','میلی‌لیتر']].forEach(([name,unit])=>db.materials.push({id:++db.seq,name,unit,stock:0,min_stock:0,unit_cost:0}));return db}
// ارتقای اطلاعات قبلی بدون پاک شدن
const up=db=>{db.codes??=[];db.log??=[];db.prices??=[];db.addons??=[];db.staff??=[];db.moves??=[];db.attendance??=[];if(!db.settings.opts_v)seedOpts(db);if(!db.settings.cups)seedCups(db);return db};
function seedCups(db){const find=n=>db.materials.find(m=>m.name==n),mk=n=>(find(n)||add(db,'materials',{name:n,unit:'عدد',stock:0,min_stock:0,unit_cost:0})).id;const m=find('لیوان');if(m&&!find('لیوان متوسط'))m.name='لیوان متوسط';db.settings.cups={s:mk('لیوان کوچک'),m:mk('لیوان متوسط'),l:mk('لیوان بزرگ')}}
const MILKY=/لته|کاپوچینو|موکا|کارامل ماکیاتو|کورتادو|هات چاکلت|دارک چاکلت|وایت چاکلت|ماسالا|^شیر|رومانو/;
// گزینه‌های سفارش: نوع شیر، سیروپ، افزودنی (فقط یک بار ساخته می‌شود؛ قیمت‌ها را مدیر وارد می‌کند)
function seedOpts(db){db.settings.opts_v=1;
 db.addons.forEach(a=>a.group??=/سیروپ/.test(a.name)?'syrup':/^شیر/.test(a.name)?'milk':'extra');
 const mat=(name,unit)=>(db.materials.find(m=>m.name==name)||add(db,'materials',{name,unit,stock:0,min_stock:0,unit_cost:0})).id;
 db.settings.milk_id??=mat('شیر','میلی‌لیتر');
 const seed=(group,list)=>{if(db.addons.some(a=>a.group==group))return;list.forEach(([name,material_id,qty])=>db.addons.push({id:++db.seq,group,name,price:0,material_id,qty}))};
 seed('milk',['شیر فندق','شیر بادام','شیر نارگیل'].map(n=>[n,mat(n,'میلی‌لیتر'),0]));
 seed('syrup',['سیروپ فندق','سیروپ وانیل','سیروپ کارامل'].map(n=>[n,mat(n,'میلی‌لیتر'),0]));
 seed('extra',[['شات اضافه',mat('شات اسپرسو','شات'),1]]);
 db.products.forEach(p=>p.opts??=MILKY.test(p.name)?['milk','syrup','extra']:p.category=='قهوه'?['syrup','extra']:[])}
// مواد مصرفی یک آیتم؛ شیر انتخابی جای شیر معمولی را می‌گیرد
function usage(db,p,ad){const milk=db.settings.milk_id,swap=ad.find(a=>a.group=='milk'&&a.material_id),use=[];let mq=0;
 (p?.recipe||[]).forEach(r=>{if(swap&&r.material_id==milk)mq+=r.qty;else use.push({material_id:r.material_id,qty:r.qty})});
 ad.forEach(a=>{if(a.material_id){const q=a===swap?mq:(a.qty||0);if(q)use.push({material_id:a.material_id,qty:q})}});return use}
const sizeOf=(p,s)=>(s=='s'||s=='l')&&p?.sizes?.[s]?.price>0?p.sizes[s]:null;
// رسپیِ سایز: خانه‌ی خالی مثل متوسط؛ لیوانِ متوسط خودکار با لیوانِ همان سایز عوض می‌شود
const sizeRecipe=(db,p,k)=>{const c=db.settings.cups||{},cups=Object.values(c),z=p.sizes[k].recipe||[],own=z.some(r=>cups.includes(r.material_id));return merge(own?p.recipe.filter(r=>!cups.includes(r.material_id)):p.recipe.map(r=>r.material_id==c.m?{...r,material_id:c[k]}:r),z)};
const merge=(a,b)=>{const m=new Map((a||[]).map(r=>[r.material_id,r.qty]));for(const r of b||[])m.set(r.material_id,r.qty);return[...m].filter(([,q])=>q>0).map(([material_id,qty])=>({material_id,qty}))};
const useOf=(db,it)=>it.use||usage(db,by(db,'products',it.product_id),it.extra||[]);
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
const stockMove=(db,inv,sign)=>inv.items.forEach(it=>useOf(db,it).forEach(r=>{const m=by(db,'materials',r.material_id);if(m)m.stock+=sign*r.qty*it.qty}));
const withName=(db,i)=>{const c=by(db,'customers',i.customer_id);return{...i,customer:c?.name||null,mobile:c?.mobile||''}};
function byName(list){const m={};list.forEach(i=>i.items.forEach(x=>{const r=m[x.name]??={name:x.name,qty:0,total:0,cost:0};r.qty+=x.qty;r.total+=x.qty*x.price;r.cost+=x.qty*x.cost}));return Object.values(m).sort((a,b)=>b.qty-a.qty)}
function shiftReport(db,sid){const s=by(db,'shifts',sid);need(s,'شیفت پیدا نشد');
 const inv=db.invoices.filter(i=>i.shift_id==s.id&&['paid','refunded'].includes(i.status)&&!pending(i)),ex=db.expenses.filter(e=>e.shift_id==s.id);
 const sums={n:inv.length,cash:sum(inv,i=>i.cash),card:sum(inv,i=>i.card),credit:sum(inv,i=>i.credit_used),discount:sum(inv,i=>i.discount),vat:sum(inv,i=>i.vat||0)};
 const items=byName(db.invoices.filter(i=>i.shift_id==s.id&&i.status=='paid'&&!pending(i))),cogs=Math.round(sum(items,x=>x.cost));
 const end=s.closed||now()+60,given=db.invoices.filter(i=>i.debt_at>=s.opened&&i.debt_at<=end&&['debt','paid','refunded'].includes(i.status)),got=db.invoices.filter(i=>i.settled_by&&i.shift_id==s.id&&['paid','refunded'].includes(i.status)),wait=db.invoices.filter(i=>i.shift_id==s.id&&i.status=='paid'&&pending(i));
 const moves=db.moves.filter(m=>m.shift_id==s.id),mv=t=>sum(moves.filter(m=>m.type==t),m=>m.amount);
 return{moves,moveIn:mv('in'),moveOut:mv('out'),debtGiven:{n:given.length,sum:sum(given,total)},settled:{n:got.length,cash:sum(got,i=>i.cash),card:sum(got,i=>i.card),credit:sum(got,i=>i.credit_used)},wait:{n:wait.length,sum:sum(wait,i=>i.cash+i.card)},sales:sum(inv.filter(i=>i.status=='paid'),i=>i.cash+i.card-(i.vat||0)),cogs,spent:sum(ex.filter(e=>e.category!='مرجوعی'),e=>e.amount),shift:{...s,user:by(db,'users',s.user_id)?.name},sums,items:byName(db.invoices.filter(i=>i.shift_id==s.id&&i.status=='paid'&&!pending(i))),
  expected_cash:s.open_cash+mv('in')-mv('out')+sums.cash-sum(ex.filter(e=>e.from_cash),e=>e.amount),expected_card:sums.card-sum(ex.filter(e=>!e.from_cash&&e.category=='مرجوعی'),e=>e.amount)}}
const costOf=(db,p)=>{if(!p.recipe.length)return null;let c=0;for(const r of p.recipe){const m=by(db,'materials',r.material_id);if(!m||!m.unit_cost)return null;c+=r.qty*m.unit_cost}return Math.round(c)};
const roundUp=(x,step)=>Math.ceil(x/step-1e-9)*step;
const scaleSizes=(p,f,step)=>{if(p.sizes)for(const z of Object.values(p.sizes))z.price=roundUp(z.price*f,step)};
const targets=(db,p)=>[[p,p.recipe],...(p.sizes?['s','l'].map(k=>[p.sizes[k],sizeRecipe(db,p,k),k]):[])];
const auto=p=>!!p.pv&&['pct','mul'].includes(p.pm);
// نسبتِ قیمت دستی به هزینه‌ی مواد را نگه می‌دارد
const pin=(t,c)=>{t.ratio=t.price/c;t.cost_at=c;t.price_at=t.price};
function anchor(db){db.products.forEach(p=>{if(auto(p))return;for(const [t,rec] of targets(db,p)){const c=costOf(db,{recipe:rec});if(c&&t.price>0&&!t.ratio)pin(t,c)}})}
// costChanged: قیمت خرید مواد عوض شده؛ در غیر این صورت فقط نسبتِ دستی‌ها تازه می‌شود
function reprice(db,costChanged){const step=db.settings.round||1000;db.products.forEach(p=>{const old=p.price;for(const [t,rec,k] of targets(db,p)){const c=costOf(db,{recipe:rec});
  if(auto(p)){if(k&&!t.recipe.length){if(old>0&&p.price!=old&&t.price>0)t.price=roundUp(t.price*p.price/old,step)}else if(c!=null)t.price=roundUp(p.pm=='pct'?c*(100+p.pv)/100:c*p.pv,step)}
  else if(!c){delete t.ratio;delete t.cost_at}
  else if(costChanged&&t.ratio){if(c!=t.cost_at){t.price=roundUp(c*t.ratio,step);t.cost_at=c;t.price_at=t.price}}
  else if(t.price>0&&(c!=t.cost_at||t.price!=t.price_at))pin(t,c)}})}
const menuPrices=db=>new Map(db.products.filter(p=>!p.deleted).flatMap(p=>[[p.id+':',[p.name,p.price]],...(p.sizes?[[p.id+':s',[p.name+' (کوچک)',p.sizes.s.price]],[p.id+':l',[p.name+' (بزرگ)',p.sizes.l.price]]]:[])]));
const jfmt=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});
const jp=t=>{const o={};jfmt.formatToParts(new Date(t*1000)).forEach(p=>o[p.type]=parseInt(p.value));return{y:o.year,m:o.month,d:o.day}};
// تولد تا یک روز قبل یا بعد؛ خروجی: سال تولدی که الان نزدیک است
function bdayNear(c){if(!c?.birth)return 0;const [,m,d]=c.birth.split('/').map(Number);for(const o of [0,-1,1]){const x=jp(now()+o*DAY);if(x.m==m&&(x.d==d||(m==12&&d==30&&x.d==29)))return x.y}return 0}
function bdayMark(db,inv){const c=by(db,'customers',inv.customer_id),y=bdayNear(c);if(y&&c.bday_year!=y){c.bday_year=y;inv.bday=1}}
// برگرداندن اعتبارِ معرف که از این فیش ساخته شده
function claw(db,inv){for(const lot of db.lots.filter(l=>l.invoice_id==inv.id)){const spent=sum(db.invoices.filter(i=>i.status=='paid'&&i.id!=inv.id),i=>sum(i.uses.filter(u=>u.lot_id==lot.id),u=>u.amount));
  let owe=spent;const off=Math.max(0,lot.amount-lot.remaining-spent);lot.amount=lot.remaining=0;for(const o of activeLots(db,lot.customer_id)){const t=Math.min(owe,o.remaining);owe-=t;o.remaining-=t}by(db,'customers',lot.customer_id).debt+=owe+off}
 db.lots=db.lots.filter(l=>l.invoice_id!=inv.id||db.invoices.some(i=>i.uses.some(u=>u.lot_id==l.id)));db.sms=db.sms.filter(m=>!(m.invoice==inv.id&&m.status=='pending'))}
function useCredit(db,inv,cid,amount){let left=amount;for(const l of activeLots(db,cid)){const x=Math.min(left,l.remaining);if(!x)break;l.remaining-=x;left-=x;inv.uses.push({lot_id:l.id,amount:x})}}
const creditMax=(db,cid,list)=>Math.min(balance(db,cid),sum(list.filter(i=>!i.discount),i=>Math.floor(total(i)/2)));
// تسویه‌های انجام‌شده
function settledList(db,from=0,to=1e12){const g={};db.invoices.filter(i=>i.settled_by&&['paid','refunded'].includes(i.status)&&i.paid>=from&&i.paid<to).forEach(i=>{const k=i.customer_id+'_'+i.paid,r=g[k]??={key:k,at:i.paid,by:i.settled_by,customer:by(db,'customers',i.customer_id)?.name||'',cash:0,card:0,credit:0,ids:[],nos:[],refunded:0};r.cash+=i.cash;r.card+=i.card;r.credit+=i.credit_used;r.ids.push(i.id);r.nos.push(i.no);if(i.status=='refunded')r.refunded=1});return Object.values(g).sort((a,b)=>b.at-a.at)}
const pending=i=>(i.status=='paid'||i.status=='debt')&&i.first_paid>0&&now()-i.first_paid<900;
function undo(db,inv){inv.uses.forEach(u=>by(db,'lots',u.lot_id).remaining+=u.amount);claw(db,inv);stockMove(db,inv,1);
 Object.assign(inv,{status:'open',uses:[],cash:0,card:0,credit_used:0})}
const total=i=>i.subtotal-i.discount+(i.vat||0);
const snap=i=>({items:i.items.map(x=>({name:x.name,qty:x.qty,price:x.price,note:x.note||''})),discount:i.discount,total:total(i),debt:i.status=='debt'});
const logIt=(db,type,i,before,after)=>add(db,'log',{type,at:now(),user:USER.name,invoice_id:i.id,no:i.no,customer:by(db,'customers',i.customer_id)?.name||'',before,after});
const findCode=(db,code,type)=>{const c=db.codes.find(c=>c.code==String(code||'').trim()&&c.type==type&&!c.deleted);need(c,type=='debt'?'کد نسیه درست نیست':'کد تخفیف درست نیست');return c};
const useCode=(db,c,i,amount)=>{c.used={at:now(),user:USER.name,invoice_id:i.id,no:i.no,customer:by(db,'customers',i.customer_id)?.name||'',amount}};
const owed=(db,cid)=>sum(db.invoices.filter(i=>i.status=='debt'&&i.customer_id==cid),total);
function reward(db,inv){const vat=inv.vat||0,t=total(inv),cust=by(db,'customers',inv.customer_id),found=cust&&by(db,'customers',cust.referrer_id),ref=found&&!found.deleted?found:null;
 const r=t?Math.floor((inv.cash+inv.card)*(t-vat)/t*5/100):0;if(!ref||!r)return;const off=Math.min(ref.debt,r);ref.debt-=off;add(db,'lots',{customer_id:ref.id,invoice_id:inv.id,amount:r,remaining:r-off,created:now(),expires:now()+30*DAY});
 const msg=sms(db,ref.mobile,`${ref.name} عزیز، ${(r-off).toLocaleString('en-US')} ریال اعتبار خرید به شما اضافه شد (مهلت: 30 روز).`);msg.invoice=inv.id}
// ثبت کد تخفیف و سابقه اصلاح، هنگام بسته شدن فیش
function closeInv(db,inv){if(inv.code_id){const c=by(db,'codes',inv.code_id);if(c)useCode(db,c,inv,inv.discount)}
 if(inv.discount&&inv.discLogged!=inv.discount){logIt(db,'discount',inv,null,{...snap(inv),pct:inv.pct,by:inv.disc_by,code:by(db,'codes',inv.code_id)?.code||''});inv.discLogged=inv.discount}
 if(inv.before){logIt(db,'edit',inv,inv.before,snap(inv));delete inv.before}
 inv.first_paid??=now();inv.editing=false;delete inv.prev}
const MANAGER=['set_note','delete_product','set_milk','milk','bulk_opts','bulk_sizes','bulk_price','usage','fix_settle','add_credit','remove_credit','delete_cancelled','attendance','save_staff','delete_staff','clock','save_att','delete_att','attend_report','pay_salary','codes','add_code','delete_code','audit','prices','delete_material','set_limit','set_role','delete_user','discounts','dashboard','backed_up','delete_expense','edit_customer','delete_customer','change_user','cancelled','save_addon','pricing','save_price','save_pricing','refund','cancel','expenses','save_material','products','save_product','report','users','add_user','settings','export'];
const CASHIER=['toggle_out','cash_move','find','settled','debtors','settle','credit_sale','cancel','state','invoice','save_invoice','pay','customers','customer','add_customer','open_shift','bar','bar_done','invoice_sms','sms_done','edit_paid','cancel_paid'];
function custFields(db,d,id){const name=String(d.name||'').trim(),mobile=String(d.mobile||'').trim(),referrer_id=d.referrer_id||null;need(name,'نام را وارد کنید');need(/^09\d{9}$/.test(mobile),'موبایل باید 11 رقم و با 09 باشد');need(!db.customers.some(c=>!c.deleted&&c.mobile==mobile&&c.id!=id),'این موبایل قبلاً ثبت شده');
 if(referrer_id){const r=by(db,'customers',referrer_id);need(r&&!r.deleted,'معرف پیدا نشد');need(r.id!=id,'مشتری نمی‌تواند معرف خودش باشد');need(r.referrer_id!=id||!id,'این دو نفر نمی‌توانند معرف هم باشند')}
 return{name,mobile,referrer_id,national_code:String(d.national_code||'').trim(),birth:String(d.birth||''),address:String(d.address||'').trim().slice(0,200)}}
const managers=db=>db.users.filter(u=>!u.deleted&&u.role=='manager').length;
async function own(db,old){const me=db.users.find(u=>u.id==USER.id);need(await hpin(String(old||''),me.salt)==me.pin,'رمز فعلی خودتان اشتباه است')}
const H={
 dashboard(db){const start=new Date();start.setHours(0,0,0,0);const final=db.invoices.filter(i=>i.status=='paid'&&!pending(i)),net=i=>i.cash+i.card-(i.vat||0),today=final.filter(i=>i.paid>=start/1000);
  const week=[...Array(7)].map((_,k)=>{const a=new Date(start);a.setDate(a.getDate()-6+k);const b=new Date(a);b.setDate(b.getDate()+1);return{day:a/1000,sales:sum(final.filter(i=>i.paid>=a/1000&&i.paid<b/1000),net)}});
  const wait=db.invoices.filter(i=>i.status=='paid'&&pending(i));return{wait:{n:wait.length,sum:sum(wait,i=>i.cash+i.card)},sales:sum(today,net),n:today.length,top:byName(today)[0]?.name||'—',low:db.materials.filter(m=>m.min_stock>0&&m.stock<=m.min_stock).length,week,recent:final.slice().sort((a,b)=>b.paid-a.paid).slice(0,4).map(i=>withName(db,i)),backedUp:(db.settings.lastBackup||0)>start/1000}},
 backed_up(db){db.settings.lastBackup=now();return{}},
 delete_expense(db,d){db.attendance.forEach(a=>{if(a.paid==d.id)delete a.paid});db.expenses=db.expenses.filter(e=>e.id!=d.id||e.category=='مرجوعی');return{}},
 pricing(db){return{materials:db.materials,round:db.settings.round||1000,products:db.products.filter(p=>!p.deleted).map(p=>({...p,pm:p.pm||'manual',cost:costOf(db,p),sizeCost:p.sizes?{s:costOf(db,{recipe:sizeRecipe(db,p,'s')}),l:costOf(db,{recipe:sizeRecipe(db,p,'l')})}:null}))}},
 save_price(db,d){const m=by(db,'materials',d.id),q=num(d.qty,'مقدار'),pr=money(d.price,'قیمت');need(m&&q>0&&pr>0,'مقدار و قیمت را وارد کنید');Object.assign(m,{pack_qty:q,pack_price:pr,unit_cost:pr/q});return{}},
 save_pricing(db,d){if(d.round!=null){db.settings.round=Math.max(1,money(d.round))}
  const set=(p,x)=>{if(x.pm!='manual')need(num(x.pv,'درصد یا ضریب')>0,'درصد یا ضریب را وارد کنید');p.pm=x.pm;p.pv=Number(x.pv)||0};
  if(d.all)db.products.forEach(p=>set(p,d.all));
  if(d.id){const p=by(db,'products',d.id);if(p&&d.pm=='manual'&&d.price!=null)p.price=money(d.price,'قیمت');need(p,'آیتم پیدا نشد');p.recipe=d.recipe.map(r=>({material_id:r.material_id,qty:num(r.qty,'مقدار')}));set(p,d);if(d.sizes!==undefined){const one=z=>({price:money(z.price,'قیمت سایز'),recipe:(z.recipe||[]).map(r=>({material_id:+r.material_id,qty:num(r.qty,'مقدار')}))});if(d.sizes){p.sizes={s:one(d.sizes.s),l:one(d.sizes.l)}}else p.sizes=null}if(d.name!=null){need(String(d.name).trim(),'نام را وارد کنید');Object.assign(p,{name:String(d.name).trim(),category:String(d.category||'').trim(),active:d.active?1:0})}}return{}},
 state:db=>({fonts:db.settings.fonts||{},sounds:db.settings.sounds||{ok:0,err:0},occasion:db.settings.occasion||{},user:USER,shift:openShift(db)||null,products:db.products.filter(p=>p.active),ui:db.settings.ui||{},open:db.invoices.filter(i=>i.status=='open').map(i=>withName(db,i)),low:db.materials.filter(m=>m.min_stock>0&&m.stock<=m.min_stock),cafe:db.settings.cafe,receipt:db.settings.receipt||{},recent:db.invoices.filter(pending).reverse().map(i=>withName(db,i)),addons:db.addons||[],
  top:(()=>{const n={};db.invoices.filter(i=>i.status=='paid').slice(-500).forEach(i=>i.items.forEach(x=>n[x.product_id]=(n[x.product_id]||0)+x.qty));const l=Object.keys(n).sort((a,b)=>n[b]-n[a]).map(Number);db.products.filter(p=>p.active).slice(0,8).forEach(p=>l.includes(p.id)||l.push(p.id));return l.slice(0,8)})()}),
 invoice:(db,d)=>{const i=by(db,'invoices',d.id);need(i,'فاکتور پیدا نشد');return withName(db,i)},
 save_invoice(db,d){need(d.items?.length,'سفارش خالی است');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  let inv=d.id?by(db,'invoices',d.id):null;need(!d.id||inv?.status=='open','این فاکتور قابل ویرایش نیست');
  const base=x=>x.product_id+':'+[...(x.addons||[])].sort((a,b)=>a-b).join(',')+':'+(x.size||''),note=x=>String(x.note||'').replace(/\|/g,' ').trim().slice(0,100),key=x=>base(x)+'|'+note(x);
  const count=(l,f)=>l.reduce((m,x)=>(m[f(x)]=(m[f(x)]||0)+Math.trunc(num(x.qty,'تعداد',1)),m),{});
  const want=count(d.items,key),mgr=USER.role=='manager';
  const items=Object.entries(want).map(([k,qty])=>{const cut=k.indexOf('|'),[pid,ids,sz]=k.slice(0,cut).split(':'),n=k.slice(cut+1),p=by(db,'products',pid);need(p,'آیتم پیدا نشد');
   const ad=ids.split(',').filter(Boolean).map(a=>db.addons.find(z=>z.id==a)||(inv?.items.flatMap(x=>x.extra||[]).find(z=>z.id==a)));need(ad.every(Boolean),'افزودنی پیدا نشد');need(ad.filter(a=>a.group=='milk').length<2,'فقط یک نوع شیر');const z=sizeOf(p,sz),size=z?sz:'',use=usage(db,z?{recipe:sizeRecipe(db,p,sz)}:p,ad),tag=p.sizes&&(p.sizes.s.price>0||p.sizes.l.price>0)?' ('+({s:'کوچک',l:'بزرگ'}[size]||'متوسط')+')':'';
   const unit=id=>by(db,'materials',id)?.unit_cost||0;
   return{product_id:p.id,size,name:[p.name+tag,...ad.map(a=>a.name)].join(' + '),note:n,qty,price:(z?z.price:p.price)+sum(ad,a=>a.price),cost:sum(use,r=>r.qty*unit(r.material_id)),use,addons:ad.map(a=>a.id),extra:ad.map(a=>({...a}))}});
  const ids=x=>x.product_id+':'+[...(x.addons||[])].sort((a,b)=>a-b)+':'+(x.size||'');items.forEach(x=>{const o=inv?.items.find(y=>ids(y)==ids(x));if(o)x.price=o.price});
  const subtotal=sum(items,x=>x.price*x.qty);
  let pct=inv?.pct||0,code_id=inv?.code_id||null;
  if(d.code){const c=findCode(db,d.code,'discount');need(!c.used||c.used.invoice_id==inv?.id,'این کد قبلاً استفاده شده');need(!db.invoices.some(i=>i.status=='open'&&i.code_id==c.id&&i.id!=inv?.id),'این کد روی سفارش باز دیگری است');pct=c.pct;code_id=c.id}
  else if(d.nodisc){pct=0;code_id=null}
  else if(mgr){pct=Math.min(100,num(d.pct,'درصد'));if(code_id&&by(db,'codes',code_id)?.pct!=pct)code_id=null}
  const discount=pct?Math.round(subtotal*pct/100):0,customer_id=d.customer_id||null;need(!customer_id||by(db,'customers',customer_id),'مشتری پیدا نشد');
  const old=count(inv?.items||[],base),neu=count(items,base),reduced=Object.entries(old).some(([k,q])=>(neu[k]||0)<q),before=inv&&!inv.editing&&reduced?snap(inv):null;
  const changed=!inv||JSON.stringify(inv.items.map(x=>[key(x),x.qty]).sort())!=JSON.stringify(Object.entries(want).sort());
  if(!inv){const day=new Date(sh.opened*1000).toDateString(),no=1+Math.max(0,...db.invoices.filter(i=>(i.day||new Date(i.created*1000).toDateString())==day).map(i=>i.no||0));
   inv=add(db,'invoices',{no,day,shift_id:sh.id,user_id:USER.id,status:'open',credit_used:0,cash:0,card:0,created:now(),uses:[],bar_done:0})}
  const disc_by=!pct?null:pct==inv.pct&&inv.disc_by?inv.disc_by:USER.name;
  Object.assign(inv,{customer_id,table_no:'',subtotal,discount,pct,code_id,disc_by,items,vat:d.vat?Math.round((subtotal-discount)*0.1):0,note:String(d.note||'').slice(0,200)});if(changed)inv.bar_done=0;
  if(before)logIt(db,'edit',inv,before,snap(inv));return{id:inv.id}},
 pay(db,d){const inv=by(db,'invoices',d.id);need(inv?.status=='open','فاکتور باز نیست');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  const t=total(inv),credit=money(d.credit),cash=money(d.cash),card=money(d.card),cust=by(db,'customers',inv.customer_id);
  if(credit){need(cust,'مشتری را انتخاب کنید');need(!inv.discount,'یا تخفیف یا اعتبار؛ هر دو با هم نمی‌شود');need(credit<=Math.floor(t/2),'با اعتبار حداکثر 50٪ فاکتور قابل پرداخت است');need(credit<=balance(db,cust.id),'اعتبار کافی نیست')}
  need(credit+cash+card==t,'جمع پرداخت‌ها با مبلغ فاکتور برابر نیست');
  if(cust)useCredit(db,inv,cust.id,credit);
  Object.assign(inv,{status:'paid',credit_used:credit,cash,card,paid:now(),shift_id:sh.id,split:(d.split||[]).map(p=>({name:String(p.name),amount:money(p.amount),method:p.method}))});
  closeInv(db,inv);stockMove(db,inv,-1);reward(db,inv);bdayMark(db,inv);if(inv.customer_id)inv.credit_left=balance(db,inv.customer_id);return{id:inv.id}},
 credit_sale(db,d){const inv=by(db,'invoices',d.id);need(inv?.status=='open','فاکتور باز نیست');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  const c=by(db,'customers',inv.customer_id);need(c,'برای نسیه اول مشتری را انتخاب کنید');const t=total(inv);need(t>0,'مبلغ فاکتور صفر است');
  need(c.limit==null||owed(db,c.id)+t<=c.limit,`سقف بدهی این مشتری ${Number(c.limit).toLocaleString('en-US')} ریال است و بدهی فعلی ${owed(db,c.id).toLocaleString('en-US')} ریال`);
  let code=null;if(USER.role!='manager'&&!(inv.debt_ok>=t&&inv.debt_cid==c.id)){code=findCode(db,d.code,'debt');need(!code.used,'این کد قبلاً استفاده شده')}
  Object.assign(inv,{status:'debt',debt_at:now(),shift_id:sh.id,debt_by:USER.name,debt_ok:t,debt_cid:c.id});if(code)useCode(db,code,inv,t);
  closeInv(db,inv);stockMove(db,inv,-1);return{id:inv.id}},
 debtors(db){return db.customers.map(c=>{const l=db.invoices.filter(i=>i.status=='debt'&&i.customer_id==c.id);return{id:c.id,name:c.name,mobile:c.mobile,limit:c.limit??null,total:sum(l,total),credit:creditMax(db,c.id,l),invoices:l.map(i=>({id:i.id,no:i.no,at:i.debt_at,by:i.debt_by,total:total(i),items:i.items.map(x=>({name:x.name,qty:x.qty}))}))}}).filter(c=>c.total>0||c.limit!=null)},
 set_limit(db,d){const c=by(db,'customers',d.id);need(c&&!c.deleted,'مشتری پیدا نشد');c.limit=d.limit===''||d.limit==null?null:money(d.limit,'سقف');return{}},
 settle(db,d){const sh=openShift(db);need(sh,'اول شیفت را باز کنید');const l=db.invoices.filter(i=>i.status=='debt'&&i.customer_id==d.id);need(l.length,'بدهی ندارد');
  let cash=money(d.cash),card=money(d.card),credit=money(d.credit);need(credit<=creditMax(db,d.id,l),'این مقدار اعتبار قابل استفاده نیست');need(cash+card+credit==sum(l,total),'بدهی باید کامل تسویه شود');
  const at=now();for(const i of l){const t=total(i),c=i.discount?0:Math.min(credit,Math.floor(t/2));credit-=c;const due=t-c,x=Math.min(cash,due);cash-=x;card-=due-x;useCredit(db,i,d.id,c);
   Object.assign(i,{status:'paid',cash:x,card:due-x,credit_used:c,paid:at,shift_id:sh.id,first_paid:0,settled_by:USER.name});reward(db,i)}bdayMark(db,l[0]);l.forEach(i=>i.credit_left=balance(db,d.id));return{ids:l.map(i=>i.id),nos:l.map(i=>i.no)}},
 settled:db=>settledList(db).slice(0,40),
 fix_settle(db,d){const l=(d.ids||[]).map(id=>by(db,'invoices',id));need(l.length&&l.every(i=>i&&i.status=='paid'&&i.settled_by),'این تسویه قابل اصلاح نیست');
  const name=by(db,'customers',l[0].customer_id)?.name||'',before={cash:sum(l,i=>i.cash),card:sum(l,i=>i.card),credit:sum(l,i=>i.credit_used),by:l[0].settled_by,at:l[0].paid};let after;
  if(d.action=='revert'){for(const i of l){i.uses.forEach(u=>by(db,'lots',u.lot_id).remaining+=u.amount);i.uses=[];claw(db,i);Object.assign(i,{status:'debt',cash:0,card:0,credit_used:0,first_paid:0});delete i.paid;delete i.settled_by}after={revert:1}}
  else{let cash=money(d.cash);const all=before.cash+before.card;need(cash<=all,'مبلغ نقدی بیشتر از مبلغ تسویه است');after={cash,card:all-cash};for(const i of l){const due=i.cash+i.card,x=Math.min(cash,due);cash-=x;i.cash=x;i.card=due-x}}
  db.log.push({id:++db.seq,type:'settle',at:now(),user:USER.name,invoice_id:l[0].id,no:l.map(i=>i.no).join('، '),customer:name,before,after});return{}},
 add_credit(db,d){const c=by(db,'customers',d.id);need(c&&!c.deleted,'مشتری پیدا نشد');const amount=money(d.amount),days=Math.trunc(num(d.days,'روز',1)),reason=String(d.reason||'').trim().slice(0,100);need(amount>0,'مبلغ را وارد کنید');need(reason,'علت را بنویسید');
  const off=Math.min(c.debt||0,amount);c.debt=(c.debt||0)-off;add(db,'lots',{customer_id:c.id,invoice_id:null,amount,remaining:amount-off,created:now(),expires:now()+days*DAY,reason});
  db.log.push({id:++db.seq,type:'credit',at:now(),user:USER.name,invoice_id:null,no:'',customer:c.name,after:{amount,days,reason}});return{}},
 remove_credit(db,d){const c=by(db,'customers',d.id);need(c,'مشتری پیدا نشد');let left=money(d.amount);const amount=left,reason=String(d.reason||'').trim().slice(0,100);need(amount>0,'مبلغ را وارد کنید');need(reason,'علت را بنویسید');need(amount<=balance(db,c.id),'بیشتر از اعتبار مشتری است');
  for(const l of activeLots(db,c.id)){const x=Math.min(left,l.remaining);l.remaining-=x;left-=x}db.log.push({id:++db.seq,type:'credit',at:now(),user:USER.name,invoice_id:null,no:'',customer:c.name,after:{amount:-amount,reason}});return{}},
 delete_cancelled(db,d){const i=by(db,'invoices',d.id);need(i?.status=='cancelled','فقط فیش باطل‌شده حذف می‌شود');i.removed=1;return{}},
 find(db,d){const q=String(d.q||'').trim();return db.invoices.filter(i=>['paid','refunded','debt'].includes(i.status)).map(i=>withName(db,i)).filter(i=>!q||String(i.no)==q||(i.customer||'').includes(q)||(q.length>=4&&i.mobile.includes(q))).sort((a,b)=>(b.paid||b.debt_at)-(a.paid||a.debt_at)).slice(0,30).map(i=>({id:i.id,no:i.no,customer:i.customer,at:i.paid||i.debt_at,status:i.status,total:total(i)}))},
 attendance:db=>({staff:db.staff.filter(x=>!x.deleted).map(x=>({...x,open:db.attendance.find(a=>a.staff_id==x.id&&!a.out)||null})),records:db.attendance.slice().sort((a,b)=>b.in-a.in).slice(0,60).map(a=>({...a,name:by(db,'staff',a.staff_id)?.name||''}))}),
 save_staff(db,d){const v={name:String(d.name||'').trim(),type:d.type=='month'?'month':'hour',wage:money(d.wage,'دستمزد')};need(v.name,'نام را وارد کنید');d.id?Object.assign(by(db,'staff',d.id),v):add(db,'staff',v);return{}},
 delete_staff(db,d){const x=by(db,'staff',d.id);need(x,'پیدا نشد');x.deleted=1;return{}},
 clock(db,d){const x=by(db,'staff',d.id);need(x&&!x.deleted,'پیدا نشد');const a=db.attendance.find(a=>a.staff_id==x.id&&!a.out);a?(now()-a.in<60?db.attendance=db.attendance.filter(y=>y!=a):a.out=now()):add(db,'attendance',{staff_id:x.id,in:now(),out:null});return{}},
 save_att(db,d){need(by(db,'staff',d.staff_id),'پرسنل را انتخاب کنید');const i=num(d.in,'ورود'),o=num(d.out,'خروج');need(o>i&&o-i<=DAY,'ساعت خروج باید بعد از ورود و کمتر از 24 ساعت باشد');need(!db.attendance.some(a=>a.id!=d.id&&a.staff_id==d.staff_id&&a.in<o&&(a.out||now())>i),'با یک ثبت دیگر تداخل دارد');
  const v={staff_id:d.staff_id,in:i,out:o};d.id?Object.assign(by(db,'attendance',d.id),v):add(db,'attendance',v);return{}},
 delete_att(db,d){const a=by(db,'attendance',d.id);need(a&&!a.paid,'حقوق این ثبت پرداخت شده');db.attendance=db.attendance.filter(x=>x!=a);return{}},
 attend_report(db,d){return db.staff.filter(x=>!x.deleted).map(x=>{const l=db.attendance.filter(a=>a.staff_id==x.id&&a.out&&a.in>=d.from&&a.in<d.to),un=l.filter(a=>!a.paid),h=list=>sum(list,a=>a.out-a.in)/3600;
  return{id:x.id,name:x.name,type:x.type,wage:x.wage,days:new Set(l.map(a=>new Date(a.in*1000).toDateString())).size,hours:h(l),unpaidHours:h(un),unpaid:un.length,due:!un.length?0:x.type=='month'?x.wage:Math.round(h(un)*x.wage)}})},
 pay_salary(db,d){const x=by(db,'staff',d.id);need(x,'پیدا نشد');const amount=money(d.amount),sh=openShift(db),fc=d.from_cash?1:0;need(amount>0,'مبلغ را وارد کنید');need(sh||!fc,'برای برداشت از صندوق باید شیفت باز باشد');
  const l=db.attendance.filter(a=>a.staff_id==x.id&&a.out&&!a.paid&&a.in>=d.from&&a.in<d.to);need(l.length,'ساعت پرداخت‌نشده‌ای نیست');const e=add(db,'expenses',{shift_id:sh?.id||null,category:'حقوق پرسنل',title:'حقوق '+x.name,amount,from_cash:fc,created:now()});l.forEach(a=>a.paid=e.id);return{}},
 edit_paid(db,d){const i=by(db,'invoices',d.id);need(i&&pending(i),'مهلت 15 دقیقه تمام شده');need(openShift(db),'اول شیفت را باز کنید');const prev=i.cash+i.card;i.before??=snap(i);undo(db,i);i.editing=true;i.prev=prev;i.bar_done=0;return{}},
 cancel_paid(db,d){const i=by(db,'invoices',d.id);need(i&&(pending(i)||i.editing),'مهلت 15 دقیقه تمام شده');logIt(db,'cancel',i,i.before||snap(i),null);if(i.status!='open')undo(db,i);i.status='cancelled';i.cancelled=now();if(i.bday){delete i.bday;delete by(db,'customers',i.customer_id)?.bday_year}return{}},
 cancelled:db=>db.invoices.filter(i=>i.status=='cancelled'&&i.cancelled&&!i.removed).slice(-30).reverse(),
 refund(db,d){const inv=by(db,'invoices',d.id);need(inv?.status=='paid'&&!pending(inv),'فقط فاکتور پرداخت‌شده مرجوع می‌شود');const sh=openShift(db);need(sh,'اول شیفت را باز کنید');
  inv.uses.forEach(u=>by(db,'lots',u.lot_id).remaining+=u.amount);
  for(const lot of db.lots.filter(l=>l.invoice_id==inv.id)){const spent=sum(db.invoices.filter(i=>i.status=='paid'),i=>sum(i.uses.filter(u=>u.lot_id==lot.id),u=>u.amount));
   const off=Math.max(0,lot.amount-lot.remaining-spent);lot.amount=lot.remaining=0;let owe=spent;
   for(const o of activeLots(db,lot.customer_id)){const t=Math.min(owe,o.remaining);owe-=t;o.remaining-=t}
   by(db,'customers',lot.customer_id).debt+=owe+off}
  logIt(db,'refund',inv,snap(inv),null);if(d.restock){stockMove(db,inv,1);}inv.status='refunded';inv.refunded=now();
  for(const [amount,fc,label] of [[inv.cash,1,'نقدی'],[inv.card,0,'کارتی (دستی برگردانید)']])if(amount)add(db,'expenses',{shift_id:sh.id,category:'مرجوعی',title:`برگشت ${label} فاکتور ${inv.id}`,amount,from_cash:fc,created:now()});return{}},
 cancel(db,d){const i=by(db,'invoices',d.id);need(i?.status=='open','فاکتور باز نیست');logIt(db,'cancel',i,i.before||snap(i),null);i.cancelled=now();i.status='cancelled';return{}},
 history(db,d){const l=db.invoices.filter(i=>['paid','refunded'].includes(i.status)&&!pending(i)).sort((a,b)=>b.paid-a.paid);return{total:l.length,list:l.slice(0,d.n||100).map(i=>withName(db,i))}},
 toggle_out(db,d){const p=by(db,'products',d.id);need(p,'آیتم پیدا نشد');p.out=p.out?0:1;return{}},
 cash_move(db,d){const sh=openShift(db);need(sh,'اول شیفت را باز کنید');const amount=money(d.amount),title=String(d.title||'').trim().slice(0,100);need(amount>0,'مبلغ را وارد کنید');need(title,'علت را بنویسید');db.moves.push({id:++db.seq,shift_id:sh.id,type:d.type=='in'?'in':'out',amount,title,at:now(),user:USER.name});return{}},
 set_note(db,d){const c=by(db,'customers',d.id);need(c,'مشتری پیدا نشد');c.note=String(d.note||'').slice(0,1000);return{}},
 delete_product(db,d){const p=by(db,'products',d.id);need(p,'آیتم پیدا نشد');p.active=0;p.deleted=1;return{}},
 bar:db=>db.invoices.filter(i=>!i.bar_done&&['open','paid','debt'].includes(i.status)&&i.created>now()-DAY).map(i=>withName(db,i)),
 addons:db=>db.addons||[],
 bulk_opts(db,d){need(['milk','syrup','extra'].includes(d.group),'گزینه نامعتبر است');const on=new Set((d.ids||[]).map(Number));for(const p of db.products){if(p.deleted)continue;const o=new Set(p.opts||[]);on.has(p.id)?o.add(d.group):o.delete(d.group);p.opts=[...o]}return{}},
 bulk_sizes(db,d){const on=new Set((d.ids||[]).map(Number));for(const p of db.products){if(p.deleted)continue;if(!on.has(p.id)){if(p.sizes){p.sizes_off=p.sizes;p.sizes=null}continue}if(p.sizes)continue;p.sizes=p.sizes_off||{s:{price:0,recipe:[]},l:{price:0,recipe:[]}};delete p.sizes_off}return{}},
 bulk_price(db,d){const pct=Number(d.pct),step=db.settings.round||1000,f=1+pct/100;need(Number.isFinite(pct)&&pct!=0&&pct>-90&&pct<=500,'درصد را درست وارد کنید');let n=0;for(const p of db.products){if(p.deleted||(d.cat&&p.category!=d.cat))continue;if(p.pm=='pct'){const pv=(100+p.pv)*f-100;if(pv>0)p.pv=pv;else p.pm='manual'}else if(p.pm=='mul')p.pv=p.pv*f;p.price=roundUp(p.price*f,step);scaleSizes(p,f,step);n++}return{n}},
 set_milk(db,d){db.settings.milk_id=+d.id||0;return{}},
 milk:db=>({id:db.settings.milk_id||0}),
 usage(db,d){const l=db.invoices.filter(i=>['paid','debt'].includes(i.status)&&i.created>=d.from),first=Math.min(...db.invoices.map(i=>i.created),now()),days=Math.max(1,Math.ceil((now()-Math.max(d.from,first))/DAY)),u={};
  l.forEach(i=>i.items.forEach(it=>useOf(db,it).forEach(r=>u[r.material_id]=(u[r.material_id]||0)+r.qty*it.qty)));
  return{days,list:db.materials.map(m=>({name:m.name,unit:m.unit,stock:m.stock,used:u[m.id]||0,left:u[m.id]?Math.max(0,Math.floor(m.stock/(u[m.id]/days))):null})).filter(x=>x.used).sort((a,b)=>b.used*1-a.used*1)}},
 save_addon(db,d){db.addons??=[];if(d.remove){db.addons=db.addons.filter(a=>a.id!=d.id);return{}}need(d.name,'نام افزودنی را وارد کنید');const v={group:['milk','syrup'].includes(d.group)?d.group:'extra',name:d.name,price:money(d.price,'قیمت'),material_id:d.material_id||null,qty:num(d.qty,'مقدار')};d.id?Object.assign(db.addons.find(a=>a.id==d.id),v):db.addons.push({id:++db.seq,...v});return{}},
 invoice_sms(db,d){const l=db.lots.find(x=>x.invoice_id==d.id),c=l&&by(db,'customers',l.customer_id);if(!c)return null;return db.sms.filter(m=>m.status=='pending'&&m.mobile==c.mobile).at(-1)||null},
 bar_done(db,d){const i=by(db,'invoices',d.id);if(i)i.bar_done=1;return{}},
 customers(db,d){const q=String(d.q||''),last={};db.invoices.forEach(i=>{if((i.status=='paid'||i.status=='debt')&&i.customer_id)last[i.customer_id]=Math.max(last[i.customer_id]||0,i.paid)});
  return db.customers.filter(c=>!c.deleted&&(c.name.includes(q)||c.mobile.includes(q))).map(c=>({...c,referrer:by(db,'customers',c.referrer_id)?.name,refs:db.customers.filter(x=>!x.deleted&&x.referrer_id==c.id).length,credit:balance(db,c.id),owed:owed(db,c.id),last:last[c.id]||null}))},
 customer(db,d){const u=by(db,'customers',d.id);need(u,'مشتری پیدا نشد');const mine=db.invoices.filter(i=>i.customer_id==u.id&&['paid','debt','refunded'].includes(i.status)).map(i=>({id:i.id,no:i.no,at:i.paid||i.debt_at,status:i.status,total:total(i),items:i.items.map(x=>({name:x.name,qty:x.qty}))})).sort((a,b)=>b.at-a.at),good=mine.filter(i=>i.status!='refunded'),days=[...new Set(good.map(i=>new Date(i.at*1000).toDateString()))],hrs={};good.forEach(i=>{const h=new Date(i.at*1000).getHours();hrs[h]=(hrs[h]||0)+1});
  const stats={orders:good.length,visits:days.length,spent:sum(good,i=>i.total),avg:good.length?Math.round(sum(good,i=>i.total)/good.length):0,first:good.at(-1)?.at||0,last:good[0]?.at||0,gap:days.length>1?Math.round((new Date(days[0])-new Date(days.at(-1)))/864e5/(days.length-1)):null,hour:Object.keys(hrs).sort((a,b)=>hrs[b]-hrs[a])[0]??null};
  return{history:mine.slice(0,100),stats,bday:!!bdayNear(u),referrer:by(db,'customers',u.referrer_id)?.name||null,usual:db.invoices.filter(i=>i.customer_id==u.id&&i.status=='paid').at(-1)?.items||[],info:u,owed:owed(db,u.id),credit:balance(db,u.id),lots:activeLots(db,u.id),refs:db.customers.filter(x=>x.referrer_id==u.id),favorites:byName(db.invoices.filter(i=>i.customer_id==u.id&&i.status=='paid')).slice(0,10)}},
 add_customer(db,d){const v=custFields(db,d);return{id:add(db,'customers',{...v,debt:0,created:now()}).id}},
 edit_customer(db,d){const c=by(db,'customers',d.id);need(c&&!c.deleted,'مشتری پیدا نشد');Object.assign(c,custFields(db,d,c.id));return{}},
 delete_customer(db,d){const c=by(db,'customers',d.id);need(c,'مشتری پیدا نشد');need(!db.invoices.some(i=>i.status=='open'&&i.customer_id==c.id),'این مشتری سفارش باز دارد');need(!owed(db,c.id),'این مشتری بدهی دارد');c.deleted=1;db.sms=db.sms.filter(m=>!(m.mobile==c.mobile&&m.status=='pending'));return{}},
 open_shift(db,d){need(!openShift(db),'یک شیفت باز است');add(db,'shifts',{user_id:USER.id,opened:now(),open_cash:money(d.cash)});return{}},
 close_shift(db,d){const s=openShift(db);need(s,'شیفت بازی نیست');need(!db.invoices.some(i=>i.status=='open'),'اول سفارش‌های باز را تسویه یا لغو کنید');db.invoices.forEach(i=>{if(pending(i))i.first_paid=0});Object.assign(s,{closed:now(),close_cash:money(d.cash),close_pos:money(d.card),note:d.note||''});return shiftReport(db,s.id)},
 shift_report:(db,d)=>shiftReport(db,d.id||db.shifts.at(-1)?.id),
 shifts:db=>db.shifts.slice(-60).reverse().map(s=>({...s,user:by(db,'users',s.user_id)?.name})),
 expense(db,d){const s=openShift(db),fc=d.from_cash?1:0;need(s||!fc,'برای برداشت از صندوق باید شیفت باز باشد');const amount=money(d.amount);need(amount>0,'مبلغ را وارد کنید');let category=d.category||'سایر';need(category!='مرجوعی','دسته نامعتبر');
  if(d.material_id){const m=by(db,'materials',d.material_id),q=num(d.qty,'مقدار');need(m&&q>0,'مقدار خرید را وارد کنید');m.unit_cost=amount/q;m.pack_qty=q;m.pack_price=amount;m.stock+=q;category='خرید مواد'}
  add(db,'expenses',{shift_id:s?.id||null,category,title:d.title||'',amount,from_cash:fc,created:d.at?num(d.at,'تاریخ'):now()});return{}},
 expenses:db=>db.expenses.slice(-100).reverse(),
 materials:db=>db.materials,
 save_material(db,d){const v={name:String(d.name||'').trim(),unit:d.unit||'',stock:num(d.stock,'موجودی',-1e11),min_stock:num(d.min_stock,'حداقل'),unit_cost:num(d.unit_cost,'قیمت واحد')};need(v.name,'نام ماده را وارد کنید');d.id?Object.assign(by(db,'materials',d.id),v):add(db,'materials',v);return{}},
 products:db=>db.products.filter(p=>!p.deleted),
 save_product(db,d){const v={name:String(d.name||'').trim(),category:d.category||'',price:money(d.price,'قیمت'),active:d.active?1:0,recipe:(d.recipe||[]).map(r=>({material_id:+r.material_id,qty:num(r.qty,'مقدار')})),opts:(d.opts||[]).filter(o=>['milk','syrup','extra'].includes(o))};need(v.name,'نام را وارد کنید');
  if(d.sizes!==undefined){const cur=d.id?by(db,'products',d.id):{};if(d.sizes){const s=money(d.sizes.s,'قیمت کوچک'),l=money(d.sizes.l,'قیمت بزرگ');const was=cur.sizes||cur.sizes_off;v.sizes={s:{price:s,recipe:was?.s.recipe||[]},l:{price:l,recipe:was?.l.recipe||[]}}}else{v.sizes=null;if(cur.sizes)v.sizes_off=cur.sizes}}
 d.id?Object.assign(by(db,'products',d.id),v):add(db,'products',v);return{}},
 report(db,d){const inv=db.invoices.filter(i=>i.status=='paid'&&!pending(i)&&i.paid>=d.from&&i.paid<d.to).sort((a,b)=>a.paid-b.paid);
  const s={n:inv.length,sales:sum(inv,i=>i.cash+i.card-(i.vat||0)),credit:sum(inv,i=>i.credit_used),discount:sum(inv,i=>i.discount)},products=byName(inv),daily={},hours=Array(24).fill(0),ex={};
  inv.forEach(i=>{const t=new Date(i.paid*1000),k=[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');daily[k]=(daily[k]||0)+i.cash+i.card-(i.vat||0);hours[t.getHours()]++});
  db.expenses.filter(e=>e.created>=d.from&&e.created<d.to&&e.category!='مرجوعی').forEach(e=>ex[e.category]=(ex[e.category]||0)+e.amount);
  const expDaily={};db.expenses.filter(e=>e.created>=d.from&&e.created<d.to&&e.category!='مرجوعی').forEach(e=>{const t=new Date(e.created*1000),k=[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');expDaily[k]=(expDaily[k]||0)+e.amount});
  const total=sum(Object.values(ex),x=>x),creditTotal=sum(db.customers.filter(c=>!c.deleted),c=>balance(db,c.id)),cogs=Math.round(sum(products,p=>p.cost)),purchases=ex['خرید مواد']||0,other=sum(Object.values(ex),x=>x)-purchases;
  const wait=db.invoices.filter(i=>i.status=='paid'&&pending(i)&&i.paid>=d.from&&i.paid<d.to),given=db.invoices.filter(i=>i.debt_at>=d.from&&i.debt_at<d.to&&['debt','paid','refunded'].includes(i.status));
  return{wait:{n:wait.length,sum:sum(wait,i=>i.cash+i.card)},settled:settledList(db,d.from,d.to),debtGiven:{n:given.length,sum:sum(given,i=>i.subtotal-i.discount+(i.vat||0))},noCost:products.filter(p=>!p.cost).map(p=>p.name),expDaily,byCategory:ex,total,net:s.sales-total,creditTotal,vat:sum(inv,i=>i.vat||0),sums:s,products,daily,hours,cogs,purchases,other,discount:s.discount,profit:s.sales-cogs-other}},
 users:db=>db.users.filter(u=>!u.deleted).map(({id,name,role})=>({id,name,role})),
 async add_user(db,d){const name=String(d.name||'').trim(),pin=String(d.pin||''),role=d.role=='manager'?'manager':'cashier';need(name&&pin.length>=4,'نام و رمز حداقل 4 رقمی لازم است');need(!db.users.some(u=>!u.deleted&&u.name==name),'این نام ثبت شده');need(role!='manager'||managers(db)<2,'بیشتر از 2 مدیر نمی‌شود');const salt=crypto.randomUUID();add(db,'users',{name,salt,pin:await hpin(pin,salt),role});return{}},
 async change_user(db,d){const u=db.users.find(u=>u.id==d.id&&!u.deleted),name=String(d.name||'').trim(),pin=String(d.pin||'');need(u&&name,'نام را وارد کنید');await own(db,d.old);need(!db.users.some(x=>!x.deleted&&x.name==name&&x.id!=u.id),'این نام ثبت شده');need(!pin||pin.length>=4,'رمز حداقل 4 رقم');u.name=name;if(pin){u.salt=crypto.randomUUID();u.pin=await hpin(pin,u.salt)}if(u.id==USER.id){USER.name=name;sessionStorage.setItem('u',JSON.stringify(USER))}return{}},
 async set_role(db,d){const u=db.users.find(u=>u.id==d.id&&!u.deleted);need(u&&u.id!=USER.id,'دسترسی خودتان را نمی‌توانید تغییر دهید');await own(db,d.old);const role=d.role=='manager'?'manager':'cashier';need(role=='cashier'||u.role=='manager'||managers(db)<2,'بیشتر از 2 مدیر نمی‌شود');u.role=role;return{}},
 async delete_user(db,d){const u=db.users.find(u=>u.id==d.id&&!u.deleted);need(u&&u.id!=USER.id,'حساب خودتان را نمی‌توانید پاک کنید');await own(db,d.old);u.deleted=1;return{}},
 codes:db=>db.codes.filter(c=>!c.deleted).slice().reverse(),
 add_code(db,d){const type=d.type=='debt'?'debt':'discount',pct=type=='discount'?Math.round(num(d.pct,'درصد')):0;need(type=='debt'||pct>=10&&pct<=100,'درصد باید بین 10 تا 100 باشد');let code;do code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);while(db.codes.some(c=>c.code==code));add(db,'codes',{code,type,pct,created:now(),used:null});return{code}},
 delete_code(db,d){const c=by(db,'codes',d.id);need(c&&!c.used,'کد استفاده‌شده حذف نمی‌شود');need(!db.invoices.some(i=>i.status=='open'&&i.code_id==c.id),'این کد روی سفارش باز است');c.deleted=1;return{}},
 audit:db=>db.log.slice(-300).reverse(),
 prices:db=>db.prices.slice(-300).reverse(),
 delete_material(db,d){db.materials=db.materials.filter(m=>m.id!=d.id);db.products.forEach(p=>{p.recipe=p.recipe.filter(r=>r.material_id!=d.id);if(p.sizes)for(const z of Object.values(p.sizes))z.recipe=z.recipe.filter(r=>r.material_id!=d.id)});db.addons.forEach(a=>{if(a.material_id==d.id)a.material_id=null});if(db.settings.milk_id==d.id)db.settings.milk_id=0;return{}},
 discounts(db,d){const l=db.invoices.filter(i=>['paid','debt'].includes(i.status)&&i.discount>0&&!pending(i)&&(i.paid||i.debt_at)>=d.from&&(i.paid||i.debt_at)<d.to).map(i=>({...withName(db,i),at:i.paid||i.debt_at,total:total(i),code:by(db,'codes',i.code_id)?.code||''})).sort((a,b)=>b.at-a.at);return{list:l,sum:sum(l,i=>i.discount)}},
 settings(db,d){if('cafe'in d)db.settings.cafe=String(d.cafe);if(d.receipt)db.settings.receipt=d.receipt;if(d.ui)db.settings.ui=d.ui;if(d.sounds)db.settings.sounds={ok:+d.sounds.ok||0,err:+d.sounds.err||0};if(d.occasion)db.settings.occasion=d.occasion;if(d.fonts)db.settings.fonts={app:String(d.fonts.app||''),receipt:String(d.fonts.receipt||'')};return{fonts:db.settings.fonts||{},sounds:db.settings.sounds||{ok:0,err:0},occasion:db.settings.occasion||{},ui:db.settings.ui||{},receipt:db.settings.receipt||{},cafe:db.settings.cafe,pending:db.sms.filter(m=>m.status=='pending')}},
 sms_done(db,d){const m=by(db,'sms',d.id);if(m)m.status='sent';return{}},
 export:db=>db
};
async function run(name,d){
 const db=up((await read())||fresh());
 if(name=='has_users')return{has:db.users.some(u=>!u.deleted)};
 if(name=='setup'||name=='login'){
  if(name=='setup'){need(!db.users.length,'قبلاً راه‌اندازی شده');await H.add_user(db,{...d,role:'manager'});await write(db)}
  need(FAILS[0]<5||now()-FAILS[1]>60,'تلاش زیاد؛ یک دقیقه صبر کنید');
  const u=db.users.find(x=>!x.deleted&&x.name==String(d.name).trim());
  if(!u||await hpin(String(d.pin),u.salt)!=u.pin){FAILS=[FAILS[0]+1,now()];throw new Err('نام یا رمز اشتباه است')}
  FAILS=[0,0];USER={id:u.id,name:u.name,role:u.role};sessionStorage.setItem('u',JSON.stringify(USER));return{token:'local'}}
 USER??=JSON.parse(sessionStorage.getItem('u'));need(USER,'دوباره وارد شوید');const me=db.users.find(u=>u.id==USER.id&&!u.deleted);need(me,'دوباره وارد شوید');USER.role=me.role;
 need(USER.role=='manager'||CASHIER.includes(name),'این بخش فقط برای مدیر است');
 const priceMap=()=>new Map([...db.products.map(p=>['p'+p.id,['menu',p.name,p.price]]),...db.materials.map(m=>['m'+m.id,['material',m.name+(m.unit?' (هر '+m.unit+')':''),Math.round(m.unit_cost)]]),...db.addons.map(a=>['a'+a.id,['menu','افزودنی '+a.name,a.price]])]),was=priceMap();
 const costly=['save_price','save_material','expense'].includes(name),before=d?.dry?menuPrices(db):null;if(costly)anchor(db);const out=await H[name](db,d);if(name=='state'&&USER.role!='manager')out.low=out.low.map(m=>({name:m.name}));if(costly||['save_pricing','delete_material','save_product','bulk_price','bulk_sizes'].includes(name))reprice(db,costly);
 if(before){const changes=[];for(const [k,[n,price]] of menuPrices(db)){const o=before.get(k);if(o&&o[1]!=price)changes.push({name:n,old:o[1],new:price})}return{changes}}
 for(const [k,[kind,n,price]] of priceMap()){const o=was.get(k);if(o&&o[2]!=price)add(db,'prices',{at:now(),kind,name:n,old:o[2],new:price,user:USER.name})}
 await write(db);return out}
// درخواست‌ها به ترتیب اجرا می‌شوند؛ اگر خطا بدهد چیزی ذخیره نمی‌شود
function local(name,d){const p=QUEUE.then(()=>run(name,d));QUEUE=p.catch(()=>{});return p}
async function restore(file){const db=JSON.parse(await file.text());need(TABLES.every(t=>Array.isArray(db[t]))&&db.settings,'فایل بکاپ معتبر نیست');await write(db)}
return{local,restore,Err,logout(){USER=null}}})();
