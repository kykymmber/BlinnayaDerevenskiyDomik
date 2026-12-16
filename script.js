// Меню: [название, цена (0 = «Уточнить»), эмодзи, описание]
const MENU = [
  {id:'bliny', t:'Блины', e:'🥞', u:'/ 2 шт.', i:[
    ['Илья Муромец',300,'🥞','Фирменный блин'],
    ['Алёша Попович',260,'🥞','Фирменный блин'],
    ['Блин с шампиньонами и сыром',260,'🍄','Сытная начинка'],
    ['Большой мясной блин',340,'🥩','С мясной начинкой'],
    ['Блин с красной икрой',500,'🔴','С красной икрой'],
    ['Блин с лососем, сливочным сыром и зеленью',490,'🐟','Нежная начинка'],
    ['Блин с бананом и шоколадом',250,'🍌','Сладкий блин'],
    ['Клубника со сливками',280,'🍓','Сладкая начинка'],
    ['Блин со сгущёнкой',170,'🥞','Со сгущённым молоком'],
    ['Зимняя вишня',280,'🍒','С вишнёвой начинкой'],
    ['Блин с яблоками в карамели',280,'🍏','Сладкая начинка'],
    ['Блин с шоколадом',250,'🍫','Сладкий блин'],
    ['Блин с ветчиной и сыром',230,'🧀','Сытный блин'],
    ['Блин со сливочным творожком и изюмом',230,'🫐','Сладкая начинка'],
    ['Блин с джемом',280,'🌭','Сладкий блин'],
    ['Блин с маслом',140,'🧈','Классический'],
    ['Блин со сметаной',170,'🥛','Классический']]},
  {id:'winter', t:'Зимнее меню с 1 октября', s:'Зимнее меню', e:'❄️', i:[
    ['Золотистая курочка',310,'🍗'],['Рулетик куриный',330,'🍗'],
    ['Котлета «Деревенская»',350,'🍖'],['Керзесь - Сивель',440,'🍖'],
    ['Свинина по-барски',400,'🥩'],
    ['Жаркое по-деревенски',280,'🍲'],
    ['Вареники с картофелем',200,'🥟','Домашние вареники'],
    ['Вареники с вишней',250,'🍒','Сладкие вареники']]},
  {id:'sal', t:'Салаты и супы', e:'🥗', i:[
    ['Салат из свежей капусты',100,'🥬'],['Салат из свежих помидоров',130,'🍅'],
    ['Салат «Цезарь» с курицей',240,'🥗'],['Борщ',320,'🍲']]},
  {id:'side', t:'Гарниры', e:'🍟', i:[
    ['Картофельное пюре',100,'🥔'],['Картофель фри',130,'🍟'],
    ['Чикен наггетс',190,'🍗'],['Шашлык из свинины',240,'🍢'],
    ['Соусы',40,'🥫'],['Пельмени',300,'🥟']]}
  ];

// Напитки: цены пока «Уточнить» (0), впишите свои
MENU.push({id:'drinks', t:'Напитки', e:'🥤', i:[
  ['Чай на травах, чёрный',50,'🫖'],
  ['Чай на травах, зелёный',50,'🍵'],
  ['Морс',80,'🫐'],
  ['Лимонад «Добрый»',150,'🍋'],
  ['Палпи',150,'🍊'],
  ['Молочные коктейли',220,'🥛'],
  ['Сок «Добрый»',70,'🧃']]});

const $ = id => document.getElementById(id);
const ADDRESS = 'Саранск, Первомайская улица, 7';
const money = n => n.toLocaleString('ru-RU') + ' ₽';
let lock = 0;
const cart = {};

function renderMenu() {
  const term = $('q').value.trim().toLowerCase();
  const shown = new Set();
  let html = '';
  MENU.forEach(c => {
    const cards = c.i.map((x, n) => ({x, n})).filter(o => o.x[0].toLowerCase().includes(term)).map(({x, n}) =>
      `<article class="card"><div class="pic">${x[2]}</div><div class="info"><h4>${x[0]}</h4>` +
      (x[3] ? `<p>${x[3]}</p>` : '') +
      `<div class="row"><b>${x[1] ? money(x[1]) : 'Уточнить'}${x[1] && c.u ? `<small>${c.u}</small>` : ''}</b>` +
      `<button class="add" data-k="${c.id}:${n}" aria-label="Добавить: ${x[0]}">+</button></div></div></article>`);
    if (!cards.length) return;
    shown.add(c.id);
    html += `<h3 class="cat" id="cat-${c.id}">${c.e} ${c.t}</h3><div class="grid">${cards.join('')}</div>`;
  });
  $('out').innerHTML = html;
  $('empty').hidden = !!html;
  document.querySelectorAll('#chips button').forEach(b => b.hidden = !shown.has(b.dataset.c));
  updateOffsets();
  spy();
}

function renderChips() {
  $('chips').innerHTML = MENU.map(c => `<button data-c="${c.id}">${c.s || c.t}</button>`).join('');
}

// высота шапки и липких кнопок нужна, чтобы заголовки не прятались под ними
function updateOffsets() {
  const hh = document.querySelector('.top').offsetHeight;
  const st = document.documentElement.style;
  st.setProperty('--hh', hh + 'px');
  st.setProperty('--off', (hh + $('chips').offsetHeight + 10) + 'px');
}

