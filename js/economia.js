// Hito 2.5 · Caja del coach (en su Inicio) y panel del mes del Boss, con el % de comisión de cada coach.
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

  /** «Tu caja» en el Inicio del coach; «Dinero del club» en el del Boss. */
  function seccionInicio(U, d) {
    var h = U.h;
    if (!d.caja) return null;
    var esBoss = d.rol === 'BOSS', filas = [];
    if (esBoss) filas.push(fila(h, 'Cobrado en ' + nombreMes(d.hoy), euros(d.cobrado_mes_cent), 'Todo el club'));
    if (!esBoss || suma(d.caja.semana)) {
      filas.push(fila(h, (esBoss ? 'Has cobrado tú hoy' : 'Has cobrado hoy'), euros(suma(d.caja.hoy)), desglose(d.caja.hoy)));
      filas.push(fila(h, (esBoss ? 'Has cobrado tú esta semana' : 'Has cobrado esta semana'), euros(suma(d.caja.semana)), desglose(d.caja.semana)));
    }
    (d.comision || []).forEach(function (c, i) {
      if (i && !c.base_cent) return;
      filas.push(fila(h, 'Tu comisión de ' + nombreMes(c.mes), euros(c.comision_cent), (c.porcentajes.length ? c.porcentajes.map(pct).join(' y ') + ' de ' : '') + euros(c.base_cent) + ' cobrados en tus actividades'));
    });
    return h('section', { id: 'miCaja', clase: 'inicio-seccion economia', 'aria-label': esBoss ? 'Dinero del club' : 'Tu caja' }, [
      h('div', { clase: 'inicio-titulo' }, [h('h2', { texto: esBoss ? 'Dinero del club' : 'Tu caja' }),
        esBoss ? h('button', { type: 'button', clase: 'enlace-texto', id: 'abrirPanel', texto: 'Ver panel', alClick: function () { abrirPanel(U, d.hoy.slice(0, 7)); } }) : null]),
      h('div', { clase: 'grupo' }, filas)]);
  }

  // ---------------------------------------------------------------- panel del Boss
  function abrirPanel(U, mesInicial) {
    var h = U.h, pedido = 0, anterior = document.activeElement;
    var capa = h('div', { clase: 'capa-compartir', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tituloPanel' });
    function cerrar() { document.removeEventListener('keydown', tecla); capa.remove(); document.body.classList.remove('sin-scroll'); if (anterior && anterior.focus) anterior.focus(); }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    capa.addEventListener('click', function (ev) { if (ev.target === capa) cerrar(); });
    document.addEventListener('keydown', tecla);
    var cuerpo = h('div', {}), mes = mesInicial;
    var titulo = h('h2', { id: 'tituloPanel', 'aria-live': 'polite' });
    var antes = h('button', { type: 'button', clase: 'boton-mini secundario', 'aria-label': 'Mes anterior', texto: '‹', alClick: function () { cargar(mover(mes, -1)); } });
    var despues = h('button', { type: 'button', clase: 'boton-mini secundario', 'aria-label': 'Mes siguiente', texto: '›', alClick: function () { cargar(mover(mes, 1)); } });
    var bCerrar = h('button', { clase: 'cerrar-capa', type: 'button', 'aria-label': 'Cerrar', texto: '✕', alClick: cerrar });
    capa.appendChild(h('div', { clase: 'caja-compartir hoja-panel' }, [bCerrar, h('div', { clase: 'panel-mes' }, [antes, titulo, despues]), cuerpo]));
    document.body.appendChild(capa); document.body.classList.add('sin-scroll'); bCerrar.focus();

    function cargar(m) {
      mes = m; var turno = ++pedido;
      titulo.textContent = nombreMes(m, true); despues.disabled = m >= mesInicial;
      cuerpo.innerHTML = ''; cuerpo.appendChild(h('p', { clase: 'subtitulo', texto: 'Cargando…' }));
      U.Api.llamar('economia.resumen', { mes: m }).then(function (d) { if (turno === pedido) pintar(d); })
        .catch(function (e) { if (turno === pedido) { cuerpo.innerHTML = ''; cuerpo.appendChild(U.aviso('error', e.mensaje)); } });
    }
    function bloque(texto, nodos) { return h('div', { clase: 'panel-bloque' }, [h('p', { clase: 'seccion', texto: texto })].concat(nodos)); }
    function barras(lista, total) {
      return h('div', { clase: 'grupo' }, lista.map(function (a) {
        return h('div', { clase: 'fila panel-barra' }, [h('span', { texto: a.nombre }), h('span', { clase: 'valor', texto: euros(a.cent) }),
          h('div', { clase: 'pista', 'aria-hidden': 'true' }, [h('div', { style: 'width:' + (total ? Math.round(100 * a.cent / total) : 0) + '%' })])]);
      }));
    }
    function pintar(d) {
      cuerpo.innerHTML = '';
      if (d.mensaje) cuerpo.appendChild(U.aviso('ok', d.mensaje));
      var dif = d.total_cent - d.anterior_cent;
      cuerpo.appendChild(h('div', { clase: 'tarjeta panel-total' }, [h('span', { clase: 'subtitulo', texto: 'Cobrado' }), h('strong', { id: 'panelTotal', texto: euros(d.total_cent) }),
        d.total_cent ? h('small', { texto: desglose(d.metodo) }) : null,
        h('small', { texto: d.pagos_n + (d.pagos_n === 1 ? ' pago' : ' pagos') + (d.anterior_cent ? ' · ' + (dif === 0 ? 'igual que ' : euros(Math.abs(dif)) + (dif > 0 ? ' más que ' : ' menos que ')) + (d.mes === d.actual ? 'todo ' : '') + nombreMes(mover(d.mes, -1)) : '') }),
        d.descuentos_cent ? h('small', { texto: 'Descuentos aplicados: ' + euros(d.descuentos_cent) }) : null,
        d.anulado_cent ? h('small', { texto: 'Anulado (no cuenta): ' + euros(d.anulado_cent) }) : null]));
      if (d.total_cent) {
        cuerpo.appendChild(bloque('Por actividad', [barras(d.actividades, d.total_cent)]));
        cuerpo.appendChild(bloque('Por concepto', [barras(d.conceptos, d.total_cent)]));
      }
      cuerpo.appendChild(bloque('Coaches · comisiones ' + euros(d.comisiones_cent), d.coaches.length ? d.coaches.map(function (c) { return tarjetaCoach(d, c); }) : [h('p', { clase: 'subtitulo', texto: 'Aún no hay coaches.' })]));
      cuerpo.appendChild(bloque('Ahora mismo', [h('div', { clase: 'grupo' }, [
        fila(h, 'Pendiente de cobro', euros(d.deudas.total_cent), d.deudas.personas_n ? d.deudas.personas_n + (d.deudas.personas_n === 1 ? ' persona' : ' personas') + ' · están en tu Inicio' : 'Nadie debe nada')
      ].concat(d.bonos.length ? d.bonos.map(function (b) { return fila(h, 'Bono de ' + b.nombre, 'hasta el ' + dia(b.hasta), b.actividad + ' · ' + (b.quedan === 1 ? 'le queda 1 sesión' : 'le quedan ' + b.quedan + ' sesiones')); })
        : [fila(h, 'Bonos que caducan en 7 días', '0')]))]));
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
        U.Api.llamar('comisiones.guardar', { coach_id: c.id, porcentaje: igual ? '' : valor.value, desde: desde.value, visible: ver.checked, mes: d.mes }).then(function (r) { if (mes === d.mes) { pintar(r); capa.firstChild.scrollTop = 0; } })
          .catch(function (e) { b.disabled = false; b.textContent = 'Guardar'; error.appendChild(U.aviso('error', e.mensaje)); });
      } });
      return h('div', { clase: 'panel-form' }, [
        h('div', { clase: 'dos' }, [U.campo('% de comisión', valor), U.campo('Desde el día', desde)]),
        h('p', { clase: 'subtitulo', texto: 'Se aplica a lo cobrado desde ese día en sus actividades, ya con los descuentos. Lo de antes conserva su %.' }),
        c.tramos.length ? h('p', { clase: 'subtitulo', texto: 'Hasta ahora: ' + c.tramos.map(function (t) { return pct(t.porcentaje) + ' desde el ' + dia(t.desde); }).join('; ') + '.' }) : null,
        c.rol === 'COACH' ? h('label', { clase: 'casilla', for: 'comVisible' }, [ver, h('span', { texto: 'Puede ver su comisión en su Inicio' })]) : null,
        error, b]);
    }
    cargar(mes);
  }

  window.FitclubEconomia = { seccionInicio: seccionInicio };
})();
