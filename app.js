
const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' сом';
const get = key => JSON.parse(localStorage.getItem(key) || '[]');
const put = (key,val) => localStorage.setItem(key, JSON.stringify(val));
function updateBadges(){
  const cart=get('atelier_cart'), fav=get('atelier_fav');
  const count=cart.reduce((s,x)=>s+x.qty,0);
  document.querySelectorAll('[data-cart-count]').forEach(x=>x.textContent=count);
  document.querySelectorAll('[data-fav-count]').forEach(x=>x.textContent=fav.length);
}
function toast(msg){
  let t=document.querySelector('.toast');
  if(!t){t=document.createElement('div');t.className='toast';document.body.append(t);}
  t.textContent=msg;t.classList.add('show');clearTimeout(window.toastTimer);
  window.toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}
function addToCart(id,size){
  const cart=get('atelier_cart'); const found=cart.find(x=>x.id===id && x.size===size);
  if(found) found.qty++; else cart.push({id,size,qty:1});
  put('atelier_cart',cart);updateBadges();toast('✓ Добавлено в корзину');
}
function toggleFav(id){
  let fav=get('atelier_fav');
  fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];
  put('atelier_fav',fav);updateBadges();toast(fav.includes(id)?'♥ Добавлено в избранное':'Удалено из избранного');
}
function productCard(p){
  const fav=get('atelier_fav').includes(p.id);
  return `<article class="product-card reveal">
    <a class="product-photo" href="product.html?id=${p.id}"><img loading="lazy" src="${p.image}" alt="${p.name}"><span class="product-tag">NEW</span></a>
    <button class="heart ${fav?'active':''}" onclick="toggleFav(${p.id});this.classList.toggle('active')">♥</button>
    <div class="product-info"><div class="muted">${p.gender} · ${p.category}</div>
    <a class="product-name" href="product.html?id=${p.id}">${p.name}</a>
    <b>${money(p.price)}</b>
    <button class="add-btn" onclick="addToCart(${p.id},'M')">В корзину <span>＋</span></button></div>
  </article>`;
}
function renderGrid(list,el){
  if(!el)return;
  el.innerHTML=list.map(productCard).join('') || '<p class="empty">Ничего не найдено</p>';
  observeReveal();
}
function observeReveal(){
  const nodes=document.querySelectorAll('.reveal:not(.seen)');
  if(!('IntersectionObserver' in window)){nodes.forEach(n=>n.classList.add('seen'));return;}
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);}
  }),{threshold:.08});
  nodes.forEach(n=>io.observe(n));
}
document.addEventListener('DOMContentLoaded',()=>{
  updateBadges();observeReveal();
  document.querySelectorAll('[data-menu-toggle]').forEach(b=>b.addEventListener('click',()=>document.querySelector('.mobile-nav')?.classList.toggle('open')));
});
