'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => 'S/ ' + Number(n).toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const today = () => new Date().toISOString().slice(0, 10);
const fmt = d => d.split('-').reverse().join('/');
const DEMO = new URLSearchParams(location.search).get('demo');
if (DEMO) document.body.classList.add('demo');

/* ===== Datos ===== */
const KEY = 'depsa_movil_v1';
const seed = () => ({
  clientes: [{id:1,doc:'70123456',nombres:'Juan',apellidos:'Pérez',dir:'Av. Grau 120',tel:'987654321'}, {id:2,doc:'71234567',nombres:'María',apellidos:'López',dir:'Jr. Lima 455',tel:'986123456'}],
  vendedores: [{id:1,cod:'V001',doc:'44556677',nombres:'Carlos',apellidos:'Ramírez',dir:'Jr. Bolívar 80',tel:'955111222',user:'carlos_r',pass:'carlos123'}],
  proveedores: ['Distribuidora Andina', 'Alicorp S.A.A.', 'Molinos del Norte'],
  productos: [{cod:'P001',nombre:'Leche',marca:'Gloria',precio:6.5,stock:120,categoria:'Lácteos'}, {cod:'P002',nombre:'Arroz',marca:'Costeño',precio:17,stock:80,categoria:'Abarrotes'}, {cod:'P003',nombre:'Azúcar',marca:'Cartavio',precio:4.2,stock:200,categoria:'Abarrotes'}],
  compras: [],
  pedidos: [{id:'PED-001',fecha:'2025-06-12',cliente:1,vendedor:1,items:[{cod:'P001',cant:10,precio:6.5},{cod:'P002',cant:5,precio:17}]},
            {id:'PED-002',fecha:'2025-06-12',cliente:2,vendedor:1,items:[{cod:'P002',cant:5,precio:17}]}]
});
let db; try { db = !DEMO && JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} db = db || seed();
const CATS = ['Abarrotes','Lácteos','Limpieza','Bebidas'], LET = /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/;
db.productos.forEach(p => { if (!p.categoria) p.categoria = /leche/i.test(p.nombre) ? 'Lácteos' : 'Abarrotes'; });
[...db.clientes, ...db.vendedores].forEach(r => { if (!r.tipoDoc) r.tipoDoc = /^\d{8}$/.test(r.doc) ? 'DNI' : 'CE'; });
db.vendedores.forEach(v => { if (!v.user) { v.user = (v.nombres || 'vend').toLowerCase().split(' ')[0] + '_' + (v.apellidos || 'x').toLowerCase()[0]; v.pass = 'Depsa2026'; } });
const save = () => { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
const total = p => p.items.reduce((s, i) => s + i.cant * i.precio, 0);
const prod = c => db.productos.find(p => p.cod === c), cli = id => db.clientes.find(c => c.id == id), ven = id => db.vendedores.find(v => v.id == id);
const nom = p => p ? `${p.nombres} ${p.apellidos}` : '—';
const nextId = a => Math.max(0, ...a.map(x => x.id)) + 1;

/* ===== Ilustraciones SVG ===== */
const SV = {
  milk: '<svg viewBox="0 0 64 64"><path d="M20 16l12-9 12 9v42H20z" fill="#fff" stroke="#6198D9" stroke-width="2"/><path d="M20 16h24" stroke="#6198D9" stroke-width="2"/><rect x="20" y="28" width="24" height="20" fill="#2c64b3"/><text x="32" y="41" font-size="7" font-weight="700" fill="#fff" text-anchor="middle">GLORIA</text></svg>',
  rice: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="24" ry="11" fill="#fff" stroke="#d8d8d8"/><path d="M6 36h52c0 14-11 22-26 22S6 50 6 36z" fill="#b8652b"/><path d="M12 42c10 5 30 5 40 0" stroke="#d98a4d" stroke-width="2" fill="none"/></svg>',
  sugar: '<svg viewBox="0 0 64 64"><path d="M16 14l4-6h24l4 6v44H16z" fill="#14408a"/><rect x="21" y="26" width="22" height="20" rx="2" fill="#fff"/><text x="32" y="39" font-size="6" font-weight="700" fill="#14408a" text-anchor="middle">AZÚCAR</text><path d="M16 14h32" stroke="#6198D9" stroke-width="3"/></svg>',
  box: '<svg viewBox="0 0 64 64"><rect x="10" y="20" width="44" height="34" rx="3" fill="#d6a56a"/><rect x="28" y="20" width="8" height="34" fill="#e9c999"/><rect x="10" y="14" width="44" height="9" rx="2" fill="#c4904f"/></svg>'
};
const FOTO = {leche: 'img/p-leche.png', arroz: 'img/p-arroz.png', azucar: 'img/p-azucar.png'};
const pImg = p => { const n = p.nombre.toLowerCase(), f = n.includes('leche') ? FOTO.leche : n.includes('arroz') ? FOTO.arroz : /az[uú]car/.test(n) ? FOTO.azucar : '';
  return f ? `<img src="${f}" alt="${esc(p.nombre)}" loading="lazy" decoding="async">` : SV.box; };
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#d6a56a"/><rect x="${x + w / 2 - 5}" y="${y}" width="10" height="${h}" fill="#e9c999"/>`;
const ILL = {
  truck: `<svg class="ill big r" viewBox="0 0 260 140"><ellipse cx="130" cy="134" rx="96" ry="6" fill="#071D49" opacity=".18"/>${box(86, 82, 62, 46)}${box(150, 90, 52, 38)}${box(100, 42, 52, 40)}<path d="M66 10v108h134" stroke="#071D49" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 10h28" stroke="#071D49" stroke-width="7" stroke-linecap="round"/><circle cx="106" cy="122" r="16" fill="#1b2a4a" stroke="#6198D9" stroke-width="3"/><circle cx="106" cy="122" r="5" fill="#6198D9"/></svg>`,
  boxes: `<svg class="ill" viewBox="0 0 260 130">${box(40, 78, 60, 44)}${box(104, 78, 60, 44)}${box(168, 88, 52, 34)}${box(70, 36, 56, 42)}${box(136, 50, 50, 38)}</svg>`,
  clip: `<svg class="ill big" viewBox="0 0 220 150"><rect x="44" y="10" width="86" height="106" rx="8" fill="#fff" stroke="#14408a" stroke-width="4"/><rect x="68" y="2" width="38" height="16" rx="5" fill="#2c64b3"/><g fill="#9fbbe3"><rect x="58" y="36" width="58" height="6" rx="3"/><rect x="58" y="52" width="58" height="6" rx="3"/><rect x="58" y="68" width="40" height="6" rx="3"/></g><circle cx="128" cy="90" r="20" fill="#f5a623"/><path d="M118 90l7 7 13-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="120" width="40" height="20" rx="5" fill="#071D49" transform="rotate(-18 60 130)"/><rect x="140" y="120" width="40" height="20" rx="5" fill="#071D49" transform="rotate(18 160 130)"/><ellipse cx="110" cy="128" rx="38" ry="14" fill="#f1c7a1"/><path d="M92 124h40M96 132h32" stroke="#d9a67a" stroke-width="2"/></svg>`
};
const deco = k => `<div class="deco"><svg class="wavebg" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 50C80 10 150 20 220 45S340 80 400 30V120H0z" fill="#a9c6ec" opacity=".6"/><path d="M0 80C90 40 170 55 250 72S350 100 400 62V120H0z" fill="#6198D9" opacity=".75"/><path d="M0 104C110 76 220 100 400 84V120H0z" fill="#14408a"/></svg>${ILL[k]}</div>`;
const decoImg = (src, alt) => `<div class="deco deco-img"><img src="${src}" alt="${alt}"></div>`;
const warehouse = () => { let s = '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect width="400" height="400" fill="#dbe8f9"/>';
  for (let r = 0; r < 5; r++) { const y = 30 + r * 76; s += `<rect x="0" y="${y + 58}" width="400" height="6" fill="#6198D9"/>`; let x = (r * 23) % 30;
    for (let i = 0; i < 9; i++) { const w = 34 + ((i * 7 + r * 5) % 16), h = 26 + ((i * 11 + r * 3) % 24); s += `<rect x="${x}" y="${y + 58 - h}" width="${w}" height="${h}" rx="2" fill="${i % 2 ? '#fff' : '#a9c6ec'}" stroke="#6198D9" stroke-width="1.5"/>`; x += w + 7; } }
  return s + '</svg>'; };

/* ===== Componentes ===== */
const T = (ic, t, plus) => `<div class="ttl"><i class="bi bi-${ic}"></i><h2>${t}</h2>${plus ? '<button class="plus" id="plus" aria-label="Agregar"><i class="bi bi-plus-lg"></i></button>' : ''}</div>`;
const F = (id, l, ic, ph, v = '', t = 'text') => `<div class="fg"><label for="${id}">${l}</label><div class="inp"><i class="bi bi-${ic}"></i><input id="${id}" type="${t}" placeholder="${ph}" value="${esc(v)}" autocomplete="off"></div></div>`;
const SEL = (id, l, ic, ph, opts) => `<div class="fg"><label for="${id}">${l}</label><div class="inp"><i class="bi bi-${ic}"></i><select id="${id}"><option value="">${ph}</option>${opts}</select><i class="bi bi-chevron-down end"></i></div></div>`;
const STP = (id, v = 0) => `<div class="stp"><button type="button" data-s="-1" data-t="${id}" aria-label="Menos">−</button><input id="${id}" inputmode="numeric" value="${v}"><button type="button" data-s="1" data-t="${id}" aria-label="Más">+</button></div>`;
const SRCH = ph => `<div class="srch"><i class="bi bi-search"></i><input id="q" placeholder="${ph}"></div>`;
const BTNS = (ok = 'Guardar') => `<div class="btns"><button class="b b-out" id="cancel">Cancelar</button><button class="b b-blue" id="ok"><i class="bi bi-floppy"></i>${ok}</button></div>`;
const OK = t => `<div class="okb"><i class="bi bi-check-circle-fill"></i><div>${t}</div></div>`;
const val = id => $('#' + id).value.trim();
let tt; const toast = (m, bad) => { const e = $('#tst'); e.textContent = m; e.className = 'tst show' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => e.className = 'tst', 4000); };
const clearErr = () => { $$('.ferr').forEach(e => e.remove()); $$('.fg.err').forEach(e => e.classList.remove('err')); };
const fail = (id, msg) => { clearErr(); const el = $('#' + id); if (el) { const g = el.closest('.fg') || el.parentElement; g.classList.add('err'); g.insertAdjacentHTML('beforeend', `<div class="ferr" role="alert"><i class="bi bi-exclamation-circle-fill"></i> ${esc(msg)}</div>`); try { el.focus(); } catch (e) {} } toast(msg, 1); return false; };
const xl = (name, head, rows) => { if (typeof XLSX === 'undefined') return toast('No se pudo generar el Excel.', 1); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([head, ...rows]), name.slice(0, 30)); XLSX.writeFile(wb, 'depsa_' + name.toLowerCase() + '.xlsx'); trk.event('exportar_excel'); toast('Archivo Excel generado.'); };
const xlBtn = fn => { $('#list').insertAdjacentHTML('afterend', '<button class="b b-out xl" id="xl"><i class="bi bi-file-earmark-excel"></i>Exportar a Excel</button>'); $('#xl').onclick = fn; };
const stepBind = () => $$('[data-s]').forEach(b => b.onclick = () => { const i = $('#' + b.dataset.t); i.value = Math.max(0, (+i.value || 0) + +b.dataset.s); });
function warn(title, msg, fn) {
  $('.warn')?.remove(); const d = document.createElement('div'); d.className = 'warn';
  d.innerHTML = `<h3><i class="bi bi-exclamation-triangle"></i>${title}</h3><p>${msg}</p><div class="btns"><button class="b b-out" id="wn">Cancelar</button><button class="b b-red" id="wy"><i class="bi bi-trash"></i>Eliminar</button></div>`;
  const dc = $('#screen .deco'); dc ? dc.before(d) : $('#screen').append(d);
  $('#wn').onclick = () => d.remove(); $('#wy').onclick = () => { d.remove(); fn(); }; d.scrollIntoView({block: 'nearest'});
}

