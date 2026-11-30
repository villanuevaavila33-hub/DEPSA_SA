/*
 * DEPSA · Analítica web (módulo compartido escritorio + móvil)
 *
 * - Registra vistas de pantalla y acciones clave en localStorage (solo en este navegador).
 * - Puede mezclar "datos de muestra" simulados para que el panel se vea vivo en la demo.
 * - Si defines window.DEPSA_ANALYTICS = { gaId: 'G-XXXXXXXXXX' } ANTES de cargar este archivo,
 *   también envía los mismos eventos a Google Analytics 4 (requiere internet).
 */
(function (w) {
  'use strict';

  const KEY = 'depsa-analytics-v1';
  const PREF = 'depsa-analytics-prefs';
  const MAX_EVENTS = 3000;
  const cfg = w.DEPSA_ANALYTICS || {};
  const pad = n => String(n).padStart(2, '0');
  const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('es-PE');

  let viewLabels = {};
  let sampleViews = [['inicio', 3], ['dashboard', 4], ['clientes', 3], ['productos', 3], ['pedidos', 4]];
  const EVENT_LABELS = {
    login: 'Inicio de sesión',
    pedido_creado: 'Pedido creado',
    pedido_eliminado: 'Pedido eliminado',
    compra_registrada: 'Compra registrada',
    registro_guardado: 'Registro guardado',
    registro_eliminado: 'Registro eliminado',
    exportar_excel: 'Exportación a Excel'
  };

  /* ---------- almacenamiento ---------- */
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-MAX_EVENTS))); } catch { /* sin almacenamiento */ } };
  const prefs = () => { try { return Object.assign({ days: 14, sample: true }, JSON.parse(localStorage.getItem(PREF))); } catch { return { days: 14, sample: true }; } };
  const setPrefs = p => { try { localStorage.setItem(PREF, JSON.stringify(Object.assign(prefs(), p))); } catch { /* nada */ } };

  let sid;
  try { sid = sessionStorage.getItem('depsa-sid'); if (!sid) { sid = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('depsa-sid', sid); } } catch { sid = 'anon'; }

  const device = () => {
    const ua = navigator.userAgent || '', width = w.innerWidth || 1024;
    if (/iPad|Tablet/i.test(ua) || (width >= 600 && width < 1024)) return 'tableta';
    if (/Mobi|Android|iPhone/i.test(ua) || width < 600) return 'movil';
    return 'escritorio';
  };

  /* ---------- Google Analytics 4 (opcional) ---------- */
  const gaOn = /^G-[A-Z0-9]{4,}$/.test(cfg.gaId || '');
  if (gaOn) {
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date());
    w.gtag('config', cfg.gaId, { send_page_view: false });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.gaId);
    document.head.appendChild(s);
  }

  function record(n, v, extra) {
    const a = load();
    a.push(Object.assign({ t: Date.now(), s: sid, n, v: v || '', d: device() }, extra ? { x: extra } : {}));
    save(a);
  }
  function page(view) {
    record('page_view', view);
    if (gaOn) w.gtag('event', 'page_view', { page_title: viewLabels[view] || view, page_location: location.href, page_path: '/' + view });
  }
  function event(name, params) {
    record(name, '', params && JSON.stringify(params).slice(0, 80));
    if (gaOn) w.gtag('event', name, params || {});
  }

  /* ---------- datos de muestra (deterministas) ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const mk = () => ({ pv: 0, ses: 0, dur: 0, orders: 0, exports: 0, dev: { movil: 0, escritorio: 0, tableta: 0 }, views: {}, events: {} });

  function addSample(acc, date) {
    const r = rng(date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate());
    const wk = [0.72, 1, 1.06, 1.1, 1.12, 0.96, 0.7][date.getDay()];
    const ses = Math.round((28 + r() * 16) * wk);
    const pv = Math.round(ses * (1.55 + r() * 0.6));
    acc.ses += ses; acc.pv += pv;
    acc.dur += ses * (95 + r() * 70);
    const orders = Math.round(ses * (0.03 + r() * 0.035));
    const exports_ = Math.round(ses * (0.05 + r() * 0.06));
    acc.orders += orders; acc.exports += exports_;
    const m = 0.58 + r() * 0.1, t = 0.06 + r() * 0.04;
    const dm = Math.round(ses * m), dt = Math.round(ses * t);
    acc.dev.movil += dm; acc.dev.tableta += dt; acc.dev.escritorio += Math.max(0, ses - dm - dt);
    const wsum = sampleViews.reduce((s, x) => s + x[1], 0);
    sampleViews.forEach(([id, wt]) => { acc.views[id] = (acc.views[id] || 0) + Math.round(pv * wt / wsum * (0.85 + r() * 0.3)); });
    acc.events.pedido_creado = (acc.events.pedido_creado || 0) + orders;
    acc.events.exportar_excel = (acc.events.exportar_excel || 0) + exports_;
    acc.events.login = (acc.events.login || 0) + Math.round(ses * 0.9);
    acc.events.registro_guardado = (acc.events.registro_guardado || 0) + Math.round(ses * (0.25 + r() * 0.2));
    acc.events.compra_registrada = (acc.events.compra_registrada || 0) + Math.round(ses * (0.04 + r() * 0.05));
  }

  /* ---------- reporte ---------- */
  function report(days, withSample) {
    const end = new Date(); end.setHours(0, 0, 0, 0);
    const map = {}, order = [];
    for (let i = days * 2 - 1; i >= 0; i--) {
      const d = new Date(end); d.setDate(d.getDate() - i);
      const k = dkey(d); map[k] = mk(); order.push({ k, d });
      if (withSample) addSample(map[k], d);
    }
    const events = load();
    const bySession = {};
    events.forEach(e => { (bySession[e.s] = bySession[e.s] || []).push(e); });
    Object.values(bySession).forEach(list => {
      list.sort((a, b) => a.t - b.t);
      const first = list[0], k0 = dkey(new Date(first.t));
      const day = map[k0];
      if (day) {
        day.ses++;
        day.dur += (list[list.length - 1].t - first.t) / 1000;
        day.dev[first.d] = (day.dev[first.d] || 0) + 1;
        if (list.some(e => e.n === 'pedido_creado')) day.orders++;
      }
    });
    events.forEach(e => {
      const day = map[dkey(new Date(e.t))]; if (!day) return;
      if (e.n === 'page_view') { day.pv++; day.views[e.v] = (day.views[e.v] || 0) + 1; }
      else {
        day.events[e.n] = (day.events[e.n] || 0) + 1;
        if (e.n === 'exportar_excel') day.exports++;
      }
    });
    const cur = order.slice(days).map(o => ({ ...map[o.k], k: o.k, d: o.d }));
    const prev = order.slice(0, days).map(o => map[o.k]);
    const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
    const kp = arr => {
      const ses = sum(arr, x => x.ses), pv = sum(arr, x => x.pv);
      return {
        pv, ses,
        pps: ses ? pv / ses : 0,
        dur: ses ? sum(arr, x => x.dur) / ses : 0,
        conv: ses ? Math.min(100, sum(arr, x => x.orders) / ses * 100) : 0,
        exports: sum(arr, x => x.exports)
      };
    };
    const k = kp(cur), p = kp(prev);
    const delta = (a, b) => (b > 0 ? ((a - b) / b) * 100 : null);
    const dev = { movil: 0, escritorio: 0, tableta: 0 };
    const views = {}, evs = {};
    cur.forEach(x => {
      Object.keys(dev).forEach(n => dev[n] += x.dev[n] || 0);
      Object.entries(x.views).forEach(([n, c]) => views[n] = (views[n] || 0) + c);
      Object.entries(x.events).forEach(([n, c]) => evs[n] = (evs[n] || 0) + c);
    });
    return {
      days, cur, kpi: k, prev: p,
      delta: { pv: delta(k.pv, p.pv), ses: delta(k.ses, p.ses), pps: delta(k.pps, p.pps), dur: delta(k.dur, p.dur), conv: delta(k.conv, p.conv), exports: delta(k.exports, p.exports) },
      dev, views: Object.entries(views).sort((a, b) => b[1] - a[1]),
      events: Object.entries(evs).sort((a, b) => b[1] - a[1]),
      realEvents: events.length
    };
  }

  /* ---------- utilidades de formato ---------- */
  const fmtDur = s => { s = Math.round(s); return Math.floor(s / 60) + ' min ' + pad(s % 60) + ' s'; };
  const fmtDelta = d => d == null ? { cls: 'flat', txt: 'Sin periodo anterior', ic: 'dash' } :
    { cls: d >= 0.5 ? 'up' : d <= -0.5 ? 'down' : 'flat', txt: (d >= 0 ? '+' : '') + d.toFixed(1) + ' % vs. periodo anterior', ic: d >= 0.5 ? 'arrow-up-short' : d <= -0.5 ? 'arrow-down-short' : 'dash' };
  const viewLabel = id => viewLabels[id] || id;
  const eventLabel = id => EVENT_LABELS[id] || id;

  /* ---------- gráficos SVG ---------- */
  function niceMax(v) { if (v <= 10) return 10; const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p * 2) / 2 * p; }

  function lineChart(rep) {
    const W = 640, H = 280, L = 44, R = 14, T = 16, B = 34;
    const pv = rep.cur.map(x => x.pv), se = rep.cur.map(x => x.ses);
    const max = niceMax(Math.max(1, ...pv));
    const n = rep.cur.length, step = n > 1 ? (W - L - R) / (n - 1) : 0;
    const X = i => L + i * step, Y = v => T + (H - T - B) * (1 - v / max);
    const path = a => a.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
    const area = a => path(a) + ` L${X(n - 1).toFixed(1)} ${H - B} L${X(0).toFixed(1)} ${H - B} Z`;
    let grid = '';
    for (let i = 0; i <= 5; i++) {
      const v = max / 5 * i, y = Y(v);
      grid += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" class="an-grid"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" class="an-ax">${Math.round(v)}</text>`;
    }
    const every = n > 20 ? 4 : n > 10 ? 2 : 1;
    const xl = rep.cur.map((x, i) => (i % every === 0 || i === n - 1) ? `<text x="${X(i)}" y="${H - 10}" text-anchor="middle" class="an-ax">${pad(x.d.getDate())}/${pad(x.d.getMonth() + 1)}</text>` : '').join('');
    const dots = rep.cur.map((x, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(x.pv).toFixed(1)}" r="${n > 20 ? 2.2 : 3.4}" class="an-dot-pv"><title>${pad(x.d.getDate())}/${pad(x.d.getMonth() + 1)}: ${x.pv} vistas · ${x.ses} sesiones</title></circle>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="an-svg" role="img" aria-label="Vistas de pantalla y sesiones por día, últimos ${rep.days} días">
      <defs><linearGradient id="anG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1673c9" stop-opacity=".30"/><stop offset="1" stop-color="#1673c9" stop-opacity=".02"/></linearGradient></defs>
      ${grid}<path d="${area(pv)}" fill="url(#anG)"/><path d="${path(pv)}" class="an-line-pv"/><path d="${path(se)}" class="an-line-se"/>${dots}${xl}</svg>`;
  }

  function donut(rep) {
    const items = [['movil', 'Móvil', '#0b4d8b'], ['escritorio', 'Escritorio', '#6198D9'], ['tableta', 'Tableta', '#f2a900']];
    const total = items.reduce((s, x) => s + rep.dev[x[0]], 0) || 1;
    const R = 70, C = 2 * Math.PI * R; let off = 0;
    const segs = items.map(([id, , col]) => {
      const len = rep.dev[id] / total * C, s = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${col}" stroke-width="30" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 100 100)"/>`;
      off += len; return s;
    }).join('');
    const svg = `<svg viewBox="0 0 200 200" class="an-donut" role="img" aria-label="Sesiones por tipo de dispositivo">${segs}<text x="100" y="97" text-anchor="middle" class="an-d-n">${num(total)}</text><text x="100" y="116" text-anchor="middle" class="an-d-l">sesiones</text></svg>`;
    const legend = items.map(([id, l, col]) => `<li><span class="an-sw" style="background:${col}"></span>${l}<b>${num(rep.dev[id])}</b><em>${Math.round(rep.dev[id] / total * 100)} %</em></li>`).join('');
    return { svg, legend: `<ul class="an-legend">${legend}</ul>` };
  }

  /* ---------- CSV ---------- */
  function csv(rep) {
    const rows = [['Fecha', 'Vistas de pantalla', 'Sesiones', 'Tiempo medio (s)', 'Pedidos', 'Exportaciones']];
    rep.cur.forEach(x => rows.push([x.k, x.pv, x.ses, x.ses ? Math.round(x.dur / x.ses) : 0, x.orders, x.exports]));
    return '﻿' + rows.map(r => r.join(',')).join('\n');
  }
  function download(rep) {
    const blob = new Blob([csv(rep)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'analitica_depsa_' + rep.days + 'd.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function clearReal() { try { localStorage.removeItem(KEY); } catch { /* nada */ } }

  /* ---------- vista HTML completa (misma para escritorio y móvil) ---------- */
  function view(opts) {
    opts = opts || {};
    const p = prefs(), rep = report(p.days, p.sample), k = rep.kpi, d = rep.delta, dn = donut(rep);
    const card = (ic, label, val, dl) => { const f = fmtDelta(dl); return `<div class="an-kpi"><i class="bi bi-${ic}"></i><small>${label}</small><strong>${val}</strong><span class="an-d ${f.cls}"><i class="bi bi-${f.ic}"></i>${f.txt}</span></div>`; };
    const maxV = Math.max(1, ...rep.views.map(v => v[1]));
    const bars = rep.views.slice(0, 6).map(([id, c]) => `<li><span>${esc(viewLabel(id))}</span><div class="an-bar"><i style="width:${(c / maxV * 100).toFixed(1)}%"></i></div><b>${num(c)}</b></li>`).join('') || '<li class="an-empty">Aún no hay vistas.</li>';
    const evRows = rep.events.slice(0, 7).map(([id, c]) => `<tr><td>${esc(eventLabel(id))}</td><td class="an-r">${num(c)}</td></tr>`).join('') || '<tr><td colspan="2" class="an-empty">Aún no hay acciones.</td></tr>';
    const seg = [7, 14, 30].map(n => `<button type="button" data-ana="days" data-v="${n}" class="${p.days === n ? 'on' : ''}" aria-pressed="${p.days === n}">${n} días</button>`).join('');
    return `<section class="an-wrap ${opts.compact ? 'an-compact' : ''}">
      <div class="an-head">
        <div><h2><i class="bi bi-graph-up-arrow"></i> Analítica web</h2>
        <p>Eventos reales registrados en este navegador: <b>${num(rep.realEvents)}</b>${p.sample ? '. Se muestran junto con datos de muestra simulados.' : '.'}</p></div>
        <div class="an-ctrl"><div class="an-seg" role="group" aria-label="Periodo">${seg}</div>
        <label class="an-sw-l"><input type="checkbox" data-ana="sample" ${p.sample ? 'checked' : ''}><span class="an-track"></span>Incluir datos de muestra</label>
        <button type="button" class="an-btn" data-ana="csv"><i class="bi bi-download"></i> Descargar CSV</button>
        <button type="button" class="an-btn warn" data-ana="clear"><i class="bi bi-trash3"></i> Borrar datos reales</button></div>
      </div>
      <p class="an-note"><i class="bi bi-info-circle"></i> Prototipo sin servidor: cada visita se guarda solo en este navegador.${gaOn ? ' Además, los eventos se envían a Google Analytics 4 (' + esc(cfg.gaId) + ').' : ' Para enviar los datos a Google Analytics 4, define tu ID de medición en <code>DEPSA_ANALYTICS.gaId</code>.'}</p>
      <div class="an-kpis">
        ${card('eye', 'Vistas de pantalla', num(k.pv), d.pv)}
        ${card('people', 'Sesiones', num(k.ses), d.ses)}
        ${card('layers', 'Pantallas por sesión', k.pps.toFixed(1), d.pps)}
        ${card('stopwatch', 'Tiempo medio por sesión', fmtDur(k.dur), d.dur)}
        ${card('clipboard-check', 'Sesiones que crean un pedido', k.conv.toFixed(1) + ' %', d.conv)}
        ${card('file-earmark-excel', 'Exportaciones a Excel', num(k.exports), d.exports)}
      </div>
      <div class="an-grid2">
        <div class="an-card"><h3>Visitas por día</h3><p class="an-sub">Vistas de pantalla y sesiones en cada día del periodo.</p>
          <div class="an-key"><span><i class="an-k1"></i>Vistas</span><span><i class="an-k2"></i>Sesiones</span></div>${lineChart(rep)}</div>
        <div class="an-card"><h3>Dispositivos</h3><p class="an-sub">Desde qué tipo de pantalla entran las personas.</p>${dn.svg}${dn.legend}</div>
      </div>
      <div class="an-grid2 b">
        <div class="an-card"><h3>Pantallas más vistas</h3><ul class="an-bars">${bars}</ul></div>
        <div class="an-card"><h3>Acciones más frecuentes</h3><table class="an-table"><thead><tr><th>Acción</th><th class="an-r">Veces</th></tr></thead><tbody>${evRows}</tbody></table></div>
      </div>
    </section>`;
  }

  /* Controles: se conecta una sola vez; onChange vuelve a pintar la vista. */
  function bind(root, onChange, notify) {
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-ana]'); if (!b || b.tagName === 'INPUT') return;
      const a = b.dataset.ana;
      if (a === 'days') { setPrefs({ days: +b.dataset.v }); onChange(); }
      else if (a === 'csv') { const p = prefs(); download(report(p.days, p.sample)); notify && notify('Se descargó el CSV de analítica.'); }
      else if (a === 'clear') { if (confirm('¿Borrar los eventos reales guardados en este navegador? Los datos de muestra no se tocan.')) { clearReal(); onChange(); notify && notify('Datos reales borrados.'); } }
    });
    root.addEventListener('change', e => {
      if (e.target.matches('[data-ana="sample"]')) { setPrefs({ sample: e.target.checked }); onChange(); }
    });
  }

  w.DepsaAnalytics = {
    page, event, view, bind, report, device,
    setLabels: l => { viewLabels = l || {}; },
    setSampleViews: v => { sampleViews = v; },
    eventLabels: EVENT_LABELS
  };
})(window);
