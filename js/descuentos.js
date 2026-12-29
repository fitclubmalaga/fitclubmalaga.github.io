// Hito 2.4 · Descuentos y premios. El Boss los configura en Dinero → Ajustes y concede premios en la ficha de cada persona.
// Aplicarlos al cobrar está en equipo.js (campoDescuento). El servidor (17_Descuentos.gs) lo comprueba todo.
(function () {
  'use strict';
  var TIPOS = [['SUELTA', 'Sesión suelta'], ['BONO', 'Bonos'], ['MES', 'Mensualidad'], ['TRIMESTRE', 'Trimestre']];
  var CLASES = [['CUMPLEANOS', 'Cumpleaños', 'Para quien cumple años, en los días que elijas.'],
    ['MANUAL', 'Lo elige quien cobra', 'Sale en la lista al cobrar: familiar, estudiante, promoción…'],
    ['PREMIO', 'Premio personal', 'Solo para quien se lo concedas en su ficha (en Usuarios). Se usa una vez. Servirá para los retos.']];
  function dia(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  function resumen(d, acts) {
    var donde = d.actividades.map(function (id) { return (acts.filter(function (a) { return a.id === id; })[0] || {}).nombre; }).filter(Boolean);
    return ['−' + d.texto, TIPOS.filter(function (t) { return d.aplica_a.indexOf(t[0]) >= 0; }).map(function (t) { return t[1].toLowerCase(); }).join(', '),
      donde.length ? donde.join(', ') : 'todas las actividades',
      d.regla === 'CUMPLEANOS' ? (d.ventana === 'MES' ? 'todo el mes' : d.dias_antes || d.dias_despues ? d.dias_antes + ' días antes y ' + d.dias_despues + ' después' : 'solo el día') : ''].filter(Boolean).join(' · ');
  }

  /** Sección «Descuentos y premios» (Boss, Dinero → Ajustes). */
  function configurar(U) {
    var h = U.h, caja = h('div', { id: 'descuentos' }, [h('p', { clase: 'seccion', texto: 'Descuentos y premios' })]);
    var cuerpo = h('div', {}, [h('p', { clase: 'subtitulo', texto: 'Cargando…' })]);
    caja.appendChild(cuerpo);
    function pintar(d) {
      cuerpo.innerHTML = '';
      if (d.mensaje) cuerpo.appendChild(U.aviso('ok', d.mensaje));
      if (d.descuentos.length) cuerpo.appendChild(h('div', { clase: 'grupo' }, d.descuentos.map(function (x) {
        return h('button', { clase: 'fila', type: 'button', alClick: function () { editor(U, d, x, pintar); } }, [
          h('div', { clase: 'principal', style: 'flex:1;min-width:0' }, [h('span', { texto: (x.regla === 'CUMPLEANOS' ? '🎂 ' : x.regla === 'PREMIO' ? '🏆 ' : '') + x.nombre }), h('small', { style: 'white-space:normal', texto: resumen(x, d.actividades) })]),
          x.activa ? null : h('span', { clase: 'etiqueta', texto: 'Desactivado' }), U.icono('chev', 18)]);
      })));
      else cuerpo.appendChild(h('p', { clase: 'subtitulo', style: 'margin:0 4px 8px', texto: 'Aún no hay ninguno. Crea, por ejemplo, el de cumpleaños: tú decides cuánto, en qué y durante cuántos días.' }));
      cuerpo.appendChild(h('button', { clase: 'boton secundario', type: 'button', id: 'nuevoDescuento', style: 'margin-top:10px', texto: '+ Nuevo descuento', alClick: function () { editor(U, d, null, pintar); } }));
    }
    U.Api.llamar('descuentos.listar').then(pintar).catch(function (e) { cuerpo.innerHTML = ''; cuerpo.appendChild(U.aviso('error', e.mensaje)); });
    return caja;
  }

  function editor(U, datos, x, alGuardar) {
    var h = U.h, nuevo = !x;
    x = x || { nombre: '', regla: 'CUMPLEANOS', tipo: 'PORCENTAJE', valor: '', aplica_a: ['SUELTA'], actividades: [], ventana: 'DIAS', dias_antes: 3, dias_despues: 3, una_vez: true, automatico: true, dias_validez: '', activa: true };
    var capa = h('div', { clase: 'capa-compartir', role: 'dialog', 'aria-modal': 'true', 'aria-label': nuevo ? 'Nuevo descuento' : 'Cambiar descuento' });
    function cerrar() { capa.remove(); document.body.classList.remove('sin-scroll'); }
    capa.addEventListener('click', function (ev) { if (ev.target === capa) cerrar(); });
    function texto(id, valor, extra) { var c = h('input', Object.assign({ type: 'text', id: id, autocomplete: 'off' }, extra || {})); c.value = valor; return c; }
    function casilla(id, t, marcada, valor) { var c = h('input', { type: 'checkbox', id: id, value: valor || '' }); c.checked = marcada; return { c: c, nodo: h('label', { clase: 'casilla', for: id }, [c, h('span', { texto: t })]) }; }
    var clase = h('select', { id: 'dClase' }, CLASES.map(function (c) { return h('option', { value: c[0], selected: c[0] === x.regla, texto: c[1] }); }));
    clase.disabled = !nuevo;
    var ayuda = h('p', { clase: 'subtitulo', style: 'margin:6px 0 0' });
    var nombre = texto('dNombre', x.nombre, { maxlength: '40', placeholder: 'Cumpleaños' });
    var valor = texto('dValor', x.valor === '' ? '' : String(x.tipo === 'IMPORTE' ? x.valor / 100 : x.valor).replace('.', ','), { inputmode: 'decimal', placeholder: '20' });
    var tipo = h('select', { id: 'dTipo' }, [['PORCENTAJE', '%'], ['IMPORTE', '€']].map(function (t) { return h('option', { value: t[0], selected: t[0] === x.tipo, texto: t[1] }); }));
    var enQue = TIPOS.map(function (t) { return casilla('dEn' + t[0], t[1], x.aplica_a.indexOf(t[0]) >= 0, t[0]); });
    var donde = datos.actividades.map(function (a, i) { return casilla('dAct' + i, a.nombre, x.actividades.indexOf(a.id) >= 0, a.id); });
    var ventana = h('select', { id: 'dVentana' }, [['DIAS', 'Los días que elija'], ['MES', 'Todo el mes del cumpleaños']].map(function (t) { return h('option', { value: t[0], selected: t[0] === x.ventana, texto: t[1] }); }));
    var antes = texto('dAntes', x.dias_antes, { inputmode: 'numeric' }), despues = texto('dDespues', x.dias_despues, { inputmode: 'numeric' });
    var dias = h('div', { clase: 'dos' }, [U.campo('Días antes', antes), U.campo('Días después', despues)]);
    var unaVez = casilla('dUna', 'Solo una vez cada cumpleaños', x.una_vez), auto = casilla('dAuto', 'Proponerlo solo al cobrar', x.automatico), activa = casilla('dActiva', 'Activo', x.activa);
    var validez = texto('dValidez', x.dias_validez, { inputmode: 'numeric', placeholder: 'No caduca' });
    var zonaCumple = h('div', {}, [U.campo('Cuándo', ventana), dias, unaVez.nodo]);
    var zonaPremio = U.campo('Días para usarlo desde que se concede', validez, 'Vacío = no caduca.');
    function ajustar() {
      ayuda.textContent = CLASES.filter(function (c) { return c[0] === clase.value; })[0][2];
      zonaCumple.style.display = clase.value === 'CUMPLEANOS' ? '' : 'none'; zonaPremio.style.display = clase.value === 'PREMIO' ? '' : 'none';
      auto.nodo.style.display = clase.value === 'MANUAL' ? 'none' : ''; dias.style.display = ventana.value === 'MES' ? 'none' : '';
    }
    clase.addEventListener('change', ajustar); ventana.addEventListener('change', ajustar); ajustar();
    function marcadas(l) { return l.filter(function (y) { return y.c.checked; }).map(function (y) { return y.c.value; }); }
    function numero(c) { return c.value.trim() === '' ? '' : Number(c.value); }
    var error = h('div', {});
    var b = h('button', { clase: 'boton', type: 'button', id: 'guardarDescuento', texto: 'Guardar', alClick: function () {
      error.innerHTML = ''; b.disabled = true; b.textContent = 'Guardando…';
      U.Api.llamar('descuentos.guardar', { id: x.id || '', regla: clase.value, nombre: nombre.value, tipo: tipo.value, valor: valor.value, aplica_a: marcadas(enQue), actividades: marcadas(donde),
        ventana: ventana.value, dias_antes: numero(antes), dias_despues: numero(despues), una_vez: unaVez.c.checked, automatico: auto.c.checked, dias_validez: numero(validez), activa: activa.c.checked })
        .then(function (d) { cerrar(); alGuardar(d); }).catch(function (e) { b.disabled = false; b.textContent = 'Guardar'; error.appendChild(U.aviso('error', e.mensaje)); });
    } });
    capa.appendChild(h('div', { clase: 'caja-compartir hoja-descuento' }, [
      h('button', { clase: 'cerrar-capa', type: 'button', 'aria-label': 'Cerrar', texto: '✕', alClick: cerrar }),
      h('h2', { texto: nuevo ? 'Nuevo descuento' : 'Cambiar descuento' }),
      h('div', { clase: 'campo' }, [h('label', { for: 'dClase', texto: 'Clase' }), clase, ayuda]),
      U.campo('Nombre', nombre), h('div', { clase: 'dos' }, [U.campo('Cuánto', valor), U.campo('En', tipo)]),
      h('p', { clase: 'seccion', texto: 'Se aplica a' }), h('div', { clase: 'casillas-dos' }, enQue.map(function (y) { return y.nodo; })),
      donde.length ? h('p', { clase: 'seccion', texto: 'Actividades (ninguna marcada = todas)' }) : null, donde.length ? h('div', { clase: 'casillas-dos' }, donde.map(function (y) { return y.nodo; })) : null,
      h('p', { clase: 'seccion', texto: 'Condiciones' }), zonaCumple, zonaPremio, auto.nodo, activa.nodo, error, b]));
    document.body.appendChild(capa); document.body.classList.add('sin-scroll');
  }

  /** Premios de una persona, en su ficha (Boss). */
  function premiosDe(U, u) {
    var h = U.h, caja = h('div', { id: 'premios' });
    function llamar(accion, datos) { U.Api.llamar(accion, datos).then(pintar).catch(function (e) { caja.appendChild(U.aviso('error', e.mensaje)); }); }
    function pintar(d) {
      caja.innerHTML = '';
      if (!d.premios.length && !d.concedidos.length) return; // sin premios configurados, no ocupa sitio
      caja.appendChild(h('p', { clase: 'seccion', texto: 'Premios' }));
      if (d.mensaje) caja.appendChild(U.aviso('ok', d.mensaje));
      if (d.concedidos.length) caja.appendChild(h('div', { clase: 'grupo' }, d.concedidos.map(function (k) {
        return h('div', { clase: 'fila' }, [h('div', { clase: 'principal', style: 'flex:1;min-width:0' }, [h('span', { texto: '🏆 ' + k.nombre + ' · −' + k.texto }),
          h('small', { texto: k.estado === 'USADO' ? 'Usado' : k.estado === 'CADUCADO' ? 'Caducó el ' + dia(k.hasta) : k.hasta ? 'Hasta el ' + dia(k.hasta) : 'No caduca' })]),
          k.estado === 'LIBRE' ? h('button', { clase: 'boton-mini secundario', type: 'button', texto: 'Retirar', alClick: function (ev) { ev.currentTarget.disabled = true; llamar('descuentos.retirar', { id: k.id }); } }) : null]);
      })));
      if (d.premios.length) {
        var sel = h('select', { id: 'premioElegido', 'aria-label': 'Premio' }, d.premios.map(function (p) { return h('option', { value: p.id, texto: p.nombre + ' · −' + p.texto }); }));
        caja.appendChild(h('div', { clase: 'conceder-premio' }, [sel, h('button', { clase: 'boton-mini', type: 'button', id: 'concederPremio', texto: 'Conceder', alClick: function (ev) { ev.currentTarget.disabled = true; llamar('descuentos.conceder', { usuario_id: u.id, descuento_id: sel.value }); } })]));
      }
    }
    llamar('descuentos.deUsuario', { usuario_id: u.id });
    return caja;
  }

  window.FitclubDescuentos = { configurar: configurar, premiosDe: premiosDe };
})();
