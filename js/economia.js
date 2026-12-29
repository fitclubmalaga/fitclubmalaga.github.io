// Hito 2.7 · Pestaña «Dinero»: el cuadro de mando del Boss (Resumen, Coaches, Pendiente y Ajustes) y la caja del coach.
// Las cuentas de caja y comisiones vienen del hito 2.5. En el Inicio solo queda un acceso con lo principal.
// Aquí solo se pinta: las cuentas y los permisos son del servidor (18_Economia.gs).
(function () {
  'use strict';
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function euros(c) { c = Math.round(Number(c) || 0); var e = Math.floor(c / 100), r = c % 100; return String(e).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (r ? ',' + (r < 10 ? '0' : '') + r : '') + '\u00a0€'; }
  function pct(n) { return String(n).replace('.', ',') + '\u00a0%'; }
  function dia(iso) { var p = iso.split('-'); return +p[2] + '/' + +p[1] + '/' + p[0]; }
  function nombreMes(mes, conAnio) { return MESES[+mes.slice(5, 7) - 1] + (conAnio ? ' ' + mes.slice(0, 4) : ''); }
  function mover(mes, n) { var d = new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5) - 1 + n, 1)); return d.toISOString().slice(0, 7); }
  function suma(m) { return m.efectivo_cent + m.bizum_cent; }
  function desglose(m) {
    if (!suma(m)) return '';
    if (!m.bizum_cent) return 'en efectivo';
    if (!m.efectivo_cent) return 'por Bizum';
    return euros(m.efectivo_cent) + ' en efectivo · ' + euros(m.bizum_cent) + ' por Bizum';
  }
  function fila(h, texto, valor, detalle) {
    return h('div', { clase: 'fila' }, [h('span', { clase: 'principal' }, [h('span', { texto: texto }), detalle ? h('small', { texto: detalle }) : null]), h('span', { clase: 'valor', texto: valor })]);
  }

  function dma(iso) { var p = iso.split('-'); return +p[2] + ' ' + MESES[+p[1] - 1].slice(0, 3); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function seccion(h, texto, nodos, id) { return h('section', { clase: 'dinero-seccion', id: id || null, 'aria-label': texto }, [h('p', { clase: 'seccion', texto: texto })].concat(nodos)); }

  var estado = { seg: 'resumen', mes: null, datos: null };
  function abrir(U, seg) { estado.seg = seg || 'resumen'; U.irA('dinero'); }

  /** Inicio de coach y Boss: lo cobrado y lo pendiente, en dos filas que abren la pestaña. */
  function seccionInicio(U, d) {
    var h = U.h;
    if (!d.caja) return null;
    var esBoss = d.rol === 'BOSS', pc = d.pendiente && d.pendiente.cobro || { personas_n: 0, total_cent: 0 };
    function boton(id, texto, detalle, valor, seg) {
      return h('button', { type: 'button', clase: 'fila', id: id, alClick: function () { abrir(U, seg); } }, [
        h('span', { clase: 'principal' }, [h('span', { texto: texto }), detalle ? h('small', { texto: detalle }) : null]), h('span', { clase: 'valor', texto: valor }), U.icono('chev', 18)]);
    }
    return h('section', { id: 'miCaja', clase: 'inicio-seccion economia', 'aria-label': 'Dinero' }, [
      h('div', { clase: 'inicio-titulo' }, [h('h2', { texto: 'Dinero' })]),
      h('div', { clase: 'grupo' }, [
        esBoss ? boton('abrirDinero', 'Cobrado en ' + nombreMes(d.hoy), 'Todo el club', euros(d.cobrado_mes_cent), 'resumen')
          : boton('abrirDinero', 'Has cobrado hoy', 'Esta semana, ' + euros(suma(d.caja.semana)), euros(suma(d.caja.hoy)), 'resumen'),
        boton('abrirPendiente', 'Pendiente de cobro', pc.personas_n ? plural(pc.personas_n, 'persona', 'personas') : 'Nadie debe nada', euros(pc.total_cent), 'pendiente')])]);
  }

  // ---------------------------------------------------------------- piezas de coach y Boss
  /** Quién debe, con «Cobrar» y «Perdonar». alCambiar(mensaje) tras cobrar o perdonar. */
  function listaDeudas(U, deudas, alCambiar) {
    var h = U.h;
    if (!deudas.personas_n) return [h('p', { clase: 'subtitulo', texto: 'Nadie debe nada.' })];
    var nodos = deudas.personas.map(function (p) {
      var nombre = (p.nombre + ' ' + p.apellidos).trim();
      return h('div', { clase: 'tarjeta deuda' }, [
        h('div', { clase: 'deuda-cab' }, [U.circulo({ nombre: p.nombre, apellidos: p.apellidos }, { clase: 'mini' }),
          h('span', { clase: 'que' }, [h('strong', { texto: nombre || 'Persona borrada' }), h('small', { texto: plural(p.n, 'sesión', 'sesiones') + ' · desde el ' + dma(p.desde) + ' · ' + p.actividades.join(', ') }),
            p.activo ? null : h('small', { texto: 'De baja: para cobrarle hay que reactivar su cuenta.' })]),
          h('span', { clase: 'cuanto', texto: p.total_cent ? euros(p.total_cent) : 'Sin importe' })]),
        h('div', { clase: 'deuda-botones' }, [
          h('button', { type: 'button', clase: 'boton-mini secundario', texto: 'Perdonar', 'aria-label': 'Perdonar la deuda de ' + nombre, alClick: function () { hojaPerdonar(U, p, function (r) { alCambiar(r.mensaje); }); } }),
          p.activo ? h('button', { type: 'button', clase: 'boton-mini', texto: 'Cobrar', 'aria-label': 'Cobrar a ' + nombre, alClick: function () { window.FitclubEquipo.hojaCobroFuera(U, p, function (r) { alCambiar(r.mensaje); }); } }) : null])]);
    });
    if (deudas.personas_n > deudas.personas.length) nodos.push(h('p', { clase: 'subtitulo', texto: 'Y ' + plural(deudas.personas_n - deudas.personas.length, 'persona más.', 'personas más.') }));
    return nodos;
  }

  /** Hoja «Perdonar»: qué sesiones (todas marcadas) y el motivo, que es obligatorio. */
  function hojaPerdonar(U, persona, alHacer) {
    var h = U.h, anterior = document.activeElement;
    var capa = h('div', { clase: 'capa-compartir', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tituloPerdon' });
    function cerrar() { document.removeEventListener('keydown', tecla); capa.remove(); document.body.classList.remove('sin-scroll'); if (anterior && anterior.focus) anterior.focus(); }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    capa.addEventListener('click', function (ev) { if (ev.target === capa) cerrar(); });
    document.addEventListener('keydown', tecla);
    var cuerpo = h('div', {}, [h('p', { clase: 'subtitulo', texto: 'Cargando…' })]);
    var bCerrar = h('button', { clase: 'cerrar-capa', type: 'button', 'aria-label': 'Cerrar', texto: '✕', alClick: cerrar });
    capa.appendChild(h('div', { clase: 'caja-compartir hoja-cobro hoja-perdon' }, [bCerrar, h('h2', { id: 'tituloPerdon', texto: 'Perdonar a ' + ((persona.nombre + ' ' + persona.apellidos).trim() || 'esta persona') }), cuerpo]));
    document.body.appendChild(capa); document.body.classList.add('sin-scroll'); bCerrar.focus();
    U.Api.llamar('deudas.ver', { usuario_id: persona.usuario_id }).then(function (d) {
      cuerpo.innerHTML = '';
      if (!d.deudas.length) { cuerpo.appendChild(h('p', { clase: 'subtitulo', texto: 'Ya no debe nada.' })); return; }
      var marcas = d.deudas.map(function (x, i) {
        var c = h('input', { type: 'checkbox', id: 'perdon' + i }); c.checked = true; c.addEventListener('change', poner);
        return { c: c, x: x, nodo: h('label', { clase: 'casilla perdon-sesion', for: 'perdon' + i }, [c, h('span', { texto: dma(x.fecha) + ' · ' + x.actividad }), h('b', { texto: x.precio_cent === '' ? 'Sin importe' : euros(x.precio_cent) })]) };
      });
      var motivo = h('input', { type: 'text', id: 'motivoPerdon', maxlength: '200', autocomplete: 'off', placeholder: 'Por ejemplo: vino a probar' });
      motivo.addEventListener('input', function () { error.innerHTML = ''; });
      var error = h('div', {});
      var b = h('button', { type: 'button', clase: 'boton', id: 'confirmarPerdon', alClick: function () {
        error.innerHTML = '';
        if (motivo.value.trim().length < 3) { error.appendChild(U.aviso('error', 'Escribe el motivo.')); motivo.focus(); return; }
        b.disabled = true; b.textContent = 'Perdonando…';
        U.Api.llamar('deudas.perdonar', { usuario_id: persona.usuario_id, ids: elegidas().map(function (m) { return m.x.id; }), motivo: motivo.value }).then(function (r) { cerrar(); alHacer(r); })
          .catch(function (e) { poner(); error.appendChild(U.aviso('error', e.mensaje)); });
      } });
      function elegidas() { return marcas.filter(function (m) { return m.c.checked; }); }
      function poner() {
        var l = elegidas(), t = l.reduce(function (s, m) { return s + (Number(m.x.precio_cent) || 0); }, 0);
        b.disabled = !l.length; b.textContent = l.length ? 'Perdonar ' + (t ? euros(t) : plural(l.length, 'sesión', 'sesiones')) : 'Elige alguna sesión';
      }
      poner();
      [h('p', { clase: 'subtitulo', texto: 'Deja de deberse y no cuenta como cobrado. Queda apuntado quién lo perdona y por qué.' }),
        h('div', { clase: 'grupo' }, marcas.map(function (m) { return m.nodo; })), U.campo('Motivo (obligatorio)', motivo), error, b].forEach(function (n) { cuerpo.appendChild(n); });
    }).catch(function (e) { cuerpo.innerHTML = ''; cuerpo.appendChild(U.aviso('error', e.mensaje)); });
  }

  function listaPerdonadas(U, lista, alCambiar) {
    var h = U.h;
    return h('div', { clase: 'grupo' }, lista.map(function (x) {
      return h('div', { clase: 'fila' }, [h('span', { clase: 'principal' }, [h('span', { texto: x.nombre + ' · ' + (x.total_cent ? euros(x.total_cent) : plural(x.n, 'sesión', 'sesiones')) }),
        h('small', { texto: dma(x.fecha) + (x.perdonado_por ? ' · ' + x.perdonado_por : '') + ' · ' + x.motivo })]),
        x.puede_deshacer ? h('button', { type: 'button', clase: 'boton-mini secundario', texto: 'Deshacer', 'aria-label': 'Deshacer el perdón a ' + x.nombre, alClick: function (ev) {
          var b = ev.currentTarget;
          if (!window.confirm(x.nombre + ' volverá a deber ' + (x.total_cent ? euros(x.total_cent) : plural(x.n, 'sesión', 'sesiones')) + '. ¿Seguir?')) return;
          b.disabled = true;
          U.Api.llamar('deudas.deshacerPerdon', { ids: x.ids }).then(function (r) { alCambiar(r.mensaje); }).catch(function (e) { b.disabled = false; window.alert(e.mensaje); });
        } }) : null]);
    }));
  }

  /** Últimos cobros: 6 a la vista y el resto con «Ver más». */
  function listaUltimos(U, lista, conQuien) {
    var h = U.h, caja = h('div', {});
    function pintar(n) {
      caja.innerHTML = '';
      caja.appendChild(h('div', { clase: 'grupo' }, lista.slice(0, n).map(function (x) {
        return h('div', { clase: 'fila' + (x.anulado ? ' anulado' : '') }, [h('span', { clase: 'principal' }, [h('span', { texto: x.nombre }),
          h('small', { texto: dma(x.fecha) + ' · ' + x.concepto + ' · ' + (x.metodo === 'BIZUM' ? 'Bizum' : 'efectivo') + (conQuien && x.cobrado_por ? ' · lo cobró ' + x.cobrado_por : '') + (x.anulado ? ' · anulado' : '') })]),
          h('span', { clase: 'valor', texto: euros(x.importe_cent) })]);
      })));
      if (lista.length > n) caja.appendChild(h('button', { type: 'button', clase: 'boton enlace', texto: 'Ver más', alClick: function () { pintar(lista.length); } }));
    }
    pintar(6);
    return caja;
  }

  /** Barras de 6 meses: se toca una para ver ese mes. La cifra, solo en el elegido. */
  function grafico(U, d, alElegir) {
    var h = U.h, max = Math.max.apply(null, d.evolucion.map(function (m) { return m.cent; })) || 1;
    return h('div', { clase: 'tarjeta grafico', role: 'group', 'aria-label': 'Cobrado por mes' }, d.evolucion.map(function (m) {
      var este = m.mes === d.mes;
      return h('button', { type: 'button', 'aria-pressed': este ? 'true' : 'false', 'aria-label': nombreMes(m.mes, true) + ': ' + euros(m.cent), title: nombreMes(m.mes, true) + ': ' + euros(m.cent), alClick: function () { if (!este) alElegir(m.mes); } }, [
        h('span', { clase: 'cifra', texto: este ? euros(Math.round(m.cent / 100) * 100) : '' }),
        h('span', { clase: 'columna' }, [h('span', { style: 'height:' + (m.cent ? Math.max(3, Math.round(100 * m.cent / max)) : 0) + '%' })]),
        h('span', { clase: 'mes', texto: MESES[+m.mes.slice(5) - 1].slice(0, 3) })]);
    }));
  }
  function ficha(h, texto, valor, detalle, id, alPulsar) {
    var hijos = [h('small', { texto: texto }), h('strong', { texto: valor }), detalle ? h('small', { texto: detalle }) : null];
    return alPulsar ? h('button', { type: 'button', clase: 'dato', id: id, alClick: alPulsar }, hijos) : h('div', { clase: 'dato', id: id }, hijos);
  }

  // ---------------------------------------------------------------- coach
  function vistaCoach(U) {
    var h = U.h, caja = h('div', { clase: 'dinero' }, [h('p', { clase: 'subtitulo', texto: 'Cargando…' })]);
    function cargar(mensaje) {
      U.Api.llamar('economia.propia').then(function (d) {
        caja.innerHTML = '';
        if (mensaje) caja.appendChild(U.aviso('ok', mensaje));
        caja.appendChild(seccion(h, 'Tu caja', [h('div', { clase: 'grupo' }, [
          fila(h, 'Has cobrado hoy', euros(suma(d.caja.hoy)), desglose(d.caja.hoy)), fila(h, 'Esta semana', euros(suma(d.caja.semana)), desglose(d.caja.semana)),
          fila(h, 'En ' + nombreMes(d.hoy), euros(suma(d.caja.mes)), desglose(d.caja.mes))])], 'dineroCaja'));
        if (d.comision) caja.appendChild(seccion(h, 'Tu comisión', [h('div', { clase: 'grupo' }, d.comision.map(function (c) {
          return fila(h, nombreMes(c.mes).charAt(0).toUpperCase() + nombreMes(c.mes).slice(1), euros(c.comision_cent), (c.porcentajes.length ? c.porcentajes.map(pct).join(' y ') + ' de ' : '') + euros(c.base_cent) + ' cobrados en tus actividades');
        }))], 'dineroComision'));
        var pend = seccion(h, 'Pendiente de cobro' + (d.deudas.total_cent ? ' · ' + euros(d.deudas.total_cent) : ''), listaDeudas(U, d.deudas, recargar), 'dineroPendiente');
        caja.appendChild(pend);
        if (d.perdonadas.length) caja.appendChild(seccion(h, 'Perdonado hace poco', [listaPerdonadas(U, d.perdonadas, recargar)], 'dineroPerdonado'));
        caja.appendChild(seccion(h, 'Tus últimos cobros', [d.ultimos.length ? listaUltimos(U, d.ultimos) : h('p', { clase: 'subtitulo', texto: 'Aún no has cobrado nada.' })], 'dineroUltimos'));
        if (estado.seg === 'pendiente' && !mensaje) pend.scrollIntoView({ block: 'start' });
        estado.seg = 'resumen';
      }).catch(function (e) { caja.innerHTML = ''; caja.appendChild(U.aviso('error', e.mensaje)); });
    }
    function recargar(mensaje) { cargar(mensaje); window.scrollTo(0, 0); }
    cargar();
    return [caja];
  }

  // ---------------------------------------------------------------- Boss
  function vistaBoss(U) {
    var h = U.h, pedido = 0;
    var cuerpo = h('div', { clase: 'dinero' });
    var segmento = h('div', { clase: 'segmento', role: 'group', 'aria-label': 'Apartados de Dinero' });
    [['resumen', 'Resumen'], ['coaches', 'Coaches'], ['pendiente', 'Pendiente'], ['ajustes', 'Ajustes']].forEach(function (x) {
      segmento.appendChild(h('button', { type: 'button', texto: x[1], 'data-seg': x[0], alClick: function () { ir(x[0]); } }));
    });
    function ir(seg) { estado.seg = seg; estado.datos ? pintar(estado.datos) : cargar(estado.mes); window.scrollTo(0, 0); }
    function marcar() { segmento.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-seg') === estado.seg ? 'true' : 'false'); }); }
    function cargar(m, mensaje) {
      var turno = ++pedido;
      marcar(); cuerpo.classList.add('cargando-datos');
      if (!estado.datos) { cuerpo.innerHTML = ''; cuerpo.appendChild(h('p', { clase: 'subtitulo', texto: 'Cargando…' })); }
      U.Api.llamar('economia.resumen', m ? { mes: m } : {}).then(function (d) { if (turno !== pedido) return; if (mensaje) d.mensaje = mensaje; estado.mes = d.mes; pintar(d); })
        .catch(function (e) { if (turno === pedido) { cuerpo.classList.remove('cargando-datos'); cuerpo.innerHTML = ''; cuerpo.appendChild(U.aviso('error', e.mensaje)); } });
    }
    function recargar(mensaje) { cargar(estado.mes, mensaje); window.scrollTo(0, 0); }
    function barras(lista, total) {
      return h('div', { clase: 'grupo' }, lista.map(function (a) {
        return h('div', { clase: 'fila panel-barra' }, [h('span', { texto: a.nombre }), h('span', { clase: 'valor', texto: euros(a.cent) }),
          h('div', { clase: 'pista', 'aria-hidden': 'true' }, [h('div', { style: 'width:' + (total ? Math.round(100 * a.cent / total) : 0) + '%' })])]);
      }));
    }
    function navMes(d) {
      return h('div', { clase: 'panel-mes' }, [
        h('button', { type: 'button', clase: 'boton-mini secundario', 'aria-label': 'Mes anterior', texto: '‹', alClick: function () { cargar(mover(d.mes, -1)); } }),
        h('h2', { id: 'panelMes', 'aria-live': 'polite', texto: nombreMes(d.mes, true) }),
        h('button', { type: 'button', clase: 'boton-mini secundario', 'aria-label': 'Mes siguiente', texto: '›', disabled: d.mes >= d.actual, alClick: function () { cargar(mover(d.mes, 1)); } })]);
    }
    function pintar(d) {
      estado.datos = d;
      marcar(); cuerpo.classList.remove('cargando-datos'); cuerpo.innerHTML = '';
      if (d.mensaje) { cuerpo.appendChild(U.aviso('ok', d.mensaje)); d.mensaje = null; }
      ({ resumen: verResumen, coaches: verCoaches, pendiente: verPendiente, ajustes: verAjustes }[estado.seg] || verResumen)(d);
    }
    function verResumen(d) {
      var dif = d.total_cent - d.anterior_cent;
      cuerpo.appendChild(navMes(d));
      cuerpo.appendChild(h('div', { clase: 'tarjeta panel-total' }, [h('span', { clase: 'subtitulo', texto: 'Cobrado' }), h('strong', { id: 'panelTotal', texto: euros(d.total_cent) }),
        h('small', { texto: plural(d.pagos_n, 'pago', 'pagos') + (d.anterior_cent ? ' · ' + (dif === 0 ? 'igual que ' : euros(Math.abs(dif)) + (dif > 0 ? ' más que ' : ' menos que ')) + (d.mes === d.actual ? 'todo ' : '') + nombreMes(mover(d.mes, -1)) : '') })]));
      cuerpo.appendChild(grafico(U, d, cargar));
      cuerpo.appendChild(h('div', { clase: 'datos dinero-datos' }, [
        ficha(h, 'En efectivo', euros(d.metodo.efectivo_cent)), ficha(h, 'Por Bizum', euros(d.metodo.bizum_cent)),
        ficha(h, 'Comisiones', euros(d.comisiones_cent), 'Ver por coach', 'irCoaches', function () { ir('coaches'); }),
        ficha(h, 'Pendiente ahora', euros(d.deudas.total_cent), d.deudas.personas_n ? 'Ver ' + plural(d.deudas.personas_n, 'persona', 'personas') : 'Nadie debe nada', 'irPendiente', function () { ir('pendiente'); })]));
      var otros = [d.descuentos_cent ? fila(h, 'Descuentos aplicados', euros(d.descuentos_cent)) : null, d.perdonado_cent ? fila(h, 'Deudas perdonadas', euros(d.perdonado_cent)) : null,
        d.anulado_cent ? fila(h, 'Cobros anulados', euros(d.anulado_cent)) : null].filter(Boolean);
      if (d.total_cent) {
        cuerpo.appendChild(seccion(h, 'Por actividad', [barras(d.actividades, d.total_cent)]));
        cuerpo.appendChild(seccion(h, 'Por concepto', [barras(d.conceptos, d.total_cent)]));
      }
      if (otros.length) cuerpo.appendChild(seccion(h, 'No suma en lo cobrado', [h('div', { clase: 'grupo' }, otros)]));
      cuerpo.appendChild(seccion(h, 'Últimos cobros de ' + nombreMes(d.mes), [d.ultimos.length ? listaUltimos(U, d.ultimos, true) : h('p', { clase: 'subtitulo', texto: 'No hay cobros este mes.' })], 'dineroUltimos'));
    }
    function verCoaches(d) {
      cuerpo.appendChild(navMes(d));
      cuerpo.appendChild(h('div', { clase: 'grupo' }, [fila(h, 'Comisiones de ' + nombreMes(d.mes), euros(d.comisiones_cent), 'Sobre lo cobrado, ya con los descuentos')]));
      cuerpo.appendChild(seccion(h, 'Por persona', d.coaches.length ? d.coaches.map(function (c) { return tarjetaCoach(d, c); }) : [h('p', { clase: 'subtitulo', texto: 'Aún no hay coaches.' })]));
    }
    function verPendiente(d) {
      cuerpo.appendChild(seccion(h, 'Pendiente de cobro' + (d.deudas.total_cent ? ' · ' + euros(d.deudas.total_cent) : ''), listaDeudas(U, d.deudas, recargar), 'dineroPendiente'));
      if (d.perdonadas.length) cuerpo.appendChild(seccion(h, 'Perdonado hace poco', [listaPerdonadas(U, d.perdonadas, recargar)], 'dineroPerdonado'));
      cuerpo.appendChild(seccion(h, 'Bonos que caducan en 7 días', [d.bonos.length ? h('div', { clase: 'grupo' }, d.bonos.map(function (b) {
        return fila(h, b.nombre, 'hasta el ' + dma(b.hasta), b.actividad + ' · ' + (b.quedan === 1 ? 'le queda 1 sesión' : 'le quedan ' + b.quedan + ' sesiones'));
      })) : h('p', { clase: 'subtitulo', texto: 'Ninguno.' })]));
    }
    function verAjustes() {
      cuerpo.appendChild(window.FitclubDescuentos.configurar(U));
      cuerpo.appendChild(seccion(h, 'Precios', [h('div', { clase: 'grupo' }, [h('button', { type: 'button', clase: 'fila', id: 'irPrecios', alClick: function () { U.irA('agenda'); } }, [
        h('span', { clase: 'principal' }, [h('span', { texto: 'Precios, bonos e inscripción' }), h('small', { texto: 'Se ponen en Agenda → Actividades' })]), U.icono('chev', 18)])])]));
    }
    function tarjetaCoach(d, c) {
      var zona = h('div', {});
      var b = h('button', { type: 'button', clase: 'boton-mini secundario', 'aria-expanded': 'false', 'aria-label': 'Cambiar la comisión de ' + c.nombre, texto: c.porcentaje === null ? 'Poner %' : 'Cambiar', alClick: function () {
        var abierto = zona.firstChild; zona.innerHTML = ''; b.setAttribute('aria-expanded', abierto ? 'false' : 'true');
        if (!abierto) zona.appendChild(formulario(d, c));
      } });
      var base = euros(c.base_cent) + ' cobrados en sus actividades';
      return h('div', { clase: 'tarjeta panel-coach' }, [
        h('div', { clase: 'panel-coach-cab' }, [h('span', { clase: 'que' }, [h('strong', { texto: c.nombre + (c.rol === 'BOSS' ? ' (Boss)' : '') }),
          h('small', { texto: c.porcentaje === null && !c.porcentajes.length ? 'Sin % de comisión · ' + base : 'Comisión: ' + euros(c.comision_cent) + ' (' + (c.porcentajes.length ? c.porcentajes : [c.porcentaje]).map(pct).join(' y ') + ' de ' + base + ')' }),
          c.sin_porcentaje_cent && c.tramos.length ? h('small', { texto: euros(c.sin_porcentaje_cent) + ' son de antes de su primer %: no llevan comisión.' }) : null,
          c.rol === 'COACH' && c.tramos.length && !c.visible ? h('small', { texto: 'No ve su comisión.' }) : null]), b]),
        h('div', { clase: 'panel-caja' }, [c.caja_hoy ? linea('Ha cobrado hoy', c.caja_hoy) : null, c.caja_semana ? linea('Esta semana', c.caja_semana) : null, linea(d.mes === d.actual ? 'Este mes' : 'Cobró ese mes', c.caja_mes)]),
        zona]);
    }
    function linea(t, m) { return h('small', {}, [t + ': ', h('b', { texto: euros(suma(m)) }), suma(m) ? ' (' + desglose(m) + ')' : null]); }
    function formulario(d, c) {
      var valor = h('input', { type: 'text', id: 'comPorcentaje', inputmode: 'decimal', autocomplete: 'off', placeholder: '30' }); valor.value = c.porcentaje === null ? '' : String(c.porcentaje).replace('.', ',');
      var desde = h('input', { type: 'date', id: 'comDesde' }); desde.value = d.mes + '-01';
      var antesPct = valor.value, antesDesde = desde.value;
      var ver = h('input', { type: 'checkbox', id: 'comVisible' }); ver.checked = c.visible;
      var error = h('div', {});
      var b = h('button', { type: 'button', clase: 'boton', id: 'guardarComision', texto: 'Guardar', alClick: function () {
        error.innerHTML = ''; b.disabled = true; b.textContent = 'Guardando…';
        var igual = c.tramos.length && valor.value.trim() === antesPct && desde.value === antesDesde; // solo cambia si la ve: no crear otro %
        U.Api.llamar('comisiones.guardar', { coach_id: c.id, porcentaje: igual ? '' : valor.value, desde: desde.value, visible: ver.checked, mes: d.mes }).then(function (r) { if (estado.mes === d.mes) { pintar(r); window.scrollTo(0, 0); } })
          .catch(function (e) { b.disabled = false; b.textContent = 'Guardar'; error.appendChild(U.aviso('error', e.mensaje)); });
      } });
      return h('div', { clase: 'panel-form' }, [
        h('div', { clase: 'dos' }, [U.campo('% de comisión', valor), U.campo('Desde el día', desde)]),
        h('p', { clase: 'subtitulo', texto: 'Se aplica a lo cobrado desde ese día en sus actividades, ya con los descuentos. Lo de antes conserva su %.' }),
        c.tramos.length ? h('p', { clase: 'subtitulo', texto: 'Hasta ahora: ' + c.tramos.map(function (t) { return pct(t.porcentaje) + ' desde el ' + dia(t.desde); }).join('; ') + '.' }) : null,
        c.rol === 'COACH' ? h('label', { clase: 'casilla', for: 'comVisible' }, [ver, h('span', { texto: 'Puede ver su comisión en su pestaña Dinero' })]) : null,
        error, b]);
    }
    if (estado.datos) pintar(estado.datos); // lo último visto, al instante
    cargar(estado.mes);
    return [segmento, cuerpo];
  }

  window.FitclubEconomia = { seccionInicio: seccionInicio, vista: function (U, u) { return u.rol === 'BOSS' ? vistaBoss(U) : vistaCoach(U); },
    reiniciar: function () { estado = { seg: 'resumen', mes: null, datos: null }; } };
})();
