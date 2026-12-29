// Pantalla de Inicio por rol (diseño aprobado por Miguel el 22-11-2026 a partir del prototipo del lienzo de diseño).
// Tarjeta oscura con el saludo, una cifra grande con su barra y tres datos; «Hoy»; «Próximos 7 días»; lo pendiente.
// También: la miniatura (color + icono) de cada actividad, que usa la Agenda.
(function () {
  'use strict';
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESES_LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function diaMes(iso) { var p = iso.split('-'); return +p[2] + ' ' + MESES[+p[1] - 1]; }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  var NS = 'http://www.w3.org/2000/svg';

  // Iconos (contenido fijo de este archivo, nunca datos).
  var ICONOS = {
    fuerza: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
    run: '<circle cx="15" cy="4" r="2"/><path d="M7 21l3-6 3 2v4M10 15l1-6 4 3 3-1M6 11l3-3h3"/>',
    yoga: '<circle cx="12" cy="5" r="2"/><path d="M4 21l4-6 4 2 4-2 4 6M12 7v10M7 11h10"/>',
    bici: '<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l2 8h-3M14 5h3"/>',
    agua: '<path d="M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><circle cx="15" cy="6" r="2"/><path d="M5 14l5-5 3 2 4-2"/>',
    cardio: '<path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z"/><path d="M3 12h4l2-3 3 6 2-3h7"/>',
    pesa: '<path d="M9 9V6.5a3 3 0 0 1 6 0V9"/><path d="M6.3 20.5a7 7 0 1 1 11.4 0z"/>',
    rayo: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    estira: '<circle cx="12" cy="4" r="2"/><path d="M3 9l9 2 9-2M12 11v4l-4 6M12 15l4 6"/>',
    boxeo: '<path d="M7 12V8a5 5 0 0 1 10 0v5a5 5 0 0 1-5 5H9.5A3.5 3.5 0 0 1 6 14.5V13a2 2 0 0 1 2-2h4"/><path d="M8 18v3h8v-3"/>',
    monte: '<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7 11.5l2 1.5 2-1.5"/>',
    pelota: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6a9 9 0 0 1 0 12.8M18.4 5.6a9 9 0 0 0 0 12.8"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    check: '<path d="M4 12l5 5L20 6"/>',
    alta: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    grupo: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-6"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    campana: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    aviso: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    lista: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'
  };
  function svg(nombre, tam, color, grosor) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('width', tam); s.setAttribute('height', tam); s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', color || 'currentColor'); s.setAttribute('stroke-width', grosor || 2);
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONOS[nombre] || ICONOS.fuerza;
    return s;
  }
  // Imágenes propias de las actividades: se piden aparte (una vez por versión) y se guardan en el móvil.
  var imagenes = {}, pendientes = {}, esperando = [], temporizador = null;
  function claveImg(id, v) { return 'fitclub_img_' + id + '_' + v; }
  function imagenDe(id, v) {
    var k = claveImg(id, v);
    if (imagenes[k]) return imagenes[k];
    try { var x = localStorage.getItem(k); if (x) { imagenes[k] = x; return x; } } catch (e) { /* sin almacenamiento */ }
    return null;
  }
  function pedirImagenes() {
    temporizador = null;
    var api = window.FitclubActividad.api;
    var lote = esperando.splice(0);
    var ids = Object.keys(pendientes); pendientes = {};
    if (!api || !ids.length) return;
    api.llamar('actividades.imagenes', { ids: ids }).then(function (r) {
      lote.forEach(function (p) {
        var img = r.imagenes[p.id];
        if (!img) return;
        var k = claveImg(p.id, p.v); imagenes[k] = img;
        try {
          for (var i = localStorage.length - 1; i >= 0; i--) { var c = localStorage.key(i); if (c && c.indexOf('fitclub_img_' + p.id + '_') === 0 && c !== k) localStorage.removeItem(c); }
          localStorage.setItem(k, img);
        } catch (e) { /* sin espacio: queda en memoria */ }
        ponerImagen(p.el, img);
      });
    }).catch(function () { /* se queda el icono */ });
  }
  function ponerImagen(el, img) {
    el.innerHTML = '';
    el.classList.add('con-imagen');
    var i = document.createElement('img'); i.src = img; i.alt = ''; el.appendChild(i);
  }
  /** Cuadrado con la imagen propia de la actividad o, si no tiene, su color con el icono (también para la Agenda). */
  function miniatura(h, s, tam) {
    var t = tam || 46;
    var el = h('span', { clase: 'mini-act', 'aria-hidden': 'true', style: 'width:' + t + 'px;height:' + t + 'px;background:' + (/^#[0-9A-Fa-f]{6}$/.test(s.color || '') ? s.color : '#475569') });
    var id = s.actividad_id || s.id, v = s.imagen_v;
    if (s.imagen) { ponerImagen(el, s.imagen); return el; } // vista previa del editor
    if (v && id) {
      var img = imagenDe(id, v);
      if (img) { ponerImagen(el, img); return el; }
      pendientes[id] = true; esperando.push({ id: id, v: v, el: el });
      if (!temporizador) temporizador = setTimeout(pedirImagenes, 30);
    }
    el.appendChild(svg(s.icono, Math.round(t * 0.48), '#FFFFFF'));
    return el;
  }
  /**
   * Deja una imagen elegida en 96×96 (se ve nítida a 46 px en pantallas retina) con los menos KB posibles:
   * WebP si el navegador sabe crearlo, si no JPEG; baja la calidad hasta quedar por debajo de ~6 KB.
   */
  function reducirImagen(archivo) {
    return new Promise(function (ok, mal) {
      if (!archivo || !/^image\//.test(archivo.type || 'image/')) return mal(new Error('Elige una imagen.'));
      var url = URL.createObjectURL(archivo);
      var im = new Image();
      im.onload = function () {
        URL.revokeObjectURL(url);
        var lado = Math.min(im.naturalWidth, im.naturalHeight);
        if (!lado) return mal(new Error('No se ha podido leer la imagen.'));
        var c = document.createElement('canvas'); c.width = c.height = 96;
        var x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, 96, 96);
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, (im.naturalWidth - lado) / 2, (im.naturalHeight - lado) / 2, lado, lado, 0, 0, 96, 96);
        var mejor = null;
        for (var q = 0.82; q >= 0.4; q -= 0.08) {
          var w = c.toDataURL('image/webp', q);
          var d = w.indexOf('data:image/webp') === 0 ? w : c.toDataURL('image/jpeg', q);
          if (!mejor || d.length < mejor.length) mejor = d;
          if (d.length <= 8000) return ok(d); // ≈ 6 KB
        }
        if (mejor && mejor.length <= 20000) return ok(mejor);
        mal(new Error('No se ha podido reducir la imagen. Prueba con otra.'));
      };
      im.onerror = function () { URL.revokeObjectURL(url); mal(new Error('No se ha podido leer la imagen. Prueba con una foto JPEG o PNG.')); };
      im.src = url;
    });
  }
  window.FitclubActividad = { miniatura: miniatura, svg: svg, reducirImagen: reducirImagen, api: null,
    iconos: ['fuerza', 'pesa', 'rayo', 'run', 'bici', 'agua', 'yoga', 'estira', 'cardio', 'boxeo', 'monte', 'pelota'],
    nombresIconos: { fuerza: 'Fuerza', pesa: 'Pesa rusa', rayo: 'HIIT', run: 'Correr', bici: 'Bici', agua: 'Agua', yoga: 'Yoga', estira: 'Estiramientos', cardio: 'Cardio', boxeo: 'Boxeo', monte: 'Montaña', pelota: 'Pelota' },
    colores: ['#C2410C', '#1D4ED8', '#15803D', '#BE185D', '#7C3AED', '#0E7490', '#B45309', '#B91C1C', '#4D7C0F', '#A21CAF', '#0369A1', '#475569'] };

  function saludo() { var hr = new Date().getHours(); return hr >= 6 && hr < 14 ? 'Buenos días' : hr >= 14 && hr < 21 ? 'Buenas tardes' : 'Buenas noches'; }
  function cuentaAtras(min) {
    if (min < 60) return 'en ' + min + ' min';
    if (min < 24 * 60) { var hh = Math.floor(min / 60), mm = min % 60; return 'en ' + hh + ' h' + (mm ? ' ' + mm + ' min' : ''); }
    var d = Math.round(min / 1440); return d === 1 ? 'mañana' : 'en ' + d + ' días';
  }
  function diaRelativo(fecha, hoy, dia) {
    if (fecha === hoy) return 'hoy';
    var p = hoy.split('-'), m = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)).toISOString().slice(0, 10);
    return fecha === m ? 'mañana' : dia.toLowerCase() + ' ' + diaMes(fecha);
  }

  var estado = { datos: null, abierta: null, dia: 0, mensaje: null, error: null, lista: null, claves: {} };

  window.VistaInicio = function (U, usuario) {
    var h = U.h, aviso = U.aviso;
    window.FitclubActividad.api = U.Api;
    var caja = h('div', { clase: 'inicio' });

    function cargar() {
      U.Api.llamar('inicio.datos').then(function (d) { estado.datos = d; if (!estado.lista) pintar(); })
        .catch(function (e) { if (!estado.datos) caja.innerHTML = ''; caja.appendChild(aviso('error', e.mensaje)); });
    }

    // ---------------------------------------------------------------- piezas
    function heroe(hijos) { return h('section', { clase: 'heroe', 'aria-label': 'Resumen' }, hijos); }
    function cabeceraHeroe(botonDerecha) {
      var c = U.circulo(usuario, { clase: 'heroe-avatar' });
      // Logo del club en blanco (la variante de los iconos de la app), centrado sobre la tarjeta oscura.
      var logo = h('img', { clase: 'heroe-logo', src: 'iconos/logo-fitclub-blanco-app.png', alt: 'Fitclub Málaga', width: '720', height: '296' });
      return h('div', { clase: 'heroe-arriba' }, [c, logo, botonDerecha || h('span', { clase: 'heroe-hueco' })]);
    }
    function campana(n, alPulsar) {
      var b = h('button', { type: 'button', clase: 'heroe-boton', 'aria-label': n ? 'Avisos: ' + n + ' pendientes' : 'Sin avisos', alClick: alPulsar });
      b.appendChild(svg('campana', 18));
      if (n) b.appendChild(h('span', { clase: 'heroe-insignia', 'aria-hidden': 'true', texto: String(n) }));
      return b;
    }
    function cifra(etiqueta, pildora, grande, resto, porcentaje) {
      return h('div', { clase: 'heroe-cifra' }, [
        h('div', { clase: 'heroe-fila' }, [h('span', { clase: 'heroe-etiqueta', texto: etiqueta }), pildora ? h('span', { clase: 'heroe-pildora', texto: pildora }) : null]),
        h('div', { clase: 'heroe-grande' }, [grande === null ? null : h('span', { clase: 'numero', texto: grande }), resto ? h('span', { clase: 'resto', texto: resto }) : null]),
        porcentaje === null || porcentaje === undefined ? null : h('div', { clase: 'heroe-barra', 'aria-hidden': 'true' }, [h('div', { style: 'width:' + Math.max(0, Math.min(100, porcentaje)) + '%' })])
      ]);
    }
    function dato(icono, color, valor, texto, enlace) {
      var hijos = [svg(icono, 18, color), h('strong', { texto: valor }), h('span', { texto: texto })];
      return enlace ? h('a', { clase: 'heroe-dato', href: enlace, target: '_blank', rel: 'noopener noreferrer' }, hijos) : h('div', { clase: 'heroe-dato' }, hijos);
    }
    function titulo(texto, sub, enlace) {
      return h('div', { clase: 'inicio-titulo' }, [h('h2', {}, [texto, sub ? h('span', { texto: ' · ' + sub }) : null]), enlace || null]);
    }
    function circuloEstado(est) {
      var el = h('span', { clase: 'estado-circulo ' + est, 'aria-hidden': 'true' });
      if (est === 'hecha' || est === 'mia') el.appendChild(svg('check', 14, '#FFFFFF', 3));
      return el;
    }
    function textoPlazas(s) { return s.cupo !== '' && s.cupo !== null ? s.apuntados + '/' + s.cupo : plural(s.apuntados, 'apuntado', 'apuntados'); }
    function irSemana() { var el = caja.querySelector('#inicioSemana'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    function enlaceSemana() { return h('button', { type: 'button', clase: 'enlace-texto', texto: 'Ver semana', alClick: irSemana }); }

    // Tira de 7 días y, debajo, un carrusel con un panel por día: se desliza con el dedo o se toca el día arriba.
    // El desplazamiento lo hace el navegador (scroll-snap), así que no pesa nada.
    function semana(dias, tituloTxt, sub, filaDia, marcarDia) {
      if (estado.dia >= dias.length) estado.dia = 0;
      var tira = h('div', { clase: 'tira-dias', role: 'group', 'aria-label': 'Elegir día' });
      var carrusel = h('div', { clase: 'carrusel-dias', 'aria-label': tituloTxt + ': desliza para cambiar de día' });
      function marcar(i) {
        estado.dia = i;
        tira.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
        carrusel.querySelectorAll('.lista-dia').forEach(function (p, k) { if (k === i) p.removeAttribute('inert'); else p.setAttribute('inert', ''); });
      }
      function irA(i, suave) {
        marcar(i);
        carrusel.scrollTo({ left: i * carrusel.clientWidth, behavior: suave ? 'smooth' : 'auto' });
      }
      dias.forEach(function (d, i) {
        var marca = marcarDia ? marcarDia(d) : null;
        tira.appendChild(h('button', { type: 'button', 'aria-pressed': i === estado.dia ? 'true' : 'false',
          'aria-label': (i === 0 ? 'Hoy, ' : '') + 'día ' + d.num + ': ' + plural(d.sesiones.length, 'sesión', 'sesiones') + (marca ? ', con reserva' : ''),
          alClick: function () { irA(i, true); } }, [
          h('span', { clase: 'letra', texto: d.letra }), h('span', { clase: 'num', texto: String(d.num) }),
          marcarDia ? h('span', { clase: 'punto' + (marca ? ' si' : '') }) : h('span', { clase: 'cuenta', texto: d.sesiones.length ? d.sesiones.length + ' ses.' : '—' })
        ]));
        var panel = h('div', { clase: 'tarjeta lista-dia' });
        if (!d.sesiones.length) panel.appendChild(h('p', { clase: 'vacio-dia', texto: 'Ese día no hay sesiones.' }));
        d.sesiones.forEach(function (s) { panel.appendChild(filaDia(s, d)); });
        carrusel.appendChild(panel);
      });
      var pendiente = false;
      carrusel.addEventListener('scroll', function () {
        if (pendiente) return; pendiente = true;
        requestAnimationFrame(function () {
          pendiente = false;
          var i = Math.round(carrusel.scrollLeft / Math.max(1, carrusel.clientWidth));
          if (i !== estado.dia && i >= 0 && i < dias.length) marcar(i);
        });
      }, { passive: true });
      marcar(estado.dia);
      setTimeout(function () { irA(estado.dia, false); }, 0); // cuando ya está en pantalla
      return h('section', { id: 'inicioSemana', clase: 'inicio-seccion', 'aria-label': tituloTxt }, [titulo(tituloTxt, null, sub ? h('span', { clase: 'inicio-sub', texto: sub }) : null), tira, carrusel]);
    }
    // Boss y coach: al tocar una sesión, su lista (como desde la Semana).
    function filaDiaSimple(s) {
      return h('button', { type: 'button', clase: 'fila-dia', 'aria-label': s.actividad + ' a las ' + s.hora_inicio + ', ' + textoPlazas(s) + '. Abrir la lista', alClick: function () { abrirLista(s.id); } }, [
        h('span', { clase: 'hora', texto: s.hora_inicio }),
        miniatura(h, s, 32),
        h('span', { clase: 'que' }, [h('span', { texto: s.actividad }), h('small', { texto: s.lugar + (s.coach ? ' · ' + s.coach : '') })]),
        h('span', { clase: 'cuanto', texto: textoPlazas(s) })
      ]);
    }

    // ---------------------------------------------------------------- Boss
    function pintarBoss(d) {
      var n = d.pendiente.altas_total + d.pendiente.listas_sin_pasar.length + d.pendiente.bajas_por_revisar + cobroN(d);
      var hh = d.hero;
      caja.appendChild(heroe([
        cabeceraHeroe(campana(n, function () { var el = caja.querySelector('#inicioPendiente'); if (el) el.scrollIntoView({ behavior: 'smooth' }); })),
        h('h1', { clase: 'heroe-saludo', texto: saludo() + ', ' + usuario.nombre }),
        cifra('Reservas de hoy', hh.ocupacion !== null ? hh.ocupacion + ' % de ocupación' : null, String(hh.reservas_hoy), hh.plazas_hoy ? '/ ' + hh.plazas_hoy + ' plazas' : plural(hh.sesiones_hoy, 'sesión', 'sesiones'), hh.ocupacion),
        h('div', { clase: 'heroe-datos' }, [
          dato('cal', '#C2410C', String(hh.sesiones_hoy), hh.sesiones_hoy === 1 ? 'sesión hoy' : 'sesiones hoy'),
          dato('check', '#15803D', hh.asistencia_7 === null ? '—' : hh.asistencia_7 + ' %', 'asistencia 7 días'),
          dato('alta', '#1D4ED8', String(hh.altas_pendientes), hh.altas_pendientes === 1 ? 'alta pendiente' : 'altas pendientes')
        ])
      ]));
      caja.appendChild(seccionHoy(d, true));
      caja.appendChild(semana(d.semana, 'Próximos 7 días', plural(d.semana.reduce(function (t, x) { return t + x.sesiones.length; }, 0), 'sesión', 'sesiones'), filaDiaSimple));
      var pend = [];
      d.pendiente.altas.forEach(function (a) {
        pend.push(h('div', { clase: 'tarjeta pendiente' }, [
          U.circulo({ nombre: a.nombre, apellidos: a.apellidos, foto: null }, { clase: 'mini' }),
          h('span', { clase: 'que' }, [h('strong', { texto: (a.nombre + ' ' + a.apellidos).trim() + ' quiere darse de alta' }), h('small', { texto: a.creado ? 'Desde el ' + diaMes(a.creado.slice(0, 10)) : '' })]),
          h('button', { type: 'button', clase: 'boton-mini', texto: 'Revisar', alClick: function () { U.irA('usuarios'); } })
        ]));
      });
      if (d.pendiente.altas_total > d.pendiente.altas.length) pend.push(h('button', { type: 'button', clase: 'enlace-texto', texto: 'Ver las ' + d.pendiente.altas_total + ' altas pendientes', alClick: function () { U.irA('usuarios'); } }));
      d.pendiente.listas_sin_pasar.forEach(function (l) { pend.push(filaListaSinPasar(l, true)); });
      if (d.pendiente.bajas_por_revisar) pend.push(h('div', { clase: 'tarjeta pendiente' }, [icono('aviso', '#B45309', '#FEF3C7'),
        h('span', { clase: 'que' }, [h('strong', { texto: plural(d.pendiente.bajas_por_revisar, 'baja pedida por un coach', 'bajas pedidas por coaches') }), h('small', { texto: 'Revísalas en Usuarios' })]),
        h('button', { type: 'button', clase: 'boton-mini secundario', texto: 'Ver', alClick: function () { U.irA('usuarios'); } })]));
      if (pend.length) caja.appendChild(h('section', { id: 'inicioPendiente', clase: 'inicio-seccion', 'aria-label': 'Pendiente de ti' }, [titulo('Pendiente de ti')].concat(pend)));
      seccionCobro(d);
      var dinero = window.FitclubEconomia.seccionInicio(U, d); if (dinero) caja.appendChild(dinero); // hito 2.5
    }
    function icono(nombre, color, fondo) {
      var el = h('span', { clase: 'icono-caja', 'aria-hidden': 'true', style: 'background:' + fondo + ';color:' + color });
      el.appendChild(svg(nombre, 20));
      return el;
    }
    // Hito 2.3 · «Pendiente de cobro»: quién debe (coach: de sus actividades; Boss: todas) y «Cobrar» sin estar en una sesión.
    function cobroN(d) { return d.pendiente && d.pendiente.cobro ? d.pendiente.cobro.personas_n : 0; }
    function eurosTxt(c) { c = Math.round(Number(c) || 0); var e = Math.floor(c / 100), r = c % 100; return e + (r ? ',' + (r < 10 ? '0' : '') + r : '') + ' €'; }
    function seccionCobro(d) {
      var pc = d.pendiente && d.pendiente.cobro;
      if (!pc || !pc.personas_n) return;
      var sec = h('section', { id: 'pendienteCobro', clase: 'inicio-seccion', 'aria-label': 'Pendiente de cobro' });
      function pintarSec(pc2) {
        sec.innerHTML = '';
        if (!pc2.personas_n) { sec.appendChild(titulo('Pendiente de cobro')); sec.appendChild(h('p', { clase: 'subtitulo', texto: 'Nadie debe nada.' })); return; }
        sec.appendChild(titulo('Pendiente de cobro · ' + eurosTxt(pc2.total_cent)));
        pc2.personas.forEach(function (p) {
          var partes = [p.total_cent ? eurosTxt(p.total_cent) : null, plural(p.n, 'sesión', 'sesiones'), 'desde el ' + diaMes(p.desde), p.actividades.join(', ')].filter(Boolean);
          sec.appendChild(h('div', { clase: 'tarjeta pendiente cobro-pendiente' }, [U.circulo({ nombre: p.nombre, apellidos: p.apellidos }, { clase: 'mini' }),
            h('span', { clase: 'que' }, [h('strong', { texto: (p.nombre + ' ' + p.apellidos).trim() }), h('small', { texto: partes.join(' · ') })]),
            h('button', { type: 'button', clase: 'boton-mini', texto: 'Cobrar', 'aria-label': 'Cobrar a ' + p.nombre, alClick: function () {
              window.FitclubEquipo.hojaCobroFuera(U, p, function (r) {
                pintarSec(r.pendiente); sec.insertBefore(U.aviso('ok', r.mensaje), sec.children[1] || null);
              });
            } })]));
        });
        if (pc2.personas_n > pc2.personas.length) sec.appendChild(h('p', { clase: 'subtitulo', texto: 'Y ' + (pc2.personas_n - pc2.personas.length) + ' personas más.' }));
      }
      pintarSec(pc);
      caja.appendChild(sec);
    }
    function filaListaSinPasar(l, conCoach) {
      return h('div', { clase: 'tarjeta pendiente' }, [icono('lista', '#B45309', '#FEF3C7'),
        h('span', { clase: 'que' }, [h('strong', { texto: 'Lista sin pasar: ' + l.actividad }),
          h('small', { texto: l.dia + ' ' + diaMes(l.fecha) + ' ' + l.hora_inicio + (conCoach && l.coach ? ' · ' + l.coach : '') + ' · ' + (l.dias_para_cerrar <= 0 ? 'último día' : 'quedan ' + plural(l.dias_para_cerrar, 'día', 'días')) })]),
        h('button', { type: 'button', clase: 'boton-mini secundario', texto: 'Pasar', alClick: function () { abrirLista(l.sesion_id); } })]);
    }
    function abrirLista(id) {
      estado.lista = id;
      caja.innerHTML = '';
      window.FitclubEquipo.pintarLista(U, caja, id, function () { estado.lista = null; pintar(); cargar(); });
    }

    // «Hoy» del Boss y del coach: cada sesión con su estado; al tocarla, quién va (Boss) o la lista (coach, en la de ahora).
    function seccionHoy(d, esBoss) {
      var nodos = [titulo('Hoy', d.dia.toLowerCase() + ' ' + diaMes(d.hoy), enlaceSemana())];
      if (!d.sesiones_hoy.length) nodos.push(h('div', { clase: 'tarjeta vacio-dia', texto: esBoss ? 'Hoy no hay sesiones.' : 'Hoy no tienes sesiones.' }));
      d.sesiones_hoy.forEach(function (s) {
        var abierta = estado.abierta === s.id;
        var pild = s.estado === 'ahora' ? h('span', { clase: 'pildora ahora', texto: 'Ahora · ' + textoPlazas(s) })
          : s.estado === 'pendiente' ? h('span', { clase: 'pildora pendiente', texto: 'Lista pendiente' })
          : s.estado === 'hecha' && s.lista_marcadas ? h('span', { clase: 'pildora hecha', texto: 'Lista ✓ ' + s.lista_vinieron + '/' + s.apuntados })
          : h('span', { clase: 'pildora', texto: textoPlazas(s) });
        var tarjeta = h('div', { clase: 'tarjeta sesion-hoy' + (s.estado === 'ahora' ? ' destacada' : '') });
        var cuerpo = h('div', { clase: 'sesion-hoy-detalle' });
        var conLista = !esBoss && (s.estado === 'ahora' || s.estado === 'pendiente');
        var fila = h(conLista ? 'div' : 'button', { clase: 'sesion-hoy-fila', type: conLista ? null : 'button',
          'aria-label': conLista ? null : s.actividad + ' a las ' + s.hora_inicio + ', ' + textoPlazas(s) + '. Abrir la lista',
          alClick: conLista ? null : function () { abrirLista(s.id); } }, [
          circuloEstado(s.estado), miniatura(h, s),
          h('span', { clase: 'que' }, [h('span', { clase: 'nombre', texto: s.actividad }), h('small', { texto: s.hora_inicio + '–' + s.hora_fin + ' · ' + s.lugar + (conLista ? ' · ' + textoPlazas(s) : '') })]),
          conLista ? h('button', { type: 'button', clase: 'boton-mini', 'aria-expanded': abierta ? 'true' : 'false', texto: abierta ? 'Cerrar' : 'Pasar lista', alClick: function () { estado.abierta = abierta ? null : s.id; pintar(); } }) : pild
        ]);
        tarjeta.appendChild(fila);
        if (abierta) {
          tarjeta.appendChild(cuerpo);
          if (conLista) {
            window.FitclubEquipo.pintarLista(U, cuerpo, s.id, null, { compacta: true, alGuardar: function () { U.Api.llamar('inicio.datos').then(function (n) { estado.datos = n; // la lista sigue abierta: solo se pone al día la caja
              var vieja = caja.querySelector('#miCaja'), nueva = window.FitclubEconomia.seccionInicio(U, n); if (vieja && nueva) vieja.replaceWith(nueva); }).catch(function () { /* se verá al volver a entrar */ }); } });
          }
        }
        nodos.push(tarjeta);
      });
      return h('section', { clase: 'inicio-seccion', 'aria-label': 'Hoy' }, nodos);
    }

    // ---------------------------------------------------------------- Coach
    function pintarCoach(d) {
      var hh = d.hero;
      var n = d.revisar.listas_sin_pasar.length + d.revisar.faltan_seguido.length + cobroN(d);
      caja.appendChild(heroe([
        cabeceraHeroe(campana(n, function () { var el = caja.querySelector('#inicioPendiente'); if (el) el.scrollIntoView({ behavior: 'smooth' }); })),
        h('h1', { clase: 'heroe-saludo', texto: 'Hola, ' + usuario.nombre }),
        cifra(hh.sesiones_hoy === 1 ? 'Apuntados hoy en tu sesión' : hh.sesiones_hoy ? 'Apuntados hoy en tus ' + hh.sesiones_hoy + ' sesiones' : 'Hoy no tienes sesiones',
          hh.listas_total ? 'Listas: ' + hh.listas_pasadas + ' de ' + hh.listas_total : null,
          String(hh.apuntados_hoy), hh.plazas_hoy ? '/ ' + hh.plazas_hoy + ' plazas' : null,
          hh.plazas_hoy ? Math.round(100 * hh.apuntados_hoy / hh.plazas_hoy) : (hh.listas_total ? Math.round(100 * hh.listas_pasadas / hh.listas_total) : null)),
        h('div', { clase: 'heroe-datos' }, [
          dato('reloj', '#C2410C', hh.proxima ? hh.proxima.hora : '—', hh.proxima ? 'próxima · ' + hh.proxima.actividad + (hh.proxima.fecha !== d.hoy ? ' · ' + diaMes(hh.proxima.fecha) : '') : 'sin próximas'),
          dato('check', '#15803D', hh.asistencia_30 === null ? '—' : hh.asistencia_30 + ' %', 'asistencia 30 días'),
          dato('grupo', '#1D4ED8', String(hh.participantes), hh.participantes === 1 ? 'participante (90 días)' : 'participantes (90 días)')
        ])
      ]));
      if (estado.abierta === null) { var ahora = d.sesiones_hoy.filter(function (s) { return s.estado === 'ahora'; })[0]; if (ahora && ahora.apuntados) estado.abierta = ahora.id; }
      caja.appendChild(seccionHoy(d, false));
      caja.appendChild(semana(d.semana, 'Tus próximos 7 días', plural(d.semana.reduce(function (t, x) { return t + x.sesiones.length; }, 0), 'sesión', 'sesiones'), filaDiaSimple));
      var rev = [];
      d.revisar.listas_sin_pasar.forEach(function (l) { rev.push(filaListaSinPasar(l, false)); });
      d.revisar.faltan_seguido.forEach(function (p) {
        rev.push(h('div', { clase: 'tarjeta pendiente' }, [U.circulo(p, { clase: 'mini', ampliable: true }),
          h('span', { clase: 'que' }, [h('strong', { texto: (p.nombre + ' ' + p.apellidos).trim() + ' ha faltado ' + p.faltas + ' veces seguidas' }),
            h('small', { texto: p.ultima_vez ? 'Última vez que vino: ' + diaMes(p.ultima_vez) : 'Aún no ha venido ninguna vez' })])]));
      });
      if (rev.length) caja.appendChild(h('section', { id: 'inicioPendiente', clase: 'inicio-seccion', 'aria-label': 'Para revisar' }, [titulo('Para revisar')].concat(rev)));
      seccionCobro(d);
      var dinero = window.FitclubEconomia.seccionInicio(U, d); if (dinero) caja.appendChild(dinero); // hito 2.5
    }

    // ---------------------------------------------------------------- Cliente
    // Hito 2.3 · campana del cliente: avisos discretos de lo suyo. El globito cuenta los que aún no ha visto
    // (claves guardadas en este móvil); la clave cambia cuando cambia lo avisado, así que vuelve a salir.
    function avisosVistos() { try { return JSON.parse(localStorage.getItem('fitclub_avisos_vistos') || '[]'); } catch (e) { return []; } }
    function campanaCliente(avisos) {
      var vistos = avisosVistos();
      var nuevos = avisos.filter(function (a) { return vistos.indexOf(a.clave) < 0; }).length;
      var b = campana(nuevos, function () {
        try { localStorage.setItem('fitclub_avisos_vistos', JSON.stringify(avisos.map(function (a) { return a.clave; }))); } catch (e) { /* sin almacenamiento */ }
        var ins = b.querySelector('.heroe-insignia'); if (ins) ins.remove();
        b.setAttribute('aria-label', 'Avisos');
        abrirAvisos(avisos);
      });
      b.id = 'campanaAvisos';
      return b;
    }
    function abrirAvisos(avisos) {
      var capa = h('div', { clase: 'capa-compartir', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Avisos' });
      function cerrar() { capa.remove(); document.body.classList.remove('sin-scroll'); }
      capa.addEventListener('click', function (ev) { if (ev.target === capa) cerrar(); });
      capa.appendChild(h('div', { clase: 'caja-compartir hoja-avisos' }, [
        h('button', { clase: 'cerrar-capa', type: 'button', 'aria-label': 'Cerrar', texto: '✕', alClick: cerrar }),
        h('h2', { texto: 'Avisos' }),
        avisos.length ? h('ul', { clase: 'lista-avisos' }, avisos.map(function (a) { return h('li', { clase: 'aviso-' + a.tipo.toLowerCase(), texto: a.texto }); }))
          : h('p', { clase: 'subtitulo', texto: 'No tienes avisos.' }),
        avisos.length ? h('p', { clase: 'subtitulo', texto: 'Tienes el detalle en Perfil → Mis pagos.' }) : null
      ]));
      document.body.appendChild(capa); document.body.classList.add('sin-scroll');
    }

    function pintarCliente(d) {
      var hh = d.hero, p = hh.proxima;
      var reservas = hh.reservas_semana;
      caja.appendChild(heroe([
        cabeceraHeroe(campanaCliente(d.avisos || [])),
        h('h1', { clase: 'heroe-saludo', texto: 'Hola, ' + usuario.nombre }),
        cifra('Tu próxima sesión', p ? cuentaAtras(p.minutos) : null, p ? p.hora_inicio : null,
          p ? p.actividad + ' · ' + diaRelativo(p.fecha, d.hoy, p.dia) : 'Aún no tienes reservas: elige abajo una sesión.', null),
        reservas ? h('div', { clase: 'heroe-cifra' }, [h('span', { clase: 'heroe-etiqueta', texto: 'Esta semana: ' + hh.hechas_semana + (hh.hechas_semana === 1 ? ' hecha' : ' hechas') + ' de ' + plural(reservas, 'reserva', 'reservas') }),
          h('div', { clase: 'heroe-barra', 'aria-hidden': 'true' }, [h('div', { style: 'width:' + Math.round(100 * hh.hechas_semana / reservas) + '%' })])]) : null,
        h('div', { clase: 'heroe-datos' }, [
          dato('cal', '#C2410C', String(reservas), reservas === 1 ? 'reserva esta semana' : 'reservas esta semana'),
          dato('check', '#15803D', String(hh.veces_mes), (hh.veces_mes === 1 ? 'vez en ' : 'veces en ') + MESES_LARGO[+d.hoy.slice(5, 7) - 1]),
          p && p.mapa ? dato('pin', '#1D4ED8', 'Cómo llegar', p.lugar, p.mapa) : dato('pin', '#1D4ED8', '—', 'sin próxima sesión')
        ])
      ]));
      var nodos = [titulo('Hoy', d.dia.toLowerCase() + ' ' + diaMes(d.hoy), enlaceSemana())];
      if (!d.sesiones_hoy.length) nodos.push(h('div', { clase: 'tarjeta vacio-dia', texto: 'Hoy no hay sesiones. Mira los próximos días.' }));
      d.sesiones_hoy.forEach(function (s) { nodos.push(tarjetaCliente(s)); });
      caja.appendChild(h('section', { clase: 'inicio-seccion', 'aria-label': 'Hoy' }, nodos));
      caja.appendChild(semana(d.semana, 'Próximos 7 días', 'Toca un día', function (s) {
        return h('div', { clase: 'fila-dia' }, [h('span', { clase: 'hora', texto: s.hora_inicio }), miniatura(h, s, 32),
          h('span', { clase: 'que' }, [h('span', { texto: s.actividad }), h('small', { texto: s.lugar + (s.coach ? ' · ' + s.coach : '') })]), accionCliente(s, true)]);
      }, function (dia) { return dia.sesiones.some(function (s) { return s.mi && s.mi.reserva; }); }));
    }
    function tarjetaCliente(s) {
      var mia = s.mi && s.mi.reserva;
      var quedan = s.libres !== null && s.libres !== undefined && s.libres > 0 && s.libres <= 3 && !mia ? ' · ¡Quedan ' + s.libres + '!' : '';
      return h('div', { clase: 'tarjeta sesion-hoy cliente' + (mia ? ' mia' : '') }, [h('div', { clase: 'sesion-hoy-fila' }, [
        circuloEstado(mia ? 'mia' : 'luego'), miniatura(h, s),
        h('span', { clase: 'que' }, [h('span', { clase: 'nombre', texto: s.actividad }), h('small', { texto: s.hora_inicio + '–' + s.hora_fin + ' · ' + s.lugar }),
          h('small', { texto: (s.coach ? 'Coach ' + s.coach : '') + quedan })]),
        accionCliente(s, false)
      ])]);
    }
    function accionCliente(s, compacta) {
      var mi = s.mi || {};
      var caja2 = h('span', { clase: 'accion-cliente' });
      if (mi.reserva) {
        if (!compacta) caja2.appendChild(h('span', { clase: 'pildora hecha', texto: 'Reservada ✓' }));
        if (!mi.empezada) caja2.appendChild(h('button', { type: 'button', clase: compacta ? 'boton-mini reservada' : 'boton-mini secundario', texto: compacta ? 'Reservada ✓' : 'Cancelar',
          'aria-label': 'Cancelar mi plaza en ' + s.actividad + ' ' + s.dia + ' ' + s.hora_inicio, alClick: function (ev) { cancelar(s, ev.currentTarget); } }));
        return caja2;
      }
      if (mi.empezada) { caja2.appendChild(h('span', { clase: 'inicio-sub', texto: 'Empezada' })); return caja2; }
      if (mi.bloqueada) { caja2.appendChild(h('span', { clase: 'inicio-sub', texto: 'No disponible' })); return caja2; }
      if (mi.abre) { caja2.appendChild(h('span', { clase: 'inicio-sub', texto: mi.dias_para_abrir === 1 ? 'Inscripción mañana' : 'Inscripción en ' + mi.dias_para_abrir + ' días' })); return caja2; }
      if (s.libres === 0) { caja2.appendChild(h('span', { clase: 'pildora completa', texto: 'Completa' })); return caja2; }
      caja2.appendChild(h('button', { type: 'button', clase: 'boton-mini', texto: 'Reservar', 'aria-label': 'Reservar ' + s.actividad + ' ' + s.dia + ' ' + s.hora_inicio,
        alClick: function (ev) { reservar(s, ev.currentTarget); } }));
      return caja2;
    }
    function reservar(s, b) {
      b.disabled = true; b.textContent = 'Reservando…';
      var clave = estado.claves[s.id] || (estado.claves[s.id] = window.FitclubReservas.nuevaClave());
      U.Api.llamar('reservas.reservar', { sesion_id: s.id, clave: clave }).then(function (r) {
        delete estado.claves[s.id]; estado.mensaje = r.mensaje; cargar();
      }).catch(function (e) { if (e.codigo !== 'red' && e.codigo !== 'http') delete estado.claves[s.id]; estado.error = e.mensaje; pintar(); });
    }
    function cancelar(s, b) {
      var mi = s.mi;
      var tarde = mi.tarde_si_cancela ? 'Faltan menos de ' + mi.horas_cancelacion + ' h: contará como cancelación tardía.\n\n' : '';
      if (!confirm(tarde + '¿Cancelar tu plaza en ' + s.actividad + ' del ' + s.dia.toLowerCase() + ' ' + diaMes(s.fecha) + ' a las ' + s.hora_inicio + '?')) return;
      b.disabled = true; b.textContent = 'Cancelando…';
      U.Api.llamar('reservas.cancelar', { reserva_id: mi.reserva.id }).then(function (r) { estado.mensaje = r.mensaje; cargar(); })
        .catch(function (e) { estado.error = e.mensaje; pintar(); });
    }

    // ---------------------------------------------------------------- pintar
    function pintar() {
      caja.innerHTML = '';
      var d = estado.datos;
      if (!d) { caja.appendChild(h('div', { clase: 'cargando', texto: 'Cargando…' })); return; }
      if (estado.mensaje) { caja.appendChild(aviso('ok', estado.mensaje)); estado.mensaje = null; }
      if (estado.error) { caja.appendChild(aviso('error', estado.error)); estado.error = null; }
      if (d.rol === 'BOSS') pintarBoss(d); else if (d.rol === 'COACH') pintarCoach(d); else pintarCliente(d);
    }

    if (estado.lista) { var id = estado.lista; setTimeout(function () { abrirLista(id); }, 0); }
    else pintar();
    cargar();
    return [caja];
  };
  window.VistaInicio.reiniciar = function () { estado = { datos: null, abierta: null, dia: 0, mensaje: null, error: null, lista: null, claves: {} }; };
})();
