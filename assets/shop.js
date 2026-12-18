/* Rooster Club website shop (roosterclub.co.in/shop/).
   Sections: Accessories, Apparel (T-shirts: pick style/colour/size, paid online via CCAvenue only), Feed Supplements,
   Nutri Laddus, Feed. No BSF. Guest checkout, Cash on Delivery. Products and orders are the same
   ones the app uses (Supabase). Online payment goes through CCAvenue (edge function ccav-shop),
   shown only when app_config.shop_pay.ccav_enabled is true. Prices, stock and delivery are always worked out again
   on the server by web_place_shop_order — the numbers here are for display only. */
(function(){
const SB='https://tsjiazashtxoybyaknec.supabase.co';
const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRzamlhemFzaHR4b3lieWFrbmVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3MjEzNjEsImV4cCI6MjA5NjI5NzM2MX0.ztjN1Hp59ofJ8ZWVfyqbl81rzr-ha2pE3ceb8fqDD9U';
const WA='919515369756';
const PAY_FN=SB+'/functions/v1/ccav-shop';
let ONLINE=null; // is online payment open (asked from the server)
const MAX_QTY=20, FREE_DELIVERY=999, DELIVERY_FEE=49;
const TEE_KEY='rc-web-tee-v1';
const CART_KEY='rc-web-cart-v1', ORDERS_KEY='rc-web-orders-v1', ADDR_KEY='rc-web-address-v1';
const STATES=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
const PLAY='https://play.google.com/store/apps/details?id=in.co.roosterclub.app';
// Order of sections on the page. buy:false = shown for looking only.
const SECTIONS=[
  {key:'accessories',title:'Accessories',sub:'Incubators, brooder kits, leg rings, BSF and azolla grow kits and more',buy:true},
  {key:'apparel',title:'Apparel',sub:'Rooster Club T-shirts — printed for you, paid online',buy:false},
  {key:'feed_supplement',title:'Feed Supplements',sub:'Natural care for your birds: herbal blends, electrolytes, gut and liver care',buy:true},
  {key:'laddus',title:'Nutri Laddus',sub:'Traditional nutrition laddus for roosters',buy:true},
  {key:'feed',title:'Feed',sub:'Healthy, balanced feed for chicks, layers and breeders — and natural BSF larvae',buy:true}
];
// 28 Nov 2026 (Ranga): only T-shirts can be ordered for now. Everything else is for looking only.
// To reopen, set ORDERS_OPEN=true here AND switch off the server lock (app_config shop_order_open).
const ORDERS_OPEN=false;
const canBuy=p=>ORDERS_OPEN&&p&&p.category!=='apparel';
// 10 Dec 2026: details.order_whatsapp=true shows a product as in stock with an "Order on WhatsApp" button while orders are closed (azolla + BSF beds).
const waOrder=p=>!ORDERS_OPEN&&p&&(p.details||{}).order_whatsapp===true&&p.status==='active'&&p.stock_count>0;
// 16 Dec 2026: details.pay_online=true (rooster ropes) can be bought now, paid online only (CCAvenue), no cash on delivery.
const payOnline=p=>!!p&&(p.details||{}).pay_online===true&&p.status==='active'&&p.stock_count>0;

/* Coming soon: products being made now (mockups / labels). Shown for looking only; no price, no cart.
   When one goes live in Command Center it shows from the database instead — then delete it here. */
const IMG='/shop/img/', HF='https://d8j0ntlcm91z4.cloudfront.net/user_3EjNOZW3fu3qjwjF3BvHoKgXlnl/';
const NOTMED='Feed supplement — not a medicine. Not intended to diagnose, treat or cure any disease. For animal use only.';
const COMING=[
  {slug:'daily-prime',cat:'feed_supplement',name:'Daily Prime',tag:'Everyday',sub:'Everyday nutrition',size:'250 g jar',img:IMG+'daily-prime.webp',
   benefits:['Complete daily vitamins and minerals','Methionine, lysine and betaine for muscle and stamina','Probiotics, enzymes and liver care for the gut','One jar treats 50 kg of feed'],
   comp:[['Vitamins (per kg)','A 30,00,000 IU · D3 20,00,000 IU · E 8,000 IU · K3 200 mg · B1 200 mg · B2 1,000 mg · B3 2,400 mg · B5 1,600 mg · B6 320 mg · B12 10 mg · Biotin 80 mg · Folic acid 200 mg'],['Amino acids (per kg)','DL-Methionine 200 g · L-Lysine 200 g · Betaine 100 g'],['Minerals (per kg)','Calcium 50,000 mg · Phosphorus 25,000 mg · Zinc 16,000 mg · Manganese 16,000 mg · Iron 10,000 mg · Copper 2,000 mg · Selenium 100 mg'],['Gut and liver care (per kg)','Probiotics 1,600 billion CFU · Prebiotics 95 g · Enzymes 32,00,000 U · Phytase 2,00,000 U · Toxin binder 5,000 mg · Liver protectant 100 g']],
   use:['Adult roosters, hens and gamefowl: 5 g per kg of feed, every alternate day','Chicks up to 8 weeks: 2.5 g per kg of feed, every alternate day','Moult, heat stress, conditioning, recovery: 5 g per kg of feed daily for 5 days, then back to alternate days','Mix with a handful of feed first, then into the full ration. Do not give another vitamin-mineral premix the same day.'],note:NOTMED},
  {slug:'breath-easy',cat:'feed_supplement',name:'Breath Easy',tag:'Herbal',sub:'Herbal respiratory care',size:'250 g jar',img:IMG+'breath-easy.webp',
   benefits:['Supports clear airways and easy breathing','Helps loosen mucus','Keeps birds eating during seasonal change'],
   comp:[['Ayurvedic herbs (per kg)','Vasaka 20 g · Mulethi 20 g · Pippali 10 g · Saunth 10 g · Dalchini 8 g · Akarkara 8 g · Harad 5 g · Madar 5 g · Bakuchi 5 g']],
   use:['Adult birds: 1.5–2 g per 10 birds daily, in feed','Growers: 1 g per 10 birds daily','Chicks: 0.5 g per 10 birds daily','Give up to 7 days. If no change in 3 days, see your vet. Keep sick birds apart.'],note:NOTMED},
  {slug:'stress-shield',cat:'feed_supplement',name:'Stress Shield',tag:'Herbal',sub:'Anti-stress and immunity',size:'250 g jar',img:IMG+'stress-shield.webp',
   benefits:['Helps birds stay calm through heat, cold and travel','Supports natural immunity','Antioxidant protection against stress','Supports appetite and recovery'],
   comp:[['Herbal adaptogens (per kg)','Amla 80 g · Giloy 20 g · Tulsi 20 g · Ashwagandha 20 g'],['Vitamin (per kg)','Vitamin C 20 g']],
   use:['Routine: 1 g per 10 birds daily in drinking water','Heat, cold, travel, vaccination, shifting: 2 g per 10 birds daily','In feed instead: 0.5–1 g per kg of feed daily'],note:NOTMED},
  {slug:'bloodline-boost',cat:'feed_supplement',name:'Bloodline Boost',tag:'Fertility',sub:'Fertility and strength',size:'250 g jar',img:IMG+'bloodline-boost.webp',
   benefits:['Supports sperm quality in roosters','Improves egg fertility and hatchability','Supports muscle strength and body tone','Antioxidant protection during heat and handling'],
   comp:[['Antioxidants (per kg)','Vitamin E 1,00,000 mg · Selenium 1,000 mg']],
   use:['Adult birds: 1 g per 5 litres of water, daily for 5–7 days','Breeding season: 2 g per 5 litres of water, daily for 5–7 days','Chicks: 1 g per 5 litres of water, daily for 5 days','Do not give another selenium supplement the same day.'],note:NOTMED},
  {slug:'gut-prime',cat:'feed_supplement',name:'Gut Prime',tag:'Gut health',sub:'Digestion and gut health',size:'250 g jar',img:IMG+'gut-prime.webp',
   benefits:['Supports healthy digestion','Helps firm up loose droppings after a feed change','Probiotics and yeast for a healthy gut'],
   comp:[['Binder and minerals (per kg)','HSCAS 200 g · Dicalcium phosphate 100 g · Sodium bicarbonate 10 g'],['Probiotics and yeast (per kg)','Yeast 50 g · Lactobacillus 1,000 mg'],['Amino acids (per kg)','L-Lysine 2,000 mg · DL-Methionine 2,000 mg']],
   use:['Adult birds: 1 g per kg of feed daily','Chicks and growers: 0.5 g per kg of feed daily','One jar treats 250 kg of feed'],note:NOTMED},
  {slug:'summer-shield',cat:'feed_supplement',name:'Summer Shield',tag:'Electrolytes',sub:'Electrolyte and energy',size:'250 g jar',img:IMG+'summer-shield.webp',
   benefits:['Replaces salts lost in hot weather','Quick energy from dextrose','Helps reduce panting and weakness'],
   comp:[['Electrolytes (per kg)','Potassium chloride 35 g · Sodium citrate 25 g · Sodium chloride 17.5 g · Magnesium sulphate 12 g · Calcium lactate 11 g · Sodium bicarbonate 10 g'],['Energy and vitamin (per kg)','Dextrose 25 g · Vitamin C 10 g']],
   use:['All birds: 1 g per 2 litres of cool drinking water, daily for 3–6 days','One jar makes 500 litres'],note:NOTMED},
  {slug:'liver-tonic',cat:'feed_supplement',name:'Liver Tonic',tag:'Liver care',sub:'Liver and metabolism care',size:'500 ml bottle',img:IMG+'liver-tonic.webp',
   benefits:['Supports a healthy liver and fat metabolism','Improves digestion and nutrient use','Supports recovery after stress'],
   comp:[['Liver care (per 10 ml)','Tricholine citrate 1,500 mg · Liver extract 180 mg · Inositol 10 mg'],['Amino acids (per 10 ml)','Protein hydrolysate 100 mg · L-Lysine 80 mg · DL-Methionine 70 mg'],['Vitamin and yeast (per 10 ml)','Yeast extract 40 mg · Niacin 24 mg']],
   use:['Adult birds: 2 ml per 10 birds daily in drinking water','Growers: 1.5 ml per 10 birds daily','Chicks: 1 ml per 10 birds daily','Shake well before use.'],note:NOTMED},
  {slug:'feed-chicks',cat:'feed',name:'Chicks Poultry Feed',tag:'10 kg',sub:'Starter and grower feed',size:'10 kg bag',img:IMG+'feed-chicks.jpg',
   benefits:['Faster growth','Stronger bones','Better immunity','Healthy gut'],note:'Complete and balanced nutrition for healthy, fast-growing chicks.'},
  {slug:'feed-layers',cat:'feed',name:'Layers Poultry Feed',tag:'10 kg',sub:'For high egg production',size:'10 kg bag',img:IMG+'feed-layers.jpg',
   benefits:['More eggs','Stronger shells','Better health and immunity','Active, healthy birds'],note:'Complete and balanced nutrition for strong, healthy hens.'},
  {slug:'feed-breeders',cat:'feed',name:'Breeders Poultry Feed',tag:'10 kg',sub:'For breeding performance',size:'10 kg bag',img:IMG+'feed-breeders.jpg',
   benefits:['Better fertility','Higher hatchability','Strong body and stamina','Disease resistance'],note:'Complete and balanced nutrition for breeding roosters and hens.'},
  {slug:'bsf-dry-larvae',cat:'feed',name:'BSF Dry Larvae',tag:'Natural protein',sub:'Healthy chicken feed',size:'Pouch',img:HF+'hf_20261014_134602_7b8f00ef-48b1-4585-97ae-04b347eab2b7.png',
   benefits:['Whole dried black soldier fly larvae','Natural, high-protein feed birds love','Give a handful on top of the normal feed'],note:'A natural protein feed for country chicken and gamefowl.'},
  {slug:'bsf-grow-kit',cat:'accessories',name:'BSF Grow Kit',tag:'Kit',sub:'Grow your own larvae feed at home',size:'Kit',img:IMG+'bsf-bed-frame.jpg',
   benefits:['1 BSF grow tank (6 × 3 ft, 350 GSM, with frame)','2 BSF crates','2 sieves','1 mosquito net','5 egg collectors'],note:'Everything to start growing black soldier fly larvae for your birds. BSF eggs sold separately.'},
  {slug:'bsf-crate',cat:'accessories',name:'BSF Crate',tag:'Equipment',sub:'Stackable hatching crate',size:'1 crate',img:HF+'hf_20261014_134601_3603adf9-ff8b-46ef-a9f8-a5a20befa096.png',
   benefits:['Blue stackable crate for hatching BSF eggs','Takes about 10 g of eggs'],note:'Hatch BSF eggs before moving them to the tank.'},
];
const comingOf=cat=>COMING.filter(c=>c.cat===cat);
const bySlug=s=>COMING.find(c=>c.slug===s);
const BADGES={bestseller:'Bestseller',most_bought:'Most bought',new:'New'};
const STEPS=[['pending','Order placed'],['confirmed','Confirmed'],['packed','Packed'],['shipped','Shipped'],['delivered','Delivered']];
const STATUS_TEXT={
  pending:'Order placed. We will call you to confirm it.',
  confirmed:'Confirmed. We are getting it ready.',
  packed:'Packed and ready to ship.',
  shipped:'On the way to you.',
  delivered:'Delivered. Thank you for shopping with Rooster Club.',
  cancelled:'This order was cancelled.',
  awaiting_payment:'Waiting for your payment.',
  payment_review:'We are checking your payment.'
};

const main=document.getElementById('shop');
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const safeUrl=u=>/^https:\/\//i.test(String(u||''))?String(u):'';
const store={
  get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};

async function api(path,opts){
  const r=await fetch(SB+'/rest/v1/'+path,Object.assign({headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'}},opts||{}));
  const txt=await r.text(); let body=null; try{body=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok){ const e=new Error((body&&body.message)||'Something went wrong. Please try again.'); e.server=!!(body&&body.code==='22023'); throw e; }
  return body;
}
const rpc=(fn,args)=>api('rpc/'+fn,{method:'POST',body:JSON.stringify(args)});

/* ---------- products ---------- */
let PRODUCTS=null;
async function loadProducts(){
  if(PRODUCTS) return PRODUCTS;
  let rows=await api('shop_products?category=in.('+SECTIONS.map(s=>s.key).concat('bsf').join(',')+')&status=in.(active,out_of_stock,draft)&removed_at=is.null'
    +'&select=id,category,name,name_te,unit,price,mrp,stock_count,status,images,image_url,description,details,apparel,delivery_included,rating_avg,rating_count'
    +'&order=price.desc');
  // 10 Dec 2026: BSF products show inside Accessories. A product with details.pin_until (a date) sits first
  // in its section until that date passes (BSF shipping container: top until 24 Dec 2026). The server only ever
  // reads the real category, so this is display only.
  const now=Date.now(), pinned=p=>{const u=Date.parse((p.details||{}).pin_until||'');return u>now?1:0};
  // 18 Dec 2026 (Ranga): "coming soon" products from Command Center (drafts with details.coming_soon) now show
  // too — before, the laddus and BSF Eggs never appeared. A draft that is also in the COMING list above is
  // skipped (that entry has the fuller details); a live product hides its COMING twin (Daily Prime showed twice).
  const nm=x=>String(x||'').trim().toLowerCase();
  const comingNames=COMING.map(c=>nm(c.name));
  rows=(rows||[]).filter(p=>p.status==='draft'?(det(p).coming_soon===true&&comingNames.indexOf(nm(p.name))<0):p.price>0);
  const liveNames=rows.filter(p=>p.status!=='draft').map(p=>nm(p.name));
  for(let i=COMING.length-1;i>=0;i--) if(liveNames.indexOf(nm(COMING[i].name))>=0) COMING.splice(i,1);
  PRODUCTS=rows.map(p=>p.category==='bsf'?Object.assign({},p,{category:'accessories',_cat:'bsf'}):p)
    .map((p,i)=>Object.assign(p,{_i:i})).sort((a,b)=>(pinned(b)-pinned(a))||((pinned(a)&&pinned(b))?a.price-b.price:a._i-b._i));
  // 10 Dec 2026: products sharing details.pack_group show as ONE card; its page lets the buyer pick the pack.
  const groups={};
  PRODUCTS.forEach(p=>{const g=(p.details||{}).pack_group;if(g)(groups[g]=groups[g]||[]).push(p)});
  Object.keys(groups).forEach(k=>{const arr=groups[k].sort((a,b)=>a.price-b.price);arr.forEach((p,i)=>{p._packs=arr;p._hide=i>0})});
  return PRODUCTS;
}
const byId=id=>(PRODUCTS||[]).find(p=>p.id===id);
const inStock=p=>p&&p.status==='active'&&p.stock_count>0;
const teeFrom=p=>{const t=((p.apparel||{}).types||[]).map(x=>Number(x.price)).filter(n=>n>0);return t.length?Math.min.apply(null,t):p.price};
// Website-only picture swaps (3 Dec): new main picture first, old ones kept after it. The app still uses the database pictures.
const PIC_SWAP={'426971f9-01d2-428d-99b6-831f73a6fde6':'/shop/img/heat-lamp-full.jpg'}; // Brooder Heat Kit -> infrared lamp + bulb
const pics=p=>{const a=(p.images&&p.images.length?p.images:[p.image_url]).map(safeUrl).filter(Boolean);if(PIC_SWAP[p.id])a.unshift(PIC_SWAP[p.id]);return a.length?a:['']};
const off=p=>p.mrp&&p.mrp>p.price?Math.round((p.mrp-p.price)*100/p.mrp):0;
const det=p=>p.details||{};

/* ---------- cart ---------- */
function cart(){return store.get(CART_KEY,[]).filter(l=>l&&l.id&&l.qty>0)}
function saveCart(c){store.set(CART_KEY,c);paintCartCount()}
function addToCart(id,qty){
  const p=byId(id); if(!inStock(p)||!canBuy(p)) return;
  const c=cart(); const l=c.find(x=>x.id===id);
  const max=Math.min(MAX_QTY,p.stock_count);
  if(l) l.qty=Math.min(max,l.qty+qty); else c.push({id,qty:Math.min(max,qty)});
  saveCart(c);
}
function setQty(id,qty){
  const p=byId(id); let c=cart();
  if(qty<=0) c=c.filter(x=>x.id!==id);
  else c.forEach(x=>{if(x.id===id) x.qty=Math.min(qty,MAX_QTY,p?p.stock_count:MAX_QTY)});
  saveCart(c);
}
function cartLines(){return cart().map(l=>({l,p:byId(l.id)})).filter(x=>x.p&&canBuy(x.p))}
function totals(lines){
  let sub=0,base=0;
  lines.forEach(({l,p})=>{sub+=p.price*l.qty; if(!p.delivery_included) base+=p.price*l.qty;});
  const fee=base===0?0:(sub>=FREE_DELIVERY?0:DELIVERY_FEE);
  return {sub,fee,total:sub+fee};
}
function paintCartCount(){
  const n=cart().reduce((s,l)=>s+l.qty,0);
  document.getElementById('cartCount').textContent=n;
  const bar=document.getElementById('cartBar');
  const route=location.hash.slice(1);
  if(n>0 && PRODUCTS && !/^(cart|checkout|o\/)/.test(route)){
    const t=totals(cartLines());
    document.getElementById('cartBarText').textContent=n+(n===1?' item':' items')+' · '+money(t.sub);
    bar.hidden=false;
  } else bar.hidden=true;
  document.getElementById('myOrdersLink').hidden=!store.get(ORDERS_KEY,[]).length;
}

function toast(t){const el=document.createElement('div');el.className='shop-toast';el.textContent=t;document.body.appendChild(el);
  requestAnimationFrame(()=>el.classList.add('on'));setTimeout(()=>{el.classList.remove('on');setTimeout(()=>el.remove(),300)},1800);}

/* ---------- pages ---------- */
function priceBlock(p,big){
  if(p.status==='draft'&&!(p.price>0)) return '';
  if(p.category==='apparel') return '<div class="price'+(big?' big':'')+'"><b>From '+money(teeFrom(p))+'</b></div>';
  const o=off(p);
  return '<div class="price'+(big?' big':'')+'"><b>'+money(p.price)+'</b>'
    +(o?'<s>'+money(p.mrp)+'</s><span class="off">'+o+'% off</span>':'')+'</div>';
}

const secOf=k=>SECTIONS.find(x=>x.key===k)||{title:'Shop',key:k};
/* 18 Dec 2026 (Ranga): each category has its own page, with a short link to share in ads and WhatsApp:
   roosterclub.co.in/shop/#tshirts, #accessories, #supplements, #laddus, #feed. The front page lists them all. */
const PAGES=[['tshirts','apparel','T-shirts'],['accessories','accessories','Accessories'],['supplements','feed_supplement','Feed Supplements'],['laddus','laddus','Nutri Laddus'],['feed','feed','Feed']];
const slugOf=cat=>{const r=PAGES.find(x=>x[1]===cat);return r?r[0]:''};
const catOfSlug=sl=>{const r=PAGES.find(x=>x[0]===sl);return r?r[1]:''};
const teeCount=p=>((p.apparel||{}).types||[]).length;
function rating(p){ return p.rating_count>0?'<p class="rate">'+Number(p.rating_avg).toFixed(1)+' out of 5 · '+p.rating_count+(p.rating_count===1?' review':' reviews')+'</p>':''; }

const gName=p=>(p._packs&&det(p).group_name)||p.name;
const each=p=>'₹'+(p.price/(det(p).pack_qty||1)).toLocaleString('en-IN',{maximumFractionDigits:2});
function card(p){
  const d=det(p), b=BADGES[d.badge], tee=p.category==='apparel', im=pics(p);
  const tag=tee?'':payOnline(p)?'<span class="ptag ok">In stock · Pay online</span>':waOrder(p)?'<span class="ptag ok">In stock · Order on WhatsApp</span>':(!ORDERS_OPEN?'<span class="ptag soft">Coming soon</span>':(!inStock(p)?'<span class="ptag grey">Out of stock</span>':(!canBuy(p)?'<span class="ptag soft">Coming soon</span>':'')));
  return '<a class="pcard'+(inStock(p)||tee||!ORDERS_OPEN||payOnline(p)?'':' oos')+'" href="#p/'+esc(p.id)+'">'
    +'<div class="pimg'+(im[1]?' two':'')+(tee?' cover':'')+'">'+(im[0]?'<img src="'+esc(im[0])+'" alt="'+esc(p.name)+'" loading="lazy">':'')
    +(im[1]?'<img class="alt" src="'+esc(im[1])+'" alt="" loading="lazy">':'')
    +(b?'<span class="stamp">'+esc(b)+'</span>':'')+(tee?'<span class="stamp dark">Printed for you</span>':'')+'</div>'
    +'<div class="pbody"><h3>'+esc(gName(p))+'</h3>'
    +(p._packs?(d.tagline?'<p class="promise">'+esc(d.tagline)+'</p>':'')+'<p class="psub">Packs of '+p._packs.map(x=>det(x).pack_qty).join(' · ')+' pieces</p>'
      :(tee?(p.apparel||{}).benefit:d.subtitle)?'<p class="psub">'+esc(tee?p.apparel.benefit:d.subtitle)+'</p>':'')
    +(infoOf(p).length?'<ul class="pmore">'+infoOf(p).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
    +(p._packs?'<div class="price"><b>From '+each(p._packs[p._packs.length-1])+' each</b></div>':priceBlock(p))+rating(p)
    +(!tee&&canBuy(p)&&inStock(p)&&p.stock_count<=5?'<p class="few">Only '+p.stock_count+' left</p>':'')
    +tag+'</div></a>';
}

function soonCard(c){
  return '<a class="pcard" href="#c/'+esc(c.slug)+'">'
    +'<div class="pimg"><img src="'+esc(c.img)+'" alt="'+esc(c.name)+'" loading="lazy">'
    +'<span class="stamp">'+esc(c.tag)+'</span></div>'
    +'<div class="pbody"><h3>'+esc(c.name)+'</h3><p class="psub">'+esc(c.sub)+' · '+esc(c.size)+'</p>'
    +((c.benefits||[]).length?'<ul class="pmore">'+c.benefits.slice(0,3).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
    +'<span class="ptag soft">Coming soon</span></div></a>';
}

function soonPage(slug){
  const c=bySlug(slug); if(!c){ location.hash=''; return; }
  document.title=c.name+' — Rooster Club Shop';
  const wa='https://wa.me/'+WA+'?text='+encodeURIComponent('Hi, please tell me when '+c.name+' is available in the Rooster Club Shop.');
  main.innerHTML='<div class="wrap">'+crumbs(c.cat,c.name)+''
    +'<div class="pdetail"><div class="gallery"><div class="gmain"><img id="gmain" src="'+esc(c.img)+'" alt="'+esc(c.name)+'"></div>'
      +(c.imgs&&c.imgs.length>1?'<div class="gthumbs">'+c.imgs.map((u,i)=>'<button class="gthumb'+(i?'':' on')+'" data-src="'+esc(u)+'"><img src="'+esc(u)+'" alt=""></button>').join('')+'</div>':'')
    +'</div><div class="pinfo">'
      +'<span class="stamp static">'+esc(c.tag)+'</span> <span class="stamp static soft">Coming soon</span>'
      +'<h1>'+esc(c.name)+'</h1><p class="psub">'+esc(c.sub)+' · '+esc(c.size)+'</p>'
      +'<div class="appbox"><p>We are getting this ready. Ask us on WhatsApp and we will tell you as soon as it is in stock.</p><a class="btn" href="'+wa+'">Tell me when it is ready</a></div>'
      +(c.benefits&&c.benefits.length?'<h2>'+(c.cat==='accessories'?'What you get':'Key benefits')+'</h2><ul class="ticks">'+c.benefits.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
      +(c.comp?'<h2>Composition</h2><table class="specs">'+c.comp.map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join('')+'</table>':'')
      +(c.use?'<h2>How to use</h2><ul class="ticks">'+c.use.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
      +(c.note?'<p class="desc soonnote">'+esc(c.note)+'</p>':'')
    +'</div></div></div>';
  main.querySelectorAll('.gthumb').forEach(b=>b.onclick=()=>{document.getElementById('gmain').src=b.dataset.src;main.querySelectorAll('.gthumb').forEach(x=>x.classList.toggle('on',x===b));});
}


function crumbs(cat,name){
  const sec=secOf(cat);
  return '<nav class="crumbs"><a href="#">Shop</a><span>/</span><a href="#'+esc(slugOf(sec.key)||'')+'">'+esc(sec.title)+'</a><span>/</span><b>'+esc(name)+'</b></nav>';
}

function trustRow(p){
  const tee=p&&p.category==='apparel';
  return '<ul class="assure">'
    +'<li><b>'+(tee||(p&&p.delivery_included)?'Delivery included':'Free delivery over '+money(FREE_DELIVERY))+'</b><span>Across India, with a tracking link</span></li>'
    +'<li><b>'+(tee?'Secure online payment':(ORDERS_OPEN?'Cash on delivery':'Secure checkout'))+'</b><span>'+(tee?'UPI, card or net banking by CCAvenue':'Pay the way you like')+'</span></li>'
    +'<li><b>Sold by Rooster Club</b><span>Packed and shipped from Hyderabad</span></li>'
    +'<li><b>Real people on WhatsApp</b><span><a href="https://wa.me/'+WA+'">95153 69756</a></span></li></ul>';
}

function related(p){
  const r=(PRODUCTS||[]).filter(x=>x.category===p.category&&x.id!==p.id&&!x._hide&&!(p._packs&&p._packs.indexOf(x)>=0)).slice(0,4);
  return r.length?'<section class="more"><div class="shead row"><h2>You may also like</h2><a href="#'+esc(slugOf(p.category))+'">See all</a></div><div class="pgrid">'+r.map(card).join('')+'</div></section>':'';
}

/* Phone only: a bar that stays at the bottom with the price and the main button. */
function stickyBar(name,priceText){
  const prim=main.querySelector('[data-primary]'); if(!prim) return;
  const bar=document.createElement('div'); bar.className='sbar';
  const dis=prim.disabled;
  bar.innerHTML='<div class="sbar-t"><b>'+esc(name)+'</b><span>'+esc(priceText)+'</span></div><button class="btn">'+esc(dis?'Pick a size':(prim.textContent||'Buy now').trim())+'</button>';
  bar.querySelector('button').onclick=()=>{ if(dis){const t=main.querySelector('.sizes');if(t)t.scrollIntoView({behavior:'smooth',block:'center'});} else prim.click(); };
  main.appendChild(bar);
  if('IntersectionObserver' in window){ const io=new IntersectionObserver(es=>es.forEach(e=>bar.classList.toggle('on',!e.isIntersecting&&e.boundingClientRect.top<0)));io.observe(prim); }
  else bar.classList.add('on');
}

/* ---------- Shop home 7.0 "Posh" (3 Dec 2026) — styles in /assets/shop-posh.css ---------- */
const CMAP={white:['White','#F4F1EA'],beige:['Beige','#D9C7A5'],lavender:['Lavender','#B9A7D1'],navy:['Navy','#1C2541'],maroon:['Maroon','#5B1A1A'],
  coffee_brown:['Coffee Brown','#5A3E2B'],black:['Black','#151515'],bottle_green:['Bottle Green','#3F4A2E']};
const FIT={regular:{name:'Regular',gsm:180,line:'Regular fit in 180 GSM cotton. Neat and easy for every day.'},
  oversized:{name:'Oversized',gsm:180,line:'Oversized fit in 180 GSM cotton. Loose, relaxed streetwear look.'},
  acid_oversized:{name:'Acid Wash',gsm:260,line:'Acid-washed oversized in heavy 260 GSM cotton. Every piece looks one of a kind.'}};
const FIT_ORDER=['regular','oversized','acid_oversized'];
const teeTypes=p=>((p.apparel||{}).types||[]).filter(t=>t&&t.price>0&&FIT[t.key]);
const teeColours=p=>{const out=[];teeTypes(p).forEach(t=>(t.colours||[]).forEach(k=>{if(CMAP[k]&&out.indexOf(k)<0)out.push(k)}));return out};
const dotsOf=keys=>keys.length?'<div class="x-dots">'+keys.map(k=>'<i style="background:'+CMAP[k][1]+'" title="'+esc(CMAP[k][0])+'"></i>').join('')+'</div>':'';
const infoOf=p=>{const d=det(p);return (d.good_for&&d.good_for.length?d.good_for:(d.box||[])).slice(0,3)};
const splitChars=w=>w.split('').map((ch,i)=>'<i class="ch" style="--i:'+i+'">'+esc(ch)+'</i>').join('');
const splitWords=t=>t.split(' ').map(w=>'<span class="wd">'+esc(w)+'</span>').join(' ');
const reduced=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer=()=>window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;
let HOME_CLEANUP=null, INTRO_MS=0;

function introCurtain(){
  try{ if(sessionStorage.getItem('rc-intro')||reduced()) return; sessionStorage.setItem('rc-intro','1'); }catch(e){ return; }
  const el=document.createElement('div'); el.className='x-intro'; el.setAttribute('aria-hidden','true');
  el.innerHTML='<div class="x-intro-in"><img src="/favicon.png?v=2" alt="" width="64" height="64"><b>'+splitChars('ROOSTER CLUB')+'</b><i class="x-intro-line"></i><span>The Shop</span></div>';
  document.body.appendChild(el);
  document.documentElement.style.setProperty('--intro','950ms'); INTRO_MS=950;
  setTimeout(()=>el.classList.add('go'),1050);
  setTimeout(()=>{el.remove();document.documentElement.style.removeProperty('--intro');},4000);
}

function listPage(view){
  view=view||'home';
  const vSec=view==='home'||view==='apparel'?null:secOf(view);
  document.title=view==='home'?'Rooster Club Shop — Poultry Accessories, Supplements, Laddus & Apparel':(view==='apparel'?'T-shirts':vSec.title)+' — Rooster Club Shop';
  if(HOME_CLEANUP){HOME_CLEANUP();HOME_CLEANUP=null;}
  if(view==='apparel') introCurtain();
  // plain chest-logo shirts go to the end of the line-up (3 Dec, Ranga)
  const isPlain=p=>/^small chest logo$/i.test(((p.apparel||{}).print||'').trim());
  const tees=PRODUCTS.filter(p=>p.category==='apparel').sort((a,b)=>isPlain(a)-isPlain(b));
  const fromP=tees.length?Math.min.apply(null,tees.map(teeFrom)):0;
  const heroTees=tees.filter(p=>pics(p)[0]).slice(0,4);
  const fitKeys=FIT_ORDER.filter(k=>tees.some(p=>teeTypes(p).some(t=>t.key===k)));
  const allColours=[];tees.forEach(p=>teeColours(p).forEach(k=>{if(allColours.indexOf(k)<0)allColours.push(k)}));
  const a0=(tees[0]||{}).apparel||{};
  const jump=(key,label,cls)=>'<a class="'+(cls||'x-btn')+'" href="#'+key+'" data-jump="'+key+'">'+label+'</a>';

  /* --- T-shirt rail card --- */
  const teeCard=(p,i)=>{const im=pics(p),ts=teeTypes(p);
    return '<a class="x-tcard" data-rv style="--d:'+(i%4)*70+'ms" data-fits="'+ts.map(t=>t.key).join(' ')+'" href="#p/'+esc(p.id)+'"><div class="x-timg'+(im[1]?' two':'')+'">'
      +(im[0]?'<img referrerpolicy="no-referrer" src="'+esc(im[0])+'" alt="'+esc(p.name)+'" loading="lazy">':'')+(im[1]?'<img referrerpolicy="no-referrer" class="alt" src="'+esc(im[1])+'" alt="" loading="lazy">':'')
      +'<span class="x-pick">Choose your size</span></div>'
      +'<div class="x-tbody"><div><h3>'+esc(p.name)+'</h3><p>'+ts.map(t=>FIT[t.key].name).join(' · ')+'</p></div><b>'+money(teeFrom(p))+'</b></div>'+dotsOf(teeColours(p))+'</a>'};

  /* --- fit panels --- */
  const fitPanel=(k,i)=>{const f=FIT[k],has=tees.filter(p=>teeTypes(p).some(t=>t.key===k));
    const price=Math.min.apply(null,has.map(p=>teeTypes(p).find(t=>t.key===k).price));
    const cols=[];has.forEach(p=>teeTypes(p).filter(t=>t.key===k).forEach(t=>(t.colours||[]).forEach(c=>{if(CMAP[c]&&cols.indexOf(c)<0)cols.push(c)})));
    return '<button class="x-fit f-'+k+'" data-fit="'+k+'" data-rv style="--d:'+i*90+'ms"><span class="x-fit-gsm"><b data-count="'+f.gsm+'">'+f.gsm+'</b><small>GSM</small></span>'
      +'<span class="x-fit-name">'+esc(f.name)+'</span><span class="x-fit-line">'+esc(f.line)+'</span>'
      +'<span class="x-fit-meta"><span><small>From</small> '+money(price)+'</span><span>'+has.length+(has.length===1?' design':' designs')+'</span><span>'+cols.length+(cols.length===1?' colour':' colours')+'</span></span>'
      +dotsOf(cols)+'<em>See these designs <span>→</span></em></button>'};

  /* --- category tiles with what's inside --- */
  const others=SECTIONS.filter(s=>s.key!=='apparel'&&(PRODUCTS.some(p=>p.category===s.key&&!p._hide)||comingOf(s.key).length));
  const tile=(sec,i)=>{const items=PRODUCTS.filter(p=>p.category===sec.key&&!p._hide),soon=comingOf(sec.key),n=items.length+soon.length;
    const img=(items[0]&&pics(items[0])[0])||(soon[0]&&soon[0].img)||'';
    const names=items.map(p=>p.name).concat(soon.map(c=>c.name)).slice(0,4);
    return '<a class="x-tile t'+i+'" data-rv style="--d:'+i*80+'ms" href="#'+slugOf(sec.key)+'"><div class="x-tile-img">'+(img?'<img referrerpolicy="no-referrer" src="'+esc(img)+'" alt="" loading="lazy">':'')+'</div>'
      +'<div class="x-tile-txt"><h3>'+esc(sec.title)+'</h3><p>'+esc(sec.sub)+'</p>'
      +'<ul class="x-tile-list">'+names.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
      +'<em>'+n+(n===1?' product':' products')+' <span>→</span></em></div></a>'};
  const secs=others.filter(sec=>sec.key===view).map(sec=>{const items=PRODUCTS.filter(p=>p.category===sec.key&&!p._hide),soon=comingOf(sec.key);
    return '<section class="x-sec x-page" id="sec-'+sec.key+'"><div class="wrap"><nav class="crumbs"><a href="#">Shop</a><span>/</span><b>'+esc(sec.title)+'</b></nav><div class="x-head"><h1 class="x-h1" data-rv>'+esc(sec.title)+'</h1><p class="x-sub" data-rv>'+esc(sec.sub)+(ORDERS_OPEN?'':' <b class="x-soon">Coming soon</b>')+'</p></div>'
      +'<div class="pgrid">'+items.map(card).join('')+soon.map(soonCard).join('')+'</div></div></section>'}).join('');

  /* --- grow-your-own-feed spotlight (real kit contents) --- */
  const growItems=['azolla-grow-tank','bsf-grow-kit'].map(bySlug).filter(Boolean);
  const grow=growItems.length?'<section class="x-grow"><div class="wrap"><div class="x-head"><h2 data-rv>Grow fresh feed <i>at home.</i></h2>'
      +'<p class="x-sub" data-rv>Azolla and black soldier fly larvae are natural feeds your birds love. Our beds and kits let you grow them in your own yard.</p></div>'
      +'<div class="x-grow-grid">'+growItems.map((c,i)=>'<a class="x-gcard" data-rv style="--d:'+i*120+'ms" href="#c/'+esc(c.slug)+'"><div class="x-gimg"><img src="'+esc(c.img)+'" alt="'+esc(c.name)+'" loading="lazy"></div>'
        +'<div class="x-gtxt"><span class="x-soon">Coming soon</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.sub)+'</p>'
        +'<ul>'+(c.benefits||[]).map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul><em>See details <span>→</span></em></div></a>').join('')+'</div></div></section>':'';

  const faq=[
    ['How long does delivery take?','Most orders reach you in 4–8 days. Printed T-shirts are made for you, so they take 5–7 days to print and ship. You get a tracking link as soon as your parcel leaves.'],
    ['How do I pay?',ORDERS_OPEN?'Pay online (UPI, card or net banking) or pay cash when the parcel arrives. T-shirts are paid online only.':'T-shirts are paid online by UPI, card or net banking through CCAvenue, a secure payment company. Other items open for orders soon.'],
    ['What are the T-shirts made of?',esc(a0.fabric||'100% cotton')+'. Regular and Oversized are 180 GSM; Acid Wash is a heavier 260 GSM. '+esc(a0.neck||'')+(a0.neck?'.':'')],
    ['Which sizes are there?','S, M, L and XL in every style. Oversized and Acid Wash are cut loose on purpose — pick your usual size for the relaxed look. Not sure? <a href="https://wa.me/'+WA+'">Ask us on WhatsApp</a> before you order.'],
    ['Can I return or exchange a T-shirt?','Each shirt is printed just for you, so T-shirts cannot be returned or exchanged. Please check the style and size before you order. If it arrives damaged or wrong, WhatsApp us a photo and we will fix it.'],
    ['Can I track my order?','Yes. After you order you get a page with your order status. You can open it again any time from "My orders" on the same phone, or WhatsApp us your order number.'],
    ['When can I order incubators, supplements and feed?','We are getting them ready. Open any item and tap "Tell me when it is ready" — we will message you on WhatsApp the day it opens.'],
    ['What if something is wrong with my order?','WhatsApp us a photo on 95153 69756 and we will sort it out. Read our <a href="/refund-policy.html">refund policy</a> and <a href="/shipping-policy.html">delivery policy</a>.']
  ];
  const marq=['Heavy cotton','Aseel art','Printed for you','Delivery across India','UPI · card · net banking','Help on WhatsApp'];
  const mq='<span>'+marq.join('</span><span>')+'</span>';
  const story='Rooster Club started as an app where country-chicken and Aseel keepers buy and sell birds. This shop sells the things our members kept asking for — chosen by a team with a background in animal nutrition and feed.';

  const SEC_DELIVER=''    +'<section class="x-deliver" id="x-deliver"><div class="wrap"><div class="x-head"><h2 data-rv>From Hyderabad <i>to your door.</i></h2><p class="x-sub" data-rv>No account needed. Here is exactly what happens after you order.</p></div>'
      +'<ol class="x-line" data-rv>'
        +'<li><b>You order</b><span>Pick your item'+(tees.length?', style, colour and size':'')+' and pay '+(ORDERS_OPEN?'online or cash on delivery':'online by UPI, card or net banking')+'.</span></li>'
        +'<li><b>We make it ready</b><span>T-shirts are printed just for you. Other items are packed in Hyderabad.</span></li>'
        +'<li><b>It ships</b><span>You get a tracking link on your order page the moment it leaves.</span></li>'
        +'<li><b>It arrives</b><span>Most orders in 4–8 days. T-shirts in 5–7 days, delivery included.</span></li>'
      +'</ol>'
      +'<div class="x-facts2">'
        +'<div data-rv style="--d:0ms"><small>Pay</small><b>UPI · card · net banking</b><span>Secure payment through CCAvenue</span></div>'
        +'<div data-rv style="--d:80ms"><small>Delivery</small><b>All over India</b><span>'+(ORDERS_OPEN?'Free over '+money(FREE_DELIVERY)+', else '+money(DELIVERY_FEE):'Included on every T-shirt')+'</span></div>'
        +'<div data-rv style="--d:160ms"><small>Track</small><b>Live order page</b><span>Open it any time from "My orders"</span></div>'
        +'<div data-rv style="--d:240ms"><small>Help</small><b>95153 69756</b><span><a href="https://wa.me/'+WA+'">A real person on WhatsApp</a></span></div>'
      +'</div></div></section>';
  const SEC_HELP=''    +'<section class="x-sec" id="x-help"><div class="wrap x-faq"><div class="x-head"><div><h2 data-rv>Good to know</h2><p class="x-sub">Still unsure? <a href="https://wa.me/'+WA+'">Ask us on WhatsApp</a>.</p></div></div>'
      +'<div>'+faq.map((f,i)=>'<details class="faq" data-rv style="--d:'+i*50+'ms"><summary>'+esc(f[0])+'</summary><div class="faq-a"><p>'+f[1]+'</p></div></details>').join('')+'</div></div></section>';
  const SEC_APP=''    +'<section class="x-app"><div class="wrap x-app-in"><div><h2 data-rv>Buy and sell birds with keepers near you.</h2><p>Listings, chat, Rooster School and Breeder Pro — free on Android.</p></div><a class="x-btn light mag" href="'+PLAY+'">Get the app <span>→</span></a></div></section>';
  const pageNav='<nav class="x-tabs x-pages" aria-label="Shop pages"><div class="x-tabs-in"><a href="#"'+(view==='home'?' class="on"':'')+'>All</a>'
    +PAGES.filter(r=>r[1]==='apparel'?tees.length:others.some(s=>s.key===r[1])).map(r=>'<a href="#'+r[0]+'"'+(view===r[1]?' class="on"':'')+'>'+esc(r[2])+'</a>').join('')+'</div></nav>';
  const teeTile=tees.length?'<a class="x-tile x-teetile t0" data-rv href="#tshirts"><div class="x-tile-img">'+(heroTees[0]?'<img referrerpolicy="no-referrer" src="'+esc(pics(heroTees[0])[0])+'" alt="" loading="lazy">':'')+'</div>'
      +'<div class="x-tile-txt"><h3>Wear <i>the</i> Rooster</h3><p>Heavy cotton T-shirts printed with Aseel and rooster art — made for the people who keep them.</p>'
      +'<ul class="x-tile-list">'+tees.slice(0,4).map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ul><em>'+tees.length+(tees.length===1?' design':' designs')+' <span>→</span></em></div></a>':'';
  const deliverHelp=SEC_DELIVER+SEC_HELP;
  const appBand=SEC_APP;
  if(view!=='apparel'){
    main.innerHTML='<div class="x-progress" aria-hidden="true"><i></i></div>'+pageNav
      +(view==='home'
        ?'<section class="x-sec" id="x-cats"><div class="wrap"><div class="x-head"><h1 class="x-h1" data-rv>Everything for your birds</h1><p class="x-sub" data-rv>Incubators, kits, feed, supplements and laddus — chosen for country chicken and Aseel keepers.</p></div>'
          +'<div class="x-bento n'+(others.length+(teeTile?1:0))+'">'+teeTile+others.map((s,i)=>tile(s,i+(teeTile?1:0))).join('')+'</div></div></section>'+deliverHelp
        :secs+(view==='accessories'?grow:''))
      +appBand;
    main.querySelectorAll('.x-sec .pgrid').forEach(g=>g.querySelectorAll('.pcard').forEach((c,i)=>{c.setAttribute('data-rv','');c.style.setProperty('--d',(i%4)*70+'ms');}));
    wireHome(); return;
  }
  main.innerHTML='<div class="x-progress" aria-hidden="true"><i></i></div>'
    +'<section class="x-hero"><div class="x-glow"></div><div class="x-spot"></div>'
      +'<h1 class="x-mega" aria-label="Wear the rooster"><span class="w1" aria-hidden="true">'+splitChars('Wear')+'</span><span class="w2" aria-hidden="true">the</span><span class="w3" aria-hidden="true">'+splitChars('Rooster')+'</span></h1>'
      +'<div class="wrap x-row">'
        +'<div class="x-copy"><p>Heavy cotton T-shirts printed with Aseel and rooster art — made for the people who keep them.</p>'
          +'<div class="x-ctas">'+jump('sec-apparel','Shop the collection <span>→</span>','x-btn mag')+'<a class="x-btn ghost mag" href="#">Everything else</a>'+'</div>'
          +'<dl class="x-facts">'
            +'<div><dt><b data-count="'+tees.length+'">'+tees.length+'</b></dt><dd>designs</dd></div>'
            +'<div><dt><b data-count="'+fitKeys.length+'">'+fitKeys.length+'</b></dt><dd>fits</dd></div>'
            +'<div><dt><b data-count="'+allColours.length+'">'+allColours.length+'</b></dt><dd>colours</dd></div>'
            +(fromP?'<div><dt><small>₹</small><b data-count="'+fromP+'">'+fromP+'</b></dt><dd>from</dd></div>':'')
          +'</dl></div>'
        +'<div class="x-stage"><div class="x-pics n'+heroTees.length+'">'+heroTees.map((p,i)=>'<a class="x-pic" style="--k:'+i+'" href="#p/'+esc(p.id)+'"><img referrerpolicy="no-referrer" src="'+esc(pics(p)[0])+'" alt="'+esc(p.name)+'"'+(i?'':' fetchpriority="high"')+'><span><b>'+esc(p.name)+'</b><em>'+money(teeFrom(p))+'</em></span></a>').join('')+'</div></div>'
      +'</div></section>'
    +'<div class="x-marquee" aria-hidden="true"><div class="x-track">'+mq+mq+mq+mq+'</div></div>'
    +pageNav
    +(tees.length?'<section class="x-sec x-col" id="sec-apparel"><div class="wrap x-head"><div><h2 data-rv>Wear it with pride</h2>'
        +'<div class="x-filter" role="group" aria-label="Filter by fit"><button class="on" data-f="all">All <small>'+tees.length+'</small></button>'+fitKeys.map(k=>'<button data-f="'+k+'">'+FIT[k].name+' <small>'+tees.filter(p=>teeTypes(p).some(t=>t.key===k)).length+'</small></button>').join('')+'</div></div>'
        +'<div class="x-arrows"><button data-rail="-1" aria-label="Previous">←</button><button data-rail="1" aria-label="Next">→</button></div></div>'
        +'<div class="x-rail">'+tees.map(teeCard).join('')+'</div><div class="wrap"><div class="x-railbar"><i></i></div></div></section>':'')
    +(fitKeys.length?'<section class="x-sec x-fits" id="sec-fits"><div class="wrap"><div class="x-head"><h2 data-rv>Pick your fit</h2><p class="x-sub" data-rv>Same art, three ways to wear it. Tap a fit to see the designs that come in it.</p></div>'
        +'<div class="x-fitgrid n'+fitKeys.length+'">'+fitKeys.map(fitPanel).join('')+'</div>'
        +'<ul class="x-spec" data-rv>'+[a0.fabric,a0.neck,'Sizes S · M · L · XL',a0.made_in?'Printed in '+a0.made_in+' when you order':''].filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div></section>':'')
    +(tees.length?'<section class="x-feature solo">'
        +'<div class="x-ftxt"><h2 data-rv>Made by keepers, <i>for keepers.</i></h2>'
        +'<p class="x-read">'+splitWords(story)+'</p>'
        +'<ul><li data-rv style="--d:0ms"><b>Printed for you</b><span>Every shirt is printed when you order it</span></li><li data-rv style="--d:80ms"><b>Your fit</b><span>Pick style, colour and size</span></li><li data-rv style="--d:160ms"><b>Delivery included</b><span>No extra charge on T-shirts</span></li><li data-rv style="--d:240ms"><b>Real help</b><span>A real person on WhatsApp</span></li></ul>'
        +jump('sec-apparel','Find your shirt <span>→</span>','x-btn mag')+'</div></section>':'')
    +(false?'<section class="x-sec" id="x-cats"><div class="wrap"><div class="x-head"><h2 data-rv>Everything for your birds</h2><p class="x-sub" data-rv>Incubators, kits, feed, supplements and laddus — chosen for country chicken and Aseel keepers.</p></div>'
        +'<div class="x-bento n'+others.length+'">'+others.map(tile).join('')+'</div></div></section>':'')
    +SEC_DELIVER+SEC_HELP+SEC_APP;

  // same entrance as the T-shirt cards for every product card on the home
  main.querySelectorAll('.x-sec .pgrid').forEach(g=>g.querySelectorAll('.pcard').forEach((c,i)=>{c.setAttribute('data-rv','');c.style.setProperty('--d',(i%4)*70+'ms');}));
  wireHome();
}

function wireHome(){
  const root=document.documentElement, offs=[];
  const on=(el,ev,fn,o)=>{el.addEventListener(ev,fn,o);offs.push(()=>el.removeEventListener(ev,fn,o));};
  root.classList.add('rv-on');
  const RM=reduced(), FP=finePointer();

  main.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();const t=document.getElementById(a.dataset.jump);if(t)t.scrollIntoView({behavior:RM?'auto':'smooth'});});

  /* reveal on scroll + count-up */
  const countUp=el=>{const end=Number(el.dataset.count);if(!end||RM){return;}const t0=performance.now(),dur=1200;
    const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4);el.textContent=Math.round(end*e).toLocaleString('en-IN');if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);};
  const revealEls=[...main.querySelectorAll('[data-rv]')];
  if('IntersectionObserver' in window&&!RM){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');e.target.querySelectorAll('[data-count]').forEach(countUp);io.unobserve(e.target);}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
    revealEls.forEach(el=>io.observe(el)); offs.push(()=>io.disconnect());
  } else revealEls.forEach(el=>el.classList.add('in'));
  if(!RM) setTimeout(()=>main.querySelectorAll('.x-facts [data-count]').forEach(countUp),700+INTRO_MS); INTRO_MS=0;

  /* sticky tabs: light up the section on screen */
  const onTab=main.querySelector('.x-pages a.on'); if(onTab){const box=onTab.parentNode; box.scrollLeft=Math.max(0,onTab.offsetLeft-20);}
  const tabs=[...main.querySelectorAll('.x-tabs a')];
  if(tabs.length&&'IntersectionObserver' in window){
    const io2=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return;
      tabs.forEach(t=>{const hit=t.dataset.jump===e.target.id; t.classList.toggle('on',hit);
        const box=t.parentNode; if(hit&&box.scrollWidth>box.clientWidth) box.scrollTo({left:t.offsetLeft-20,behavior:'smooth'});});
    }),{rootMargin:'-45% 0px -50% 0px'});
    tabs.forEach(t=>{const el=document.getElementById(t.dataset.jump); if(el) io2.observe(el);}); offs.push(()=>io2.disconnect());
  }

  /* rail: arrows, progress bar, mouse drag, fit filter */
  const rail=main.querySelector('.x-rail'), bar=main.querySelector('.x-railbar i');
  if(rail){
    main.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>rail.scrollBy({left:rail.clientWidth*.8*Number(b.dataset.rail),behavior:'smooth'}));
    const paintBar=()=>{const max=rail.scrollWidth-rail.clientWidth;if(bar)bar.style.transform='scaleX('+(max>0?Math.max(.06,(rail.scrollLeft+rail.clientWidth)/rail.scrollWidth):1)+')';};
    on(rail,'scroll',paintBar,{passive:true}); paintBar();
    if(FP){ let down=false,moved=0,x0=0,s0=0;
      on(rail,'pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;moved=0;x0=e.clientX;s0=rail.scrollLeft;});
      on(window,'pointermove',e=>{if(!down)return;const dx=e.clientX-x0;moved=Math.max(moved,Math.abs(dx));if(moved>6){rail.classList.add('drag');rail.scrollLeft=s0-dx;}});
      on(window,'pointerup',()=>{if(!down)return;down=false;rail.classList.remove('drag');});
      on(rail,'click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();}},true);
      rail.querySelectorAll('img').forEach(i=>i.draggable=false);
    }
    const setFit=f=>{main.querySelectorAll('.x-filter button').forEach(b=>b.classList.toggle('on',b.dataset.f===f));
      rail.querySelectorAll('.x-tcard').forEach((c,i)=>{const show=f==='all'||(' '+c.dataset.fits+' ').indexOf(' '+f+' ')>=0;
        c.classList.toggle('gone',!show); if(show){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');}});
      rail.scrollTo({left:0,behavior:RM?'auto':'smooth'}); setTimeout(paintBar,60);};
    main.querySelectorAll('.x-filter button').forEach(b=>b.onclick=()=>setFit(b.dataset.f));
    main.querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>{setFit(b.dataset.fit);const s=document.getElementById('sec-apparel');if(s)s.scrollIntoView({behavior:RM?'auto':'smooth'});});
  }

  /* scroll: page progress, hero parallax, story words lighting up */
  const prog=main.querySelector('.x-progress i'), hero=main.querySelector('.x-hero'), mega=main.querySelector('.x-mega'), stage=main.querySelector('.x-stage');
  const words=[...main.querySelectorAll('.x-read .wd')], read=main.querySelector('.x-read');
  let ticking=false;
  const onScroll=()=>{ if(ticking) return; ticking=true; requestAnimationFrame(()=>{ ticking=false;
    const y=window.scrollY, H=document.documentElement.scrollHeight-innerHeight;
    if(prog) prog.style.transform='scaleX('+(H>0?y/H:0)+')';
    if(!RM&&hero&&y<hero.offsetHeight+200){ if(mega){mega.style.transform='translateY('+(y*.28)+'px)';mega.style.opacity=String(Math.max(0,1-y/(hero.offsetHeight*.9)));}
      if(stage) stage.style.setProperty('--py',(-y*.1)+'px'); }
    if(read&&words.length){ const r=read.getBoundingClientRect(), k=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.45)));
      const n=RM?words.length:Math.round(k*words.length); words.forEach((w,i)=>w.classList.toggle('lit',i<n)); }
  });};
  on(window,'scroll',onScroll,{passive:true}); onScroll();

  /* pointer: hero spotlight + photo tilt, tile spotlight, magnetic buttons (mouse only) */
  if(FP&&!RM){
    let tx=.5,ty=.5,cx=.5,cy=.5,raf=0;
    const loop=()=>{cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;hero.style.setProperty('--mx',(cx*100)+'%');hero.style.setProperty('--my',(cy*100)+'%');
      if(stage){stage.style.setProperty('--ry',((cx-.5)*10)+'deg');stage.style.setProperty('--rx',((.5-cy)*6)+'deg');}
      raf=(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)?requestAnimationFrame(loop):0;};
    if(hero){ on(hero,'pointermove',e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;if(!raf)raf=requestAnimationFrame(loop);});
      on(hero,'pointerleave',()=>{tx=.5;ty=.5;if(!raf)raf=requestAnimationFrame(loop);}); }
    main.querySelectorAll('.x-tile,.x-fit,.x-gcard').forEach(t=>on(t,'pointermove',e=>{const r=t.getBoundingClientRect();t.style.setProperty('--tx',(e.clientX-r.left)+'px');t.style.setProperty('--ty',(e.clientY-r.top)+'px');}));
    main.querySelectorAll('.mag').forEach(b=>{
      on(b,'pointermove',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--gx',((e.clientX-r.left-r.width/2)*.22)+'px');b.style.setProperty('--gy',((e.clientY-r.top-r.height/2)*.3)+'px');});
      on(b,'pointerleave',()=>{b.style.setProperty('--gx','0px');b.style.setProperty('--gy','0px');});
    });
    offs.push(()=>cancelAnimationFrame(raf));
  }

  /* smooth FAQ open/close */
  main.querySelectorAll('.x-faq details').forEach(d=>{const s=d.querySelector('summary'),a=d.querySelector('.faq-a');
    s.onclick=e=>{ if(RM) return; e.preventDefault();
      if(d.open){a.style.height=a.scrollHeight+'px';requestAnimationFrame(()=>{a.style.height='0px';});setTimeout(()=>{d.open=false;a.style.height='';},320);d.classList.remove('opening');}
      else{d.open=true;const h=a.scrollHeight;a.style.height='0px';requestAnimationFrame(()=>{a.style.height=h+'px';d.classList.add('opening');});setTimeout(()=>{a.style.height='';},340);} };});

  HOME_CLEANUP=()=>{offs.forEach(f=>f());root.classList.remove('rv-on');};
}

async function teePage(p){
  const a=p.apparel||{};
  main.innerHTML='<div class="wrap narrow"><p class="shop-loading">Loading…</p></div>';
  let TEES=false; try{TEES=!!((await rpc('web_shop_pay_options',{}))||{}).tees}catch(e){}
  let types=[]; try{ types=(await rpc('web_tee_options',{p_product:p.id}))||[] }catch(e){}
  types=types.filter(t=>t.price>0&&(t.colours||[]).length);
  let ti=0, ci=0, size='', qty=1;
  const imgsFor=()=>{const c=(types[ti]||{}).colours?types[ti].colours[ci]:null;const im=(c&&c.images||[]).map(safeUrl).filter(Boolean);return im.length?im:pics(p)};
  function paint(){
    const t=types[ti], c=t?t.colours[ci]:null, imgs=imgsFor();
    const sizes=c?(c.sizes||[]):[], sz=sizes.find(x=>x.size===size);
    main.innerHTML='<div class="wrap">'+crumbs('apparel',p.name)
    +'<div class="pdetail"><div class="gallery">'
      +'<div class="gmain cover"><img id="gmain" src="'+esc(imgs[0])+'" alt="'+esc(p.name)+'"></div>'
      +(imgs.length>1?'<div class="gthumbs">'+imgs.map((u,i)=>'<button class="gthumb'+(i?'':' on')+'" data-src="'+esc(u)+'"><img src="'+esc(u)+'" alt=""></button>').join('')+'</div>':'')
    +'</div><div class="pinfo">'
      +'<span class="stamp static dark">Printed for you · pay online</span>'
      +'<h1>'+esc(p.name)+'</h1>'
      +(a.benefit?'<p class="psub">'+esc(a.benefit)+'</p>':'')
      +(t?'<div class="price big"><b>'+money(t.price)+'</b></div><p class="incl">Delivery included · printed and shipped in 5–7 days</p>':'')
      +(!types.length?'<div class="appbox"><p>This design is not open for orders right now.</p><a class="btn" href="'+PLAY+'">Get the Rooster Club app</a></div>':
        '<h2>Style</h2><div class="chips">'+types.map((x,i)=>'<button class="chip'+(i===ti?' on':'')+'" data-t="'+i+'">'+esc(x.label)+' <small>'+money(x.price)+'</small></button>').join('')+'</div>'
        +'<h2>Colour'+(c?': <span class="muted">'+esc(c.name)+'</span>':'')+'</h2><div class="swatches">'+t.colours.map((x,i)=>'<button class="sw'+(i===ci?' on':'')+'" data-c="'+i+'" title="'+esc(x.name)+'" aria-label="'+esc(x.name)+'" style="background:'+esc(/^#[0-9a-f]{3,8}$/i.test(x.hex||'')?x.hex:'#ccc')+'"></button>').join('')+'</div>'
        +'<h2>Size</h2><div class="chips sizes">'+sizes.map(x=>'<button class="chip'+(x.size===size?' on':'')+'" data-s="'+esc(x.size)+'">'+esc(x.size)+'</button>').join('')+'</div>'
        +'<div class="buy"><div class="qty"><button data-q="-1" aria-label="Less">−</button><span id="q">'+qty+'</span><button data-q="1" aria-label="More">+</button></div>'
        +(TEES?'<button class="btn" id="teebuy" data-primary'+(sz?'':' disabled')+'>'+(sz?'Buy now · '+money(t.price*qty):'Pick a size')+'</button>'
               :'<button class="btn" disabled>Coming soon</button>')+'</div>'
        +(TEES?'<p class="fine">Paid online (UPI, card or net banking). No cash on delivery for printed T-shirts.</p>'
               :'<p class="fine">Online payment opens soon. Until then you can order in the <a href="'+PLAY+'">Rooster Club app</a>.</p>'))
      +(p.description?'<p class="desc">'+esc(p.description)+'</p>':'')
      +trustRow(p)
      +((a.fabric||a.print||a.neck)?'<h2>Details</h2><ul class="ticks">'+[a.print,t&&t.gsm?t.gsm+' GSM':'',a.fabric,a.neck,a.made_in?'Made in '+a.made_in:''].filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
    +'</div></div>'+related(p)+'</div>';
    if(t) stickyBar(p.name,money(t.price*qty));
    main.querySelectorAll('.gthumb').forEach(b=>b.onclick=()=>{document.getElementById('gmain').src=b.dataset.src;main.querySelectorAll('.gthumb').forEach(x=>x.classList.toggle('on',x===b));});
    main.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ti=+b.dataset.t;ci=0;size='';paint();});
    main.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ci=+b.dataset.c;const ok=(types[ti].colours[ci].sizes||[]).some(x=>x.size===size);if(!ok)size='';paint();});
    main.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{size=b.dataset.s;paint();});
    main.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{qty=Math.max(1,Math.min(5,qty+Number(b.dataset.q)));paint();});
    const buy=document.getElementById('teebuy');
    if(buy&&sz) buy.onclick=()=>{
      try{sessionStorage.setItem(TEE_KEY,JSON.stringify({id:p.id,variant_id:sz.variant_id,qty,price:t.price,
        name:p.name+' · '+t.label+' · '+c.name+' · '+sz.size,img:imgs[0]}))}catch(e){}
      location.hash='checkout/tee';
    };
  }
  paint();
}

function productPage(id){
  const p=byId(id);
  if(!p){ main.innerHTML='<div class="wrap narrow"><div class="box center"><h1>Item not found</h1><p class="muted">This item is no longer in the shop.</p><a class="btn" href="#">Go to the shop</a></div></div>'; return; }
  document.title=p.name+' — Rooster Club Shop';
  if(p.category==='apparel') return teePage(p);
  const d=det(p), imgs=pics(p), ok=inStock(p), max=Math.min(MAX_QTY,p.stock_count||0);
  const list=(title,arr)=>arr&&arr.length?'<h2>'+title+'</h2><ul class="ticks">'+arr.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
  const kit=(d.kit_ids||[]).map(byId).filter(Boolean);
  main.innerHTML='<div class="wrap">'+crumbs(p.category,p.name)
    +'<div class="pdetail"><div class="gallery">'
      +'<div class="gmain"><img id="gmain" src="'+esc(imgs[0])+'" alt="'+esc(p.name)+'"></div>'
      +(imgs.length>1?'<div class="gthumbs">'+imgs.map((u,i)=>'<button class="gthumb'+(i?'':' on')+'" data-src="'+esc(u)+'"><img src="'+esc(u)+'" alt=""></button>').join('')+'</div>':'')
    +'</div><div class="pinfo">'
      +(BADGES[d.badge]?'<span class="stamp static">'+esc(BADGES[d.badge])+'</span>':'')
      +'<h1>'+esc(gName(p))+'</h1>'+((p._packs?d.group_name_te:p.name_te)?'<p class="te">'+esc(p._packs?d.group_name_te:p.name_te)+'</p>':'')
      +(d.tagline?'<p class="promise big">'+esc(d.tagline)+'</p>':'')
      +(p._packs?'<p class="psub">Choose your pack</p><div class="packs">'+p._packs.map(x=>'<a class="pack'+(x===p?' on':'')+'" href="#p/'+esc(x.id)+'"><b>'+det(x).pack_qty+' pcs</b><span>'+each(x)+' each</span><em>'+money(x.price)+'</em></a>').join('')+'</div>'
        :(d.subtitle?'<p class="psub">'+esc(d.subtitle)+'</p>':''))
      +priceBlock(p,true)+(p._packs?'<p class="psub">'+det(p).pack_qty+' pieces · '+each(p)+' each</p>':'')+rating(p)
      +'<p class="incl">'+(p.delivery_included?'Delivery included':'Free delivery on orders of '+money(FREE_DELIVERY)+'+, else '+money(DELIVERY_FEE))+(ORDERS_OPEN?' · Cash on delivery':'')+'</p>'
      +(payOnline(p)?'<h2>Colour: <span class="muted" id="colname">pick one</span></h2><div class="chips" id="colours"><span class="muted">Loading colours…</span></div>'
          +'<div class="buy"><div class="qty"><button data-q="-1" aria-label="Less">−</button><span id="q">1</span><button data-q="1" aria-label="More">+</button></div>'
          +'<button class="btn" id="pobuy" data-primary disabled>Pick a colour</button></div>'
          +'<p class="fine">Paid online (UPI, card or net banking) by CCAvenue. No cash on delivery.</p>'
          +(p.stock_count<=5?'<p class="few">Only '+p.stock_count+' left</p>':'')
        :waOrder(p)?'<div class="appbox"><p><b>In stock.</b> Order on WhatsApp and we will confirm the price with delivery and ship it to you.</p><a class="btn" data-primary href="https://wa.me/'+WA+'?text='+encodeURIComponent('Hi, I want to order '+p.name+' ('+money(p.price)+').')+'">Order on WhatsApp</a></div>'
        :!ORDERS_OPEN?'<div class="appbox"><p>This item is coming soon. Ask us on WhatsApp and we will tell you the day you can order it.</p><a class="btn" data-primary href="https://wa.me/'+WA+'?text='+encodeURIComponent('Hi, please tell me when I can order '+p.name+'.')+'">Ask on WhatsApp</a></div>'
        :ok?'<div class="buy"><div class="qty"><button data-q="-1" aria-label="Less">−</button><span id="q">1</span><button data-q="1" aria-label="More">+</button></div>'
          +'<button class="btn ghost" id="add">Add to cart</button><button class="btn" id="now" data-primary>Buy now</button></div>'
          +(p.stock_count<=5?'<p class="few">Only '+p.stock_count+' left</p>':'')
        :'<p class="oosnote">Out of stock right now. <a href="https://wa.me/'+WA+'?text='+encodeURIComponent('Hi, please tell me when '+p.name+' is back in stock.')+'">Ask on WhatsApp</a></p>')
      +'<ul class="facts">'
        +(d.ships_days?'<li>Ships in '+d.ships_days+(d.ships_days===1?' day':' days')+'</li>':'')
        +(d.warranty?'<li>'+esc(d.warranty)+' warranty</li>':'')
        +'<li>Sold by Rooster Club, Hyderabad</li></ul>'
      +trustRow(p)
      +(p.description?'<p class="desc">'+esc(p.description)+'</p>':'')
      +(kit.length?'<h2>What the kit has</h2><ul class="kit">'+kit.map(k=>'<li><a href="#p/'+esc(k.id)+'">'+esc(k.name)+'</a> <span>'+money(k.price)+'</span></li>').join('')+'</ul>':'')
      +list('Good for',d.good_for)+list('In the box',d.box)
      +(d.specs&&d.specs.length?'<h2>Details</h2><table class="specs">'+d.specs.map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join('')+'</table>':'')
      +(d.steps&&d.steps.length?'<h2>How to use</h2><ol class="steps-ol">'+d.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':'')
      +(d.faq&&d.faq.length?'<h2>Questions</h2>'+d.faq.map(f=>'<details class="faq"><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>').join(''):'')
    +'</div></div>'+related(p)+'</div>';
  stickyBar(p.name,money(p.price));
  main.querySelectorAll('.gthumb').forEach(b=>b.onclick=()=>{document.getElementById('gmain').src=b.dataset.src;main.querySelectorAll('.gthumb').forEach(x=>x.classList.toggle('on',x===b));});
  if(payOnline(p)){
    // Colour = a row in shop_product_variants (each colour has its own stock).
    let q=1, col=null, vars=[]; const qEl=document.getElementById('q'), buy=document.getElementById('pobuy'), box=document.getElementById('colours');
    const lim=()=>Math.min(MAX_QTY,col?col.stock_count:max);
    const paintCols=()=>{
      box.innerHTML=vars.length?vars.map((v,i)=>'<button class="chip'+(col===v?' on':'')+'" data-v="'+i+'"'+(v.stock_count>0?'':' disabled')+'>'+esc(v.colour)+' <small>'+(v.stock_count>0?v.stock_count+' left':'sold out')+'</small></button>').join(''):'<span class="muted">No colours in stock right now.</span>';
      box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{col=vars[+b.dataset.v];q=Math.min(q,lim());qEl.textContent=q;paintCols();});
      document.getElementById('colname').textContent=col?col.colour:'pick one';
      buy.disabled=!col; buy.textContent=col?'Buy now · '+money(p.price*q):'Pick a colour';
    };
    api('shop_product_variants?product_id=eq.'+encodeURIComponent(p.id)+'&active=is.true&tee_type=eq.&select=id,colour,stock_count,sort&order=sort.asc')
      .then(r=>{vars=r||[];paintCols();}).catch(()=>{box.innerHTML='<span class="muted">Could not load colours. Please refresh.</span>';});
    main.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=Math.max(1,Math.min(lim(),q+Number(b.dataset.q)));qEl.textContent=q;if(col)buy.textContent='Buy now · '+money(p.price*q);});
    buy.onclick=()=>{
      if(!col) return;
      try{sessionStorage.setItem(TEE_KEY,JSON.stringify({id:p.id,variant_id:col.id,qty:q,price:p.price,name:p.name+' · '+col.colour,img:imgs[0],direct:true,incl:!!p.delivery_included}))}catch(e){}
      location.hash='checkout/tee';
    };
  } else if(ok&&ORDERS_OPEN){
    let q=1; const qEl=document.getElementById('q');
    main.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{q=Math.max(1,Math.min(max,q+Number(b.dataset.q)));qEl.textContent=q;});
    document.getElementById('add').onclick=()=>{addToCart(p.id,q);toast('Added to cart');paintCartCount();};
    document.getElementById('now').onclick=()=>{addToCart(p.id,q);location.hash='checkout';};
  }
}

