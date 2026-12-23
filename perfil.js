// Lo propio de este perfil: la figura articulada y el goniómetro.
window.PERFIL = {
  listas: {
    zonas: { titulo: 'Articulaciones', uno: 'articulación', fija: true, campos: [['nombre', 'Nombre'], ['texto', 'Explicación', 'area']] },
  },
};

(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const ORDEN = ['hombro', 'codo', 'cadera', 'rodilla'];
  const MAXIMO = { hombro: 180, codo: 150, cadera: 120, rodilla: 135 };   // flexión de referencia, en grados
  const SENTIDO = { hombro: -1, codo: -1, cadera: -1, rodilla: 1 };       // la rodilla dobla hacia atrás
  const HOMBRO = [236, 198], CADERA = [232, 412], BRAZO = 118, MUSLO = 165;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const s = (tag, at, ...hijos) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    e.append(...hijos);
    return e;
  };
  // punto a distancia r de c, girado "a" grados desde "hacia abajo"
  const punto = ([x, y], r, a) => [x - r * Math.sin(a * Math.PI / 180), y + r * Math.cos(a * Math.PI / 180)];
  const n = v => v.toFixed(1);

  // segmento del cuerpo que cuelga de su articulación: largo, radios y volumen atrás / adelante
  const segmento = (l, r1, r2, atras = 0, adelante = 0) => s('path', { class: 'piel', d:
    `M${-r1} 0A${r1} ${r1} 0 0 1 ${r1} 0C${r1 + adelante} ${l * .35} ${r2 + adelante * .4} ${l * .7} ${r2} ${l}`
    + `A${r2} ${r2} 0 0 1 ${-r2} ${l}C${-r2 - atras * .4} ${l * .7} ${-r1 - atras} ${l * .35} ${-r1} 0z` });
  const venda = d => s('path', { class: 'venda', d });

  function extremidad(base, largo, arriba, abajo) {
    const segundo = s('g', { class: 'giro' }, ...abajo);
    const primero = s('g', { class: 'giro' }, s('g', { transform: `translate(0 ${largo})` }, segundo), ...arriba);
    return { g: s('g', { transform: `translate(${base})` }, primero), primero, segundo };
  }
  const brazo = () => extremidad(HOMBRO, BRAZO,
    [segmento(BRAZO, 28, 20, 4, 5), venda('M-11 -14C-15 24-10 52-3 88'), venda('M12 -13C17 24 11 52 3 88')],
    [s('path', { class: 'piel', d: 'M-11 98C-15 118-13 142-2 144 10 145 17 126 13 98z' }), segmento(104, 20, 13, 3, 4)]);
  const pierna = () => extremidad(CADERA, MUSLO,
    [segmento(MUSLO, 43, 29, 2, 6), venda('M2 46C4 92-20 116-19 162'), venda('M2 46C4 92 25 116 23 162')],
    [s('path', { class: 'piel', d: 'M-17 152C-24 172-24 188-14 188H54C62 188 62 178 54 174 36 168 22 162 17 150z' }), segmento(160, 29, 16, 14, 0)]);

  function goniometro(j) {
    const marcas = s('g', {});
    for (let k = 0; k <= MAXIMO[j]; k += 10) {
      const [a, b] = [punto([0, 0], k % 30 ? 101 : 95, SENTIDO[j] * k), punto([0, 0], 109, SENTIDO[j] * k)];
      marcas.append(s('path', { d: `M${a.map(n)}L${b.map(n)}`, class: 'marca' }));
    }
    const arco = s('path', { class: 'arco' }), fijo = s('path', { class: 'regla' }), movil = s('path', { class: 'regla movil' });
    const texto = s('text', { class: 'grados' });
    const g = s('g', { class: 'goniometro' }, marcas, arco, fijo, movil, s('circle', { class: 'eje', r: 11 }), texto);
    return { g, poner(c, base, grados) {
      const fin = base + SENTIDO[j] * grados, o = [0, 0];
      g.setAttribute('transform', `translate(${c.map(n)})`);
      marcas.setAttribute('transform', `rotate(${n(base)})`);
      fijo.setAttribute('d', `M0 0L${punto(o, 112, base).map(n)}`);
      movil.setAttribute('d', `M0 0L${punto(o, 112, fin).map(n)}`);
      arco.setAttribute('d', grados < 1 ? '' : `M${punto(o, 80, base).map(n)}A80 80 0 0 ${SENTIDO[j] > 0 ? 1 : 0} ${punto(o, 80, base + SENTIDO[j] * Math.min(grados, 179.9)).map(n)}`);
      const [x, y] = punto(o, 142, (base + fin) / 2);
      texto.setAttribute('x', n(x)); texto.setAttribute('y', n(y + 12));
      texto.textContent = grados < 15 ? '' : Math.round(grados) + '°';
    } };
  }

  function figura(vista) {
    const lejos = { brazo: brazo(), pierna: pierna() }, cerca = { brazo: brazo(), pierna: pierna() };
    lejos.brazo.g.classList.add('lejos'); lejos.pierna.g.classList.add('lejos');
    const torso = s('g', { class: 'torso' },
      s('path', { class: 'piel', d: 'M222 108L218 166H262L264 116z' }),
      s('path', { class: 'piel', d: 'M214 152C192 166 184 204 190 246 195 290 206 322 194 372 184 418 200 452 232 454 264 456 280 424 272 388 266 352 278 314 285 270 292 216 284 172 256 152z' }),
      s('path', { class: 'piel', d: 'M252 34C284 34 296 58 295 78L305 98C307 103 303 106 296 106 296 124 288 134 268 134 226 136 206 112 207 82 208 52 226 34 252 34z' }));
    const svg = s('svg', { viewBox: vista }, lejos.brazo.g, lejos.pierna.g, torso, cerca.pierna.g, cerca.brazo.g);
    const girar = (lado, a) => {
      lado.brazo.primero.setAttribute('transform', `rotate(${n(-a.hombro)})`);
      lado.brazo.segundo.setAttribute('transform', `rotate(${n(-a.codo)})`);
      lado.pierna.primero.setAttribute('transform', `rotate(${n(-a.cadera)})`);
      lado.pierna.segundo.setAttribute('transform', `rotate(${n(a.rodilla)})`);
    };
    const eje = (j, a) => j === 'hombro' ? [HOMBRO, 0] : j === 'cadera' ? [CADERA, 0]
      : j === 'codo' ? [punto(HOMBRO, BRAZO, -a.hombro), -a.hombro] : [punto(CADERA, MUSLO, -a.cadera), -a.cadera];
    return { svg, cerca, lejos, girar, eje };
  }

  function animar(ms, cuadro, espera = 0) {
    if (quieto) { cuadro(1); return () => {}; }
    let id, t0;
    const paso = t => {
      t0 ??= t + espera;
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      cuadro(1 - (1 - p) ** 3);
      if (p < 1) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }

  /* portada: de estar de pie a equilibrio en una pierna */
  {
    const f = figura('112 24 436 762');
    const meta = { hombro: -42, codo: 88, cadera: 95, rodilla: 95 }, otro = { hombro: 52, codo: 82, cadera: 0, rodilla: 0 };
    const mide = ['rodilla'].map(j => [j, goniometro(j)]);
    f.svg.prepend(s('rect', { class: 'tapete', x: 112, y: 765, width: 436, height: 16, rx: 8 }));
    f.svg.append(...mide.map(([, g]) => g.g));
    document.querySelector('[data-figura="portada"]').append(f.svg);
    const cuadro = p => {
      const por = a => Object.fromEntries(ORDEN.map(j => [j, a[j] * p]));
      const a = por(meta);
      f.girar(f.cerca, a); f.girar(f.lejos, por(otro));
      mide.forEach(([j, g]) => g.poner(...f.eje(j, a), a[j]));
    };
    cuadro(0);
    animar(1500, cuadro, 350);
  }

  /* prueba de movimiento */
  const f = figura('14 -84 512 872');
  const medidores = Object.fromEntries(ORDEN.map(j => [j, goniometro(j)]));
  f.svg.append(...ORDEN.map(j => medidores[j].g));
  document.querySelector('[data-figura="prueba"]').append(f.svg);
  const lista = document.querySelector('[data-lista="zonas"]');
  const barra = document.querySelector('#angulo');
  const salida = document.querySelector('[data-angulo]'), referencia = document.querySelector('[data-referencia]');
  const piezas = { hombro: f.cerca.brazo.primero, codo: f.cerca.brazo.segundo, cadera: f.cerca.pierna.primero, rodilla: f.cerca.pierna.segundo };
  let activa = 'rodilla', movido = false, parar = () => {}, escrito = '';

  function mostrar(grados) {
    const a = { hombro: 0, codo: 0, cadera: 0, rodilla: 0, [activa]: grados };
    if (activa === 'cadera') a.rodilla = grados;   // al subir el muslo, la pierna cuelga
    f.girar(f.cerca, a);
    medidores[activa].poner(...f.eje(activa, a), grados);
    salida.textContent = Math.round(grados) + '°';
  }
  function elegir(j) {
    parar();
    activa = j; movido = false;
    for (const k of ORDEN) {
      medidores[k].g.style.display = k === j ? '' : 'none';
      piezas[k].classList.toggle('activa', k === j);
    }
    lista.querySelectorAll('article').forEach(art => {
      const si = art.dataset.zona === j;
      art.querySelector('.zona').setAttribute('aria-pressed', si);
      art.querySelector('.zona-texto').hidden = !si;
    });
    barra.max = MAXIMO[j]; barra.value = MAXIMO[j];
    barra.setAttribute('aria-valuetext', `${MAXIMO[j]} grados`);
    referencia.textContent = `de ${MAXIMO[j]}°`;
    parar = animar(800, p => mostrar(MAXIMO[j] * p));
  }
  barra.addEventListener('input', () => {
    parar(); movido = true;
    mostrar(Number(barra.value));
    barra.setAttribute('aria-valuetext', `${barra.value} grados`);
  });
  document.addEventListener('perfil:datos', e => {
    lista.querySelectorAll('article').forEach((a, i) => { a.dataset.zona = e.detail.zonas?.[i]?.zona || ORDEN[i]; });
    elegir(activa);
  });
  lista.addEventListener('click', e => {
    const b = e.target.closest('.zona');
    if (b) return elegir(b.closest('article').dataset.zona);
    // la medida viaja en el comentario de la cita, sin pisar lo que la persona escribió
    if (!e.target.closest('[data-agendar]') || !movido) return;
    const caja = document.querySelector('#cita-comentario');
    if (!caja || (caja.value && caja.value !== escrito)) return;
    const nombre = e.target.closest('article').querySelector('.zona').textContent;
    caja.value = escrito = `${nombre}: hoy llego a unos ${barra.value}° de ${MAXIMO[activa]}°.`;
  });
})();