/* ===== Analítica (no registra en la galería de demostración) ===== */
const A = window.DepsaAnalytics;
A.setLabels({home: 'Inicio', productos: 'Productos', formprod: 'Formulario de producto', clientes: 'Clientes', formcli: 'Formulario de cliente', vendedores: 'Vendedores', formven: 'Formulario de vendedor', compra: 'Compras', crear: 'Crear pedido', confirmar: 'Confirmar pedido', pedidos: 'Pedidos', perfil: 'Perfil', nosotros: 'Quiénes somos', analitica: 'Analítica web'});
A.setSampleViews([['home', 4], ['pedidos', 4], ['productos', 3], ['clientes', 2], ['crear', 2], ['compra', 1]]);
const trk = {page: v => { if (!DEMO && v !== 'login') A.page(v); }, event: e => { if (!DEMO) A.event(e); }};

/* ===== Navegación ===== */
const S = {stack: [], cur: null, draft: {cli: '', ven: '', items: []}};
const ACTIVE = {home: 'home', productos: 'productos', formprod: 'productos', crear: 'pedidos', confirmar: 'pedidos', pedidos: 'pedidos', perfil: 'perfil'};
function nav(name, p = {}, push = true) { if (push && S.cur) S.stack.push(S.cur); S.cur = {name, p}; render(); }
const reset = (name, p) => { S.stack = []; nav(name, p, false); };
const back = () => { const x = S.stack.pop(); x ? (S.cur = x, render()) : reset('home'); };
const isAdmin = () => DEMO || sessionStorage.getItem('depsa_role') === 'admin';
function render() {
  if (S.cur.name === 'analitica' && !isAdmin()) S.cur = {name: 'home', p: {}};
  const {name, p} = S.cur, ph = $('#phone');
  ph.classList.toggle('nohdr', name === 'login'); ph.classList.toggle('notabs', name === 'login');
  $('#hl').innerHTML = `<i class="bi bi-${name === 'home' ? 'list' : 'arrow-left'}"></i>`; $('#hr').style.visibility = name === 'home' ? 'visible' : 'hidden';
  $$('.tabs button').forEach(b => b.classList.toggle('on', ACTIVE[name] === b.dataset.t));
  $('#drawer').classList.remove('open'); $$('#drawer [data-go=analitica]').forEach(b => b.hidden = !isAdmin()); R[name](p); $('#screen').scrollTop = 0; trk.page(name);
}

