// ==UserScript==
// @name         Жалобы в кабинет прокуратуры Mirror
// @namespace    mirror-prokuratura
// @version      1.1
// @description  Кнопка на форуме: переносит жалобы в кабинет прокуратуры. Работает только по нажатию.
// @match        https://forum.gta5rp.com/forums/*2190*
// @match        https://forum.gta5rp.com/threads/*
// @grant        none
// @noframes
// ==/UserScript==
(() => {
  const TO = 'https://mirror-prokuratura.github.io/cabinet/';
  function grab(to) { // выполняется на странице форума
  const P = async u => new DOMParser().parseFromString(await (await fetch(u)).text(), 'text/html');
  const txt = w => { w.querySelectorAll('script').forEach(x => x.remove()); return w.innerText || w.textContent; };
  const one = (d, u) => {
    const ps = [...d.querySelectorAll('article.message--post')], p = ps[0], w = p && p.querySelector('.message-body .bbWrapper, .bbWrapper'); if (!w) return null;
    const h = d.querySelector('.p-title-value').cloneNode(true); h.querySelectorAll('.label,.labelLink,.label-append').forEach(x => x.remove());
    // что прокуратура уже ответила в теме
    let s = 'new', by = '', at = 0;
    for (const r of ps.slice(1)) { if (r.dataset.author === p.dataset.author) continue; const t = txt(r.querySelector('.bbWrapper')).replace(/\s+/g, ' '), done = /отказать|отказано|обращение (?:было )?рассмотрено|установил[аио]?|виновн/i.test(t), work = /принят[ао]? (?:в работу|к рассмотрению|к производству)/i.test(t); if (done || work) { s = done ? 'done' : s === 'done' ? s : 'work'; by = r.dataset.author; at = +new Date(r.querySelector('time').getAttribute('datetime')); } }
    return { t: h.textContent.trim(), u, d: +new Date(p.querySelector('time').getAttribute('datetime')), x: txt(w), l: [...w.querySelectorAll('a[href]')].map(a => a.href).slice(0, 8), s, by, at };
  };
  (async () => {
    if (location.host !== 'forum.gta5rp.com') return alert('Нажимай эту закладку на форуме GTA5RP.');
    const win = window.open('about:blank'); if (!win) return alert('Браузер запретил новую вкладку. Разреши всплывающие окна для форума и нажми ещё раз.');
    win.document.title = 'Собираю жалобы'; win.document.body.textContent = 'Собираю жалобы с форума…';
    try {
      let r = [];
      if (/\/threads\//.test(location.pathname)) r = [one(document.cloneNode(true), location.href.split(/[?#]/)[0].replace(/(\.\d+)\/.*/, '$1/'))];
      else { const a = [...document.querySelectorAll('.structItem--thread')].filter(s => { const l = s.querySelector('.structItem-title .label'); return (!l || /рассмотрении/i.test(l.textContent)) && !s.closest('.structItemContainer-group--sticky'); }).map(s => [...s.querySelectorAll('.structItem-title a')].pop()).filter(a => a && /CP\s?\d+/i.test(a.textContent)).slice(0, 15); for (const x of a) r.push(one(await P(x.href), x.href)); }
      r = r.filter(Boolean).map(o => ({ ...o, x: o.s === 'done' ? '' : o.x.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').slice(0, 8000) }));
      if (!r.length) { win.close(); return alert('Открытых жалоб здесь нет.'); }
      win.location.href = to + '#add=' + encodeURIComponent(JSON.stringify(r));
    } catch (e) { win.close(); alert('Форум не отдал темы. Обнови страницу и попробуй ещё раз.'); }
  })();
}
  const one = /\/threads\//.test(location.pathname);
  if (one && !/CP\s?\d+/i.test(document.querySelector('.p-title-value')?.textContent || '')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = one ? 'Эту жалобу в кабинет' : 'Собрать жалобы';
  b.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:9999;padding:14px 22px;border:0;border-radius:6px;background:#f3c044;color:#2a1c00;font:700 16px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 28px #0007';
  b.onclick = () => { b.textContent = 'Собираю…'; grab(TO); setTimeout(() => b.textContent = one ? 'Эту жалобу в кабинет' : 'Собрать жалобы', 6000); };
  document.body.append(b);
})();
