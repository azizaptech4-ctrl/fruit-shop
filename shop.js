// Product IDs are the keys used in local storage.
const products = [
  {name:'Golden Mango', image:'mango.webp', price:600, group:'Tropical', note:'Sweet, juicy and ready for your next lassi.'},
  {name:'Red Apple', image:'apple.webp', price:400, group:'Classics', note:'Crisp and sweet with a bright red skin.'},
  {name:'Watermelon', image:'watermelon.jpg', price:300, group:'Classics', note:'Chill before serving for a refreshing crunch.'},
  {name:'Fruit Box', image:'furit.webp', price:950, group:'Boxes', note:'A 2 kg mix of apples, mangoes and guavas.', unit:'2 kg box'},
  {name:'Pink Guava', image:'guava.png', price:250, group:'Tropical', note:'Fragrant pink flesh with a gentle tang.'}
];
const freeAt = 1500, deliveryFee = 150;
const $ = selector => document.querySelector(selector);
const money = n => 'Rs ' + n.toLocaleString('en-US');
const unit = p => p.unit || 'kg';
const paths = {
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
  heart:'M12 21 3 12C-3 4 7-2 12 6 17-2 27 4 21 12Z',
  bag:'M4 7h16l1 15H3ZM8 9V6a4 4 0 1 1 8 0v3',
  next:'M3 12h18m-7-7 7 7-7 7',
  prev:'M21 12H3m7-7-7 7 7 7',
  plus:'M4 12h16M12 4v16', close:'M6 6l12 12M18 6 6 18'
};
function icon(key) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
}
function read() {
  try { return JSON.parse(localStorage.getItem('fruit-shop-v1')) || {}; }
  catch { return {}; }
}
let {cart={}, saved=[], orders=[]} = read();
let slide=0, category='All fruit', coupon=false, quantity=1, timer;
const dialog=$('dialog');
function notify(message) {
  clearTimeout(timer);
  $('#toast').textContent=message;
  timer=setTimeout(()=>$('#toast').textContent='',2200);
}
function sync() {
  try { localStorage.setItem('fruit-shop-v1', JSON.stringify({cart,saved,orders})); }
  catch { notify('Storage unavailable. Changes last until refresh.'); }
  $('[data-act=cart]').innerHTML=icon('bag')+'<span class="cartText">Cart</span><span class="count">'+Object.values(cart).reduce((a,b)=>a+b,0)+'</span>';
  $('[data-act=cart]').setAttribute('aria-label','Cart, '+Object.values(cart).reduce((a,b)=>a+b,0)+' items');
  $('[data-act=saved]').setAttribute('aria-pressed', saved.length>0);
  document.querySelectorAll('.save').forEach(b=>b.setAttribute('aria-pressed',saved.includes(+b.dataset.id)));
}
function modal(title, content) {
  dialog.innerHTML='<div class="row"><h2 id="title">'+title+'</h2><button class="round" aria-label="Close" data-act="close">'+icon('close')+'</button></div>'+content;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('#title').tabIndex=-1;
  $('#title').focus();
}
function feature() {
  const p=products[slide];
  $('#feature').src='images/'+p.image;
  $('#feature').alt=p.name;
  $('h1').innerHTML=['Mango<br>season<span>.</span>','Apple<br>crunch<span>.</span>','Summer<br>slices<span>.</span>'][slide];
  $('#pitch').textContent=p.note+' '+money(p.price)+' / kg';
  $('.hero').classList.remove('enter');
  void $('.hero').offsetWidth;
  $('.hero').classList.add('enter');
  $('#featureBuy').innerHTML='Shop '+['mangoes','apples','watermelon'][slide]+icon('next');
  $('#featureBuy').dataset.act='view';
  $('#featureBuy').dataset.id=slide;
  $('#position').textContent='0'+(slide+1)+' / 03';
}
function card(id) {
  const p=products[id];
  return `<article>
    <button class="picture" data-act="view" data-id="${id}"><img src="images/${p.image}" alt="${p.name}"></button>
    <button class="round save" data-act="save" data-id="${id}" aria-label="Save ${p.name}" aria-pressed="${saved.includes(id)}">${icon('heart')}</button>
    <div class="row"><div><button class="name" data-act="view" data-id="${id}">${p.name}</button>
    <div><b>${money(p.price)}</b> <small>/ ${unit(p)}</small></div></div>
    <button class="round add" data-act="add" data-id="${id}" aria-label="Add ${p.name} to cart">${icon('plus')}</button></div>
  </article>`;
}
function render() {
  const sort=$('#sort').value;
  const ids=products.map((p,i)=>i).filter(i=>
    (category==='All fruit'||products[i].group===category) &&
    products[i].name.toLowerCase().includes($('#query').value.trim().toLowerCase()));
  ids.sort((a,b)=>sort==='az'?products[a].name.localeCompare(products[b].name):sort*(products[a].price-products[b].price));
  $('#grid').innerHTML=ids.map(card).join('')||'<div>No fruit found.<br><button class="link" data-act="reset">Show all fruit</button></div>';
  document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
}
function wishlist() {
  modal('Wishlist',saved.map(card).join('<br>')||'<p>Tap a heart to save a favourite here.</p>');
}
function step(id,n) {
  return `<div class="step"><button aria-label="Decrease quantity" data-act="minus" data-id="${id}" ${n===1?'disabled':''}>−</button>${n}<button aria-label="Increase quantity" data-act="plus" data-id="${id}" ${n===20?'disabled':''}>+</button></div>`;
}
function view(id) {
  const p=products[id];
  modal(p.name,`<img src="images/${p.image}" alt="${p.name}"><p>${p.note}</p>
    <div class="row"><b>${money(p.price)} / ${unit(p)}</b>${step(id,quantity)}</div>
    <button class="primary" data-act="basket" data-id="${id}">Add to cart · ${money(quantity*p.price)}</button>
    <button class="outline" data-act="buy" data-id="${id}">Buy now</button>
    <small>Buy now includes items already in your cart.</small>`);
}
function totals() {
  const subtotal=Object.keys(cart).reduce((sum,i)=>sum+products[i].price*cart[i],0);
  const discount=coupon?subtotal/10:0;
  const fee=subtotal>=freeAt?0:deliveryFee;
  return {subtotal,discount,fee,total:subtotal-discount+fee};
}
function summary() {
  const {subtotal,discount,fee,total}=totals();
  return `<div class="row">Subtotal <span>${money(subtotal)}</span></div>
    ${discount?'<div class="row">FRESH10 <span>− '+money(discount)+'</span></div>':''}
    <div class="row">Delivery <span>${fee?money(fee):'Free'}</span></div>
    <b class="row">Total <span>${money(total)}</span></b>`;
}
function basket() {
  if(!Object.keys(cart).length) {
    coupon=false;
    return modal('Your cart','<p>Your cart is empty.</p><a class="link" href="shop.html">Explore fresh picks</a>');
  }
  const {subtotal,fee}=totals();
  modal('Your cart',`<p>${fee?'Add '+money(freeAt-subtotal)+' for free delivery.':'You qualify for free delivery.'}</p>`+
    Object.keys(cart).map(id=>{
      const p=products[id];
      return `<div class="row line"><img src="images/${p.image}" alt=""><div class="grow"><b>${p.name}</b><br><small>${money(p.price)} / ${unit(p)}</small></div>
        ${step(id,cart[id])}<button class="link" data-act="remove" data-id="${id}">Remove</button><b>${money(p.price*cart[id])}</b></div>`;
    }).join('')+`<button class="link" data-act="coupon">${coupon?'Remove FRESH10':'Apply FRESH10 for 10% off'}</button>`+
    summary()+'<button class="primary" data-act="checkout">Checkout</button><button class="outline" data-act="close">Continue shopping</button>');
}
function checkout() {
  modal('Checkout',`<p>Demo only. Use sample details. No payment or delivery will be made.</p>
    <form><label>Full name<input required minlength="2" pattern=".*\\S.*" autocomplete="off"></label>
    <label>Mobile number<input type="tel" required pattern="03[0-9]{9}" placeholder="03XXXXXXXXX" autocomplete="off"></label>
    <label>Delivery address in Karachi<input required minlength="8" pattern=".*\\S.*" autocomplete="off"></label>
    <label>Delivery window<select><option>Tomorrow, 9 am – 1 pm</option><option>Tomorrow, 2 pm – 6 pm</option></select></label>
    <p>Cash on delivery · Demo</p>
    ${Object.keys(cart).map(i=>'<div>'+products[i].name+' × '+cart[i]+'</div>').join('')}
    <button type="button" class="link" data-act="cart">Edit cart</button>
    ${summary()}<button class="primary">Place demo order</button></form>`);
}
dialog.addEventListener('submit',event=>{
  event.preventDefault();
  const id=Date.now().toString().slice(-7);
  orders.unshift({id,total:totals().total,items:cart});
  orders=orders.slice(0,10);
  cart={}; coupon=false; sync();
  modal('Demo complete','<p>Order #'+id+' saved on this device. No order was sent.</p><button class="primary" data-act="history">View orders</button>');
});
function historyView() {
  modal('My orders',orders.length?orders.map(o=>'<p><b>Demo #'+o.id+' · '+money(o.total)+'</b><br>'+Object.keys(o.items).map(i=>products[i].name+' × '+o.items[i]).join(', ')+'</p>').join('')+'<button class="link" data-act="erase">Clear history</button>':'<p>No demo orders on this device yet.</p>');
}
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-act]');
  if(!b) return;
  const action=b.dataset.act, id=Number(b.dataset.id);
  switch(action) {
    case 'prev': case 'next':
      slide=(slide+(action==='prev'?2:1))%3; feature(); break;
    case 'search':
      if(!$('#shop')) { location.href='shop.html#search'; return; }
      category='All fruit'; render(); $('#lookup').hidden=false; $('#shop').scrollIntoView(); $('#query').focus(); break;
    case 'reset': case 'clear': case 'filter':
      category=action==='filter'?b.textContent:'All fruit';
      $('#query').value=''; $('#lookup').hidden=true; render(); break;
    case 'view': quantity=1; view(id); break;
    case 'saved': wishlist(); break;
    case 'save':
      saved=saved.includes(id)?saved.filter(i=>i!==id):[...saved,id];
      sync(); if(dialog.open) wishlist(); break;
    case 'add': case 'basket': case 'buy': {
      const n=(cart[id]||0)+(action==='add'?1:quantity);
      if(n>20) return modal('Quantity limit','<p>Maximum 20 units per fruit. Adjust your cart to continue.</p><button class="primary" data-act="cart">View cart</button>');
      cart[id]=n; sync();
      if(action==='buy') checkout();
      else if(action==='basket'||dialog.open) basket();
      else notify(products[id].name+' added to cart');
      break;
    }
    case 'plus': case 'minus': {
      const change=action==='plus'?1:-1;
      if(dialog.querySelector('[data-act=buy]')) {quantity+=change; view(id);}
      else {cart[id]+=change; sync(); basket();}
      break;
    }
    case 'remove': delete cart[id]; sync(); basket(); break;
    case 'coupon': coupon=!coupon; basket(); break;
    case 'cart': basket(); break;
    case 'close': dialog.close(); break;
    case 'checkout': checkout(); break;
    case 'erase': orders=[]; sync(); historyView(); break;
    case 'history': historyView(); break;
    case 'policy': modal('Delivery & privacy','<p>Demo delivery in Karachi costs Rs 150. Orders of Rs 1,500 or more before discounts qualify for free delivery.</p><p>This browser remembers your cart, wishlist and last 10 demo orders. Checkout contact details are neither saved by the shop nor sent to a server. Clear site data to remove everything.</p>'); break;
  }
});
for(const key of ['search','saved','prev','next']) {
  const button=$('[data-act='+key+']');
  if(button) button.innerHTML=icon(key==='saved'?'heart':key);
}
const page=location.pathname.split('/').pop();
document.querySelectorAll('nav a').forEach(a=>{
  if(a.getAttribute('href')===(page==='fruit.html'?'index.html':page||'index.html')) a.setAttribute('aria-current','page');
});
if($('#feature')) {
  feature();
  $('#grid').innerHTML=[0,1,4,2].map(card).join('');
}
if($('#shop')) {
  $('#filters').innerHTML=['All fruit','Tropical','Classics','Boxes'].map(g=>'<button data-act="filter">'+g+'</button>').join('');
  $('#query').oninput=render;
  $('#sort').onchange=render;
  render();
  if(location.hash==='#search') $('[data-act=search]').click();
}
sync();