/* ===== Pantallas ===== */
const R = {
  login() {
    let rem = ''; if (!DEMO) try { rem = localStorage.getItem('depsa_rem') || ''; } catch (e) {}
    $('#screen').innerHTML = `<div class="login-sharp-header"><div class="login-sharp-waves" aria-hidden="true"></div><div class="login-sharp-shelves" aria-hidden="true"></div><img class="login-sharp-logo" src="img/logo.png" alt="Despensa Peruana S.A."><div class="login-sharp-heading"><h1>Iniciar Sesión</h1><p>Accede al sistema de gestión</p></div></div><div class="login-reference-form">
        <form id="lf" novalidate>
          <div class="mb-3"><label class="visually-hidden" for="user">Usuario</label>
            <div class="input-group has-validation"><span class="input-group-text"><i class="bi bi-person-fill"></i></span>
              <input id="user" class="form-control" placeholder="Usuario" autocomplete="username" enterkeyhint="next" value="${esc(rem)}">
              <div class="invalid-feedback">Ingresa tu usuario (mínimo 3 caracteres).</div></div></div>
          <div class="mb-3"><label class="visually-hidden" for="pass">Contraseña</label>
            <div class="input-group has-validation"><span class="input-group-text"><i class="bi bi-lock-fill"></i></span>
              <input id="pass" type="password" class="form-control" placeholder="Contraseña" autocomplete="current-password" enterkeyhint="go">
              <button class="btn btn-eye" type="button" id="eye" aria-label="Mostrar contraseña"><i class="bi bi-eye-fill"></i></button>
              <div class="invalid-feedback">Ingresa tu contraseña (mínimo 4 caracteres).</div></div></div>
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="form-check m-0"><input class="form-check-input" type="checkbox" id="rem" ${rem ? 'checked' : ''}><label class="form-check-label" for="rem">Recordarme</label></div>
            <a href="#" id="forgot">¿Olvidaste tu contraseña?</a></div>
          <button class="btn btn-depsa w-100" id="go"><span class="spinner-border spinner-border-sm me-2 d-none" aria-hidden="true"></span><i class="bi bi-box-arrow-in-right me-1"></i><span>Ingresar</span></button>
        </form></div><div class="login-sharp-bottom" aria-hidden="true"></div>`;
    const u = $('#user'), pw = $('#pass');
    [u, pw].forEach(i => i.addEventListener('input', () => i.classList.remove('is-invalid')));
    $('#eye').onclick = () => { const s = pw.type === 'password'; pw.type = s ? 'text' : 'password'; $('#eye i').className = 'bi bi-eye' + (s ? '-slash' : '') + '-fill'; $('#eye').setAttribute('aria-label', s ? 'Ocultar contraseña' : 'Mostrar contraseña'); };
    $('#forgot').onclick = e => { e.preventDefault(); if ($('#recp')) return $('#recp').remove();
      $('#lf').insertAdjacentHTML('beforeend', '<div id="recp" class="rec"><b>Recuperar acceso</b><input id="r_u" class="form-control mb-2" placeholder="Usuario" aria-label="Usuario"><input id="r_d" class="form-control mb-2" placeholder="DNI" inputmode="numeric" aria-label="DNI"><button type="button" class="btn btn-outline-primary w-100" id="r_ok">Restablecer contraseña</button><div id="r_m" role="alert"></div></div>');
      $('#r_ok').onclick = () => { const v = db.vendedores.find(x => x.user === $('#r_u').value.trim() && x.doc === $('#r_d').value.trim());
        if (!v) return $('#r_m').innerHTML = '<div class="ferr"><i class="bi bi-exclamation-circle-fill"></i> Usuario o DNI no coinciden con ningún vendedor.</div>';
        v.pass = 'Depsa2026'; save(); $('#r_m').innerHTML = '<div class="okb"><i class="bi bi-check-circle-fill"></i><div>Contraseña restablecida: <b>Depsa2026</b>. Cámbiela al ingresar.</div></div>'; }; };
    $('#lf').onsubmit = e => { e.preventDefault();
      $('#lerr')?.remove(); const lerr = m => { $('#lf').insertAdjacentHTML('afterbegin', `<div id="lerr" class="ferr" role="alert"><i class="bi bi-exclamation-circle-fill"></i> ${m}</div>`); toast(m, 1); };
      const uu = u.value.trim();
      if (!uu) { u.classList.add('is-invalid'); u.focus(); return lerr('Ingrese su nombre de usuario.'); }
      if (!pw.value) { pw.classList.add('is-invalid'); pw.focus(); return lerr('Ingrese su contraseña.'); }
      const okAcc = (uu === 'admin' && pw.value === 'admin123') || db.vendedores.some(v => v.user === uu && v.pass === pw.value);
      if (!okAcc) { pw.classList.add('is-invalid'); return lerr('Usuario o contraseña incorrectos. Verifique sus datos.'); }
      const b = $('#go'); b.disabled = true; $('.spinner-border', b).classList.remove('d-none'); $('span:last-child', b).textContent = 'Ingresando…';
      try { $('#rem').checked ? localStorage.setItem('depsa_rem', u.value.trim()) : localStorage.removeItem('depsa_rem'); } catch (err) {}
      sessionStorage.setItem('depsa_u', u.value.trim()); sessionStorage.setItem('depsa_role', u.value.trim() === 'admin' ? 'admin' : 'vendedor'); trk.event('login'); setTimeout(() => reset('home'), 650); };
  },
  home() {
    $('#screen').innerHTML = `<h2 class="hello">¡Bienvenido!</h2><p class="sub">Sistema de Gestión DEPSA.</p><div class="row row-cols-2 g-3">${[['clientes', 'people-fill', 'Clientes'], ['vendedores', 'person-badge-fill', 'Vendedores'], ['productos', 'box-seam', 'Productos'], ['compra', 'cart-fill', 'Compras'], ['crear', 'clipboard-check', 'Pedidos'], ['nosotros', 'info-circle', 'Quiénes somos']].map(([n, i, t]) => `<div class="col"><button class="tile w-100 h-100" data-go="${n}"><i class="bi bi-${i}"></i>${t}</button></div>`).join('')}</div>${deco('boxes')}`;
  },
  clientes: () => personas('clientes', 'Clientes', 'people-fill', 'Buscar cliente…', 'formcli'),
  vendedores: () => personas('vendedores', 'Vendedores', 'person-badge-fill', 'Buscar vendedor…', 'formven'),
  formcli: () => formP('clientes'), formven: () => formP('vendedores'),

  productos() {
    $('#screen').innerHTML = T('box-seam', 'Productos', 1) + SRCH('Buscar producto…') + '<div id="list"></div><button class="b b-blue" id="add"><i class="bi bi-plus-lg"></i>Agregar producto</button>' + deco('boxes');
    const draw = q => { $('#list').innerHTML = db.productos.filter(p => (p.nombre + p.cod + p.marca).toLowerCase().includes(q)).map(p => `<div class="row-i"><div class="pimg">${pImg(p)}</div><div class="g"><b>${p.cod} - ${esc(p.nombre)}</b>Marca: ${esc(p.marca)}<br>${money(p.precio)} | Stock: ${p.stock}</div><button class="sq" data-e="${p.cod}" aria-label="Editar"><i class="bi bi-pencil-fill"></i></button><button class="sq r" data-d="${p.cod}" aria-label="Eliminar"><i class="bi bi-trash-fill"></i></button></div>`).join('') || '<div class="empty">No hay productos que coincidan.</div>'; };
    draw(''); $('#q').oninput = e => draw(e.target.value.toLowerCase());
    xlBtn(() => xl('Productos', ['Código','Nombre','Marca','Categoría','Precio (S/)','Stock'], db.productos.map(p => [p.cod,p.nombre,p.marca,p.categoria,p.precio,p.stock])));
    $('#plus').onclick = $('#add').onclick = () => nav('formprod');
    $('#list').onclick = e => { const a = e.target.closest('[data-e]'), d = e.target.closest('[data-d]');
      if (a) nav('formprod', {cod: a.dataset.e});
      if (d && db.pedidos.some(o => o.items.some(i => i.cod === d.dataset.d))) return toast('No se puede eliminar: el producto figura en pedidos registrados.', 1);
      if (d) warn('¿Eliminar producto?', 'Se eliminará el producto del catálogo.', () => { db.productos = db.productos.filter(p => p.cod !== d.dataset.d); save(); R.productos(); }); };
  },
  formprod({cod}) {
    const p = cod && prod(cod);
    $('#screen').innerHTML = T('box-seam', p ? 'Editar producto' : 'Agregar producto') + F('p_cod', 'Código', 'upc', 'Ej: P004', p?.cod) + F('p_nom', 'Nombre', 'tag-fill', 'Ej: Aceite', p?.nombre) + F('p_mar', 'Marca', 'bookmark-fill', 'Ej: Primor', p?.marca) + SEL('p_cat', 'Categoría', 'diagram-3-fill', 'Seleccione categoría', CATS.map(c => `<option ${p?.categoria === c ? 'selected' : ''}>${c}</option>`).join('')) + F('p_pre', 'Precio (S/)', 'coin', '0.00', p?.precio, 'number') + F('p_sto', 'Stock', 'boxes', '0', p?.stock, 'number') + BTNS() + deco('boxes');
    $('#cancel').onclick = back;
    $('#ok').onclick = () => { const d = {cod: val('p_cod').toUpperCase(), nombre: val('p_nom'), marca: val('p_mar'), categoria: val('p_cat'), precio: parseFloat(val('p_pre')), stock: val('p_sto') === '' ? NaN : Number(val('p_sto'))};
      if (!d.cod) return fail('p_cod', 'Ingrese el código del producto.');
      if (!/^[A-Za-z0-9-]+$/.test(d.cod)) return fail('p_cod', 'El código solo puede contener letras, números y guiones.');
      if (!d.nombre) return fail('p_nom', 'Ingrese el nombre del producto.');
      if (!LET.test(d.nombre)) return fail('p_nom', 'El nombre del producto solo puede contener letras.');
      if (!d.marca) return fail('p_mar', 'Ingrese la marca del producto.');
      if (!LET.test(d.marca)) return fail('p_mar', 'La marca solo puede contener letras.');
      if (!d.categoria) return fail('p_cat', 'Seleccione la categoría del producto.');
      if (isNaN(d.precio) || d.precio <= 0) return fail('p_pre', 'El precio debe ser mayor a cero.');
      if (!Number.isInteger(d.stock) || d.stock < 0) return fail('p_sto', 'El stock debe ser un número entero igual o mayor a cero.');
      if (!p && d.stock <= 0) return fail('p_sto', 'El stock inicial debe ser mayor a cero.');
      if (db.productos.some(x => x.cod === d.cod && x !== p)) return fail('p_cod', 'Ya existe un producto con el código ' + d.cod + '.');
      const nz = t => t.toLowerCase().replace(/\s+/g, ' ').trim(), dup = db.productos.find(x => x !== p && nz(x.nombre) === nz(d.nombre) && nz(x.marca) === nz(d.marca) && x.categoria === d.categoria);
      if (dup) return fail('p_nom', 'Ya existe un producto igual (mismo nombre, marca y categoría): ' + dup.cod + '.');
      if (p && p.cod !== d.cod) { db.compras.forEach(c => { if (c.cod === p.cod) c.cod = d.cod; }); db.pedidos.forEach(o => o.items.forEach(i => { if (i.cod === p.cod) i.cod = d.cod; })); }
      p ? Object.assign(p, d) : db.productos.push(d); save(); trk.event('registro_guardado'); back(); toast('Producto guardado correctamente.'); };
  },

  compra({ok} = {}) {
    $('#screen').innerHTML = T('cart-fill', 'Registrar compra') +
      SEL('prov', 'Proveedor', 'building', 'Seleccione proveedor', db.proveedores.map(p => `<option>${esc(p)}</option>`).join('')) +
      SEL('prd', 'Producto', 'box-seam', 'Seleccione producto', db.productos.map(p => `<option value="${p.cod}">${p.cod} - ${esc(p.nombre)}</option>`).join('')) +
      `<div class="row g-2"><div class="col-6"><div class="fg"><label for="cant">Cantidad</label>${STP('cant', 0)}</div></div><div class="col-6">${F('costo', 'Costo unitario', 'coin', 'S/ 0.00', '', 'number')}</div></div>` +
      F('fecha', 'Fecha de compra', 'calendar-event', 'dd/mm/aaaa', DEMO ? '' : today(), 'date') +
      '<button class="b b-dark" id="reg"><i class="bi bi-cart-fill"></i>Registrar compra</button><div id="msg">' + (ok ? OK('Compra registrada.<br>Stock actualizado.' + (window._ult ? '<br><b>' + esc(window._ult) + '</b>' : '')) : '') + '</div>' + deco('boxes');
    stepBind();
    $('#reg').onclick = () => { const [pv, cd, ct, co, fe] = [val('prov'), val('prd'), +val('cant'), +val('costo'), val('fecha')];
      if (!pv) return fail('prov', 'Seleccione el proveedor.');
      if (!cd) return fail('prd', 'Seleccione el producto comprado.');
      if (!Number.isInteger(ct) || ct < 1) return fail('cant', 'La cantidad debe ser un número entero mayor a cero.');
      if (isNaN(co) || co <= 0) return fail('costo', 'El costo unitario debe ser mayor a cero.');
      if (!fe) return fail('fecha', 'Indique la fecha de la compra.');
      const antes = prod(cd).stock; clearErr(); window._ult = `Stock de ${prod(cd).nombre}: ${antes} → ${antes + ct}`;
      prod(cd).stock += ct; db.compras.push({prov: pv, cod: cd, cant: ct, costo: co, fecha: fe}); save(); trk.event('compra_registrada'); R.compra({ok: 1}); toast('Compra registrada. ' + window._ult); };
  },

  crear() {
    const d = S.draft;
    $('#screen').innerHTML = T('clipboard-check', 'Crear pedido') +
      SEL('o_cli', 'Cliente', 'building', 'Seleccione cliente', db.clientes.map(c => `<option value="${c.id}" ${c.id == d.cli ? 'selected' : ''}>${esc(nom(c))}</option>`).join('')) +
      SEL('o_ven', 'Vendedor', 'person-fill', 'Seleccione vendedor', db.vendedores.map(v => `<option value="${v.id}" ${v.id == d.ven ? 'selected' : ''}>${esc(nom(v))}</option>`).join('')) +
      SEL('o_prd', 'Producto', 'box-seam', 'Seleccione producto', db.productos.map(p => `<option value="${p.cod}">${p.cod} - ${esc(p.nombre)} (stock ${p.stock})</option>`).join('')) +
      `<div class="fg"><label for="o_cant">Cantidad</label><div class="d-flex gap-2"><div class="flex-fill">${STP('o_cant', 0)}</div><button class="b b-blue" id="addI" style="width:46%;height:42px"><i class="bi bi-plus-lg"></i>Agregar</button></div></div>
      <label class="fw-bold mb-1" style="font-size:13px">Productos del pedido</label><div class="box">${d.items.map((i, n) => `<div class="li"><span>${esc(prod(i.cod).nombre)} (${i.cod})</span><span>x${i.cant}</span><span>${money(i.cant * i.precio)}</span><button data-r="${n}" aria-label="Quitar"><i class="bi bi-trash-fill"></i></button></div>`).join('') || '<div class="li text-muted">Aún no agregaste productos.</div>'}<div class="tot"><span>TOTAL</span><span>${money(total(d))}</span></div></div>
      <button class="b b-dark" id="rev"><i class="bi bi-search"></i>Revisar pedido</button>` + deco('boxes');
    stepBind();
    const keep = () => { d.cli = val('o_cli'); d.ven = val('o_ven'); };
    $('#addI').onclick = () => { keep(); const p = prod(val('o_prd')), c = +val('o_cant');
      if (!p) return fail('o_prd', 'Seleccione un producto.');
      if (!Number.isInteger(c) || c < 1) return fail('o_cant', 'La cantidad debe ser un número entero mayor a cero.');
      const ya = d.items.find(i => i.cod === p.cod), n = (ya?.cant || 0) + c;
      if (n > p.stock) return fail('o_cant', `Stock insuficiente de "${p.nombre}": hay ${p.stock} unidades${ya ? ' (ya agregaste ' + ya.cant + ')' : ''}.`);
      ya ? ya.cant = n : d.items.push({cod: p.cod, cant: c, precio: p.precio}); R.crear(); };
    $$('[data-r]').forEach(b => b.onclick = () => { keep(); d.items.splice(+b.dataset.r, 1); R.crear(); });
    $('#rev').onclick = () => { keep(); if (!d.cli) return fail('o_cli', 'Seleccione un cliente.'); if (!d.ven) return fail('o_ven', 'Seleccione un vendedor.'); if (!d.items.length) return fail('o_prd', 'Agregue al menos un producto al pedido.'); nav('confirmar'); };
  },
  confirmar({ok, view} = {}) {
    const p = view ? db.pedidos.find(x => x.id === view) : {cliente: S.draft.cli, vendedor: S.draft.ven, items: S.draft.items};
    $('#screen').innerHTML = T('check-circle-fill', view ? 'Detalle del pedido' : 'Confirmar pedido') +
      `<div class="info"><div class="av"><i class="bi bi-person-fill"></i></div><div><b>Cliente:</b> ${esc(nom(cli(p.cliente)))}<br><b>Vendedor:</b> ${esc(nom(ven(p.vendedor)))}</div></div>
      <b style="font-size:15px">Detalle del pedido</b><table class="t mt-1"><thead><tr><th>Producto</th><th>Cantidad</th><th>P. Unit.</th><th>Subtotal</th></tr></thead><tbody>${p.items.map(i => `<tr><td>${esc(prod(i.cod).nombre)} (${i.cod})</td><td>${i.cant}</td><td>${money(i.precio)}</td><td>${money(i.cant * i.precio)}</td></tr>`).join('')}</tbody></table>
      <div class="tot mb-2" style="border-radius:6px"><span>TOTAL</span><span>${money(total(p))}</span></div>` +
      (view ? '' : '<button class="b b-dark" id="sv"><i class="bi bi-check-circle"></i>Guardar pedido</button>') + `<div id="msg">${ok ? OK('Pedido registrado.<br>Stock descontado automáticamente.') : ''}</div>` + deco('boxes');
    if (view) return;
    $('#sv').onclick = () => { { const bad = p.items.find(i => i.cant > prod(i.cod).stock); if (bad) return toast(`No se registró el pedido: stock insuficiente de "${prod(bad.cod).nombre}" (hay ${prod(bad.cod).stock}).`, 1); }
      p.items.forEach(i => prod(i.cod).stock -= i.cant);
      const id = 'PED-' + String(Math.max(0, ...db.pedidos.map(x => +x.id.slice(4))) + 1).padStart(3, '0');
      db.pedidos.push({id, fecha: today(), cliente: +p.cliente, vendedor: +p.vendedor, items: p.items}); save(); trk.event('pedido_creado'); S.draft = {cli: '', ven: '', items: []};
      $('#sv').disabled = true; $('#msg').innerHTML = OK('Pedido registrado.<br>Stock descontado automáticamente.'); setTimeout(() => reset('pedidos'), 1700); };
  },
  pedidos({del} = {}) {
    $('#screen').innerHTML = T('clipboard-check', 'Pedidos', 1) + SRCH('Buscar pedido…') + '<div id="list"></div>' + deco('boxes');
    const draw = q => { $('#list').innerHTML = db.pedidos.filter(p => (p.id + nom(cli(p.cliente))).toLowerCase().includes(q)).map(p => `<div class="row-i"><button class="av border-0" data-v="${p.id}" aria-label="Ver"><i class="bi bi-clipboard-check"></i></button><div class="g"><b class="d-flex justify-content-between">${p.id}<small class="fw-normal">${fmt(p.fecha)}</small></b>Cliente: ${esc(nom(cli(p.cliente)))}<br>Total: ${money(total(p))}</div><button class="sq r" data-d="${p.id}" aria-label="Eliminar"><i class="bi bi-trash-fill"></i></button></div>`).join('') || '<div class="empty">No hay pedidos todavía.</div>'; };
    draw(''); $('#q').oninput = e => draw(e.target.value.toLowerCase()); $('#plus').onclick = () => nav('crear');
    xlBtn(() => xl('Pedidos', ['N° Pedido','Fecha','Cliente','Vendedor','Producto','Cantidad','P. Unit. (S/)','Subtotal (S/)'], db.pedidos.flatMap(o => o.items.map(i => [o.id,o.fecha,nom(cli(o.cliente)),nom(ven(o.vendedor)),prod(i.cod)?.nombre,i.cant,i.precio,i.cant*i.precio]))));
    const ask = id => warn('¿Eliminar pedido?', 'Se eliminará el pedido y se restaurará el stock de los productos asociados.', () => {
      const p = db.pedidos.find(x => x.id === id); p.items.forEach(i => { const pr = prod(i.cod); if (pr) pr.stock += i.cant; }); db.pedidos = db.pedidos.filter(x => x !== p); save(); trk.event('pedido_eliminado'); R.pedidos(); toast('Pedido eliminado. Stock restaurado.'); });
    $('#list').onclick = e => { const v = e.target.closest('[data-v]'), d = e.target.closest('[data-d]'); if (v) nav('confirmar', {view: v.dataset.v}); if (d) ask(d.dataset.d); };
    if (del) ask(del);
  },
  nosotros() {
    const card = (ic, t, x) => `<article class="nos-card"><i class="bi bi-${ic}" aria-hidden="true"></i><h4>${t}</h4><p>${x}</p></article>`;
    const prd = (img, n, m) => `<figure class="nos-prd"><img src="${img}" alt="${n}" loading="lazy" decoding="async"><figcaption><b>${n}</b>${m}</figcaption></figure>`;
    const paso = (ic, t, x) => `<li><span class="nos-ic"><i class="bi bi-${ic}" aria-hidden="true"></i></span><div><b>${t}</b>${x}</div></li>`;
    $('#screen').innerHTML = `<section class="nos">
      <h2 class="nos-t">¿Quiénes Somos?</h2>
      <p>Despensa Peruana S.A. es una empresa dedicada a la distribución de productos de consumo diario para bodegas, minimarkets y comercios del país.</p>
      <p class="strong">Somos el aliado de abastecimiento de nuestros clientes: llevamos leche, arroz, azúcar y mucho más hasta su puerta, con stock controlado y pedidos siempre al día.</p>
      <p>Con el sistema de gestión DEPSA registramos clientes, vendedores, compras y pedidos en un solo lugar, descontamos el stock de forma automática y evitamos quiebres para que cada negocio se concentre en vender.</p>
      <figure class="nos-hero"><img src="img/nos-carga.png" alt="Carretilla con cajas de productos listas para el reparto"></figure>
      <div class="nos-cards">
        ${card('geo-alt', 'Presencia', 'Una red de vendedores que recorre cada zona de reparto para atender a nuestros clientes.')}
        ${card('eye', 'Visión', 'Ser la despensa de confianza de los comercios del Perú, con una gestión ordenada y eficiente.')}
        ${card('heart', 'Propósito', 'Llevar abastecimiento y bienestar a cada hogar peruano.')}
      </div>
      <h3 class="nos-h">Nuestros productos</h3>
      <div class="nos-prds">${prd('img/p-leche.png', 'Leche', 'Gloria')}${prd('img/p-arroz.png', 'Arroz', 'Costeño')}${prd('img/p-azucar.png', 'Azúcar', 'Cartavio')}</div>
      <h3 class="nos-h">Cómo trabajamos</h3>
      <figure class="nos-hero nos-hero2"><img src="img/nos-pedidos.png" alt="Pedidos confirmados con nuestros clientes"></figure>
      <ul class="nos-steps">
        ${paso('people-fill', 'Clientes y vendedores', 'Cada pedido queda asociado a un cliente y a su vendedor.')}
        ${paso('cart-fill', 'Compras a proveedores', 'Al registrar una compra, el stock se actualiza al instante.')}
        ${paso('clipboard-check', 'Pedidos en línea', 'Se confirman en segundos y descuentan el stock automáticamente.')}
        ${paso('box-seam', 'Stock siempre visible', 'Avisos cuando un producto está por agotarse.')}
      </ul></section>`; },
  analitica() { $('#screen').innerHTML = A.view({compact: true}); },
  perfil() { $('#screen').innerHTML = `<div class="pcard"><div class="av"><i class="bi bi-person-fill"></i></div><h2 class="h5 fw-bold">${esc(sessionStorage.getItem('depsa_u') || 'Administrador')}</h2><p style="font-size:14px">Sistema de Gestión DEPSA</p><button class="b b-out" id="lo"><i class="bi bi-box-arrow-left"></i>Cerrar sesión</button></div>` + deco('boxes'); $('#lo').onclick = logout; }
};