function cartPage(){
  document.title='Your cart — Rooster Club Shop';
  // drop items that went out of stock or left the shop
  const c=cart().filter(l=>inStock(byId(l.id))&&canBuy(byId(l.id))).map(l=>({id:l.id,qty:Math.min(l.qty,byId(l.id).stock_count,MAX_QTY)}));
  saveCart(c);
  const lines=cartLines();
  if(!lines.length){ main.innerHTML='<div class="wrap narrow"><div class="box center"><h1>Your cart is empty</h1><p class="muted">Pick something from the shop to get started.</p><a class="btn" href="#">Go to the shop</a></div></div>'; return; }
  const t=totals(lines);
  main.innerHTML='<div class="wrap narrow"><h1 class="ptitle">Your cart</h1><div class="box">'
    +lines.map(({l,p})=>'<div class="cline"><img src="'+esc(pics(p)[0])+'" alt=""><div class="cmid"><a href="#p/'+esc(p.id)+'">'+esc(p.name)+'</a><span>'+money(p.price)+' each</span>'
      +'<div class="qty sm"><button data-id="'+esc(p.id)+'" data-d="-1" aria-label="Less">−</button><span>'+l.qty+'</span><button data-id="'+esc(p.id)+'" data-d="1" aria-label="More">+</button></div></div>'
      +'<div class="cend"><b>'+money(p.price*l.qty)+'</b><button class="link" data-rm="'+esc(p.id)+'">Remove</button></div></div>').join('')
    +sumBlock(t)
    +'<a class="btn wide" href="#checkout">Checkout</a></div>'
    +'<a class="back" href="#">← Keep shopping</a></div>';
  main.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const l=cart().find(x=>x.id===b.dataset.id);setQty(b.dataset.id,(l?l.qty:0)+Number(b.dataset.d));cartPage();});
  main.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{setQty(b.dataset.rm,0);cartPage();});
}

