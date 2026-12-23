// Гостевая версия каталога: приветствие, один вопрос и анонимный счётчик. Работает только по ссылке ?g=<источник>.
(() => {
  const src = window.__guest;
  if (!src) return;
  const API = 'https://nashi-reality-stats.elenburtseva.workers.dev/e';
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let id = get('g.id');
  if (!id) { id = crypto.randomUUID(); set('g.id', id); }
  const send = (t, x = '') => {
    if (get('g.off')) return;
    fetch(API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ v: id, s: src, t, x: String(x).slice(0, 300) }) }).catch(() => {});
  };
  document.querySelector('link[rel=manifest]')?.remove(); // установленное приложение открывалось бы без ?g= и с личными разделами
  document.querySelector('header.top h1').textContent = 'Приключения для взрослых';
  document.querySelector('.brand > p').textContent = 'Забеги, экспедиции, лагеря, выживание и реалити, куда можно записаться самому. Больше 100 вариантов с датами, ценами и ссылкой на заявку.';
  document.querySelector('.tabs').insertAdjacentHTML('afterend', `<div class="gbox"><form id="g-form">
    <label for="g-q">Какое приключение вы искали и не нашли?</label>
    <div class="ln"><input id="g-q" maxlength="300" autocomplete="off" placeholder="Например: поход на 3 дня для новичков рядом с Бангкоком"><button class="appbtn" type="submit">Отправить</button></div>
    <small>Не пишите здесь имя и контакты. Считаем посещения и переходы к заявкам по случайному номеру, без имён и почты. Даты и цены уточняйте у организатора. <button type="button" id="g-off">Не считать меня</button></small></form></div>`);
  const form = document.getElementById('g-form'), off = document.getElementById('g-off');
  form.onsubmit = e => { e.preventDefault(); const i = form.querySelector('input'), v = i.value.trim(); if (!v) return i.focus(); send('answer', v); form.querySelector('.ln').textContent = get('g.off') ? 'Счётчик выключен, ответ не отправлен.' : 'Спасибо, это помогает.'; };
  const paint = () => { off.textContent = get('g.off') ? 'Счётчик выключен. Включить' : 'Не считать меня'; };
  off.onclick = () => { set('g.off', get('g.off') ? '' : '1'); paint(); };
  paint();
  addEventListener('click', e => {
    const card = e.target.closest('.card'), ev = card ? card.id.replace(/^ev-/, '') : '';
    if (e.target.closest('a.go')) send('apply', ev);
    else if (e.target.closest('.card .play')) send('video', ev);
    else { const f = e.target.closest('.card .fav'); if (f && f.getAttribute('aria-pressed') === 'false') send('like', ev); }
  }, true);
  send('open');
})();