function personas(tabla, titulo, ic, ph, form) {
  $('#screen').innerHTML = T(ic, titulo, 1) + SRCH(ph) + '<div id="list"></div>' + decoImg('img/nos-pedidos.png', '');
  const draw = q => { $('#list').innerHTML = db[tabla].filter(c => (nom(c) + c.doc + (c.cod || '')).toLowerCase().includes(q)).map(c => `<button class="row-i" data-i="${c.id}"><div class="av"><i class="bi bi-person-fill"></i></div><div class="g"><b>${esc(nom(c))}</b>${c.cod ? 'Código: ' + esc(c.cod) + ' · ' : ''}DNI: ${esc(c.doc)}</div><i class="bi bi-chevron-right"></i></button>`).join('') || '<div class="empty">No hay resultados.</div>'; };
  draw(''); $('#q').oninput = e => draw(e.target.value.toLowerCase());
  xlBtn(() => xl(titulo, ['Documento', ...(tabla === 'vendedores' ? ['Código'] : []), 'Nombres', 'Apellidos', 'Dirección', 'Teléfono'], db[tabla].map(c => [c.doc, ...(tabla === 'vendedores' ? [c.cod] : []), c.nombres, c.apellidos, c.dir, c.tel])));
  $('#plus').onclick = () => nav(form); $('#list').onclick = e => { const r = e.target.closest('[data-i]'); if (r) nav(form, {id: r.dataset.i}); };
}
function formP(tabla) {
  const v = tabla === 'vendedores', c = S.cur.p.id && db[tabla].find(x => x.id == S.cur.p.id), s = v ? 'vendedor' : 'cliente';
  $('#screen').innerHTML = T('person-plus-fill', (c ? 'Editar ' : 'Agregar ') + s) + (v ? F('f_cod', 'Código de vendedor', 'grid-3x3-gap-fill', 'Ej: V001', c?.cod) : '') +
    SEL('f_td', 'Tipo de documento', 'person-vcard', 'Seleccione tipo', ['DNI', 'CE'].map(t => `<option ${(c?.tipoDoc || 'DNI') === t ? 'selected' : ''}>${t}</option>`).join('')) + F('f_doc', 'Número de documento', 'card-heading', 'DNI: 8 dígitos · CE: 9 dígitos', c?.doc) + F('f_nom', 'Nombres', 'person-fill', 'Ingrese nombres', c?.nombres) + F('f_ape', 'Apellidos', 'person-fill', 'Ingrese apellidos', c?.apellidos) +
    F('f_dir', 'Dirección', 'geo-alt-fill', 'Ingrese dirección', c?.dir) + F('f_tel', v ? 'Teléfono / contacto' : 'Teléfono', 'telephone-fill', '9 dígitos', c?.tel, 'tel') +
    (v ? F('f_usr', 'Usuario', 'person-badge', 'Ej: carlos_r', c?.user) + F('f_pwd', 'Contraseña', 'lock-fill', c ? 'Vacío = no cambiar' : 'Mínimo 6 caracteres', '', 'password') : '') +
    BTNS() + (c ? `<button class="lnk" id="del"><i class="bi bi-trash me-1"></i>Eliminar ${s}</button>` : '') + deco('boxes');
  $('#cancel').onclick = back;
  if (c) $('#del').onclick = () => { if (db.pedidos.some(o => o[v ? 'vendedor' : 'cliente'] == c.id)) return toast(`No se puede eliminar: el ${s} tiene pedidos registrados.`, 1);
    warn(`¿Eliminar ${s}?`, `Se eliminará el ${s} de la lista.`, () => { db[tabla] = db[tabla].filter(x => x !== c); save(); back(); }); };
  $('#ok').onclick = () => { const d = {tipoDoc: val('f_td'), doc: val('f_doc'), nombres: val('f_nom'), apellidos: val('f_ape'), dir: val('f_dir'), tel: val('f_tel')}; if (v) { d.cod = val('f_cod').toUpperCase(); d.user = val('f_usr'); }
    if (v && !d.cod) return fail('f_cod', 'Ingrese el código del vendedor.');
    if (!d.tipoDoc) return fail('f_td', 'Seleccione el tipo de documento.');
    if (!d.doc) return fail('f_doc', 'Ingrese el número de documento.');
    if (!/^\d+$/.test(d.doc)) return fail('f_doc', 'El documento solo puede contener números, sin letras ni caracteres especiales.');
    if (!d.nombres) return fail('f_nom', 'Ingrese los nombres.');
    if (!d.apellidos) return fail('f_ape', 'Ingrese los apellidos.');
    if (!LET.test(d.nombres) || !LET.test(d.apellidos)) return fail(!LET.test(d.nombres) ? 'f_nom' : 'f_ape', 'Nombres y apellidos solo pueden contener letras.');
    if (d.tipoDoc === 'DNI' && d.doc.length !== 8) return fail('f_doc', 'El DNI debe tener exactamente 8 dígitos.');
    if (d.tipoDoc === 'CE' && d.doc.length !== 9) return fail('f_doc', 'El Carné de Extranjería (CE) debe tener exactamente 9 dígitos.');
    if (!d.dir) return fail('f_dir', 'Ingrese la dirección.');
    if (!/^\d{9}$/.test(d.tel)) return fail('f_tel', 'El teléfono debe tener 9 dígitos.');
    if (db[tabla].some(x => x !== c && x.doc === d.doc)) return fail('f_doc', `El documento ${d.doc} ya está registrado.`);
    if (v) {
      if (db.vendedores.some(x => x !== c && x.cod === d.cod)) return fail('f_cod', 'Ya existe un vendedor con el código ' + d.cod + '.');
      if (!d.user) return fail('f_usr', 'Ingrese un nombre de usuario.');
      if (d.user.toLowerCase() === 'admin' || db.vendedores.some(x => x !== c && x.user === d.user)) return fail('f_usr', 'Ese nombre de usuario no está disponible.');
      const pw = $('#f_pwd').value; if (!c && !pw) return fail('f_pwd', 'Ingrese una contraseña.');
      if (pw && pw.length < 6) return fail('f_pwd', 'La contraseña debe tener al menos 6 caracteres.');
      d.pass = pw || c.pass;
    }
    clearErr(); c ? Object.assign(c, d) : db[tabla].push({id: nextId(db[tabla]), ...d}); save(); trk.event('registro_guardado'); back(); toast('Guardado correctamente.'); };
}
const logout = () => { sessionStorage.removeItem('depsa_u'); sessionStorage.removeItem('depsa_role'); S.draft = {cli: '', ven: '', items: []}; reset('login'); };

