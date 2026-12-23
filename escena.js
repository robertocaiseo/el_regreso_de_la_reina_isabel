'use strict';

// Pegar aquí la URL completa del perfil o campaña cuando esté disponible.
const URL_PATREON = '';

(() => {
  const uno = (selector, raiz = document) => raiz.querySelector(selector);
  const todos = (selector, raiz = document) => Array.from(raiz.querySelectorAll(selector));
  const cambiarIcono = (nodo, referencia) => uno('use', nodo).setAttribute('href', '#i-' + referencia);
  const mover = matchMedia('(prefers-reduced-motion: no-preference)');
  const compacto = matchMedia('(max-width: 959px)');
  const entre = (n, min, max) => Math.max(min, Math.min(max, n));
  const dos = n => String(n).padStart(2, '0');
  const tiempo = segundos => Math.floor(segundos / 60) + ':' + dos(Math.floor(segundos % 60));
  const cabecera = uno('.cabecera');
  const menu = uno('.menu-boton');
  const enlaces = todos('.navegacion a, .boleto');
  const portada = uno('#inicio');
  const musica = uno('#musica');
  const aviso = uno('.aviso');
  let temporizador;

  // Mantener los marcadores y enlaces compartidos de la edición anterior.
  function enlaceAnterior() {
    const destinos = new Map([
      ['#top','inicio'], ['#hero','inicio'], ['#funcion','obra'], ['#piezas','musica'],
      ['#fichas','mecenazgo'], ['#creditos','elenco']
    ]);
    const destino = destinos.get(location.hash);
    if (destino) document.getElementById(destino).scrollIntoView({behavior:'instant'});
  }
  window.addEventListener('hashchange', enlaceAnterior);
  window.addEventListener('load', enlaceAnterior, {once:true});

  if (URL_PATREON) {
    const boton = uno('#patreon');
    boton.href = URL_PATREON;
    boton.target = '_blank';
    boton.rel = 'noopener noreferrer';
    boton.removeAttribute('aria-disabled');
    uno('small', boton).remove();
  }

  function notificar(texto) {
    clearTimeout(temporizador);
    aviso.hidden = false;
    aviso.textContent = texto;
    temporizador = setTimeout(() => { aviso.hidden = true; }, 5200);
  }

  function mostrarMenu(abierto) {
    cabecera.classList.toggle('abierta', abierto);
    menu.setAttribute('aria-expanded', String(abierto));
    menu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    cambiarIcono(menu, abierto ? 'close' : 'menu');
    if (abierto) enlaces[0].focus({ preventScroll: true });
  }

  menu.addEventListener('click', () => mostrarMenu(!cabecera.classList.contains('abierta')));
  compacto.addEventListener('change', () => mostrarMenu(false));
  document.addEventListener('click', e => {
    if (!cabecera.classList.contains('abierta') || menu.contains(e.target)) return;
    if (e.target.closest('a') || !cabecera.contains(e.target)) mostrarMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!cabecera.contains(e.target) && cabecera.classList.contains('abierta')) mostrarMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cabecera.classList.contains('abierta')) {
      mostrarMenu(false);
      menu.focus();
    }
  });

  const secciones = todos('main > section[id]');
  let idActivo;
  function ubicar() {
    cabecera.classList.toggle('fija', window.scrollY > 12);
    const tope = cabecera.offsetHeight + Math.min(145, innerHeight * .2);
    let id = secciones.findLast(el => el.getBoundingClientRect().top <= tope)?.id;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3) id = secciones.at(-1).id;
    if (id === idActivo) return;
    idActivo = id;
    enlaces.forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  // Diálogos nativos. El navegador contiene el foco y permite cerrar con Esc.
  const pelicula = uno('#trailer');
  const video = uno('video', pelicula);
  const programa = uno('#programa');
  const luz = uno('#fotografia');
  for (const dialogo of todos('dialog')) {
    if (!dialogo.showModal) continue;
    uno('[data-cerrar]', dialogo).addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => {
      if (e.target !== dialogo) return;
      const r = dialogo.getBoundingClientRect();
      if (dialogo === luz || e.clientX < r.left || e.clientX > r.right ||
          e.clientY < r.top || e.clientY > r.bottom) dialogo.close();
    });
  }
  for (const boton of todos('[data-programa]')) {
    boton.addEventListener('click', () => {
      programa.showModal();
      programa.scrollTop = 0;
    });
  }
  uno('[data-ir]').addEventListener('click', () => programa.close());

  // Un único elemento de audio comparte estado entre portada, disco y control flotante.
  const audio = uno('#audio');
  const botones = todos('[data-tocar]');
  const mini = uno('.mini');
  const silencio = uno('.silencio');
  const avance = uno('#avance');
  const surco = uno('.surco');
  const relojes = todos('[data-tiempo]');
  const duraciones = todos('[data-duracion]');
  const reproductor = uno('#reproductor');
  const botonPortada = uno('.acciones [data-tocar]', portada);
  const visibles = new Set();
  let posicion = null;
  let recordarMini = false;
  let seguirAudio = false;
  let duracion = 130.831;

  // Energía RMS de 112 ventanas de la grabación original. La máscara no requiere Web Audio.
  const picos = [70,71,78,82,85,82,85,80,76,71,79,82,78,77,76,76,81,79,72,88,88,87,74,84,83,81,80,73,91,83,73,73,71,79,82,91,100,77,72,78,71,80,80,91,86,75,78,78,78,80,68,72,70,74,68,63,70,78,66,75,69,69,67,70,64,74,87,86,71,82,75,92,70,83,89,84,82,85,83,87,78,78,83,71,83,84,94,91,71,79,66,75,84,88,91,80,70,90,85,50,42,51,93,62,87,97,84,83,86,78,31,9];
  const barras = picos.map((valor,i) => {
    const alto = Math.max(5, (valor / 100) ** 3 * 100).toFixed(1);
    return '<rect x="' + (i*4) + '" y="' + ((100-alto)/2) + '" width="2.65" height="' + alto + '"/>';
  }).join('');
  const mascara = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 100" preserveAspectRatio="none">' + barras + '</svg>';
  uno('.onda').style.maskImage = 'url("data:image/svg+xml,' + encodeURIComponent(mascara) + '")';

  function mostrarMini() {
    mini.hidden = visibles.size > 0 || pelicula.open || (audio.paused && !recordarMini);
  }
  const enPantalla = new IntersectionObserver(cambios => {
    for (const { isIntersecting, target } of cambios) {
      if (isIntersecting) visibles.add(target);
      else visibles.delete(target);
    }
    mostrarMini();
  }, { rootMargin: '-84px 0px -20px' });
  enPantalla.observe(reproductor);
  enPantalla.observe(botonPortada);

  function actualizarSonido() {
    const suena = !audio.paused;
    document.body.classList.toggle('sonando', suena);
    for (const control of botones) {
      const texto = suena ? 'Pausar música' : 'Escuchar música';
      const etiqueta = uno('[data-texto]', control);
      if (etiqueta) etiqueta.textContent = texto;
      else control.setAttribute('aria-label', texto);
      if (uno('use', control)) cambiarIcono(control, suena ? 'pause' : 'play');
    }
    mostrarMini();
  }

  function marcarTiempo() {
    const t = posicion ?? audio.currentTime;
    const fraccion = entre(t / duracion, 0, 1);
    const actual = tiempo(audio.ended && posicion == null ? Math.round(duracion) : t);
    for (const reloj of relojes) reloj.textContent = actual;
    avance.value = t;
    avance.setAttribute('aria-valuetext', actual + ' de ' + tiempo(Math.round(duracion)));
    surco.style.setProperty('--avance', (fraccion * 100) + '%');
    mini.style.setProperty('--fraccion', fraccion);
  }

  function reproducir() {
    video.pause();
    audio.play().catch(e => {
      if (e.name !== 'AbortError') notificar('No se pudo reproducir el audio. Intenta de nuevo o abre el tráiler.');
      actualizarSonido();
    });
  }

  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      duracion = audio.duration;
      avance.max = duracion;
      duraciones.forEach(el => el.textContent = tiempo(Math.round(duracion)));
    }
    if (posicion != null) {
      audio.currentTime = posicion;
      posicion = null;
    }
    marcarTiempo();
  });
  function irAlTiempo(segundos) {
    if (audio.readyState > 0) audio.currentTime = segundos;
    else {
      const cargar = posicion == null;
      posicion = segundos;
      if (cargar) audio.load();
    }
    marcarTiempo();
  }
  avance.addEventListener('input', () => irAlTiempo(avance.valueAsNumber));
  audio.addEventListener('timeupdate', marcarTiempo);
  audio.addEventListener('play', actualizarSonido);
  audio.addEventListener('pause', actualizarSonido);
  audio.addEventListener('ended', () => {
    recordarMini = false;
    actualizarSonido();
    marcarTiempo();
  });
  silencio.addEventListener('click', () => { audio.muted = !audio.muted; });
  audio.addEventListener('volumechange', () => {
    cambiarIcono(silencio, audio.muted ? 'muted' : 'sound');
    silencio.setAttribute('aria-pressed', String(audio.muted));
    silencio.setAttribute('aria-label', audio.muted ? 'Activar sonido' : 'Silenciar música');
  });
  botones.forEach(boton => boton.addEventListener('click', e => {
    e.preventDefault();
    recordarMini = mini.contains(boton);
    if (audio.paused) reproducir();
    else audio.pause();
  }));
  uno('.mini-cerrar').addEventListener('click', () => {
    recordarMini = false;
    audio.pause();
    posicion = null;
    audio.currentTime = 0;
    mostrarMini();
  });

  // El cancionero usa las mismas entradas WebVTT que el video. Cada verso inicia la reproducción.
  function prepararLetra() {
    const cancionero = uno('#letra');
    const abrir = uno('[data-letra]');
    const lista = uno('.versos');
    const fuente = uno('track', video).getAttribute('src');
    if (!cancionero.showModal || !fuente.startsWith('data:text/vtt')) return;
    const vtt = decodeURIComponent(fuente.slice(fuente.indexOf(',') + 1)).replace(/\r/g, '');
    const versos = [];
    for (const bloque of vtt.trim().split(/\n{2,}/)) {
      const inicio = bloque.match(/^(\d{2}):(\d{2}):(\d{2}\.\d{3}) --> .*?\n([\s\S]+)$/m);
      if (!inicio) continue;
      const segundos = Number(inicio[1]) * 3600 + Number(inicio[2]) * 60 + Number(inicio[3]);
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.textContent = inicio[4].replaceAll('♪', '').trim();
      if (boton.textContent.startsWith('[')) boton.classList.add('instrumental');
      boton.setAttribute('aria-label', boton.textContent + ', escuchar desde ' + tiempo(segundos));
      lista.append(boton);
      versos.push({ms: Math.round(segundos * 1000), boton});
      boton.addEventListener('click', () => {
        irAlTiempo(segundos);
        if (audio.paused) reproducir();
        centrar();
      });
    }
    if (versos.length === 0) return;
    abrir.hidden = false;
    let actual;
    let siguiendo = true;
    function sincronizar(forzar = false) {
      if (!cancionero.open) return;
      // WebKit puede informar 92.8199999 s al saltar a 92.820 s. WebVTT usa milisegundos.
      const ms = Math.round((posicion ?? audio.currentTime) * 1000);
      const verso = versos.findLast(v => v.ms <= ms) || versos[0];
      if (!forzar && verso === actual) return;
      actual?.boton.removeAttribute('aria-current');
      actual = verso;
      actual.boton.setAttribute('aria-current', 'true');
      if (!siguiendo) return;
      const y = actual.boton.offsetTop - (lista.clientHeight - actual.boton.offsetHeight) / 2;
      lista.scrollTo({top: y, behavior: activo && !forzar ? 'smooth' : 'instant'});
    }
    function centrar() {
      siguiendo = true;
      sincronizar(true);
    }
    abrir.addEventListener('click', () => {
      cancionero.showModal();
      centrar();
    });
    uno('[data-seguir]').addEventListener('click', centrar);
    for (const evento of ['wheel', 'pointerdown', 'keydown']) {
      lista.addEventListener(evento, () => { siguiendo = false; }, {passive:true});
    }
    audio.addEventListener('timeupdate', () => sincronizar());
  }
  prepararLetra();

  for (const control of todos('[data-video]')) {
    control.addEventListener('click', e => {
      if (!pelicula.showModal || video.error || !video.canPlayType('video/mp4')) return;
      e.preventDefault();
      seguirAudio = !audio.paused;
      audio.pause();
      pelicula.showModal();
      mostrarMini();
      video.play().catch(() => { /* El reproductor nativo queda accesible si el navegador exige otro gesto. */ });
    });
  }
  pelicula.addEventListener('close', () => {
    video.pause();
    if (seguirAudio) reproducir();
    seguirAudio = false;
    mostrarMini();
  });
  video.addEventListener('error', () => {
    pelicula.close();
    notificar('El video no se pudo cargar. Intenta abrirlo desde el enlace del tráiler.');
  });

  // El carrete y el visor comparten índice. Sólo las fotos cercanas entran en el plano.
  const carrete = uno('#carrete');
  const fotos = todos('.fotograma', carrete);
  const leyenda = uno('#leyenda');
  const grande = uno('#ampliada');
  const total = fotos.length;
  let indice = 0;
  let ignorarClic = false;

  function hacerVisible(nuevo) {
    indice = (nuevo + total) % total;
    const foco = carrete.contains(document.activeElement);
    fotos.forEach((foto, n) => {
      let distancia = (n - indice + total) % total;
      if (distancia > total / 2) distancia -= total;
      const cerca = Math.abs(distancia) < 4;
      foto.style.setProperty('--pos', distancia);
      foto.classList.toggle('visible', cerca);
      foto.classList.toggle('protagonista', n === indice);
      foto.tabIndex = n === indice ? 0 : -1;
      if (n === indice) foto.setAttribute('aria-current', 'true');
      else foto.removeAttribute('aria-current');
      if (Math.abs(distancia) <= 2 && uno('img', foto).loading !== 'eager') uno('img', foto).loading = 'eager';
    });
    if (foco) fotos[indice].focus({ preventScroll: true });
    const texto = fotos[indice].dataset.titulo;
    uno('#actual').textContent = dos(indice + 1);
    leyenda.textContent = texto;
    if (luz.open) {
      const origen = fotos[indice];
      grande.alt = uno('img', origen).alt;
      grande.src = origen.href;
      uno('figcaption', luz).textContent = texto;
      uno('#cuenta-foto').textContent = dos(indice+1) + ' / ' + total;
    }
  }
  function ampliar(n) {
    luz.showModal();
    hacerVisible(n);
  }
  todos('[data-foto]').forEach(control => {
    control.addEventListener('click', e => {
      if (!luz.showModal || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (ignorarClic) return;
      const numero = fotos.findIndex(f => f.dataset.foto === control.dataset.foto);
      if (numero !== -1) ampliar(numero);
    });
  });
  uno('[data-ampliar]').addEventListener('click', () => ampliar(indice));
  todos('[data-dir]').forEach(control => {
    control.addEventListener('click', () => hacerVisible(indice + Number(control.dataset.dir)));
  });
  for (const zona of [uno('#galeria'), luz]) {
    zona.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      hacerVisible(indice + (e.key === 'ArrowLeft' ? -1 : 1));
    });
  }
  luz.addEventListener('close', () => {
    grande.removeAttribute('src');
    if (carrete.contains(document.activeElement)) fotos[indice].focus({preventScroll:true});
  });
  for (const zona of [carrete, uno('figure', luz)]) {
    let inicio = null;
    zona.addEventListener('dragstart', e => e.preventDefault());
    zona.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      inicio = {x:e.clientX, y:e.clientY};
      ignorarClic = false;
      if (e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId);
    });
    zona.addEventListener('pointercancel', () => { inicio = null; });
    zona.addEventListener('pointerup', e => {
      if (!inicio || !e.isPrimary) return;
      const delta = e.clientX - inicio.x;
      const dy = e.clientY - inicio.y;
      inicio = null;
      if (Math.abs(delta) < 40 || Math.abs(dy) > Math.abs(delta)) return;
      ignorarClic = true;
      hacerVisible(indice + (delta > 0 ? -1 : 1));
      setTimeout(() => { ignorarClic = false; }, 280);
    });
  }
  hacerVisible(0);
  leyenda.setAttribute('aria-live', 'polite');
  actualizarSonido();
  ubicar();
  document.body.classList.add('con-js');
  // Los planos siguen el desplazamiento natural. No se intercepta la rueda ni el gesto táctil.
  const controlMovimiento = uno('.movimiento');
  const retrato = uno('.retrato');
  const cielo = uno('.aureola');
  const rayos = uno('.rayos');
  const cartel = uno('.cartel');
  const paisaje = uno('.paisaje');
  const escenaFinal = uno('.apoyo');
  const fotosObra = uno('.fotos-obra');
  const velo = uno('.foto-velo');
  const duo = uno('.foto-duo');
  const sello = uno('.timbre');
  const disco = uno('.vinilo');
  const linea = uno('.filete i');
  const lienzo = uno('#viento');
  const ctx = lienzo.getContext('2d', {alpha: true});
  const pampa = uno('.pampa');
  const intro = todos('[data-entrada]');
  const puntero = { x:0, y:0, tx:0, ty:0 };
  const preferencia = 'reina-isabel:pausar';
  let detenido = false;
  try { detenido = localStorage.getItem(preferencia) === 'si'; } catch {}
  let activo = mover.matches && !detenido;
  let ancho, alto, anchoPampa, altoPampa;
  let cuadro = 0;
  let entradaVisible = false;
  let ultimo = 0;
  let instante = 0;
  let scrollPendiente = false;

  const apariciones = new IntersectionObserver(cambios => {
    for (const {target, isIntersecting} of cambios) {
      if (!isIntersecting) continue;
      apariciones.unobserve(target);
      if (!activo || !target.animate) continue;
      target.animate([{opacity:0, translate:'0 18px'}, {opacity:1, translate:'0 0'}],
        {duration:420, easing:'ease-out'});
    }
  }, {rootMargin:'0px 0px -4%'});
  intro.forEach(el => apariciones.observe(el));

  function medir() {
    ancho = portada.clientWidth;
    alto = portada.clientHeight;
    anchoPampa = pampa.offsetWidth;
    altoPampa = pampa.offsetHeight;
    if (!ctx) return;
    const densidad = Math.min(devicePixelRatio || 1, 1.5, 2250/ancho);
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round(alto * densidad);
    ctx.setTransform(densidad,0,0,densidad,0,0);
  }

  const posicionar = (el,x,y,escala=1) => {
    el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + escala.toFixed(4) + ')';
  };
  function composicion() {
    const recorrido = entre(window.scrollY, 0, alto);
    const profundidad = recorrido / alto;
    const x = puntero.x, y = puntero.y;
    posicionar(cielo, x * -8, recorrido * .31 - y * 6, 1 + profundidad * .08);
    posicionar(retrato, x * 10, recorrido * .135 + y * 6, 1 + profundidad * .075);
    rayos.style.transform = 'rotate(' + (profundidad * 7 + x*.85).toFixed(2) + 'deg)';
    cartel.style.translate = '0 ' + (recorrido * .054).toFixed(2) + 'px';
  }

  function alDesplazar() {
    scrollPendiente = false;
    const altoPagina = document.documentElement.scrollHeight - innerHeight;
    const progreso = entre(scrollY / Math.max(1,altoPagina), 0, 1);
    const combinar = [fotosObra, musica, escenaFinal].map(nodo => {
      const r = nodo.getBoundingClientRect();
      return entre((innerHeight - r.top) / (innerHeight + r.height),0,1);
    });
    ubicar();
    linea.style.transform = 'scaleX(' + progreso + ')';
    if (!activo) return;
    if (entradaVisible) composicion();
    const [posFoto, posAlbum, posFinal] = combinar;
    const escala = Math.min(1,innerWidth/1024);
    posicionar(velo, 0, (posFoto - .5) * 84 * escala);
    posicionar(duo, 0, (.5 - posFoto) * 115 * escala);
    sello.style.transform = 'rotate(' + ((posFoto-.5)*45).toFixed(1) + 'deg)';
    disco.style.right = ((1 - entre(posAlbum * 2.55, 0, 1)) ** 2 * 28) + '%';
    posicionar(paisaje,0,Math.max(0,.9 - posFinal) * 105 * escala);
  }
  function solicitarDesplazamiento() {
    if (scrollPendiente) return;
    scrollPendiente = true;
    requestAnimationFrame(alDesplazar);
  }

  // Pétalos de clavel. Se proyecta la curvatura de cada mitad según el giro en el aire.
  const petalos = [
    [.03, .992, 11, .74, .6], [.43, .982, 17, .92, .29],
    [.62, .54, 12, .95, .8], [.19, .485, 8, .71, .3],
    [.89, .065, 12, .75, .32], [.22, .025, 19, .87, .22],
    [.73, .942, 8, .65, .27]
  ];
  const hojaA = new Path2D('M0 11 C-3 5 -14 0 -9 -8 L-5 -7 -4 -10 -1 -9 2 -11 Q-2 -1 0 11Z');
  const hojaB = new Path2D('M0 11 Q-2 -1 2 -11 L4 -9 7 -10 7 -7 10 -7 Q12 3 0 11Z');
  const tonos = ['#7f1b0c','#9e1a10','#ab2417','#c63c22','#d64b2c'];

  function clavel(t) {
    const vertical = ancho / alto < .9 || ancho < 570;
    const factor = Math.min(1.55, Math.max(.7, ancho / 1350));
    const paso = vertical ? 2 : 1;
    for (let i = 0; i < petalos.length; i+=paso) {
      const [fase, base, tam, opacidad, velocidad] = petalos[i];
      const recorrido = (fase + t * (.03 + velocidad * .039)) % 1;
      const oscilacion = i*12.33 + recorrido * 12;
      const corriente = Math.sin(oscilacion) * .024 + Math.cos(oscilacion * .57) * .016;
      const profundidad = Math.sin(oscilacion * .86);
      const centro = vertical ? [ .94,.13,.085,.93 ][i/2] : base;
      const x = (centro + corriente + (recorrido - .5) * (vertical ? .056 : .04)) * ancho;
      const y = (vertical ? (.51 + recorrido * .53) : (.067 + recorrido * .98)) * alto;
      const giro = Math.sin(oscilacion * 1.42);
      const escala = tam * factor * (.046 + profundidad * .009);
      const tono = Math.round((giro + 1) * 1.4);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(oscilacion*.48 + Math.sin(oscilacion*.74)*1.2);
      ctx.scale(escala * (.28 + Math.abs(giro)*.68), escala);
      ctx.globalAlpha = opacidad * Math.min(1,recorrido * 8, (1-recorrido) * 8);
      ctx.fillStyle = tonos[tono];
      ctx.fill(hojaA);
      ctx.fillStyle = tonos[tono+1];
      ctx.fill(hojaB);
      ctx.restore();
    }
  }

  // Se reutiliza una estampa de vapor para cada voluta del tren.
  const nube = document.createElement('canvas');
  nube.width = nube.height = 96;
  const vapor = nube.getContext('2d');
  if (vapor) {
    const halo = vapor.createRadialGradient(48,48,0,48,48,48);
    halo.addColorStop(0,'#462e17');
    halo.addColorStop(.55,'#6c452494');
    halo.addColorStop(1,'#7d5f3200');
    vapor.fillStyle = halo;
    vapor.fillRect(0,0,96,96);
  }
  function atmosfera(t) {
    ctx.clearRect(0,0,ancho,alto);
    ctx.save();
    const ox = anchoPampa * .1335;
    const oy = alto - altoPampa * .246;
    for (let j = 0; j < 29; j++) {
      const p = (t * .129 + j / 29) % 1;
      const desplazamiento = p * p * anchoPampa * .184;
      const radio = altoPampa * (.014 + p * .08);
      const x = ox + desplazamiento + Math.sin(j*12.4 + p*4)*radio*.23;
      const y = oy - Math.sin(p * 2.44) * altoPampa * .052 + Math.cos(j*7.2 + p*6.4)*radio*.28;
      ctx.globalAlpha = .115 * Math.pow(1-p,1.5);
      ctx.drawImage(nube,x-radio,y-radio,radio*2,radio*2);
    }
    const totalPolvo = ancho > 680 ? 48 : 20;
    for (let i = 0; i < totalPolvo; i++) {
      const p = (i * .3723 + t * (.017 + (i%6) * .001)) % 1;
      const x = (p + Math.sin(t*.38+i) * .015) * ancho;
      const y = (1 - (i * .318 + t*.0086) % .37 + Math.cos(t*.39+i) * .024) * alto;
      ctx.globalAlpha = (.5 + Math.sin(i*t*.012+i)*.4) * Math.min(1, p * 8, (1-p) * 8);
      ctx.fillStyle = i%4 === 0 ? '#b97535' : '#ffdfa0';
      ctx.beginPath();
      ctx.arc(x,y,.55 + (i%5)*.24,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
    clavel(t);
  }

  let pintado = -1;
  function animar(ahora) {
    cuadro = 0;
    if (!activo || document.hidden || !entradaVisible || uno('dialog[open]')) return;
    const dt = ultimo ? Math.min((ahora - ultimo) * .001, .06) : 0;
    ultimo = ahora;
    instante += dt;
    const factor = 1 - Math.exp(-dt * 6.8);
    if (Math.abs(puntero.tx - puntero.x) + Math.abs(puntero.ty - puntero.y) > .001) {
      puntero.x += (puntero.tx - puntero.x) * factor;
      puntero.y += (puntero.ty - puntero.y) * factor;
      composicion();
    }
    if (ctx && instante - pintado > .032) {
      atmosfera(instante);
      pintado = instante;
    }
    if (ctx || Math.abs(puntero.tx - puntero.x)+Math.abs(puntero.ty - puntero.y) > .001) {
      cuadro = requestAnimationFrame(animar);
    }
  }
  function despertar() {
    if (cuadro || !activo || document.hidden || !entradaVisible) return;
    ultimo = 0;
    cuadro = requestAnimationFrame(animar);
  }
  function configurarMovimiento() {
    activo = mover.matches && !detenido;
    controlMovimiento.hidden = !mover.matches;
    const etiqueta = activo ? 'Pausar animaciones' : 'Activar animaciones';
    controlMovimiento.setAttribute('aria-label', etiqueta);
    controlMovimiento.title = etiqueta;
    uno('span',controlMovimiento).textContent = etiqueta;
    cambiarIcono(controlMovimiento, activo ? 'wind' : 'still');
    document.body.classList.toggle('activa', activo);
    if (activo) {
      alDesplazar();
      despertar();
    } else {
      cancelAnimationFrame(cuadro);
      cuadro = 0;
      for (const el of [retrato,cielo,rayos,velo,duo,sello,paisaje]) el.style.removeProperty('transform');
      cartel.style.removeProperty('translate');
      disco.style.removeProperty('right');
      if (ctx) ctx.clearRect(0,0,ancho,alto);
    }
  }
  const alEntrar = new IntersectionObserver(([cambio]) => {
    entradaVisible = cambio.isIntersecting;
    if (entradaVisible && activo) {
      composicion();
      despertar();
    }
  });
  alEntrar.observe(portada);
  portada.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !activo) return;
    puntero.tx = (e.clientX / ancho - .5) * 2;
    puntero.ty = (e.clientY / alto - .5) * 2;
    despertar();
  },{passive:true});
  portada.addEventListener('pointerleave', () => { puntero.tx = puntero.ty = 0; despertar(); });
  controlMovimiento.addEventListener('click', () => {
    detenido = !detenido;
    try { localStorage.setItem(preferencia, detenido ? 'si' : 'no'); } catch {}
    configurarMovimiento();
  });
  mover.addEventListener('change', configurarMovimiento);
  window.addEventListener('scroll', solicitarDesplazamiento, {passive:true});
  window.addEventListener('resize', () => { medir(); solicitarDesplazamiento(); }, {passive:true});
  window.addEventListener('pageshow', solicitarDesplazamiento);
  document.addEventListener('visibilitychange', despertar);
  todos('dialog').forEach(el => el.addEventListener('close', despertar));

  medir();
  configurarMovimiento();
  if (activo && window.scrollY < 10 && !location.hash) {
    portada.classList.add('estreno');
    setTimeout(() => portada.classList.remove('estreno'), 1100);
  }
  requestAnimationFrame(() => carrete.classList.add('listo'));
})();
