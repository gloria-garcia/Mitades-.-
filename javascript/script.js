(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const REDUCIR = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOVIL = window.matchMedia('(max-width: 767.98px)').matches;
  const fs = (n, k) => (MOVIL ? Math.round(n * k * 10) / 10 : n);

  const COLOR = {
    tinta: '#17143A', tinta2: '#5E5A82', tinta3: '#9A96B8',
    pos: '#F48A4E', posRojo: '#F06E78', posLuz: '#F7A23E',
    neg: '#2D40E3', negOsc: '#1E2FD6', negLuz: '#7C7FF4',
    mezcla: '#E9B6E4', blanco: '#FFFFFF'
  };

  /* ---------- utilidades ---------- */

  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

  function crear(etiqueta, atributos = {}, padre = null) {
    const nodo = document.createElementNS(NS, etiqueta);
    for (const [k, v] of Object.entries(atributos)) {
      if (k === 'texto') nodo.textContent = v;
      else nodo.setAttribute(k, v);
    }
    if (padre) padre.appendChild(nodo);
    return nodo;
  }

  const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mezclar = (a, b, t) => a + (b - a) * t;
  const suave = (v, a, b) => { const t = limitar((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const curva = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const signo = n => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');

  function azar(semilla) {
    let s = semilla;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function hexARgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mezclarColor(c1, c2, t) {
    const a = hexARgb(c1), b = hexARgb(c2);
    return `rgb(${a.map((v, i) => Math.round(mezclar(v, b[i], t))).join(',')})`;
  }
  function colorBalance(b) {
    return b < 0 ? mezclarColor(COLOR.mezcla, COLOR.neg, -b) : mezclarColor(COLOR.mezcla, COLOR.pos, b);
  }

  function alVer(elemento, accion, umbral = .35, unaVez = true) {
    if (!elemento) return;
    if (!('IntersectionObserver' in window)) { accion(); return; }
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (e.isIntersecting) { accion(); if (unaVez) obs.disconnect(); }
      });
    }, { threshold: umbral });
    obs.observe(elemento);
  }

  function contar(nodo, destino, duracion = 1200) {
    if (!nodo) return;
    const inicio = Number(nodo.textContent) || 0;
    if (REDUCIR) { nodo.textContent = destino; return; }
    const t0 = performance.now();
    const paso = ahora => {
      const t = limitar((ahora - t0) / duracion);
      nodo.textContent = Math.round(mezclar(inicio, destino, curva(t)));
      if (t < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  /* ---------- datos ---------- */

  const RESPALDO = {"ciudades": [{"id": "valparaiso", "nombre": "Valparaíso", "pais": "Chile", "sector": "Barrio Puerto", "jornadas": 6, "fichas": 348, "lectura": "La actividad urbana se valora de forma positiva (78,5 %) y la seguridad de forma negativa (solo 18,1 % positivas): una contradicción general."}, {"id": "buenos-aires", "nombre": "Buenos Aires", "pais": "Argentina", "sector": "sector portuario", "jornadas": 3, "fichas": 75, "lectura": "Ambas variables tienen predominio negativo (41,0 % y 19,4 % positivas): una coincidencia desfavorable, más marcada en seguridad."}], "calles": [{"id": "serrano", "ciudad": "valparaiso", "nombre": "Serrano", "relacion": "Contradicción", "tipo": "contradicen", "descripcion": "Es la contradicción más voluminosa: 96 fichas positivas y 1 negativa en actividad urbana, frente a 17 positivas y 31 negativas en seguridad. La actividad es valorada muy favorablemente, pero esa valoración no se acompaña de una tendencia positiva equivalente en seguridad."}, {"id": "cochrane", "ciudad": "valparaiso", "nombre": "Cochrane", "relacion": "Contradicción", "tipo": "contradicen", "descripcion": "Actividad urbana con balance +11 (13 positivas y 2 negativas) y seguridad con balance −40 (3 positivas y 43 negativas). Aunque el volumen de actividad es menor que en Serrano, la oposición entre variables es marcada."}, {"id": "blanco", "ciudad": "valparaiso", "nombre": "Blanco", "relacion": "Coincidencia desfavorable", "tipo": "coinciden", "descripcion": "Actividad urbana −5 (2 positivas y 7 negativas) y seguridad −55 (1 positiva y 56 negativas). La lectura de actividad debe matizarse: reúne solo 9 fichas, frente a 57 de seguridad."}, {"id": "errazuriz", "ciudad": "valparaiso", "nombre": "Errázuriz", "relacion": "Coincidencia desfavorable", "tipo": "coinciden", "descripcion": "Actividad urbana −16 (6 positivas y 22 negativas) y seguridad −18 (15 positivas y 33 negativas). Ambas variables muestran predominio negativo, aunque la proporción positiva de seguridad (31,3 %) es mayor que la de actividad (21,4 %)."}, {"id": "paseo-colon", "ciudad": "buenos-aires", "nombre": "Paseo Colón", "relacion": "Coincidencia desfavorable", "tipo": "coinciden", "descripcion": "Actividad urbana −2 (7 positivas y 9 negativas) y seguridad −5 (1 positiva y 6 negativas): ambas variables con predominio negativo."}, {"id": "azopardo", "ciudad": "buenos-aires", "nombre": "Azopardo", "relacion": "Contradicción", "tipo": "contradicen", "descripcion": "Actividad urbana +5 (6 positivas y 1 negativa) y seguridad −10 (1 positiva y 11 negativas). Es la calle donde la actividad es percibida más favorablemente en Buenos Aires, sin que esa tendencia se replique en seguridad."}, {"id": "huergo", "ciudad": "buenos-aires", "nombre": "Ingeniero Huergo", "relacion": "Coincidencia desfavorable", "tipo": "coinciden", "descripcion": "Actividad urbana −6 (0 positivas y 6 negativas) y seguridad −5 (2 positivas y 7 negativas). No registra ninguna ficha positiva de actividad urbana."}, {"id": "alicia-moreau", "ciudad": "buenos-aires", "nombre": "Alicia Moreau de Justo", "relacion": "Coincidencia desfavorable", "tipo": "coinciden", "descripcion": "Actividad urbana −4 (3 positivas y 7 negativas) y seguridad −2 (3 positivas y 5 negativas). Balances cercanos a cero: una lectura débil por el bajo número de fichas."}], "totales": {"serrano": [96, 1, 17, 31], "cochrane": [13, 2, 3, 43], "blanco": [2, 7, 1, 56], "errazuriz": [6, 22, 15, 33], "paseo-colon": [7, 9, 1, 6], "azopardo": [6, 1, 1, 11], "huergo": [0, 6, 2, 7], "alicia-moreau": [3, 7, 3, 5]}, "porJornada": {"valparaiso": {"2026-10-27": [11, 7, 10, 27], "2026-11-05": [20, 5, 5, 26], "2026-11-06": [22, 7, 7, 27], "2026-11-08": [11, 4, 6, 38], "2026-11-13": [20, 5, 4, 25], "2026-11-15": [33, 4, 4, 20]}, "buenos-aires": {"2026-11-19": [10, 9, 3, 16], "2026-11-20": [1, 9, 0, 8], "2026-11-21": [5, 5, 4, 5]}}};

  const pct = (p, n) => (p + n === 0 ? '0 %' : `${((p / (p + n)) * 100).toFixed(1).replace('.', ',')} %`);

  function normalizar(json) {
    if (json.totales) return json;
    const totales = {};
    json.calles.forEach(c => {
      const t = c.totales;
      totales[c.id] = [t.actividadPositiva, t.actividadNegativa, t.seguridadPositiva, t.seguridadNegativa];
    });
    const porJornada = {};
    json.registros.forEach(r => {
      const fila = (porJornada[r.ciudad] ||= {})[r.jornada] ||= [0, 0, 0, 0];
      fila[(r.variable === 'actividad' ? 0 : 2) + (r.valoracion === 'positiva' ? 0 : 1)] += r.fichas;
    });
    return { ciudades: json.ciudades, calles: json.calles, totales, porJornada };
  }

  async function cargarDatos() {
    try {
      const r = await fetch('assets/data/fichas.json');
      if (!r.ok) throw new Error(r.status);
      return preparar(normalizar(await r.json()));
    } catch (e) {
      return preparar(RESPALDO);
    }
  }

  function preparar(base) {
    const porCiudad = {};
    base.ciudades.forEach(ciudad => {
      const res = {};
      const calles = base.calles.filter(c => c.ciudad === ciudad.id).map(c => {
        const [ap, an, sp, sn] = base.totales[c.id];
        res[c.id] = { ap, an, sp, sn };
        return { ...c, total: ap + an + sp + sn };
      });
      calles.sort((a, b) => a.total - b.total);
      calles.forEach((c, i) => { c.rango = i; });
      const suma = calles.reduce((s, c) => { const d = res[c.id]; return { ap: s.ap + d.ap, an: s.an + d.an, sp: s.sp + d.sp, sn: s.sn + d.sn }; }, { ap: 0, an: 0, sp: 0, sn: 0 });
      const fichas = [];
      calles.forEach(c => {
        const d = res[c.id];
        [['actividad', 'positiva', d.ap], ['actividad', 'negativa', d.an], ['seguridad', 'positiva', d.sp], ['seguridad', 'negativa', d.sn]]
          .forEach(([variable, valoracion, n]) => { for (let i = 0; i < n; i++) fichas.push({ calle: c, variable, valoracion }); });
      });
      const mezcla = azar(11);
      for (let i = fichas.length - 1; i > 0; i--) {
        const j = Math.floor(mezcla() * (i + 1));
        [fichas[i], fichas[j]] = [fichas[j], fichas[i]];
      }
      fichas.forEach((f, i) => { f.n = i + 1; });
      const maxLado = Math.max(...calles.map(c => Math.max(res[c.id].ap + res[c.id].an, res[c.id].sp + res[c.id].sn)));
      const maxValor = Math.max(...calles.map(c => Math.max(...Object.values(res[c.id]))));
      const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      const jornadas = Object.entries((base.porJornada || {})[ciudad.id] || {}).sort(([a], [b]) => a.localeCompare(b))
        .map(([id, [ap, an, sp, sn]]) => ({ id, etiqueta: `${Number(id.slice(8))} ${meses[Number(id.slice(5, 7)) - 1]}`, ap, an, sp, sn }));
      porCiudad[ciudad.id] = { ciudad, calles, res, suma, fichas, maxLado, maxValor, jornadas, total: fichas.length };
    });
    return { ciudades: base.ciudades, porCiudad };
  }

  const balance = (p, n) => (p + n === 0 ? 0 : (p - n) / (p + n));

  /* ---------- la mitad ---------- */

  let contadorGradientes = 0;

  function paradas(p, n) {
    const total = p + n;
    if (n === 0) return [[0, '#FCE6D6'], [.45, '#F6A774'], [1, COLOR.pos]];
    if (p === 0) return [[0, '#D2CCFA'], [.5, '#6C63F0'], [1, COLOR.negOsc]];
    const t = Math.sqrt(n / total);
    return [[0, '#CFC9FA'], [Math.max(t - .22, .05), COLOR.neg], [Math.min(t + .18, .95), '#EE7FA6'], [1, COLOR.posLuz]];
  }

  function defsDe(svg) {
    return $('defs', svg) || crear('defs', {}, svg);
  }

  function arco(r, lado) {
    return `M0 ${-r} A${r} ${r} 0 0 ${lado < 0 ? 0 : 1} 0 ${r} Z`;
  }

  function dibujarMitad(svg, padre, { r, lado, p, n, clase = '' }) {
    const g = crear('g', { class: `mitad ${clase}`.trim() }, padre);
    if (p + n === 0) {
      const rv = Math.max(r, 16);
      crear('path', { d: arco(rv, lado), fill: 'rgba(255,255,255,.35)', stroke: COLOR.tinta3, 'stroke-dasharray': '4 5', class: 'mitad__forma' }, g);
      return g;
    }
    const defs = defsDe(svg);
    const id = `grad-${++contadorGradientes}`;
    const rg = crear('radialGradient', { id, cx: 0, cy: 0, r, gradientUnits: 'userSpaceOnUse' }, defs);
    paradas(p, n).forEach(([o, c]) => crear('stop', { offset: o, 'stop-color': c }, rg));
    const idBrillo = `brillo-${contadorGradientes}`;
    const lg = crear('linearGradient', { id: idBrillo, x1: 0, y1: 0, x2: lado * r * .6, y2: 0, gradientUnits: 'userSpaceOnUse' }, defs);
    crear('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .45 }, lg);
    crear('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, lg);
    crear('path', { d: arco(r, lado), fill: `url(#${id})`, class: 'mitad__forma' }, g);
    crear('path', { d: arco(r, lado), fill: `url(#${idBrillo})`, 'pointer-events': 'none' }, g);
    return g;
  }

  function dibujarPar(svg, padre, d, k, { minimo = 10, linea = true } = {}) {
    const g = crear('g', {}, padre);
    const rA = Math.max(k * Math.sqrt(d.ap + d.an), minimo);
    const rS = Math.max(k * Math.sqrt(d.sp + d.sn), minimo);
    const izq = dibujarMitad(svg, g, { r: rA, lado: -1, p: d.ap, n: d.an });
    const der = dibujarMitad(svg, g, { r: rS, lado: 1, p: d.sp, n: d.sn });
    izq.setAttribute('transform', 'translate(-1 0)');
    der.setAttribute('transform', 'translate(1 0)');
    if (linea) crear('line', { x1: 0, x2: 0, y1: -Math.max(rA, rS) - 4, y2: Math.max(rA, rS) + 4, stroke: '#fff', 'stroke-width': 1.5 }, g);
    return { g, rA, rS };
  }

  function esferaSuelta(d, tam = 120) {
    const svg = crear('svg', { viewBox: `${-tam / 2} ${-tam / 2} ${tam} ${tam}`, 'aria-hidden': 'true' });
    const max = Math.max(d.ap + d.an, d.sp + d.sn, 1);
    dibujarPar(svg, svg, d, (tam / 2 - 4) / Math.sqrt(max), { minimo: 6 });
    return svg;
  }

  function relacionDe(d) {
    const a = balance(d.ap, d.an), s = balance(d.sp, d.sn);
    if (d.ap + d.an + d.sp + d.sn === 0) return { tipo: 'sin', simbolo: '·', texto: 'sin registros' };
    if ((a >= 0) === (s >= 0)) return { tipo: 'coinciden', simbolo: '=', texto: 'coinciden', detalle: a >= 0 ? 'ambas positivas' : 'ambas negativas' };
    return { tipo: 'contradicen', simbolo: '≠', texto: 'se contradicen', detalle: a > 0 ? 'actividad + / seguridad −' : 'actividad − / seguridad +' };
  }

  /* ---------- reproductor: el visitante controla el tiempo ---------- */

  function reproductor(raiz, { duracion, pintar, textos, alTerminar, alMover, paradas = [], alParar }) {
    const boton = $('[data-accion]', raiz);
    const texto = $('[data-texto]', raiz);
    const rango = $('[data-avance]', raiz);
    const T = duracion;
    const pista = $('.reproductor__pista', raiz);
    const frases = textos.pista || ['Arrastra la línea', 'Arrastra la línea', 'Arrastra la línea'];
    const estado = { t: 0, dir: 1, vel: 1, raf: null, jugando: false, meta: null };

    function rotular() {
      raiz.classList.toggle('is-reproduciendo', estado.jugando);
      if (estado.jugando && estado.meta !== null) texto.textContent = textos.yendo || textos.pausa;
      else if (estado.jugando) texto.textContent = textos.pausa;
      else if (estado.t <= 0) texto.textContent = textos.inicio;
      else if (estado.t >= T) texto.textContent = textos.fin;
      else texto.textContent = textos.seguir;
    }

    function dibujar() {
      pintar(estado.t);
      const p = estado.t / T;
      rango.value = Math.round(p * 1000);
      rango.style.setProperty('--avance', `${p * 100}%`);
      if (pista) pista.textContent = p <= 0 ? frases[0] : p >= 1 ? frases[2] : frases[1];
      rotular();
      alMover?.(p);
    }

    function correr(dir, impulso = 1) {
      cancelAnimationFrame(estado.raf);
      estado.dir = dir;
      estado.meta = null;
      estado.impulso = impulso;
      if (REDUCIR) {
        estado.t = dir > 0 ? T : 0;
        estado.jugando = false;
        dibujar();
        alTerminar?.(dir);
        return;
      }
      estado.jugando = true;
      let antes = performance.now();
      const paso = ahora => {
        const dt = (ahora - antes) * estado.vel * (estado.impulso || 1) * (dir < 0 ? (textos.vuelta || 1.6) : 1);
        antes = ahora;
        estado.t = limitar(estado.t + dt * dir, 0, T);
        if (estado.meta !== null && (dir > 0 ? estado.t >= estado.meta : estado.t <= estado.meta)) {
          estado.t = estado.meta;
          estado.meta = null;
          estado.jugando = false;
          dibujar();
          alParar?.(estado.t / T);
          return;
        }
        const listo = dir > 0 ? estado.t >= T : estado.t <= 0;
        if (listo) estado.jugando = false;
        dibujar();
        if (listo) alTerminar?.(dir);
        else estado.raf = requestAnimationFrame(paso);
      };
      estado.raf = requestAnimationFrame(paso);
      rotular();
    }

    function pausar() {
      const siguientes = paradas.map(p => p * T).filter(p => (estado.dir > 0 ? p > estado.t + 1 : p < estado.t - 1));
      if (siguientes.length && !REDUCIR) {
        estado.meta = estado.dir > 0 ? Math.min(...siguientes) : Math.max(...siguientes);
        texto.textContent = textos.yendo || textos.pausa;
        return;
      }
      cancelAnimationFrame(estado.raf);
      estado.jugando = false;
      rotular();
      alParar?.(estado.t / T);
    }

    function ir(p) {
      cancelAnimationFrame(estado.raf);
      estado.jugando = false;
      estado.t = limitar(p) * T;
      dibujar();
    }

    boton.addEventListener('click', () => {
      if (estado.jugando && estado.meta === null) pausar();
      else if (estado.jugando) { estado.meta = null; cancelAnimationFrame(estado.raf); estado.jugando = false; rotular(); alParar?.(estado.t / T); }
      else if (estado.t >= T) correr(-1);
      else if (estado.t <= 0) correr(1);
      else { correr(estado.dir); if (paradas.length) pausar(); }
    });
    rango.addEventListener('input', () => {
      cancelAnimationFrame(estado.raf);
      estado.jugando = false;
      estado.t = (rango.value / 1000) * T;
      dibujar();
    });
    $$('[data-vel]', raiz).forEach(b => b.addEventListener('click', () => {
      estado.vel = Number(b.dataset.vel);
      $$('[data-vel]', raiz).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));

    return {
      correr, pausar, ir, dibujar,
      get t() { return estado.t; },
      get T() { return T; },
      get jugando() { return estado.jugando; },
      get completo() { return estado.t >= T; }
    };
  }

  /* ---------- leyendas laterales ---------- */

  function leyendas() {
    $$('[data-leyenda]').forEach(ley => {
      const pestana = $('.leyenda__pestana', ley);
      const poner = abierta => {
        ley.classList.toggle('is-abierta', abierta);
        pestana.setAttribute('aria-expanded', String(abierta));
        ley.closest('.escena')?.classList.toggle(`con-leyenda-${ley.classList.contains('leyenda--derecha') ? 'der' : 'izq'}`, abierta);
      };
      pestana.addEventListener('click', () => poner(!ley.classList.contains('is-abierta')));
      $('[data-cerrar-leyenda]', ley)?.addEventListener('click', () => { poner(false); pestana.focus(); });
      ley.addEventListener('keydown', e => { if (e.key === 'Escape') { poner(false); pestana.focus(); } });
      poner(ley.hasAttribute('data-abierta-escritorio') && window.matchMedia('(min-width: 1200px)').matches);
    });

    const mini = (nombre, dibujo) => { const s = $(`[data-mini="${nombre}"]`); if (s) dibujo(s); };
    mini('color', s => {
      crear('circle', { cx: -14, r: 12, fill: COLOR.pos }, s);
      crear('circle', { cx: 14, r: 12, fill: COLOR.neg }, s);
    });
    mini('lados', s => dibujarPar(s, s, { ap: 9, an: 0, sp: 0, sn: 9 }, 10));
    mini('forma', s => dibujarPar(s, s, { ap: 10, an: 3, sp: 3, sn: 12 }, 9));
    mini('degradado', s => { const g = crear('g', { transform: 'translate(-12 0)' }, s); dibujarMitad(s, g, { r: 34, lado: 1, p: 5, n: 5 }); });
    mini('tamano', s => {
      const g = crear('g', { transform: 'translate(-6 8)' }, s);
      dibujarMitad(s, g, { r: 30, lado: -1, p: 0, n: 9 });
      dibujarMitad(s, g, { r: 15, lado: 1, p: 0, n: 2 });
    });
    mini('capas', s => {
      [30, 21, 12].forEach((r, i) => {
        const g = crear('g', { transform: `translate(${-4 - i * 9} 0)` }, s);
        dibujarMitad(s, g, { r, lado: -1, p: 2, n: 3 });
      });
    });
  }

  /* ---------- portada, acerca y cierre: la esfera de los dos puertos ---------- */

  function esferaPortada(svg, datos, variante = 'portada') {
    if (!svg) return;
    const val = datos.porCiudad.valparaiso.suma, ba = datos.porCiudad['buenos-aires'].suma;
    const K = 16.5;
    const curvaSuave = 'cubic-bezier(.22,.9,.24,1)';
    const D = variante === 'cierre' ? 2600 : 4800;

    const anillo = crear('g', { class: 'esfera__anillo' }, svg);
    if (variante === 'about') {
      for (let i = 0; i < 8; i++) {
        const a0 = (i * 45 + 3) * Math.PI / 180, a1 = ((i + 1) * 45 - 3) * Math.PI / 180;
        crear('path', {
          d: `M${252 * Math.cos(a0)} ${252 * Math.sin(a0)} A252 252 0 0 1 ${252 * Math.cos(a1)} ${252 * Math.sin(a1)}`,
          fill: 'none', stroke: '#fff', 'stroke-width': 36, opacity: .55, pathLength: 1, 'stroke-dasharray': 1, class: 'esfera__segmento'
        }, anillo);
      }
      crear('circle', { r: 226, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '2 9', opacity: .9, class: 'esfera__puntos' }, svg);
    } else {
      crear('circle', { r: 252, fill: 'none', stroke: '#fff', 'stroke-width': 42, opacity: .45, pathLength: 1, 'stroke-dasharray': 1, transform: 'rotate(-90)', class: 'esfera__segmento' }, anillo);
    }
    crear('circle', { r: 222, fill: '#fff', opacity: .14 }, svg);

    const az = azar(variante === 'about' ? 9 : 3);
    const pixeles = crear('g', {}, svg);
    const totalPos = val.ap + val.sp + ba.ap + ba.sp, totalTodo = totalPos + val.an + val.sn + ba.an + ba.sn;
    const listaPix = [];
    if (variante !== 'cierre') {
      for (let i = 0; i < 150; i++) {
        const ang = az() * Math.PI * 2, d0 = 260 + az() * 80, d1 = az() * 170;
        const r = crear('rect', { x: -5, y: -5, width: 10, height: 10, rx: 1.5, fill: i / 150 < totalPos / totalTodo ? COLOR.pos : COLOR.neg }, pixeles);
        listaPix.push({ r, x0: Math.cos(ang) * d0, y0: Math.sin(ang) * d0, x1: Math.cos(ang + 1) * d1, y1: Math.sin(ang + 1) * d1, demora: az() * 500 });
      }
    }

    const gv = crear('g', {}, svg);
    dibujarPar(svg, gv, val, K, { linea: false });
    const gb = crear('g', {}, svg);
    dibujarPar(svg, gb, ba, K, { linea: false });
    $$('.mitad__forma', gb).forEach(p => { p.setAttribute('stroke', '#fff'); p.setAttribute('stroke-width', 3); });
    const eje = crear('line', { x1: 0, x2: 0, y1: -232, y2: 232, stroke: '#fff', 'stroke-width': 2 }, svg);

    const mitadesVal = $$(':scope > g > .mitad', gv);
    const mitadesBA = $$(':scope > g > .mitad', gb);
    if (REDUCIR) {
      pixeles.remove();
      $$('.esfera__segmento', svg).forEach(s => s.setAttribute('stroke-dasharray', 'none'));
      return;
    }

    const abrir = variante === 'about' ? 34 : 18;
    $$('.esfera__segmento', svg).forEach((s, i) => s.animate([{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: .55 }], { duration: variante === 'about' ? 900 : 1500, delay: i * 150, easing: curvaSuave, fill: 'both' }));
    listaPix.forEach(p => {
      p.r.animate([
        { transform: `translate(${p.x0}px, ${p.y0}px) rotate(45deg)`, opacity: 0 },
        { transform: `translate(${p.x0 * .8}px, ${p.y0 * .8}px) rotate(20deg)`, opacity: 1, offset: .2 },
        { transform: `translate(${p.x1}px, ${p.y1}px) rotate(0deg)`, opacity: 1, offset: .75 },
        { transform: 'translate(0px, 0px) scale(.2)', opacity: 0 }
      ], { duration: 1900, delay: p.demora, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both' });
    });
    const salto = 'cubic-bezier(.34,1.25,.5,1)';
    mitadesVal.forEach((m, i) => {
      const lado = i === 0 ? -1 : 1;
      m.animate(variante === 'cierre' ? [
        { transform: `translateX(${lado * 120}px)`, opacity: 0 },
        { transform: `translateX(${lado * 5}px)`, opacity: 1 }
      ] : [
        { transform: `translateX(${lado * 330}px) scale(.25)`, opacity: 0 },
        { transform: `translateX(${lado * 330}px) scale(.25)`, opacity: 0, offset: .3 },
        { transform: 'translateX(0px) scale(1)', opacity: 1, offset: .52, easing: curvaSuave },
        { transform: 'translateX(0px) scale(1)', opacity: 1, offset: .6, easing: salto },
        { transform: `translateX(${lado * abrir}px) scale(1)`, opacity: 1, offset: .74 },
        { transform: `translateX(${lado * abrir}px) scale(1)`, opacity: 1, offset: .84, easing: salto },
        { transform: `translateX(${lado * 5}px) scale(1)`, opacity: 1 }
      ], { duration: D, easing: variante === 'cierre' ? curvaSuave : 'linear', fill: 'both' });
    });
    mitadesBA.forEach((m, i) => {
      const lado = i === 0 ? -1 : 1;
      m.animate([
        { transform: 'translateX(0px) scale(0)', opacity: 0 },
        { transform: 'translateX(0px) scale(0)', opacity: 0, offset: .62, easing: curvaSuave },
        { transform: `translateX(${lado * 8}px) scale(1.01)`, opacity: 1, offset: .8 },
        { transform: `translateX(${lado * 4}px) scale(1)`, opacity: 1 }
      ], { duration: D, fill: 'both' });
    });
    eje.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(0)', opacity: 0, offset: .45 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 2600, easing: curvaSuave, fill: 'both' });

    setTimeout(() => {
      const amplitud = variante === 'about' ? 12 : 8;
      mitadesVal.forEach((m, i) => {
        const lado = i === 0 ? -1 : 1;
        m.animate([{ transform: `translateX(${lado * 5}px)` }, { transform: `translateX(${lado * amplitud}px)` }], { duration: 3600, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', fill: 'both' });
      });
      mitadesBA.forEach((m, i) => {
        const lado = i === 0 ? -1 : 1;
        m.animate([{ transform: `translateX(${lado * 4}px) scale(1)` }, { transform: `translateX(${lado * 4}px) scale(1.025)` }], { duration: 3600, delay: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', fill: 'both' });
      });
      if (variante === 'about') {
        anillo.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 160000, iterations: Infinity });
        $('.esfera__puntos', svg)?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 90000, iterations: Infinity });
      }
    }, D);
  }

  function cifrasPortada(datos) {
    $$('[data-cifra]').forEach(n => {
      const v = datos.porCiudad.valparaiso.total + datos.porCiudad['buenos-aires'].total;
      n.textContent = '0';
      setTimeout(() => contar(n, v, 2200), REDUCIR ? 0 : 900);
    });
  }

  function selectorCiudad(contenedor, datos, alCambiar) {
    if (!contenedor) return;
    const chico = contenedor.classList.contains('selector-ciudad--chico');
    contenedor.innerHTML = datos.ciudades.map((c, i) => `
      <button class="ciudad-boton" type="button" data-ciudad="${c.id}" aria-pressed="${i === 0}">
        <strong>${c.nombre}</strong>${chico ? '' : `<small>${c.sector} · ${datos.porCiudad[c.id].total} fichas · ${c.jornadas} jornadas</small>`}
      </button>`).join('');
    $$('.ciudad-boton', contenedor).forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      $$('.ciudad-boton', contenedor).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      alCambiar(b.dataset.ciudad);
    }));
  }

  /* ---------- 01 · vista general: la cápsula de cada puerto ---------- */

  const facilSalto = t => { const c1 = 1.4, c3 = c1 + 1; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

  function vistaCalles(datos) {
    const seccion = $('#calles');
    const svg = $('#vis-calles');
    if (svg && MOVIL) svg.setAttribute('viewBox', '-600 -350 1200 620');
    if (!seccion || !svg) return;
    const ficha = $('.ficha-calle', seccion);
    const escena = $('.escena-calles', seccion);
    const chips = $('.chips-calles', seccion);
    const estadoTexto = $('[data-estado]', seccion);
    const botonRecorrer = $('[data-recorrer]', seccion);
    const R_MAX = 166, BASE = 26, PASO = 112, CRECE = 1.14;
    const N = 4;
    const T = 2200, DESFASE = .09, TRAMO = 1 - DESFASE * 3;
    const inicioCapa = j => (N - 1 - j) * DESFASE;
    const finCapa = j => inicioCapa(j) + TRAMO;
    const salida = x => 1 - Math.pow(1 - x, 3);

    let cd = null, mitades = [], forma = null, eje = null, brillo = null, K = 1, pendiente = null, recorrido = null, activa = null, visto = false;
    const junta = {};
    let objetivoJunta = null, rafJunta = null;

    function juntar(id) {
      objetivoJunta = id;
      svg.classList.toggle('hay-junta', id !== null);
      $$('.calle, .rotulo', svg).forEach(g => g.classList.toggle('is-junta', g.dataset.calle === id));
      const grupos = $$('.calle', svg);
      if (grupos.length) {
        const padre = grupos[0].parentNode;
        grupos.sort((x, y) => (x.dataset.calle === id) - (y.dataset.calle === id) || x.dataset.orden - y.dataset.orden).forEach(g => padre.appendChild(g));
      }
      if (REDUCIR) { Object.keys(junta).forEach(k => { junta[k] = k === id ? 1 : 0; }); if (id) junta[id] = 1; pintar(rep.t); return; }
      cancelAnimationFrame(rafJunta);
      let antes = performance.now();
      const paso = ahora => {
        const dt = Math.min(ahora - antes, 50) / 1400;
        antes = ahora;
        let quieto = true;
        cd.calles.forEach(c => {
          const meta = c.id === objetivoJunta ? 1 : 0;
          const v = junta[c.id] || 0;
          const nuevo = meta > v ? Math.min(meta, v + dt) : Math.max(meta, v - dt);
          junta[c.id] = nuevo;
          if (nuevo !== meta) quieto = false;
        });
        pintar(rep.t);
        if (!quieto) rafJunta = requestAnimationFrame(paso);
      };
      rafJunta = requestAnimationFrame(paso);
    }

    const rep = reproductor($('[data-reproductor]', seccion), {
      duracion: T,
      pintar: t => pintar(t),
      textos: { pista: ['Arrastra la línea para abrir la cápsula', 'Arrastra hacia adelante o hacia atrás', 'Arrastra hacia atrás para cerrarla'], inicio: 'Abrir la cápsula', fin: 'Cerrar la cápsula', pausa: 'Detener en esta capa', yendo: 'Deteniendo…', seguir: 'Siguiente capa', vuelta: 1.3 },
      paradas: [0, 1, 2, 3].map(k => finCapa(N - 1 - k)),
      alParar: p => {
        if (p <= 0 || p >= 1) return;
        const abiertas = [...cd.calles].reverse().filter(c => p >= finCapa(c.rango) - .01);
        decir(abiertas.length ? `${abiertas.length} de ${N} capas abiertas: ${abiertas.map(c => c.nombre).join(', ')}.` : 'La cápsula empieza a abrirse.');
      },
      alMover: p => {
        svg.classList.toggle('is-abierta', p > 0);
        if (p < 1 && activa) deseleccionar();
        if (p <= 0) decir(`La cápsula de ${cd.ciudad.nombre} guarda sus cuatro calles una dentro de otra.`);
        else if (p < 1) decir('Cada capa se separa y desde dentro aparece la siguiente.');
        else decir('La cápsula está abierta. Haz clic en una calle para juntar sus mitades y ver su ficha.');
      },
      alTerminar: dir => {
        if (dir > 0) {
          decir('Elige una calle para ver su ficha.');
          const cb = pendiente; pendiente = null; cb?.();
        }
      }
    });

    function decir(t) { if (estadoTexto) estadoTexto.textContent = t; }

    function construir(id) {
      cd = datos.porCiudad[id];
      limpiar(svg);
      mitades = [];
      Object.keys(junta).forEach(k => delete junta[k]);
      objetivoJunta = null;
      svg.classList.remove('hay-junta');
      activa = null;
      K = R_MAX / Math.sqrt(cd.maxLado);
      const defs = defsDe(svg);
      const halo = crear('radialGradient', { id: 'halo-capsula', cx: 0, cy: 0, r: 300, gradientUnits: 'userSpaceOnUse' }, defs);
      crear('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .9 }, halo);
      crear('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, halo);
      brillo = crear('ellipse', { rx: 300, ry: 260, fill: 'url(#halo-capsula)' }, svg);
      forma = crear('rect', { class: 'capsula-forma', fill: 'rgba(255,255,255,.22)', stroke: '#fff', 'stroke-width': 22, 'stroke-opacity': .62 }, svg);
      eje = crear('line', { x1: 0, x2: 0, y1: -200, y2: 200, stroke: '#fff', 'stroke-width': 2 }, svg);
      crear('text', { x: -16, y: 248, 'text-anchor': 'end', class: 'titulo-lado', fill: COLOR.posRojo, texto: 'Actividad urbana' }, svg);
      crear('text', { x: 16, y: 248, class: 'titulo-lado', fill: COLOR.neg, texto: 'Seguridad' }, svg);
      const capsula = crear('g', { class: 'capsula' }, svg);
      const rotulos = crear('g', { class: 'rotulos' }, svg);
      const zonas = crear('g', { class: 'zonas-toque' }, svg);

      let rAbierta = 0;
      [-1, 1].forEach(lado => {
        cd.calles.map(c => {
          const d = cd.res[c.id];
          const p = lado < 0 ? d.ap : d.sp, q = lado < 0 ? d.an : d.sn;
          return { c, d, p, q, r: Math.max(K * Math.sqrt(p + q), 14) };
        }).sort((a, b) => b.r - a.r).forEach(({ c, d, p, q, r }) => {
          rAbierta = Math.max(rAbierta, r);
          const g = crear('g', {
            class: 'calle', 'data-calle': c.id, tabindex: lado < 0 ? 0 : -1, role: 'button',
            'aria-label': `${c.nombre}: actividad urbana ${d.ap} positivas y ${d.an} negativas; seguridad ${d.sp} positivas y ${d.sn} negativas; ${c.relacion}.`
          }, capsula);
          g.dataset.orden = capsula.children.length;
          const m = dibujarMitad(svg, g, { r, lado, p, n: q });
          const rot = crear('g', { class: 'rotulo', 'data-calle': c.id }, rotulos);
          const guia = crear('line', { x1: 0, x2: 0, stroke: COLOR.tinta, 'stroke-opacity': .35, 'stroke-width': 1 }, rot);
          const nombre = crear('text', { x: lado * 2, 'text-anchor': lado < 0 ? 'end' : 'start', class: 'etiqueta', texto: c.nombre }, rot);
          const cifra = crear('text', { x: lado * 6, 'text-anchor': lado < 0 ? 'end' : 'start', class: 'etiqueta etiqueta--cifra', texto: `${p + q} ${p + q === 1 ? 'ficha' : 'fichas'}` }, rot);
          const toque = crear('path', { d: arco(r, lado), fill: 'transparent', class: 'zona-toque', 'data-calle': c.id }, zonas);
          mitades.push({ m, lado, j: c.rango, r, rot, guia, nombre, cifra, id: c.id, toque });
          toque.addEventListener('click', e => { e.stopPropagation(); if (!rep.completo) abrirY(() => seleccionar(c.id)); else seleccionar(c.id); });
          g.addEventListener('click', e => { e.stopPropagation(); if (!rep.completo) abrirY(() => seleccionar(c.id)); else seleccionar(c.id); });
          g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rep.completo ? seleccionar(c.id) : abrirY(() => seleccionar(c.id)); } });
        });
      });
      const techo = -(rAbierta + 66);
      const radios = {};
      mitades.forEach(mm => { radios[mm.id] = Math.max(radios[mm.id] || 0, mm.r); });
      mitades.forEach(mm => { mm.rMax = radios[mm.id]; });
      mitades.forEach(mm => { mm.fila = techo - 14 - (N - 1 - mm.j) * 21; });

      chips.innerHTML = '';
      [...cd.calles].reverse().forEach(c => {
        const b = document.createElement('button');
        b.className = 'chip';
        b.type = 'button';
        b.dataset.calle = c.id;
        b.setAttribute('aria-pressed', 'false');
        b.textContent = c.nombre;
        b.addEventListener('click', () => { pararRecorrido(); abrirY(() => seleccionar(c.id)); });
        chips.appendChild(b);
      });
      svg.setAttribute('aria-label', `Las cuatro calles de ${cd.ciudad.nombre} como mitades anidadas que se abren por capas: ${[...cd.calles].reverse().map(c => c.nombre).join(', ')}.`);
      ficha.hidden = true;
      escena.classList.remove('tiene-ficha');
      svg.classList.remove('hay-seleccion');
      actualizarEscala();
      rep.ir(0);
    }

    function pintar(t) {
      let ancho = 0, alto = 0;
      mitades.forEach(mm => {
        const { m, lado, j, r, rot, guia, nombre, cifra, fila, id, toque } = mm;
        const p = t / T;
        const pop = j === N - 1 ? 1 : salida(limitar((p - inicioCapa(j)) / .16));
        const mov = salida(limitar((p - inicioCapa(j)) / TRAMO));
        const xAbierta = lado * (BASE + j * PASO) * mov;
        const h = curva(junta[id] || 0);
        let otro = 0, foco = null;
        for (const k in junta) if (k !== id && curva(junta[k]) > otro) { otro = curva(junta[k]); foco = k; }
        const apaga = 1 - .7 * otro;
        const s0 = .55 + .45 * pop;
        let xLibre = xAbierta, sLibre = s0;
        if (otro > 0 && foco) {
          const unido = mitades.find(o => o.id === foco && o.lado === lado);
          const exterior = mitades.find(o => o.j === N - 1 && o.lado === lado && o.id !== foco) || mm;
          const rUnido = unido ? unido.r * CRECE : 0;
          const orden = mitades.filter(o => o.lado === lado && o.id !== foco).sort((u, w) => u.j - w.j).indexOf(mm);
          const espacio = Math.max(0, 572 - rUnido - 26 - exterior.r * .78);
          const paso = Math.min(PASO, espacio / Math.max(1, N - 2));
          const destino = lado * (rUnido + 26 + orden * paso) * mov;
          xLibre = mezclar(xAbierta, destino, otro);
          sLibre = s0 * (1 - .22 * otro);
        }
        const x = mezclar(xLibre, lado * 2, h);
        const s = mezclar(sLibre, s0 * CRECE, h);
        m.setAttribute('transform', `translate(${x.toFixed(2)} 0) scale(${s.toFixed(3)})`);
        toque.setAttribute('transform', `translate(${x.toFixed(2)} 0) scale(${s.toFixed(3)})`);
        toque.style.pointerEvents = pop > .5 ? 'all' : 'none';
        m.setAttribute('opacity', (limitar(pop * 1.4) * apaga).toFixed(3));
        if (pop > 0) {
          ancho = Math.max(ancho, Math.abs(xAbierta) + r * s0);
          alto = Math.max(alto, r * s0);
        }
        const v = limitar((mov - .75) / .25);
        rot.setAttribute('transform', `translate(${x.toFixed(2)} 0)`);
        rot.setAttribute('opacity', (v * (1 - otro)).toFixed(3));
        guia.setAttribute('y1', -r * s - 6);
        guia.setAttribute('y2', fila + 6);
        guia.setAttribute('opacity', (1 - h).toFixed(3));
        nombre.setAttribute('y', mezclar(fila, -mm.rMax * CRECE - 14, h));
        const unida = h > .5;
        nombre.setAttribute('text-anchor', unida ? 'middle' : lado < 0 ? 'end' : 'start');
        nombre.setAttribute('x', unida ? 0 : lado * 2);
        nombre.setAttribute('opacity', (unida ? (lado < 0 ? (h - .5) * 2 : 0) : 1 - h * 2).toFixed(3));
        cifra.setAttribute('y', r * s + 24);
        cifra.setAttribute('x', (lado * 6 + lado * 8 * h).toFixed(1));
      });
      const media = Math.max(ancho, alto) === ancho ? ancho : alto;
      const ax = Math.max(ancho, alto) + 52, ay = alto + 52;
      const rx = Math.min(ax, ay);
      forma.setAttribute('x', -ax);
      forma.setAttribute('y', -ay);
      forma.setAttribute('width', 2 * ax);
      forma.setAttribute('height', 2 * ay);
      forma.setAttribute('rx', rx);
      const p = t / T;
      eje.setAttribute('y1', -ay + 6);
      eje.setAttribute('y2', ay - 6);
      eje.setAttribute('opacity', mezclar(.5, .95, p).toFixed(3));
      brillo.setAttribute('rx', ax + 60);
      brillo.setAttribute('ry', ay + 90);
      brillo.setAttribute('opacity', mezclar(1, .45, p));
      void media;
    }

    function abrirY(cb) {
      if (rep.completo) { cb(); return; }
      pendiente = cb;
      rep.correr(1, 3);
    }

    function seleccionar(id) {
      if (activa === id && !recorrido) { deseleccionar(); return; }
      activa = id;
      juntar(id);
      svg.classList.add('hay-seleccion');
      $$('.calle, .rotulo', svg).forEach(g => g.classList.toggle('is-activa', g.dataset.calle === id));
      $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.calle === id)));
      mostrarFicha(id);
    }

    function deseleccionar() {
      activa = null;
      if (cd) juntar(null);
      svg.classList.remove('hay-seleccion');
      $$('.calle, .rotulo', svg).forEach(g => g.classList.remove('is-activa'));
      $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', 'false'));
      ficha.hidden = true;
      escena.classList.remove('tiene-ficha');
      escena.style.minHeight = '';
    }

    function mostrarFicha(id) {
      const orden = [...cd.calles].reverse();
      const idx = orden.findIndex(c => c.id === id);
      const c = orden[idx];
      const d = cd.res[id];
      const rel = relacionDe(d);
      const max = cd.maxValor;
      const fila = (titulo, p, q) => `
        <div class="barra-fila">
          <p class="barra-fila__titulo">${titulo} <span>+${p} · −${q} · ${pct(p, q)} positivas</span></p>
          <div class="barra" aria-hidden="true"><i class="barra__pos" data-ancho="${(p / max) * 100}"></i><i class="barra__neg" data-ancho="${(q / max) * 100}"></i></div>
        </div>`;
      const anterior = orden[(idx - 1 + N) % N];
      const siguiente = orden[(idx + 1) % N];
      $('.ficha-calle__contenido', ficha).innerHTML = `
        <p class="antetitulo">${cd.ciudad.nombre} · calle ${idx + 1} de ${N}</p>
        <h3>${c.nombre}</h3>
        <p class="etiqueta-relacion etiqueta-relacion--${c.tipo || rel.tipo}"><b>${rel.simbolo}</b> ${c.relacion}</p>
        ${fila('Actividad urbana', d.ap, d.an)}
        ${fila('Seguridad', d.sp, d.sn)}
        <p class="ficha-calle__texto">${c.descripcion || ''}</p>
        <div class="ficha-calle__nav">
          <button class="ficha-calle__ir" type="button" data-ir="${anterior.id}"><small>Anterior</small>${anterior.nombre}</button>
          <button class="ficha-calle__ir ficha-calle__ir--siguiente" type="button" data-ir="${siguiente.id}"><small>Siguiente</small>${siguiente.nombre}</button>
        </div>`;
      const cont = $('.ficha-calle__contenido', ficha);
      $$('[data-ir]', cont).forEach(b => b.addEventListener('click', () => { pararRecorrido(); seleccionar(b.dataset.ir); }));
      ficha.hidden = false;
      escena.classList.add('tiene-ficha');
      escena.style.minHeight = window.matchMedia('(min-width: 992px)').matches ? `${ficha.offsetHeight}px` : '';
      if (!REDUCIR) {
        const origen = $(`.calle[data-calle="${id}"]`, svg).getBoundingClientRect();
        const destino = ficha.getBoundingClientRect();
        const dx = origen.left + origen.width / 2 - (destino.left + destino.width / 2);
        const dy = origen.top + origen.height / 2 - (destino.top + destino.height / 2);
        ficha.getAnimations().forEach(a => a.cancel());
        ficha.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: 0 },
          { transform: 'translate(0, 0) scale(1.02)', opacity: 1, offset: .75 },
          { transform: 'none', opacity: 1 }
        ], { duration: 550, easing: 'cubic-bezier(.22,.9,.24,1)' });
      }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        $$('[data-ancho]', cont).forEach(i => { i.style.width = `${i.dataset.ancho}%`; });
      }));
    }

    function actualizarEscala() {
      const caja = $('[data-escala]');
      if (!caja || !cd) return;
      const ancho = svg.getBoundingClientRect().width || 900;
      const alto = svg.getBoundingClientRect().height || 435;
      const px = Math.min(ancho / 1200, alto / (MOVIL ? 620 : 566));
      const n = Math.max(1, Math.round(Math.pow(34 / K, 2)));
      const r = K * Math.sqrt(n) * px;
      caja.innerHTML = `<svg viewBox="0 0 ${r + 4} ${2 * r + 4}" width="${r + 4}" height="${2 * r + 4}" aria-hidden="true"><path d="M2 2 A${r} ${r} 0 0 1 2 ${2 * r + 2} Z" fill="rgba(255,255,255,.7)" stroke="${COLOR.tinta2}" stroke-dasharray="3 3"/></svg><span>en ${cd.ciudad.nombre}, esta mitad = ${n} ${n === 1 ? 'ficha' : 'fichas'}</span>`;
    }
    window.addEventListener('resize', actualizarEscala);

    function pararRecorrido() {
      if (!recorrido) return;
      clearInterval(recorrido);
      recorrido = null;
      botonRecorrer.setAttribute('aria-pressed', 'false');
      botonRecorrer.textContent = 'Recorrer las cuatro';
    }
    botonRecorrer.addEventListener('click', () => {
      if (recorrido) { pararRecorrido(); return; }
      const orden = [...cd.calles].reverse();
      let i = 0;
      const avanzar = () => { seleccionar(orden[i].id); i++; };
      botonRecorrer.setAttribute('aria-pressed', 'true');
      botonRecorrer.textContent = 'Detener recorrido';
      recorrido = -1;
      abrirY(() => {
        if (!recorrido) return;
        avanzar();
        recorrido = setInterval(() => { if (i >= N) { pararRecorrido(); return; } avanzar(); }, 3600);
      });
    });

    $('.ficha-calle__cerrar', ficha).addEventListener('click', () => { pararRecorrido(); deseleccionar(); });
    svg.addEventListener('click', () => {
      if (rep.t <= 0) rep.correr(1);
      else if (activa) { pararRecorrido(); deseleccionar(); }
    });

    selectorCiudad($('[data-selector-ciudad]', seccion), datos, id => {
      pararRecorrido();
      const cambiar = () => { construir(id); };
      if (REDUCIR) { cambiar(); return; }
      svg.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 260, easing: 'ease-in' })
        .finished.then(() => {
          cambiar();
          svg.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
        });
    });

    construir('valparaiso');
    decir('La cápsula guarda las cuatro calles una dentro de otra. Ábrela con el botón o arrastra la línea.');
    alVer(seccion, () => {
      if (visto) return;
      visto = true;
      if (rep.t <= 0) decir('La cápsula está cerrada: ábrela con el botón o arrastra la línea.');
    }, .45);
  }

  /* ---------- 02 · de la mitad a la ficha ---------- */

  const BASE_Y = 285;
  const columnaX = (i, variable) => 150 + i * 300 + (variable === 'actividad' ? -64 : 64);
  const columnaDe = (cd, c) => cd.calles.length - 1 - c.rango;

  function medidasFichas(cd) {
    let maxPos = 1, maxNeg = 1;
    cd.calles.forEach(c => {
      const d = cd.res[c.id];
      maxPos = Math.max(maxPos, d.ap, d.sp);
      maxNeg = Math.max(maxNeg, d.an, d.sn);
    });
    let mejor = { POR: 5, CELDA: 6 };
    for (let POR = 3; POR <= 14; POR++) {
      const CELDA = Math.min(18, Math.floor(112 / POR));
      if (Math.ceil(maxPos / POR) * CELDA <= 176 && Math.ceil(maxNeg / POR) * CELDA <= 176 && CELDA > mejor.CELDA) mejor = { POR, CELDA };
    }
    return { ...mejor, TAM: Math.round(mejor.CELDA * .82 * 10) / 10 };
  }

  function posicionesFichas(cd, L) {
    const pilas = {};
    return cd.fichas.map(f => {
      const i = columnaDe(cd, f.calle);
      const clave = `${f.calle.id}-${f.variable}-${f.valoracion}`;
      const k = pilas[clave] = (pilas[clave] ?? -1) + 1;
      const fila = Math.floor(k / L.POR), col = k % L.POR;
      const x = columnaX(i, f.variable) - (L.POR * L.CELDA) / 2 + col * L.CELDA + L.CELDA / 2;
      const y = f.valoracion === 'positiva' ? BASE_Y - 4 - L.CELDA / 2 - fila * L.CELDA : BASE_Y + 4 + L.CELDA / 2 + fila * L.CELDA;
      return { x, y };
    });
  }

  function limpiar(svg) {
    [...svg.children].forEach(h => { if (h.tagName !== 'title') h.remove(); });
  }

  function vistaFichas(datos) {
    const seccion = $('#fichas');
    const svg = $('#vis-fichas');
    if (!seccion || !svg) return;
    const pasos = $$('#pasos-fichas li');
    const nTotal = $('#cuenta-total'), nPos = $('#cuenta-pos'), nNeg = $('#cuenta-neg');
    const T = 4800;
    let cd = null, partes = null, filtro = 'todas', visto = false;

    const rep = reproductor($('[data-reproductor]', seccion), {
      duracion: T,
      pintar: t => pintar(t / T),
      textos: { pista: ['Arrastra la línea para armar las mitades en fichas', 'Arrastra hacia adelante o hacia atrás', 'Arrastra la línea para desarmar la mitad en fichas'], inicio: 'Transformar en fichas', fin: 'Volver a las mitades', pausa: 'Detener en esta etapa', yendo: 'Deteniendo…', seguir: 'Siguiente etapa', vuelta: 1.5 },
      paradas: [.16, .4, 1],
      alMover: () => seccion.classList.remove('espera-boton')
    });

    function contarFiltro(dur) {
      const lista = cd.fichas.filter(f => filtro === 'todas' || f.variable === filtro);
      contar(nTotal, lista.length, dur);
      contar(nPos, lista.filter(f => f.valoracion === 'positiva').length, dur);
      contar(nNeg, lista.filter(f => f.valoracion === 'negativa').length, dur);
    }

    function construir(id) {
      cd = datos.porCiudad[id];
      limpiar(svg);
      const L = medidasFichas(cd);
      const K = 120 / Math.sqrt(cd.maxLado);
      const defs = defsDe(svg);
      const gp = crear('linearGradient', { id: 'zona-pos', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      crear('stop', { offset: 0, 'stop-color': COLOR.pos, 'stop-opacity': 0 }, gp);
      crear('stop', { offset: 1, 'stop-color': COLOR.pos, 'stop-opacity': .2 }, gp);
      const gn = crear('linearGradient', { id: 'zona-neg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      crear('stop', { offset: 0, 'stop-color': COLOR.neg, 'stop-opacity': .18 }, gn);
      crear('stop', { offset: 1, 'stop-color': COLOR.neg, 'stop-opacity': 0 }, gn);

      const fondo = crear('g', { class: 'fondo-fichas' }, svg);
      crear('rect', { x: 0, y: 70, width: 1200, height: BASE_Y - 70, fill: 'url(#zona-pos)' }, fondo);
      crear('rect', { x: 0, y: BASE_Y, width: 1200, height: 205, fill: 'url(#zona-neg)' }, fondo);
      crear('line', { x1: 0, x2: 1200, y1: BASE_Y, y2: BASE_Y, stroke: '#fff', 'stroke-width': 3 }, fondo);
      crear('text', { x: 8, y: 52, 'font-size': fs(15, 1.8), 'font-weight': 700, fill: '#D9622A', texto: 'positivas · prefiero recorrerla' }, fondo);
      crear('text', { x: 8, y: MOVIL ? 500 : 508, 'font-size': fs(15, 1.8), 'font-weight': 700, fill: COLOR.neg, texto: 'negativas · prefiero evitarla' }, fondo);
      const conteos = crear('g', {}, svg);
      const nombres = crear('g', {}, svg);
      const capaMitades = crear('g', {}, svg);
      const capaRel = crear('g', {}, svg);
      const geo = {};

      cd.calles.forEach(c => {
        const i = columnaDe(cd, c);
        const cx = 150 + i * 300;
        const d = cd.res[c.id];
        crear('line', { x1: cx, x2: cx, y1: 100, y2: 470, stroke: '#fff', 'stroke-width': 1.5, opacity: .8 }, fondo);
        crear('text', { x: cx, y: 580, 'text-anchor': 'middle', 'font-size': fs(21, 1.6), 'font-weight': 600, fill: COLOR.tinta, texto: c.nombre }, nombres);
        ['actividad', 'seguridad'].forEach(v => {
          const x = columnaX(i, v);
          crear('text', { x, y: MOVIL ? 532 : 545, 'text-anchor': 'middle', 'font-size': fs(13, 1.5), fill: COLOR.tinta2, texto: v }, fondo);
          const p = v === 'actividad' ? d.ap : d.sp, q = v === 'actividad' ? d.an : d.sn;
          crear('text', { x, y: BASE_Y - 12 - Math.ceil(p / L.POR) * L.CELDA, 'text-anchor': 'middle', 'font-size': fs(15, 1.6), 'font-weight': 700, fill: '#E0603A', texto: `+${p}` }, conteos);
          crear('text', { x, y: BASE_Y + 26 + Math.ceil(q / L.POR) * L.CELDA, 'text-anchor': 'middle', 'font-size': fs(15, 1.6), 'font-weight': 700, fill: COLOR.neg, texto: `−${q}` }, conteos);
        });
        const g = crear('g', { transform: `translate(${cx} ${BASE_Y})` }, capaMitades);
        const rA = Math.max(K * Math.sqrt(d.ap + d.an), 12), rS = Math.max(K * Math.sqrt(d.sp + d.sn), 12);
        const izq = crear('g', { 'data-variable': 'actividad', class: 'mitad-lado' }, g);
        const der = crear('g', { 'data-variable': 'seguridad', class: 'mitad-lado' }, g);
        dibujarMitad(svg, izq, { r: rA, lado: -1, p: d.ap, n: d.an });
        dibujarMitad(svg, der, { r: rS, lado: 1, p: d.sp, n: d.sn });
        geo[c.id] = { cx, rA, rS, d, izq, der };
        const rel = relacionDe(d);
        crear('text', { x: cx, y: 446, 'text-anchor': 'middle', 'font-size': fs(28, 1.4), 'font-weight': 700, fill: rel.tipo === 'contradicen' ? '#C2386F' : COLOR.tinta, texto: rel.simbolo }, capaRel);
        crear('text', { x: cx, y: 472, 'text-anchor': 'middle', 'font-size': fs(16, 1.2), 'font-weight': 700, fill: COLOR.tinta, texto: c.relacion }, capaRel);
        crear('text', { x: cx, y: 494, 'text-anchor': 'middle', 'font-size': 13, fill: COLOR.tinta2, texto: MOVIL ? '' : (rel.detalle || '') }, capaRel);
      });

      const destino = posicionesFichas(cd, L);
      const az = azar(7);
      const capa = crear('g', { class: 'capa-fichas' }, svg);
      const viajeros = cd.fichas.map((f, k) => {
        const gg = geo[f.calle.id];
        const lado = f.variable === 'actividad' ? -1 : 1;
        const r = lado < 0 ? gg.rA : gg.rS;
        const p = lado < 0 ? gg.d.ap : gg.d.sp, q = lado < 0 ? gg.d.an : gg.d.sn;
        const nucleo = r * Math.sqrt(q / Math.max(p + q, 1));
        const u = az();
        const radio = f.valoracion === 'negativa' ? Math.sqrt(u) * nucleo * .88 : nucleo + Math.sqrt(u) * (r - nucleo) * .88;
        const ang = (lado < 0 ? Math.PI : 0) + (az() - .5) * (Math.PI - .4);
        const rect = crear('rect', { rx: 1.2, fill: f.valoracion === 'positiva' ? COLOR.pos : COLOR.neg, 'data-variable': f.variable }, capa);
        return {
          rect, lado,
          ex: gg.cx + Math.cos(ang) * radio, ey: BASE_Y + Math.sin(ang) * radio,
          gx: destino[k].x, gy: destino[k].y,
          rn: radio / Math.max(r, 1),
          demora: az(), desvio: (az() - .5) * 90, alto: 30 + az() * 70, giro: az() < .5 ? -1 : 1
        };
      });
      partes = { fondo, conteos, capa, capaMitades, capaRel, viajeros, geo, L };
      aplicarFiltro();
      rep.ir(0);
    }

    function pintar(q) {
      const { fondo, conteos, capaMitades, capaRel, viajeros, geo, L } = partes;
      const abre = curva(suave(q, 0, .16));
      Object.values(geo).forEach(g => {
        g.izq.setAttribute('transform', `translate(${(-30 * abre).toFixed(2)} 0)`);
        g.der.setAttribute('transform', `translate(${(30 * abre).toFixed(2)} 0)`);
      });
      capaMitades.setAttribute('opacity', (1 - suave(q, .18, .36)).toFixed(3));
      capaRel.setAttribute('opacity', (1 - suave(q, 0, .12)).toFixed(3));
      fondo.setAttribute('opacity', suave(q, .6, .9).toFixed(3));
      conteos.setAttribute('opacity', suave(q, .86, 1).toFixed(3));
      viajeros.forEach(v => {
        const pop = facilSalto(limitar((q - (.1 + v.rn * .16)) / .07));
        if (pop <= 0) { v.rect.setAttribute('opacity', 0); return; }
        const e = curva(limitar((q - (.34 + v.demora * .24)) / .36));
        const x0 = v.ex + v.lado * 30 * abre, y0 = v.ey;
        const cx = (x0 + v.gx) / 2 + v.desvio, cy = Math.min(y0, v.gy) - v.alto;
        const a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e;
        const x = a * x0 + b * cx + c * v.gx, y = a * y0 + b * cy + c * v.gy;
        const tam = L.TAM * (.6 + .4 * e) * Math.min(pop, 1.15);
        v.rect.setAttribute('x', (x - tam / 2).toFixed(2));
        v.rect.setAttribute('y', (y - tam / 2).toFixed(2));
        v.rect.setAttribute('width', tam.toFixed(2));
        v.rect.setAttribute('height', tam.toFixed(2));
        v.rect.setAttribute('transform', `rotate(${(v.giro * 90 * e).toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})`);
        v.rect.setAttribute('opacity', 1);
      });
      const activo = q < .14 ? 0 : q < .72 ? 1 : 2;
      pasos.forEach((li, i) => li.classList.toggle('is-activo', i === activo));
      svg.classList.toggle('en-fichas', q > .9);
    }

    function aplicarFiltro() {
      if (!partes) return;
      partes.viajeros.forEach(v => v.rect.classList.toggle('is-filtrada', filtro !== 'todas' && v.rect.dataset.variable !== filtro));
      $$('.mitad-lado', svg).forEach(g => g.classList.toggle('is-filtrada', filtro !== 'todas' && g.dataset.variable !== filtro));
    }

    $$('#filtro-fichas .chip').forEach(b => b.addEventListener('click', () => {
      filtro = b.dataset.variable;
      $$('#filtro-fichas .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      aplicarFiltro();
      contarFiltro(600);
    }));

    selectorCiudad($('[data-selector-ciudad]', seccion), datos, id => {
      const cambiar = () => { construir(id); contarFiltro(900); };
      if (REDUCIR) { cambiar(); return; }
      svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240 }).finished.then(() => {
        cambiar();
        svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
      });
    });

    construir('valparaiso');
    nTotal.textContent = nPos.textContent = nNeg.textContent = '0';
    alVer(seccion, () => {
      if (visto) return;
      visto = true;
      seccion.classList.add('espera-boton');
      contarFiltro(1600);
    }, .35);
  }

  /* ---------- 03 · puertos: el mosaico en capas ---------- */

  function vistaPuertos(datos) {
    const seccion = $('#puertos');
    const svg = $('#vis-puertos');
    if (!seccion || !svg) return;
    const val = datos.porCiudad.valparaiso, ba = datos.porCiudad['buenos-aires'];
    const CX = 600, CY = 410, R = 336, CEL = 19, COS = .48, H = 20, BANDA = R / 4;
    const lectura = $('#lectura-puertos');
    const textoBase = `<span>Actividad positiva: <strong>Valparaíso ${pct(val.suma.ap, val.suma.an)}</strong> · <strong>Buenos Aires ${pct(ba.suma.ap, ba.suma.an)}</strong></span><span>Seguridad positiva: <strong>Valparaíso ${pct(val.suma.sp, val.suma.sn)}</strong> · <strong>Buenos Aires ${pct(ba.suma.sp, ba.suma.sn)}</strong></span>`;
    lectura.innerHTML = textoBase;

    const defs = defsDe(svg);
    const halo = crear('radialGradient', { id: 'halo-puertos', cx: CX, cy: CY - 60, r: R + 150, gradientUnits: 'userSpaceOnUse' }, defs);
    crear('stop', { offset: .4, 'stop-color': '#fff', 'stop-opacity': .8 }, halo);
    crear('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, halo);
    const brillo = crear('ellipse', { cx: CX, cy: CY - 50, rx: R + 150, ry: (R + 150) * .72, fill: 'url(#halo-puertos)', opacity: .35 }, svg);
    const difuso = crear('filter', { id: 'difuso-puertos', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
    crear('feGaussianBlur', { stdDeviation: 16 }, difuso);
    const resplandor = crear('filter', { id: 'resplandor', x: '-20%', y: '-60%', width: '140%', height: '220%' }, defs);
    crear('feGaussianBlur', { stdDeviation: 4 }, resplandor);
    const sombra = crear('ellipse', { cx: CX, cy: CY + 36, rx: R + 6, ry: (R + 6) * COS, fill: 'rgba(23,20,58,.14)', filter: 'url(#difuso-puertos)', opacity: 0 }, svg);

    const ciudades = [{ cd: val, x: 96 }, { cd: ba, x: 1104 }];
    const ysPar = [222, 334, 446, 558];
    const pares = [];
    ciudades.forEach(({ cd, x }) => {
      crear('text', { x, y: 128, 'text-anchor': 'middle', 'font-size': fs(24, 1.3), 'font-weight': 700, fill: COLOR.tinta, texto: cd.ciudad.nombre }, svg);
      crear('text', { x, y: 150, 'text-anchor': 'middle', 'font-size': 13, fill: COLOR.tinta2, texto: MOVIL ? '' : `${cd.total} fichas · ${cd.ciudad.jornadas} jornadas` }, svg);
      const K = 32 / Math.sqrt(cd.maxLado);
      [...cd.calles].reverse().forEach((c, k) => {
        const g = crear('g', { class: 'par-puerto', transform: `translate(${x} ${ysPar[k]})`, tabindex: 0, role: 'button', 'aria-label': `${c.nombre}, ${cd.ciudad.nombre}: ${c.relacion}` }, svg);
        dibujarPar(svg, g, cd.res[c.id], K, { minimo: 8 });
        crear('text', { x: 0, y: 54, 'text-anchor': 'middle', 'font-size': fs(14, 1.2), 'font-weight': 600, fill: COLOR.tinta, texto: c.nombre }, g);
        pares.push({ g, ciudad: cd.ciudad.id, banda: c.rango, c, cd });
      });
    });

    const coloresDe = cd => {
      const salida = [];
      cd.calles.forEach(c => {
        const d = cd.res[c.id];
        salida[c.rango] = {
          act: colorBalance(balance(d.ap, d.an)).match(/\d+/g).map(Number),
          seg: colorBalance(balance(d.sp, d.sn)).match(/\d+/g).map(Number)
        };
      });
      return salida;
    };
    const colVal = coloresDe(val), colBA = coloresDe(ba);

    const az = azar(5);
    const celdas = [];
    const radioCeldas = Math.ceil(R / CEL);
    for (let gx = -radioCeldas; gx < radioCeldas; gx++) {
      for (let gy = -radioCeldas; gy < radioCeldas; gy++) {
        const x = (gx + .5) * CEL, y = (gy + .5) * CEL;
        const dist = Math.hypot(x, y);
        if (dist > R) continue;
        const banda = Math.min(3, Math.floor(dist / BANDA));
        const izquierda = gx < 0;
        const col = (izquierda ? colVal : colBA)[banda];
        const t = Math.atan2(Math.abs(x), -y) / Math.PI;
        const rgb = col.act.map((v, k) => Math.round(mezclar(v, col.seg[k], t)));
        const luz = rgb.map(v => Math.round(mezclar(v, 255, .22)));
        const lado = rgb.map(v => Math.round(v * .8));
        const origen = ciudades[izquierda ? 0 : 1];
        const yPar = ysPar[3 - banda];
        celdas.push({ x, y, banda, izquierda, rgb, luz, lado, demora: az(), zObj: (4 - banda) * H, ox: origen.x + (az() - .5) * 60, oy: yPar + (az() - .5) * 40 });
      }
    }
    celdas.sort((a, b) => a.y - b.y || Math.abs(b.x) - Math.abs(a.x));
    const capa = crear('g', { class: 'mosaico' }, svg);
    const w = CEL - 1.6, h = (CEL - 1.6) * COS;
    celdas.forEach(c => {
      c.g = crear('g', { class: 'celda', 'data-ciudad': c.izquierda ? 'valparaiso' : 'buenos-aires', 'data-banda': c.banda }, capa);
      c.cara = crear('rect', { width: w, height: 0, fill: `rgb(${c.lado.join(',')})` }, c.g);
      c.tapa = crear('rect', { width: w, height: h, rx: 1.2, fill: `rgb(${c.rgb.join(',')})` }, c.g);
    });

    const textos = crear('g', { opacity: 0 }, svg);
    const top = CY - R * COS - 4 * H;
    crear('line', { x1: CX, x2: CX, y1: top - 26, y2: CY + R * COS + 44, stroke: COLOR.tinta, 'stroke-opacity': .45, 'stroke-dasharray': '2 5' }, textos);
    crear('text', { x: CX, y: top - 36, 'text-anchor': 'middle', 'font-size': fs(16, 1.6), 'font-weight': 700, fill: COLOR.posRojo, texto: 'actividad urbana' }, textos);
    crear('text', { x: CX, y: CY + R * COS + 60, 'text-anchor': 'middle', 'font-size': fs(16, 1.6), 'font-weight': 700, fill: COLOR.neg, texto: 'seguridad' }, textos);
    crear('text', { x: CX - 230, y: CY + R * COS + 60, 'text-anchor': 'end', 'font-size': fs(18, 1.6), 'font-weight': 700, fill: COLOR.tinta, texto: 'Valparaíso' }, textos);
    crear('text', { x: CX + 230, y: CY + R * COS + 60, 'font-size': fs(18, 1.6), 'font-weight': 700, fill: COLOR.tinta, texto: 'Buenos Aires' }, textos);

    let alto = 1;
    const LLEGA = 1300, SUBE0 = 1400, SUBE = 600, ENTRE = 340;
    const T = SUBE0 + 3 * ENTRE + SUBE + 350;
    let tActual = 0;

    function pintar(t) {
      tActual = t;
      celdas.forEach(c => {
        const vuelo = curva(limitar((t - c.demora * 420 - c.banda * 95) / (LLEGA - 420)));
        const inicioSube = SUBE0 + (3 - c.banda) * ENTRE;
        const sube = facilSalto(limitar((t - inicioSube) / SUBE)) * alto;
        const z = c.zObj * sube;
        const flash = limitar((t - inicioSube) / 200) * (1 - limitar((t - inicioSube - 300) / 700));
        const px = CX + c.x, py = CY + c.y * COS - z;
        const x = mezclar(c.ox, px, vuelo), y = mezclar(c.oy, py, vuelo);
        const s = .35 + .65 * vuelo;
        const fx = (x - w * s / 2).toFixed(1);
        c.tapa.setAttribute('x', fx);
        c.tapa.setAttribute('y', (y - h * s / 2).toFixed(1));
        c.tapa.setAttribute('width', (w * s).toFixed(1));
        c.tapa.setAttribute('height', (h * s).toFixed(1));
        c.tapa.setAttribute('fill', flash > .01 ? `rgb(${c.rgb.map((v, k) => Math.round(mezclar(v, c.luz[k] + 30, flash))).join(',')})` : `rgb(${c.rgb.join(',')})`);
        c.cara.setAttribute('x', fx);
        c.cara.setAttribute('y', (y + h * s / 2 - 1).toFixed(1));
        c.cara.setAttribute('width', (w * s).toFixed(1));
        c.cara.setAttribute('height', Math.max(0, z + 1).toFixed(1));
        c.g.setAttribute('opacity', limitar(vuelo * 2).toFixed(2));
      });
      textos.setAttribute('opacity', suave(t, LLEGA * .7, LLEGA + 600));
      sombra.setAttribute('opacity', suave(t, 500, LLEGA));
      svg.classList.toggle('is-reunido', t >= T);
    }

    const RITMO = MOVIL ? .65 : 1;
    const rep = reproductor($('[data-reproductor]', seccion), {
      duracion: T * RITMO,
      pintar: t => pintar(t / RITMO),
      textos: { pista: ['Arrastra la línea para armar el mosaico', 'Arrastra hacia adelante o hacia atrás', 'Arrastra hacia atrás para desarmar el mosaico'], inicio: 'Armar el mosaico', fin: 'Desarmar el mosaico', pausa: 'Detener en esta capa', yendo: 'Deteniendo…', seguir: 'Siguiente capa', vuelta: 1 },
      paradas: [LLEGA / T, ...[0, 1, 2, 3].map(k => (SUBE0 + k * ENTRE + SUBE) / T)],
      alTerminar: dir => {
        if (dir > 0 && !REDUCIR) brillo.animate([{ opacity: .35 }, { opacity: 1 }, { opacity: .7 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
        if (dir < 0) brillo.getAnimations().forEach(a => a.cancel());
      }
    });

    const botonPlano = $('#aplanar-puertos');
    botonPlano.addEventListener('click', () => {
      const plano = botonPlano.getAttribute('aria-pressed') !== 'true';
      botonPlano.setAttribute('aria-pressed', String(plano));
      botonPlano.textContent = plano ? 'Ver en capas' : 'Ver plano';
      const desde = alto, hasta = plano ? 0 : 1;
      const t0 = performance.now();
      const paso = ahora => {
        const k = REDUCIR ? 1 : limitar((ahora - t0) / 800);
        alto = mezclar(desde, hasta, curva(k));
        pintar(tActual);
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });

    function enfocar(ciudad, banda) {
      const hay = ciudad !== null;
      svg.classList.toggle('hay-foco', hay);
      celdas.forEach(c => c.g.classList.toggle('is-foco', hay && c.g.dataset.ciudad === ciudad && c.banda === banda));
      pares.forEach(p => p.g.classList.toggle('is-foco', hay && p.ciudad === ciudad && p.banda === banda));
      if (!hay) { lectura.innerHTML = textoBase; return; }
      const p = pares.find(x => x.ciudad === ciudad && x.banda === banda);
      const d = p.cd.res[p.c.id];
      lectura.innerHTML = `<span><strong>${p.c.nombre}</strong> · ${p.cd.ciudad.nombre} · anillo ${banda + 1} desde el centro · ${p.c.relacion}</span><span>actividad ${pct(d.ap, d.an)} positivas · seguridad ${pct(d.sp, d.sn)} positivas</span>`;
    }
    pares.forEach(p => {
      p.g.addEventListener('pointerenter', () => enfocar(p.ciudad, p.banda));
      p.g.addEventListener('pointerleave', () => enfocar(null));
      p.g.addEventListener('focus', () => enfocar(p.ciudad, p.banda));
      p.g.addEventListener('blur', () => enfocar(null));
    });
    capa.addEventListener('pointerover', e => {
      const g = e.target.closest('.celda');
      if (g) enfocar(g.dataset.ciudad, Number(g.dataset.banda));
    });
    let salida = null;
    capa.addEventListener('pointerleave', () => { clearTimeout(salida); salida = setTimeout(() => enfocar(null), 160); });
    capa.addEventListener('pointerenter', () => clearTimeout(salida));

    rep.ir(0);
    let visto = false;
    alVer(svg, () => {
      if (visto) return;
      visto = true;
      setTimeout(() => { if (rep.t <= 0 && !rep.jugando) rep.correr(1); }, REDUCIR ? 0 : 500);
    }, .3);
  }

  /* ---------- 04 · la respuesta ---------- */

  function vistaLectura(datos) {
    const svg = $('#vis-lectura');
    if (!svg) return;
    const L = 240, ANG = -17;
    const defs = defsDe(svg);
    const filtro = crear('filter', { id: 'difuso', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    crear('feGaussianBlur', { stdDeviation: 18 }, filtro);
    const resplandor = crear('filter', { id: 'resplandor-zona', x: '-30%', y: '-30%', width: '160%', height: '160%' }, defs);
    crear('feGaussianBlur', { stdDeviation: 10 }, resplandor);
    crear('circle', { r: 372, fill: 'rgba(255,255,255,.28)', stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': .9 }, svg);

    const g = crear('g', { transform: `rotate(${ANG})` }, svg);
    const zonas = [
      { id: 'a', sx: 1, sy: -1, color: COLOR.posLuz },
      { id: 'b', sx: -1, sy: 1, color: COLOR.neg },
      { id: 'c', sx: 1, sy: 1, color: '#E46FA3' },
      { id: 'd', sx: -1, sy: -1, color: '#9A86F2' }
    ];
    zonas.forEach(z => {
      const gid = `zona-${z.id}`;
      const rg = crear('radialGradient', { id: gid, cx: z.sx * L * .55, cy: z.sy * L * .55, r: L * .9, gradientUnits: 'userSpaceOnUse' }, defs);
      crear('stop', { offset: 0, 'stop-color': z.color, 'stop-opacity': .62 }, rg);
      crear('stop', { offset: 1, 'stop-color': z.color, 'stop-opacity': .06 }, rg);
      const x = z.sx > 0 ? 0 : -L, y = z.sy > 0 ? 0 : -L;
      const zg = crear('g', { class: `zona zona-${z.id}`, 'data-cuadrante': z.id }, g);
      crear('rect', { x, y, width: L, height: L, fill: `url(#${gid})`, filter: 'url(#difuso)', class: 'zona__color' }, zg);
      crear('rect', { x: x + 6, y: y + 6, width: L - 12, height: L - 12, rx: 6, fill: 'none', stroke: '#fff', 'stroke-width': 10, filter: 'url(#resplandor-zona)', class: 'zona__brillo' }, zg);
      crear('rect', { x: x + 4, y: y + 4, width: L - 8, height: L - 8, rx: 6, fill: 'none', stroke: '#fff', 'stroke-width': 2.5, class: 'zona__borde' }, zg);
    });
    crear('rect', { x: -L, y: -L, width: 2 * L, height: 2 * L, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, opacity: .9 }, g);
    crear('line', { x1: -350, x2: 350, y1: 0, y2: 0, stroke: '#fff', 'stroke-width': 2 }, g);
    crear('line', { x1: 0, x2: 0, y1: -350, y2: 350, stroke: '#fff', 'stroke-width': 2 }, g);
    crear('text', { x: L + 104, y: 44, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, fill: COLOR.tinta, texto: 'actividad +' }, g);
    crear('text', { x: 12, y: -L - 44, 'font-size': 16, 'font-weight': 700, fill: COLOR.tinta, texto: 'seguridad +' }, g);
    zonas.forEach(z => {
      const x = z.sx * (L + 8), y = z.sy * (L + 8);
      const m = crear('g', { class: `zona-letra zona-letra--${z.id}`, 'data-cuadrante': z.id, transform: `translate(${x} ${y}) rotate(${-ANG})` }, g);
      crear('circle', { r: 17, fill: '#fff', stroke: z.color, 'stroke-width': 3 }, m);
      crear('text', { y: 5.5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: z.id === 'a' ? '#C9741C' : z.color, texto: z.id.toUpperCase() }, m);
    });

    const cuadranteDe = d => {
      const a = d.ap - d.an, s = d.sp - d.sn;
      if (a >= 0 && s >= 0) return 'a';
      if (a < 0 && s < 0) return 'b';
      return a >= 0 ? 'c' : 'd';
    };

    const a = ANG * Math.PI / 180;
    const puntos = [];
    datos.ciudades.forEach((ci, k) => {
      const cd = datos.porCiudad[ci.id];
      [...cd.calles].reverse().forEach(c => {
        const d = cd.res[c.id];
        const u = balance(d.ap, d.an) * L * .82, v = -balance(d.sp, d.sn) * L * .82;
        let x = u * Math.cos(a) - v * Math.sin(a), y = u * Math.sin(a) + v * Math.cos(a);
        puntos.forEach(p => {
          const dx = x - p.x, dy = y - p.y, dist = Math.hypot(dx, dy);
          if (dist < 56) { const k = 56 / Math.max(dist, 1); x = p.x + (dist ? dx : 0) * k; y = p.y + (dist ? dy : 56) * (dist ? k : 1); }
        });
        const esBA = k === 1;
        const gp = crear('g', { class: `punto-calle${esBA ? ' punto-calle--ba' : ''}`, 'data-calle': c.id }, svg);
        const gi = crear('g', { class: 'punto-calle__cuerpo' }, gp);
        crear('circle', { r: 23, fill: esBA ? 'rgba(23,20,58,.85)' : 'rgba(255,255,255,.85)', stroke: esBA ? 'none' : 'rgba(23,20,58,.12)' }, gi);
        dibujarPar(svg, gi, d, 15 / Math.sqrt(Math.max(d.ap + d.an, d.sp + d.sn)), { minimo: 5, linea: false });
        crear('text', { x: esBA ? -31 : 31, y: 5, 'text-anchor': esBA ? 'end' : 'start', 'font-size': 15.5, 'font-weight': 700, fill: COLOR.tinta, class: 'punto-calle__nombre', texto: c.nombre }, gi);
        gp.style.transform = 'translate(0px, 0px)';
        puntos.push({ gp, x, y, c, ci, cuadrante: cuadranteDe(d) });
      });
    });

    $$('[data-cuenta-cuadrante]').forEach(em => {
      const n = puntos.filter(p => p.cuadrante === em.dataset.cuentaCuadrante).length;
      em.textContent = n === 0 ? 'ninguna calle' : `${n} ${n === 1 ? 'calle' : 'calles'}`;
    });

    const lista = $('#leyenda-cuadrantes');
    let fijo = null;
    function enfocar(tipo, valor) {
      const hay = tipo !== null;
      svg.classList.toggle('hay-foco', hay);
      $$('.zona, .zona-letra', svg).forEach(z => z.classList.toggle('is-foco', hay && (tipo === 'cuadrante' ? z.dataset.cuadrante === valor : z.dataset.cuadrante === puntos.find(p => p.c.id === valor)?.cuadrante)));
      puntos.forEach(p => p.gp.classList.toggle('is-foco', hay && (tipo === 'cuadrante' ? p.cuadrante === valor : p.c.id === valor)));
      $$('#leyenda-cuadrantes [data-cuadrante]').forEach(b => b.classList.toggle('is-activo', hay && tipo === 'cuadrante' && b.dataset.cuadrante === valor));
      $$('[data-calle]', lista).forEach(b => b.classList.toggle('is-activo', hay && tipo === 'calle' && b.dataset.calle === valor));
    }
    let esperaFoco = null;
    const volverYa = () => (fijo ? enfocar(fijo.tipo, fijo.valor) : enfocar(null));
    const volver = () => { clearTimeout(esperaFoco); esperaFoco = setTimeout(volverYa, 220); };
    const entrar = (tipo, valor) => { clearTimeout(esperaFoco); enfocar(tipo, valor); };

    $$('#leyenda-cuadrantes [data-cuadrante]').forEach(b => {
      b.addEventListener('pointerenter', () => entrar('cuadrante', b.dataset.cuadrante));
      b.addEventListener('pointerleave', volver);
      b.addEventListener('focus', () => entrar('cuadrante', b.dataset.cuadrante));
      b.addEventListener('blur', volver);
      b.addEventListener('click', () => {
        const mismo = fijo && fijo.valor === b.dataset.cuadrante;
        fijo = mismo ? null : { tipo: 'cuadrante', valor: b.dataset.cuadrante };
        $$('#leyenda-cuadrantes [data-cuadrante]').forEach(x => x.setAttribute('aria-pressed', String(!mismo && x === b)));
        volverYa();
      });
    });
    $$('[data-calle]', lista).forEach(b => {
      b.addEventListener('pointerenter', () => entrar('calle', b.dataset.calle));
      b.addEventListener('pointerleave', volver);
      b.addEventListener('focus', () => entrar('calle', b.dataset.calle));
      b.addEventListener('blur', volver);
    });
    $$('.zona', svg).forEach(z => {
      z.addEventListener('pointerenter', () => { clearTimeout(esperaFoco); esperaFoco = setTimeout(() => enfocar('cuadrante', z.dataset.cuadrante), 140); });
      z.addEventListener('pointerleave', volver);
    });

    puntos.forEach(p => {
      p.gp.addEventListener('pointerenter', () => entrar('calle', p.c.id));
      p.gp.addEventListener('pointerleave', volver);
    });

    alVer(svg, () => {
      puntos.forEach((p, i) => {
        p.gp.style.transitionDelay = `${i * 55}ms`;
        p.gp.style.transform = `translate(${p.x}px, ${p.y}px)`;
        p.gp.classList.add('is-visible');
      });
      setTimeout(() => puntos.forEach(p => { p.gp.style.transitionDelay = '0ms'; }), REDUCIR ? 0 : 1300);
    }, .35);
  }

  /* ---------- acerca: datos en bloques ---------- */

  function barraDivergente(p, q, max, retraso = 0) {
    return `
      <div class="divergente" aria-hidden="true">
        <span class="divergente__lado divergente__lado--neg"><i class="barra__neg" data-ancho="${(q / max) * 100}" style="transition-delay:${retraso + 150}ms"></i></span>
        <span class="divergente__lado divergente__lado--pos"><i class="barra__pos" data-ancho="${(p / max) * 100}" style="transition-delay:${retraso}ms"></i></span>
      </div>`;
  }

  function vistaBloques(datos) {
    const cont = $('#vis-bloques');
    const general = $('#vis-general');
    if (!cont) return;

    if (general) {
      const variable = (titulo, clave) => `
        <div class="general__variable">
          <p class="general__titulo">${titulo}</p>
          ${datos.ciudades.map((ci, i) => {
            const s = datos.porCiudad[ci.id].suma;
            const p = clave === 'a' ? s.ap : s.sp, q = clave === 'a' ? s.an : s.sn;
            const porc = (p / (p + q)) * 100;
            return `
              <div class="general__fila">
                <p class="general__ciudad">${ci.nombre}</p>
                <div class="proporcion" aria-hidden="true"><i class="barra__pos" data-ancho="${porc}" style="transition-delay:${i * 200}ms"></i><i class="barra__neg" data-ancho="${100 - porc}" style="transition-delay:${i * 200 + 150}ms"></i></div>
                <p class="general__dato"><strong>${pct(p, q)}</strong> positivas · +${p} −${q} · balance ${signo(p - q)}</p>
              </div>`;
          }).join('')}
        </div>`;
      const v = datos.porCiudad.valparaiso.suma, b = datos.porCiudad['buenos-aires'].suma;
      const dif = ((v.ap / (v.ap + v.an)) - (b.ap / (b.ap + b.an))) * 100;
      general.innerHTML = `
        ${variable('Actividad urbana', 'a')}
        ${variable('Seguridad', 's')}
        <div class="general__lectura">
          <p><strong>${dif.toFixed(1).replace('.', ',')} puntos</strong> separan la actividad positiva de ambas ciudades.</p>
          <p>En seguridad las dos se parecen: <strong>${pct(v.sp, v.sn)}</strong> y <strong>${pct(b.sp, b.sn)}</strong> positivas.</p>
          <p>Valparaíso: ${datos.ciudades[0].lectura || ''}</p>
          <p>Buenos Aires: ${datos.ciudades[1].lectura || ''}</p>
        </div>`;
      general.setAttribute('role', 'img');
      general.setAttribute('aria-label', 'Proporción de fichas positivas y negativas por variable en Valparaíso y Buenos Aires.');
      alVer(general, () => $$('[data-ancho]', general).forEach(i => { i.style.width = `${i.dataset.ancho}%`; }), .2);
    }

    const fila = (clase, rotulo, celdas) => `<div class="bloques__fila ${clase}"><div class="bloques__rotulo">${rotulo}</div>${celdas.join('')}</div>`;
    const celda = (p, q, i, max) => `
      <div class="bloques__celda">
        ${barraDivergente(p, q, max, i * 120)}
        <small><span class="texto-neg">−${q}</span> · <span class="texto-pos">+${p}</span> · balance ${signo(p - q)}<br>${pct(p, q)} positivas</small>
      </div>`;
    cont.innerHTML = datos.ciudades.map(ci => {
      const cd = datos.porCiudad[ci.id];
      const calles = [...cd.calles].reverse();
      const max = cd.maxValor;
      return `<div class="bloques__ciudad"><h4>${ci.nombre}</h4><span>${cd.total} fichas · ${ci.jornadas} jornadas · escala propia</span></div>` + [
        fila('bloques__fila--cabeza', '', calles.map(c => `<div>${c.nombre}</div>`)),
        fila('', 'Actividad urbana', calles.map((c, i) => celda(cd.res[c.id].ap, cd.res[c.id].an, i, max))),
        fila('', 'Seguridad', calles.map((c, i) => celda(cd.res[c.id].sp, cd.res[c.id].sn, i, max))),
        fila('', 'Relación', calles.map(c => {
          const rel = relacionDe(cd.res[c.id]);
          return `<div class="relacion relacion--${rel.tipo}" data-esfera="${ci.id}|${c.id}"><b aria-hidden="true">${rel.simbolo}</b><span>${c.relacion}<small>${rel.detalle}</small></span></div>`;
        }))
      ].join('');
    }).join('');
    cont.insertAdjacentHTML('beforeend', datos.ciudades.map(ci => {
      const cd = datos.porCiudad[ci.id];
      const max = cd.maxValor;
      return `<div class="bloques-movil" aria-hidden="true">
        <p class="bloques-movil__ciudad"><strong>${ci.nombre}</strong> ${cd.total} fichas · ${ci.jornadas} jornadas</p>
        <div class="bloques-movil__grilla">${[...cd.calles].reverse().map((c, i) => {
          const d = cd.res[c.id];
          const rel = relacionDe(d);
          return `<article class="tarjeta-bloque">
            <h5>${c.nombre}</h5>
            <p class="tarjeta-bloque__var">Actividad urbana</p>
            ${barraDivergente(d.ap, d.an, max, i * 120)}
            <small><span class="texto-neg">−${d.an}</span> · <span class="texto-pos">+${d.ap}</span> · ${pct(d.ap, d.an)} +</small>
            <p class="tarjeta-bloque__var">Seguridad</p>
            ${barraDivergente(d.sp, d.sn, max, i * 120)}
            <small><span class="texto-neg">−${d.sn}</span> · <span class="texto-pos">+${d.sp}</span> · ${pct(d.sp, d.sn)} +</small>
            <div class="relacion relacion--${rel.tipo}" data-esfera="${ci.id}|${c.id}"><b aria-hidden="true">${rel.simbolo}</b><span>${c.relacion}</span></div>
          </article>`;
        }).join('')}</div>
      </div>`;
    }).join(''));
    $$('[data-esfera]', cont).forEach(el => {
      const [ci, id] = el.dataset.esfera.split('|');
      el.prepend(esferaSuelta(datos.porCiudad[ci].res[id], 44));
    });
    cont.setAttribute('role', 'img');
    cont.setAttribute('aria-label', 'Barras divergentes de fichas negativas y positivas por calle y variable, con la relación entre ambas.');

    const cuerpo = $('#tabla-cuerpo');
    if (cuerpo) {
      cuerpo.innerHTML = datos.ciudades.map(ci => {
        const cd = datos.porCiudad[ci.id];
        return [...cd.calles].reverse().map(c => {
          const d = cd.res[c.id];
          return `<tr><td>${ci.nombre}</td><th scope="row">${c.nombre}</th><td>${d.ap}</td><td>${d.an}</td><td>${pct(d.ap, d.an)}</td><td>${d.sp}</td><td>${d.sn}</td><td>${pct(d.sp, d.sn)}</td><td>${signo(d.ap - d.an)}</td><td>${signo(d.sp - d.sn)}</td><td>${c.relacion}</td></tr>`;
        }).join('');
      }).join('');
    }

    alVer(cont, () => $$('[data-ancho]', cont).forEach(i => { i.style.width = `${i.dataset.ancho}%`; }), .15);

    $$('[data-vista]').forEach(b => b.addEventListener('click', () => {
      const tabla = b.dataset.vista === 'tabla';
      $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      cont.hidden = tabla;
      $('#tabla-envoltorio').hidden = !tabla;
    }));
  }

  /* ---------- acerca: el conteo por jornada ---------- */

  function vistaJornadas(datos) {
    const svg = $('#vis-jornadas');
    if (!svg) return;
    const movil = matchMedia('(max-width: 767.98px)').matches;
    const F = movil ? 1.55 : 1;
    const columnas = [];
    datos.ciudades.forEach((ci, k) => {
      datos.porCiudad[ci.id].jornadas.forEach(j => columnas.push({ ...j, ciudad: ci, k }));
    });
    const max = Math.max(...columnas.map(c => Math.max(c.ap + c.sp, c.an + c.sn)));
    const ESC = 150 / max, ANCHO = 92, GAP = 40, X0 = 70, ALTO_FILA = 470;
    const grupo = crear('g', {}, svg);
    const barras = [];
    const filas = movil ? datos.ciudades.map((ci, k) => ({ ks: [k], dy: k * ALTO_FILA })) : [{ ks: datos.ciudades.map((ci, k) => k), dy: 0 }];
    filas.forEach(({ ks, dy }) => {
      const BASE = 190 + dy;
      const cols = columnas.filter(c => ks.includes(c.k));
      const xDe = c => X0 + cols.indexOf(c) * ANCHO + (movil ? 0 : c.k * GAP);
      const xFin = movil ? xDe(cols[cols.length - 1]) + 46 : 1000;
      crear('line', { x1: 40, x2: xFin, y1: BASE, y2: BASE, stroke: '#fff', 'stroke-width': 3 }, grupo);
      crear('text', { x: 40, y: dy + 22, 'font-size': 13 * F, 'font-weight': 700, fill: '#D9622A', texto: 'positivas' }, grupo);
      crear('text', movil ? { x: xFin, y: dy + 22, 'text-anchor': 'end', 'font-size': 13 * F, 'font-weight': 700, fill: COLOR.neg, texto: 'negativas' } : { x: 40, y: dy + 372, 'font-size': 13, 'font-weight': 700, fill: COLOR.neg, texto: 'negativas' }, grupo);
      cols.forEach((c, i) => {
        const x = xDe(c);
        [['actividad', c.ap, c.an, -14], ['seguridad', c.sp, c.sn, 14]].forEach(([v, p, q, dx]) => {
          const cx = x + dx;
          const rp = crear('rect', { x: cx - 11, y: BASE - 2, width: 22, height: 0, rx: 2, fill: COLOR.pos, 'data-alto': p * ESC, 'data-base': BASE }, grupo);
          const rn = crear('rect', { x: cx - 11, y: BASE + 2, width: 22, height: 0, rx: 2, fill: COLOR.neg, 'data-alto': q * ESC, 'data-base': BASE }, grupo);
          crear('text', { x: cx, y: BASE - 8 - p * ESC, 'text-anchor': 'middle', 'font-size': 11 * F, 'font-weight': 700, fill: '#D9622A', class: 'jornada__cifra', texto: p }, grupo);
          crear('text', { x: cx, y: BASE + 12 + 4 * F + q * ESC, 'text-anchor': 'middle', 'font-size': 11 * F, 'font-weight': 700, fill: COLOR.neg, class: 'jornada__cifra', texto: q }, grupo);
          crear('text', { x: cx, y: dy + 355, 'text-anchor': 'middle', 'font-size': 10 * F, fill: COLOR.tinta2, texto: v === 'actividad' ? 'A' : 'S' }, grupo);
          barras.push({ rp, rn, i: columnas.indexOf(c) });
        });
        crear('text', { x, y: dy + 395, 'text-anchor': 'middle', 'font-size': 13 * F, 'font-weight': 600, fill: COLOR.tinta, texto: c.etiqueta }, grupo);
      });
      ks.forEach(k => {
        const propias = cols.filter(c => c.k === k);
        const x0 = xDe(propias[0]) - 30, x1 = xDe(propias[propias.length - 1]) + 30;
        crear('line', { x1: x0, x2: x1, y1: dy + 418, y2: dy + 418, stroke: COLOR.tinta, 'stroke-width': 1.5 }, grupo);
        crear('text', { x: (x0 + x1) / 2, y: dy + 440 + 4 * (F - 1), 'text-anchor': 'middle', 'font-size': 14 * F, 'font-weight': 700, fill: COLOR.tinta, texto: datos.ciudades[k].nombre }, grupo);
      });
    });
    if (movil) {
      const porFila = Math.max(...datos.ciudades.map((ci, k) => columnas.filter(c => c.k === k).length));
      svg.setAttribute('viewBox', `0 0 ${X0 + (porFila - 1) * ANCHO + 56} ${filas.length * ALTO_FILA - 10}`);
    }
    alVer(svg, () => barras.forEach(({ rp, rn, i }) => {
      [rp, rn].forEach((r, k) => {
        const alto = Number(r.dataset.alto), BASE = Number(r.dataset.base);
        if (REDUCIR) { r.setAttribute('height', alto); if (!k) r.setAttribute('y', BASE - 2 - alto); return; }
        const t0 = performance.now() + i * 90;
        const paso = ahora => {
          const t = curva(limitar((ahora - t0) / 700));
          r.setAttribute('height', alto * t);
          if (!k) r.setAttribute('y', BASE - 2 - alto * t);
          if (t < 1) requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
      });
    }), .3);
  }


  /* ---------- cómo leer (camino opcional) ---------- */

  function comoLeer() {
    const dialogo = $('#como-leer');
    if (!dialogo) return;
    let dibujado = false;
    let paso = 0;
    const pasos = $$('.camino__paso', dialogo);
    const puntos = $$('.camino__puntos i', dialogo);
    const btnAnt = $('[data-camino="anterior"]', dialogo);
    const btnSig = $('[data-camino="siguiente"]', dialogo);

    function dibujar() {
      const texto = (svg, x, y, t, peso = 600) => crear('text', { x, y, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': peso, fill: COLOR.tinta, texto: t }, svg);
      const s1 = $('[data-ejemplo="mitades"]', dialogo);
      const g1 = crear('g', {}, s1);
      dibujarPar(s1, g1, { ap: 6, an: 0, sp: 1, sn: 16 }, 20);
      texto(s1, -130, -10, 'actividad urbana');
      texto(s1, -130, 10, '6 fichas', 400);
      texto(s1, 140, -10, 'seguridad');
      texto(s1, 140, 10, '17 fichas', 400);

      const s2 = $('[data-ejemplo="color"]', dialogo);
      [[-130, 6, 0, 'todas +'], [0, 3, 3, 'mitad y mitad'], [130, 0, 6, 'todas −']].forEach(([x, p, n, t]) => {
        const g = crear('g', { transform: `translate(${x - 20} -10)` }, s2);
        dibujarMitad(s2, g, { r: 62, lado: 1, p, n });
        texto(s2, x, 85, t);
      });

      const s3 = $('[data-ejemplo="relacion"]', dialogo);
      [[-130, { ap: 6, an: 0, sp: 6, sn: 0 }, 'coinciden', 'ambas +'], [0, { ap: 0, an: 6, sp: 0, sn: 6 }, 'coinciden', 'ambas −'], [130, { ap: 6, an: 0, sp: 0, sn: 6 }, 'se contradicen', '+ y −']]
        .forEach(([x, d, t1, t2]) => {
          const g = crear('g', { transform: `translate(${x} -15)` }, s3);
          dibujarPar(s3, g, d, 20);
          texto(s3, x, 70, t1);
          texto(s3, x, 90, t2, 400);
        });
      dibujado = true;
    }

    function ir(n) {
      paso = limitar(n, 0, pasos.length - 1);
      pasos.forEach((p, i) => p.classList.toggle('is-activo', i === paso));
      puntos.forEach((p, i) => p.classList.toggle('is-activo', i === paso));
      btnAnt.disabled = paso === 0;
      btnSig.textContent = paso === pasos.length - 1 ? 'Listo' : 'Siguiente';
    }

    $$('[data-abrir-leer]').forEach(b => b.addEventListener('click', () => {
      if (!dibujado) dibujar();
      ir(0);
      dialogo.showModal();
    }));
    btnAnt.addEventListener('click', () => ir(paso - 1));
    btnSig.addEventListener('click', () => (paso === pasos.length - 1 ? dialogo.close() : ir(paso + 1)));
    $('[data-cerrar]', dialogo).addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
    dialogo.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') ir(paso + 1);
      if (e.key === 'ArrowLeft') ir(paso - 1);
    });
  }

  /* ---------- navegación ---------- */

  function lineaDeTiempo() {
    const nav = $('.linea-tiempo');
    if (!nav) return;
    const enlaces = $$('a', nav);
    const secciones = enlaces.map(a => $(a.getAttribute('href'))).filter(Boolean);
    const barra = $('.linea-tiempo__barra');
    const menu = $$('.menu a[href^="#"]');
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        const i = secciones.indexOf(e.target);
        enlaces.forEach((a, k) => a.setAttribute('aria-current', String(k === i)));
        barra.style.setProperty('--avance', `${((i + 1) / secciones.length) * 100}%`);
        const lista = enlaces[i].closest('ol');
        lista.scrollLeft = enlaces[i].offsetLeft - lista.clientWidth / 2;
        const destino = e.target.id === 'portada' ? '#portada' : e.target.id === 'cierre' ? null : '#calles';
        menu.forEach(a => (a.getAttribute('href') === destino ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secciones.forEach(s => obs.observe(s));
  }

  /* ---------- about ---------- */

  function indiceAbout() {
    const indice = $('.indice');
    if (!indice) return;
    const enlaces = $$('a[href^="#"]', indice);
    const obs = new IntersectionObserver(entradas => {
      entradas.forEach(e => {
        if (!e.isIntersecting) return;
        enlaces.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${e.target.id}`)));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    enlaces.forEach(a => { const s = $(a.getAttribute('href')); if (s) obs.observe(s); });
  }

  function imagenesPendientes() {
    $$('.marco-imagen img').forEach(img => {
      const marcar = () => img.closest('.marco-imagen').classList.add('sin-imagen');
      img.addEventListener('error', marcar);
      if (img.complete && img.naturalWidth === 0) marcar();
    });
  }

  function lightbox() {
    const dialogo = $('#lightbox');
    if (!dialogo) return;
    const botones = $$('.galeria__boton');
    const img = $('#lightbox-img'), texto = $('#lightbox-texto'), cuenta = $('#lightbox-cuenta');
    let actual = 0;
    const mostrar = i => {
      actual = (i + botones.length) % botones.length;
      const fuente = $('img', botones[actual]);
      img.src = fuente.src;
      img.alt = fuente.alt;
      texto.textContent = $('figcaption', botones[actual])?.textContent || '';
      cuenta.textContent = `${actual + 1} / ${botones.length}`;
    };
    botones.forEach((b, i) => b.addEventListener('click', () => { mostrar(i); dialogo.showModal(); }));
    $('[data-lightbox="anterior"]', dialogo).addEventListener('click', () => mostrar(actual - 1));
    $('[data-lightbox="siguiente"]', dialogo).addEventListener('click', () => mostrar(actual + 1));
    $('[data-cerrar]', dialogo).addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
    dialogo.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') mostrar(actual + 1);
      if (e.key === 'ArrowLeft') mostrar(actual - 1);
    });
  }

  /* ---------- inicio ---------- */

  async function iniciar() {
    imagenesPendientes();
    lightbox();
    indiceAbout();
    comoLeer();
    lineaDeTiempo();
    leyendas();
    if (!$('#esfera-portada, #esfera-about, #vis-calles, #vis-bloques')) return;
    const datos = await cargarDatos();
    esferaPortada($('#esfera-portada'), datos, 'portada');
    esferaPortada($('#esfera-about'), datos, 'portada');
    const cierre = $('#esfera-cierre');
    if (cierre) alVer(cierre, () => esferaPortada(cierre, datos, 'cierre'), .3);
    cifrasPortada(datos);
    vistaCalles(datos);
    vistaFichas(datos);
    vistaPuertos(datos);
    vistaLectura(datos);
    vistaBloques(datos);
    vistaJornadas(datos);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