/* ===== Eventos globales ===== */
A.bind($('#screen'), () => { const y = $('#screen').scrollTop; R.analitica(); $('#screen').scrollTop = y; }, toast);
$('#hl').onclick = () => S.cur.name === 'home' ? $('#drawer').classList.add('open') : back();
$('#hr').onclick = () => { const n = db.productos.filter(p => p.stock < 30).length; toast(n ? `${n} producto(s) con stock bajo.` : 'Sin notificaciones nuevas.'); };
$('#drbg').onclick = () => $('#drawer').classList.remove('open'); $('#out').onclick = logout;
$$('.tabs button').forEach(b => b.onclick = () => reset({home: 'home', productos: 'productos', pedidos: 'pedidos', perfil: 'perfil'}[b.dataset.t]));
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) nav(g.dataset.go); });

/* ===== Escala responsive: en pantallas grandes el teléfono crece para aprovechar el espacio ===== */
// El marco mantiene su ancho de móvil; no usar zoom porque desborda en tablets.
const fit = () => document.documentElement.style.setProperty('--k', '1');
addEventListener('resize', fit); fit();

/* ===== Inicio ===== */
const full = [{cod: 'P001', cant: 10, precio: 6.5}, {cod: 'P002', cant: 5, precio: 17}];
const DEMOS = {nosotros: () => reset('nosotros'), analitica: () => reset('analitica'), login: () => reset('login'), home: () => reset('home'), clientes: () => reset('clientes'), cliente: () => reset('formcli'), vendedor: () => reset('formven'), productos: () => reset('productos'),
  compra: () => reset('compra', {ok: 1}), crear: () => { S.draft = {cli: 1, ven: 1, items: full.map(i => ({...i}))}; reset('crear'); },
  confirmar: () => { S.draft = {cli: 1, ven: 1, items: full.map(i => ({...i}))}; reset('confirmar', {ok: 1}); }, pedidos: () => reset('pedidos', {del: 'PED-002'})};
DEMO && DEMOS[DEMO] ? DEMOS[DEMO]() : sessionStorage.getItem('depsa_u') ? reset('home') : reset('login');