function sumBlock(t,label){
  return '<div class="sum"><div><span>Items</span><span>'+money(t.sub)+'</span></div>'
    +'<div><span>Delivery</span><span>'+(t.fee?money(t.fee):'Free')+'</span></div>'
    +(t.fee?'<p class="hint">Add '+money(FREE_DELIVERY-t.sub)+' more for free delivery.</p>':'')
    +'<div class="tot"><span>'+(label||'Total')+'</span><span>'+money(t.total)+'</span></div></div>';
}

async function checkoutPage(teeMode){
  document.title='Checkout — Rooster Club Shop';
  if(!teeMode) ONLINE=null;
  if(ONLINE===null){ try{ONLINE=!!((await rpc('web_shop_pay_options',{}))||{}).online}catch(e){ONLINE=false} }
  let lines, direct=false;
  if(teeMode){
    let tee=null; try{tee=JSON.parse(sessionStorage.getItem(TEE_KEY))}catch(e){}
    if(!tee||(!tee.variant_id&&!tee.direct)){ location.hash=''; return; }
    direct=!!tee.direct;
    lines=[{l:Object.assign({id:tee.id,qty:tee.qty},tee.variant_id?{variant_id:tee.variant_id}:{}),p:{name:tee.name,price:tee.price,delivery_included:tee.direct?tee.incl:true}}];
    let T2=false; try{T2=!!((await rpc('web_shop_pay_options',{}))||{}).tees}catch(e){}
    if(T2) ONLINE=true; else ONLINE=null;
    if(!T2){ main.innerHTML='<div class="wrap narrow"><div class="box center"><h1>Online payment opens soon</h1><p class="muted">'+(direct?'This item is':'T-shirts are')+' paid online only.</p><a class="btn" href="#p/'+esc(tee.id)+'">Back</a></div></div>'; return; }
  } else {
    lines=cartLines().filter(({p})=>inStock(p));
    if(!lines.length){ location.hash='cart'; return; }
  }
  const t=totals(lines), a=store.get(ADDR_KEY,{});
  const f=(id,label,attrs)=>'<label class="fld"><span>'+label+'</span><input id="'+id+'" value="'+esc(a[id]||'')+'" '+(attrs||'')+'></label>';
  main.innerHTML='<div class="wrap narrow"><h1 class="ptitle">Delivery details</h1>'
    +'<form class="box" id="co" novalidate>'
    +f('name','Full name','autocomplete="name" maxlength="60" required')
    +f('phone','Mobile number','type="tel" inputmode="numeric" autocomplete="tel" maxlength="17" placeholder="10-digit mobile" required')
    +f('address_line','House, street, landmark','autocomplete="street-address" maxlength="300" required')
    +'<div class="two">'+f('village','Village / town','maxlength="60"')+f('mandal','Mandal / taluk','maxlength="60"')+'</div>'
    +'<div class="two">'+f('district','District','maxlength="60" required')
      +'<label class="fld"><span>State</span><select id="state" required><option value="">Choose</option>'+STATES.map(s=>'<option'+(a.state===s?' selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label></div>'
    +f('pincode','Pincode','inputmode="numeric" maxlength="6" autocomplete="postal-code" required')
    +f('note','Note for us (optional)','maxlength="300"')
    +'<h2>Your order</h2>'
    +lines.map(({l,p})=>'<div class="oline"><span>'+esc(p.name)+' × '+l.qty+'</span><span>'+money(p.price*l.qty)+'</span></div>').join('')
    +sumBlock(t,'Total')
    +(teeMode?'<p class="pay-note"><b>Pay online now.</b> UPI, debit/credit card or net banking — secure payment by CCAvenue. '+(direct?'No cash on delivery for this item.':'Printed T-shirts are not sent cash on delivery.')+'</p>'
     :ONLINE?'<h2>Payment</h2><div class="paychoice">'
      +'<label class="pc"><input type="radio" name="pay" value="online" checked><span><b>Pay online now</b><small>UPI, debit/credit card or net banking — secure payment by CCAvenue</small></span></label>'
      +'<label class="pc"><input type="radio" name="pay" value="cod"><span><b>Cash on delivery</b><small>Pay the delivery person when the parcel arrives</small></span></label></div>'
      :'<p class="pay-note"><b>Cash on delivery.</b> Pay the delivery person in cash or UPI when the parcel arrives. We will call you on this number to confirm the order.</p>')
    +'<p class="err" id="err" hidden></p>'
    +'<button class="btn wide" id="place" type="submit">Place order · '+money(t.total)+'</button>'
    +'<p class="fine">By placing the order you agree to our <a href="/terms.html">Terms</a>, <a href="/refund-policy.html">Refund Policy</a>, <a href="/shipping-policy.html">Shipping Policy</a> and <a href="/privacy.html">Privacy Policy</a>.</p>'
    +'</form><a class="back" href="'+(teeMode?'#p/'+esc(lines[0].l.id):'#cart')+'">← Back</a></div>';
  document.getElementById('co').onsubmit=async e=>{
    e.preventDefault();
    const v=id=>document.getElementById(id).value.trim();
    const contact={name:v('name'),phone:v('phone'),address_line:v('address_line'),village:v('village'),mandal:v('mandal'),district:v('district'),state:v('state'),pincode:v('pincode'),note:v('note')};
    const pc=document.querySelector('input[name=pay]:checked'), online=!!(ONLINE&&(teeMode||(pc&&pc.value==='online')));
    const err=document.getElementById('err'), btn=document.getElementById('place');
    const bad=checkContact(contact);
    if(bad){err.textContent=bad;err.hidden=false;return;}
    err.hidden=true; btn.disabled=true; btn.textContent='Placing your order…';
    store.set(ADDR_KEY,Object.assign({},contact,{note:''}));
    try{
      const r=await rpc('web_place_shop_order',{p_items:lines.map(({l})=>Object.assign({product_id:l.id,qty:l.qty},l.variant_id?{variant_id:l.variant_id}:{})),p_contact:Object.assign({},contact,online?{pay:'online'}:{})});
      const list=store.get(ORDERS_KEY,[]); list.unshift({token:r.token,order_no:r.order_no,at:Date.now()}); store.set(ORDERS_KEY,list.slice(0,30));
      if(teeMode){ try{sessionStorage.removeItem(TEE_KEY)}catch(e){} } else saveCart([]);
      PRODUCTS=null;
      if(online&&r.status==='awaiting_payment'){
        btn.textContent='Opening secure payment…';
        try{ await startPay(r.token); return; }catch(pe){ location.hash='o/'+r.token+'/failed'; return; }
      }
      location.hash='o/'+r.token+'/new';
    }catch(ex){
      err.textContent=ex.message; err.hidden=false; btn.disabled=false; btn.textContent='Place order · '+money(t.total);
      if(ex.server){ PRODUCTS=null; await loadProducts(); }
    }
  };
}

async function startPay(token){
  const r=await fetch(PAY_FN,{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({token})});
  const b=await r.json().catch(()=>({}));
  if(!r.ok||!b.url) throw new Error(b.error||'Online payment could not start. Please try again.');
  const f=document.createElement('form'); f.method='POST'; f.action=b.url;
  [['encRequest',b.encRequest],['access_code',b.access_code]].forEach(([n,v])=>{const i=document.createElement('input');i.type='hidden';i.name=n;i.value=v;f.appendChild(i);});
  document.body.appendChild(f); f.submit();
}

function checkContact(c){
  const ph=c.phone.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');
  if(c.name.length<2) return 'Enter your full name.';
  if(!/^[6-9]\d{9}$/.test(ph)) return 'Enter a valid 10-digit mobile number.';
  if(c.address_line.length<8) return 'Enter your full address (house, street, landmark).';
  if(!c.district) return 'Enter your district.';
  if(!c.state) return 'Choose your state.';
  if(!/^[1-9]\d{5}$/.test(c.pincode)) return 'Enter a valid 6-digit pincode.';
  return '';
}

async function orderPage(token,tag){
  const isNew=tag==='new';
  document.title='Your order — Rooster Club Shop';
  main.innerHTML='<div class="wrap narrow"><p class="shop-loading">Loading your order…</p></div>';
  let o=null; try{o=await rpc('web_shop_order',{p_token:token})}catch(e){}
  if(!o){ main.innerHTML='<div class="wrap narrow"><div class="box center"><h1>Order not found</h1><p class="muted">Check the link, or WhatsApp us your order number.</p><a class="btn" href="https://wa.me/'+WA+'">WhatsApp us</a></div></div>'; return; }
  const idx=STEPS.findIndex(s=>s[0]===o.status);
  const track=o.status==='cancelled'?'':'<ol class="track">'+STEPS.map((s,i)=>'<li class="'+(idx>=0&&i<=idx?'done':'')+'">'+s[1]+'</li>').join('')+'</ol>';
  const items=(o.items||[]).map(i=>'<div class="cline"><img src="'+esc(safeUrl(i.image_url))+'" alt=""><div class="cmid"><b>'+esc(i.name)+'</b><span>'+money(i.unit_price)+' × '+i.qty+'</span></div><div class="cend"><b>'+money(i.line_total)+'</b></div></div>').join('');
  const pay=o.pay?payBlock(o):'';
  main.innerHTML='<div class="wrap narrow">'
    +((isNew||(tag==='paid'&&o.paid))?'<div class="placed"><b>Thank you, '+esc(o.name)+'!</b> '+(o.paid?'Payment received. ':'')+'Your order is placed. Save this page to check on it later.</div>':'')
    +(tag==='failed'&&!o.paid&&o.status==='awaiting_payment'?'<div class="paybox"><b>Payment did not go through.</b><p>No money was taken'+(o.ccav_fail_reason?' ('+esc(o.ccav_fail_reason)+')':'')+'. You can try again below.</p></div>':'')
    +'<div class="box"><div class="ohead"><div><span class="muted">Order</span><h1>'+esc(o.order_no)+'</h1></div><span class="ostatus s-'+esc(o.status)+'">'+esc((STEPS.find(s=>s[0]===o.status)||[0,o.status.replace('_',' ')])[1])+'</span></div>'
    +'<p class="otext">'+esc(STATUS_TEXT[o.status]||'')+(o.cancel_reason?' '+esc(o.cancel_reason):'')+'</p>'
    +track
    +(o.tracking_no?'<p class="otrack">Courier: <b>'+esc(o.courier||'')+'</b> · Tracking no. <b>'+esc(o.tracking_no)+'</b></p>':'')
    +pay
    +'<h2>Items</h2>'+items
    +'<div class="sum"><div><span>Items</span><span>'+money(o.subtotal)+'</span></div>'
    +(o.discount?'<div><span>Discount</span><span>−'+money(o.discount)+'</span></div>':'')
    +'<div><span>Delivery</span><span>'+(o.delivery_fee?money(o.delivery_fee):'Free')+'</span></div>'
    +'<div class="tot"><span>'+(o.payment_method==='cod'&&o.status!=='cancelled'&&o.status!=='delivered'?'Pay on delivery':'Total')+'</span><span>'+money(o.total)+'</span></div></div>'
    +'<h2>Delivering to</h2><p>'+esc(o.name)+' · mobile ending '+esc(o.phone_last4)+'<br>'+esc(o.place)+'</p>'
    +'<a class="btn ghost wide" href="https://wa.me/'+WA+'?text='+encodeURIComponent('Hi, I need help with my order '+o.order_no)+'">Help with this order on WhatsApp</a>'
    +'</div><a class="back" href="#">← Keep shopping</a></div>';
  const pb=document.getElementById('paynow');
  if(pb) pb.onclick=async()=>{ const er=document.getElementById('payerr'); pb.disabled=true; pb.textContent='Opening secure payment…';
    try{ await startPay(token); }catch(ex){ er.textContent=ex.message; er.hidden=false; pb.disabled=false; pb.textContent='Pay '+money(o.total)+' now'; } };
  const f=document.getElementById('payf');
  if(f) f.onsubmit=async e=>{
    e.preventDefault(); const ref=document.getElementById('upiref').value.trim(), er=document.getElementById('payerr');
    try{ await rpc('web_submit_shop_payment',{p_token:token,p_ref:ref}); orderPage(token,false); }
    catch(ex){ er.textContent=ex.message; er.hidden=false; }
  };
}

function payBlock(o){
  const p=o.pay;
  if(o.status==='payment_review') return '<div class="paybox"><b>Payment reference received: '+esc(o.upi_ref||'')+'</b><p>We will confirm your order as soon as we see the money.</p></div>';
  if(o.payment_method==='ccavenue'){
    let by2=''; try{by2=new Date(p.pay_by).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){}
    if(!p.online) return '<div class="paybox"><p>Online payment is not open right now. Please WhatsApp us about this order.</p></div>';
    return '<div class="paybox"><b>Pay '+money(o.total)+' online'+(by2?' before '+esc(by2):'')+'</b><p>UPI, card or net banking. If not paid in time, the order is cancelled.</p>'
      +'<p class="err" id="payerr" hidden></p><button class="btn wide" id="paynow" type="button">Pay '+money(o.total)+' now</button></div>';
  }
  if(!p.upi_id) return '<div class="paybox"><p>Online payment is not open right now. Please WhatsApp us about this order.</p></div>';
  const link='upi://pay?pa='+encodeURIComponent(p.upi_id)+'&pn='+encodeURIComponent(p.payee_name)+'&am='+o.total+'&cu=INR&tn='+encodeURIComponent(o.order_no);
  let by=''; try{by=new Date(p.pay_by).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){}
  return '<div class="paybox"><b>Pay '+money(o.total)+' by UPI'+(by?' before '+esc(by):'')+'</b>'
    +'<p>UPI ID: <b>'+esc(p.upi_id)+'</b> ('+esc(p.payee_name)+')</p>'
    +'<a class="btn wide" href="'+esc(link)+'">Pay with a UPI app</a>'
    +'<form id="payf" class="payf"><label class="fld"><span>After paying, type the 12-digit UPI reference number</span><input id="upiref" inputmode="numeric" maxlength="30"></label>'
    +'<p class="err" id="payerr" hidden></p><button class="btn ghost wide" type="submit">I have paid</button></form></div>';
}

function myOrdersPage(){
  document.title='My orders — Rooster Club Shop';
  const list=store.get(ORDERS_KEY,[]);
  main.innerHTML='<div class="wrap narrow"><h1 class="ptitle">My orders</h1><div class="box">'
    +(list.length?list.map(x=>'<a class="olink" href="#o/'+esc(x.token)+'"><b>'+esc(x.order_no)+'</b><span>'+new Date(x.at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+'</span></a>').join('')
      :'<p class="muted">Orders you place on this phone or computer show here.</p>')
    +'</div><p class="fine">Ordered on another device? Open the link from that device, or WhatsApp us your order number.</p><a class="back" href="#">← Keep shopping</a></div>';
}

/* ---------- router ---------- */
async function route(){
  if(HOME_CLEANUP){HOME_CLEANUP();HOME_CLEANUP=null;}
  const h=decodeURIComponent(location.hash.slice(1));
  window.scrollTo(0,0);
  document.getElementById('navlinks').classList.remove('open');
  try{
    let m;
    if((m=h.match(/^o\/([0-9a-f-]{36})(?:\/(new|paid|failed))?$/))){ paintCartCount(); return orderPage(m[1],m[2]||''); }
    if(h==='orders'){ paintCartCount(); return myOrdersPage(); }
    await loadProducts();
    if((m=h.match(/^p\/([0-9a-f-]{36})$/))) productPage(m[1]);
    else if((m=h.match(/^c\/([a-z0-9-]+)$/))) soonPage(m[1]);
    else if(h==='cart') cartPage();
    else if(h==='checkout') checkoutPage(false);
    else if(h==='checkout/tee') checkoutPage(true);
    else if(catOfSlug(h)) listPage(catOfSlug(h));
    // old in-page links (#sec-apparel, #sec-fits, #sec-feed …) still work: they open the matching page
    else if((m=h.match(/^sec-([a-z_]+)$/))){ const c=m[1]==='fits'?'apparel':m[1]; listPage(secOf(c).title!=='Shop'?c:'home'); if(m[1]==='fits'){const t=document.getElementById('sec-fits'); if(t) setTimeout(()=>t.scrollIntoView(),0);} }
    else listPage('home');
  }catch(e){
    main.innerHTML='<div class="wrap narrow"><div class="box center"><h1>The shop could not load</h1><p class="muted">Check your internet and try again.</p><button class="btn" onclick="location.reload()">Try again</button></div></div>';
  }
  paintCartCount();
}
window.addEventListener('hashchange',route);
route();
})();