// какая категория сейчас на экране: ту кнопку и подсвечиваем
function spy() {
  if (Date.now() < lock) return;
  const heads = [...document.querySelectorAll('h3.cat')];
  if (!heads.length) return;
  const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--off')) || 130) + 30;
  let cur = heads[0];
  heads.forEach(h => { if (h.getBoundingClientRect().top <= line) cur = h; });
  const id = cur.id.slice(4), bar = $('chips');
  document.querySelectorAll('#chips button').forEach(b => {
    const on = b.dataset.c === id;
    if (on && !b.classList.contains('on')) {
      bar.scrollTo({left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'smooth'});
    }
    b.classList.toggle('on', on);
  });
}
let tick = false;
addEventListener('scroll', () => {
  if (tick) return;
  tick = true;
  requestAnimationFrame(() => { tick = false; spy(); });
}, {passive: true});
addEventListener('resize', updateOffsets);

$('chips').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  document.getElementById('cat-' + b.dataset.c).scrollIntoView({behavior: 'smooth', block: 'start'});
  document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x === b));
  lock = Date.now() + 900;
  setTimeout(spy, 950);
});
$('q').addEventListener('input', renderMenu);

// ----- корзина и оформление заказа -----
const sheet = $('sheet'), form = $('formView');
const count = () => Object.values(cart).reduce((s, l) => s + l.qty, 0);
const total = () => Object.values(cart).reduce((s, l) => s + l.price * l.qty, 0);
const showView = v => ['cartView', 'formView', 'doneView'].forEach(id => $(id).hidden = id !== v);

function badge(pulse) {
  $('cart-count').textContent = count();
  if (!pulse) return;
  const c = $('cart');
  c.classList.remove('pulse');
  void c.offsetWidth;
  c.classList.add('pulse');
}

function renderCart() {
  const lines = Object.entries(cart);
  $('toForm').hidden = $('cartTotal').hidden = !lines.length;
  if (!lines.length) {
    $('cartList').innerHTML = '<p class="empty-cart">Корзина пока пуста. Добавьте блюда из меню.</p>';
    return;
  }
  $('cartList').innerHTML = lines.map(([k, l]) =>
    `<div class="line"><div><b>${l.name}</b><small>${l.price ? money(l.price) + ' ' + l.unit : 'Цену уточним по телефону'}</small></div>` +
    `<div class="qty"><button type="button" data-q="-1" data-k="${k}" aria-label="Меньше">−</button><span>${l.qty}</span>` +
    `<button type="button" data-q="1" data-k="${k}" aria-label="Больше">+</button></div></div>`).join('');
  $('cartTotal').innerHTML = `<span>Итого</span><b>${money(total())}</b>` +
    (lines.some(([, l]) => !l.price) ? '<small>Цена части блюд уточняется и в сумму не входит</small>' : '');
}

$('out').addEventListener('click', e => {
  const b = e.target.closest('.add');
  if (!b) return;
  const [id, n] = b.dataset.k.split(':');
  const c = MENU.find(m => m.id === id), x = c.i[+n];
  (cart[b.dataset.k] ||= {name: x[0], price: x[1], unit: c.u || '', qty: 0}).qty++;
  badge(true);
});
$('cartList').addEventListener('click', e => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  const l = cart[b.dataset.k];
  l.qty += +b.dataset.q;
  if (l.qty <= 0) delete cart[b.dataset.k];
  badge();
  renderCart();
});
$('cart').addEventListener('click', () => { renderCart(); showView('cartView'); sheet.showModal(); });
$('toForm').addEventListener('click', () => showView('formView'));
$('back').addEventListener('click', () => showView('cartView'));
sheet.addEventListener('click', e => {
  if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
});
sheet.addEventListener('close', () => {
  if ($('doneView').hidden) return;       // заказ оформлен: очищаем корзину и форму
  Object.keys(cart).forEach(k => delete cart[k]);
  form.reset();
  $('streetRow').hidden = true;
  badge();
});
form.addEventListener('change', () => {
  const delivery = form.way.value === 'Доставка';
  $('streetRow').hidden = !delivery;
  form.street.required = delivery;
});
form.phone.addEventListener('input', () => form.phone.setCustomValidity(''));
form.addEventListener('submit', e => {
  e.preventDefault();
  if (form.phone.value.replace(/\D/g, '').length < 10) {
    form.phone.setCustomValidity('Введите номер полностью, например 8 999 123-45-67');
    form.phone.reportValidity();
    return;
  }
  $('doneInfo').textContent = `${form.fname.value.trim()}, спасибо! Получение: ${form.way.value.toLowerCase()}.`;
  $('doneList').innerHTML = Object.values(cart).map(l =>
    `<div class="line"><span>${l.name} × ${l.qty}</span></div>`).join('') +
    `<div class="total"><span>Итого</span><b>${money(total())}</b></div>`;
  showView('doneView');
});

// ----- карта (Яндекс) -----
$('map').src = 'https://yandex.ru/map-widget/v1/?z=16&text=' + encodeURIComponent(ADDRESS);
$('yaLink').href = 'https://yandex.ru/maps/?text=' + encodeURIComponent(ADDRESS);

// ----- подвал выезжает, когда страница долистана до конца -----
const foot = $('foot');
function checkFooter() {
  foot.classList.toggle('show', window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80);
}
addEventListener('scroll', checkFooter, {passive: true});
addEventListener('resize', checkFooter);

renderChips();
renderMenu();
checkFooter();
if (document.fonts) document.fonts.ready.then(updateOffsets);
