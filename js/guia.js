// «Guía de la app» del Perfil: una guía por rol (cliente, coach y Boss). Cada persona abre solo la de su rol.
// Aquí van los textos: si cambia una pantalla o llega un hito nuevo, se actualiza la guía de los roles que lo ven.
// Son textos de ayuda, sin datos ni permisos (los permisos los comprueba siempre el servidor). **así** = negrita.
(function () {
  'use strict';

  var PERFIL = ['Pon una **foto** o elige un **avatar**: lo ven las personas del club.',
    'En **Apariencia** eliges modo claro, oscuro o automático (el de tu móvil).'];
  var ACTUALIZAR = 'Para ver lo último, **desliza la pantalla hacia abajo** desde arriba y suelta cuando ponga «Suelta para actualizar».';
  var SESION = 'La app te recuerda en este móvil. Si entras en otro, pide un **código nuevo** con tu email. Para salir, **Cerrar sesión en este móvil**.';

  var COBRAR_LISTA = { icono: 'lista', titulo: 'Cobrar al pasar lista', puntos: [
    'Bajo cada nombre ves qué le cubre la sesión: **mes**, **bono** (y cuántas le quedan) o **suelta**, y si debía algo de otros días.',
    'Toca **Pagó X €** para cobrar en efectivo. También marca «Vino». Otro toque lo quita.',
    'Toca **⋯** para cambiar el importe, cobrar por **Bizum**, vender un bono, el mes o el trimestre, o elegir si salda lo que debía.',
    'Nada queda apuntado hasta que pulsas **Guardar lista y cobros**. Si se corta la conexión, vuelve a pulsarlo: no se cobra dos veces.',
    'Quien vino sin pagar y sin bono ni mes queda **pendiente de cobro**.'] };

  var DESCUENTO = { icono: 'reloj', titulo: 'Descuentos al cobrar', puntos: [
    'Si alguien tiene un descuento de **cumpleaños** 🎂 o un **premio** 🏆, el precio rebajado se propone solo.',
    'Para poner otro o quitarlo, abre **⋯** (o **Cobrar**) y elige en **Descuento**. Con **Otro, con motivo…** pones tú el % o los euros y escribes por qué.',
    'El descuento baja lo que se paga hoy, no lo que se debía de otros días. Si anulas el cobro, el descuento se puede volver a usar.'] };

  var GUIAS = {
    USUARIO: { titulo: 'Guía para clientes', resumen: 'Reservar, cancelar, tus pagos y tu perfil', apartados: [
      { icono: 'casa', titulo: 'Tu Inicio', puntos: [
        'Arriba tienes **tu próxima sesión**, con cuánto falta, y cómo llevas la semana.',
        'En **Hoy** y en los **próximos 7 días** puedes reservar directamente. Desliza los días o toca uno; el punto verde marca los días en que tienes reserva.',
        ACTUALIZAR] },
      { icono: 'cal', titulo: 'Reservar una sesión', puntos: [
        'Entra en **Agenda** y cambia de semana con las flechas **‹ ›**.',
        'Si hay varias sedes, toca la tarjeta de una para ver solo sus sesiones.',
        'Pulsa **Reservar**. Cuando ponga **Reservada ✓**, tienes tu plaza.',
        'Si pone **Inscripción en N días**, aún no se ha abierto. Si pone **Completa**, no quedan plazas.',
        'No puedes reservar dos sesiones a la misma hora ni una que ya ha empezado.'] },
      { icono: 'lista', titulo: 'Cancelar una reserva', puntos: [
        'Entra en **Reservas** y pulsa **Cancelar**. También puedes hacerlo desde el Inicio o la Agenda.',
        'Hazlo con tiempo: si queda poco para empezar, cuenta como **cancelación tardía** y la app te avisa antes de confirmar.',
        'Si es el club quien cancela la sesión, te llega un **correo**.',
        'En Reservas también tienes las sesiones anteriores.'] },
      { icono: 'pin', titulo: 'Llegar a la sesión', puntos: [
        'Pulsa **Cómo llegar** en la sesión para abrir el sitio en Google Maps.',
        'En **Perfil → Mi sede** eliges la que quieres ver primero en la Agenda. Si no eliges ninguna, sale la que más reservas.'] },
      { icono: 'reloj', titulo: 'Precios, bonos y pagos', puntos: [
        'En la **Agenda**, bajo cada sesión, ves sus precios: suelta, bonos, mes y trimestre.',
        'Se paga **en persona**, en efectivo o por Bizum, a tu coach o al club. Desde la app no se paga.',
        'Puedes reservar sin bono ni mensualidad. Si vienes y no pagas, la sesión queda pendiente y la abonas otro día.',
        'Si no vienes, no se gasta ninguna sesión de tu bono.',
        'Si tienes un descuento de cumpleaños o un premio, te sale en la campana y se aplica al pagar.',
        'En **Perfil → Mis pagos** tienes lo que está en vigor, lo pendiente y tus últimos 10 pagos.'] },
      { icono: 'correo', titulo: 'Avisos', puntos: [
        'La **campana** del Inicio te avisa si tienes un descuento, algo pendiente de pago, si tu bono se acaba o caduca, o si termina tu mensualidad.',
        'El número son los avisos que aún no has visto.'] },
      { icono: 'persona', titulo: 'Tu perfil y tu móvil', puntos: PERFIL.concat([
        'Con **Código QR para instalarla** pones la app en la pantalla de inicio o se la pasas a alguien.', SESION,
        'Si tu nombre está mal escrito, díselo al club para que lo corrija.']) }
    ] },

    COACH: { titulo: 'Guía para coaches', resumen: 'Pasar lista, cobrar, tus sesiones y tus participantes', apartados: [
      { icono: 'casa', titulo: 'Tu Inicio', puntos: [
        'Arriba ves los **apuntados de hoy**, las listas pasadas, tu próxima sesión y la asistencia de los últimos 30 días.',
        'La sesión que está ocurriendo **se abre sola con su lista**, desde 30 minutos antes. Toca cualquier otra para abrir la suya.',
        'En **Para revisar** tienes las listas sin pasar y quién ha faltado 3 veces seguidas.',
        ACTUALIZAR] },
      { icono: 'lista', titulo: 'Pasar lista', puntos: [
        'Abre la sesión desde el **Inicio** o desde **Sesiones → Mis sesiones**.',
        'Marca **✓ Vino** o **✗ Faltó** en cada persona, o usa **Marcar a todos como que vinieron**.',
        'Si viene alguien sin reserva, pulsa **+ Añadir cliente** y búscalo por su nombre.',
        'Termina con el botón de **guardar**. Puedes pasarla o corregirla hasta 7 días después, salvo que el club fije otro plazo.'] },
      COBRAR_LISTA,
      DESCUENTO,
      { icono: 'dinero', titulo: 'Deudas y cobros fuera de clase', puntos: [
        'En **Dinero → Pendiente de cobro** ves quién debe de tus actividades, cuánto y desde cuándo.',
        'Pulsa **Cobrar** para saldar la deuda o vender un bono, el mes, el trimestre o la **inscripción del club**. También está en la ficha de cada participante.',
        'La inscripción se cobra una vez por persona y no lleva comisión. Al cobrarla marcas si le toca **camiseta**, **calcetines** o las dos cosas, la talla y si ya se lo has dado.',
        'En **Dinero** ves también quién está **Sin pagar la inscripción** y, en **Por entregar**, a quién le falta algo y cuántas prendas de cada talla. Pulsa **Entregar** cuando se lo des, o **Cambiar** para corregir la talla.',
        'Con **Perdonar** eliges qué sesiones dejan de deberse. Tienes que escribir el **motivo**. Si te equivocas, pulsa **Deshacer** en «Perdonado hace poco».',
        'Solo puedes cobrar a quien ha venido a tus actividades.',
        'Si te equivocas al cobrar en una lista, pulsa **Anular** junto al cobro y escribe el motivo. Puedes anular lo que cobraste tú, hasta 7 días después; el resto, pídeselo al Boss.',
        'Lo cobrado fuera de una lista se anula en **Cobrar**, en la misma persona: abajo salen los últimos cobros, con **Anular**.'] },
      { icono: 'dinero', titulo: 'Tu caja y tu comisión', puntos: [
        'En la pestaña **Dinero** ves lo que has cobrado tú hoy, esta semana y este mes, en efectivo y por Bizum, y tus últimos cobros. Te sirve para cuadrar el dinero antes de entregarlo.',
        'Cuenta todo lo que cobras, también cuando sustituyes a otro coach. Lo anulado deja de contar.',
        'Si el club te ha puesto un porcentaje, ahí sale también **tu comisión** de este mes y del anterior: es un % de lo cobrado en tus actividades, ya con los descuentos, lo cobre quien lo cobre.'] },
      { icono: 'cal', titulo: 'Tus sesiones y actividades', puntos: [
        '**Mis sesiones** reúne las tuyas, con su lista.',
        'En **Semana del club** ves todas. Con **Generar sesiones** creas las de tus lugares: elige actividades y periodo. No duplica las que ya existen.',
        'En **Mis actividades** creas las tuyas, con horario, plazas, precios, color e icono. Las que te asigna el Boss las cambia él.',
        'Cambiar el horario de una actividad afecta a las sesiones que generes después, no a las ya creadas.',
        'Para cambiar o cancelar una sesión ya creada, díselo al Boss.'] },
      { icono: 'grupo', titulo: 'Tus participantes', puntos: [
        'En **Participantes** están las personas de tus sesiones. Toca una para ver sus asistencias, faltas y próximas reservas.',
        'Puedes **darla de baja de una actividad** tuya: se anulan sus reservas futuras. Se deshace con **Permitir de nuevo**.',
        '**Dar de baja del club** afecta a todo. Según cómo lo tenga puesto el club, puede quedar a la espera de que lo confirme el Boss.'] },
      { icono: 'persona', titulo: 'Tu perfil y tu móvil', puntos: PERFIL.concat([
        'Con **Enseñar el QR y cómo instalarla** un cliente nuevo pone la app en su móvil en un momento.', SESION]) }
    ] },

    BOSS: { titulo: 'Guía para el Boss', resumen: 'Altas, agenda, precios, cobros y personas', apartados: [
      { icono: 'casa', titulo: 'Tu Inicio', puntos: [
        'Arriba ves las **reservas y la ocupación de hoy**, las sesiones, la asistencia de 7 días y las altas pendientes.',
        'Toca cualquier sesión de **Hoy** o de los **próximos 7 días** para abrir su lista.',
        'En **Pendiente de ti** están las altas por aprobar, las listas sin pasar y las bajas que piden los coaches. La campana cuenta lo pendiente, también los cobros.',
        ACTUALIZAR] },
      { icono: 'grupo', titulo: 'Altas y personas', puntos: [
        'Cuando alguien se da de alta, entra en **Usuarios → Pendientes**, tócalo, elige su rol y pulsa **Aprobar** o **Rechazar**.',
        'En la ficha de cada persona puedes corregir su nombre, cambiar su **rol**, cobrarle o darla de baja del club.',
        'Cambiar el rol cambia lo que esa persona ve en la app, también esta guía.',
        'En **Bajas** puedes **Reactivar** a alguien. Las bajas que piden los coaches se confirman o deniegan arriba, en Usuarios.'] },
      { icono: 'pin', titulo: 'Lugares (sedes)', puntos: [
        'Empieza por aquí: cada actividad necesita un lugar. En **Agenda → Lugares** pulsa **+ Nuevo lugar**.',
        'Pega el **enlace de Google Maps** para que los clientes tengan «Cómo llegar».',
        'Mantén pulsada una sede y arrástrala, o usa **↑ ↓**, para elegir en qué orden salen en la Agenda.'] },
      { icono: 'lista', titulo: 'Actividades y precios', puntos: [
        'En **Agenda → Actividades** crea cada una con su lugar, coach, horario semanal y plazas (vacío es sin límite).',
        'En **Precios** pon la sesión suelta, la mensualidad, el trimestre y los **bonos**. Lo que dejes vacío no se ofrece. Un bono puede valer también en otras actividades.',
        'En cada **bono** eliges nombre, sesiones, días que dura (vacío = no caduca) y el precio, o el **Dto. %** sobre la sesión suelta.',
        'El precio de la **inscripción del club** y las tallas de camiseta y calcetines se ponen en **Dinero → Ajustes**.',
        'Cada actividad puede tener sus propias horas para cancelar y días de apertura. Si los dejas vacíos, valen los generales del club.',
        'Para dejar de usar una actividad, desmárcala como **activa**. **Borrarla** elimina también sus sesiones, reservas y listas, y no se puede deshacer.'] },
      { icono: 'cal', titulo: 'Sesiones de la agenda', puntos: [
        'En **Agenda → Semana** pulsa **Generar sesiones**, elige actividades y periodo, y se crean según su horario. No duplica las que ya existen.',
        'Toca una sesión para cambiar su hora, coach o plazas, ver quién va o cancelarla. Si la cancelas, se avisa por correo a los apuntados.',
        'Con **Cancelar o borrar varias** actúas sobre muchas a la vez, por ejemplo en vacaciones. También sirve para volver a programar las canceladas.',
        'Cambiar el horario de una actividad no mueve las sesiones ya creadas.'] },
      { icono: 'grupo', titulo: 'Pasar lista', puntos: [
        'Puedes pasar la lista de **cualquier sesión**: tócala en el Inicio, o entra en ella desde la Agenda y pulsa **Participantes y lista**.',
        'Marca **✓ Vino** o **✗ Faltó**, o usa **Marcar a todos como que vinieron**. Con **+ Añadir cliente** apuntas a quien venga sin reserva.'] },
      COBRAR_LISTA,
      DESCUENTO,
      { icono: 'dinero', titulo: 'Deudas, cobros y anulaciones', puntos: [
        'En **Dinero → Pendiente** ves todo lo que se debe en el club, de lo más antiguo a lo más reciente.',
        'Pulsa **Cobrar**, ahí o en la ficha de la persona, para saldar deudas o vender un bono, el mes, el trimestre o la **inscripción** (una vez por persona, sin comisión).',
        'Al cobrar la inscripción marcas si le toca **camiseta**, **calcetines** o las dos cosas, la talla y si ya se lo has dado. En **Dinero → Pendiente → Por entregar** ves a quién le falta algo y cuántas prendas de cada talla.',
        'En **Sin pagar la inscripción** están los clientes que aún no la han pagado en la app. Si ya la pagaron antes, márcalos con **Ya la pagaron antes**: no se apunta ningún cobro.',
        'Pulsa **Entregar** cuando se lo des, o **Cambiar** para corregirlo.',
        'Con **Perdonar** eliges qué sesiones dejan de deberse y escribes el **motivo**. Los coaches también pueden, solo en sus actividades. Queda apuntado quién lo hizo y tú puedes **Deshacer** cualquiera.',
        'Desde el día 22 la mensualidad se propone **proporcional** a los días que quedan. Ese día se puede cambiar en la configuración.',
        'Un cobro hecho en una lista no se borra: se **anula** en esa lista, con un motivo, y queda como devuelto. Tú puedes anular el de cualquiera y cuando quieras.',
        'Lo cobrado fuera de una lista se anula en **Cobrar**, en la misma persona: abajo salen los últimos cobros, con **Anular**.'] },
      { icono: 'dinero', titulo: 'El dinero del club y las comisiones', puntos: [
        'En **Dinero → Resumen** tienes lo cobrado cada mes, comparado con los anteriores, por actividad, concepto y forma de pago, y los últimos cobros. Cambia de mes con **‹ ›** o tocando una barra.',
        'En **Dinero → Coaches** ves de cada uno **su caja** (lo que ha cobrado y te tiene que entregar) y **su comisión** (el % de lo cobrado en sus actividades, ya con los descuentos).',
        'Pulsa **Poner %** o **Cambiar** para fijar su porcentaje y desde qué día vale. Lo cobrado antes de ese día conserva el que tenía.',
        'Cada coach ve solo su comisión. Si no quieres que la vea, desmarca **Puede ver su comisión en su pestaña Dinero**.',
        'Si un coach sustituye a otro, la comisión es del coach de la actividad y el dinero cuenta en la caja de quien lo cobró.',
        'Un cobro anulado deja de contar en el mes en que se hizo: espera a cerrar las listas antes de pagar las comisiones.'] },
      { icono: 'reloj', titulo: 'Crear descuentos y premios', puntos: [
        'En **Dinero → Ajustes** pulsa **+ Nuevo descuento** y elige cuánto (% o €), en qué y en qué actividades.',
        'El de **cumpleaños** se aplica los días que elijas, antes y después, o todo el mes. Necesita la fecha de nacimiento de la persona.',
        'Los que **elige quien cobra** (familiar, estudiante…) les salen a los coaches y a ti al cobrar.',
        'Un **premio** se concede en **Usuarios**, en la ficha de la persona, y se usa una vez.',
        'Los descuentos no se borran: quita **Activo** para dejar de usarlos.'] },
      { icono: 'reloj', titulo: 'Reglas del club', puntos: [
        'Se cambian en la hoja de cálculo de la app, en la pestaña **CONFIG**.',
        '**horas_cancelacion**: con cuántas horas hay que cancelar para que no sea tardía. **dias_apertura**: cuántos días antes se abre la inscripción.',
        '**lista_minutos_antes** y **lista_dias_despues**: cuándo se puede pasar lista.',
        '**bajas_supervisadas**: con SI, las bajas del club que piden los coaches esperan tu confirmación.',
        '**mes_proporcional_desde_dia**: desde qué día la mensualidad se cobra proporcional.'] },
      { icono: 'persona', titulo: 'Tu perfil y tu móvil', puntos: PERFIL.concat([
        'Con **Enseñar el QR y cómo instalarla** un cliente nuevo pone la app en su móvil en un momento.', SESION]) }
    ] }
  };

  /** Guía de un rol. Un rol desconocido recibe la de cliente, nunca la de coach o Boss. */
  function de(rol) { return Object.prototype.hasOwnProperty.call(GUIAS, rol) ? GUIAS[rol] : GUIAS.USUARIO; }

  function conNegritas(h, etiqueta, texto) {
    return h(etiqueta, {}, texto.split('**').map(function (t, i) { return i % 2 ? h('strong', { texto: t }) : t; }));
  }

  /** Sección del Perfil: una fila que abre la guía del rol de la persona. */
  function seccion(U, rol) {
    var h = U.h, g = de(rol);
    return h('div', {}, [
      h('p', { clase: 'seccion', texto: 'Ayuda' }),
      h('div', { clase: 'grupo' }, [h('button', { clase: 'fila fila-guia', type: 'button', id: 'abrirGuia', alClick: function () { abrir(U, rol); } }, [
        h('span', { clase: 'principal' }, [h('span', { texto: g.titulo }), h('small', { texto: g.resumen })]), U.icono('chev', 18)
      ])])
    ]);
  }

  function abrir(U, rol) {
    var h = U.h, g = de(rol), anterior = document.activeElement;
    var capa = h('div', { clase: 'capa-compartir', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tituloGuia' });
    function cerrar() { document.removeEventListener('keydown', tecla); capa.remove(); document.body.classList.remove('sin-scroll'); if (anterior && anterior.focus) anterior.focus(); }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    var bCerrar = h('button', { clase: 'cerrar-capa', type: 'button', 'aria-label': 'Cerrar', texto: '✕', alClick: cerrar });
    capa.appendChild(h('div', { clase: 'caja-compartir hoja-guia' }, [
      bCerrar,
      h('h2', { id: 'tituloGuia', texto: g.titulo }),
      h('p', { clase: 'subtitulo', texto: 'Toca un apartado para abrirlo.' })
    ].concat(g.apartados.map(function (a) {
      return h('details', { clase: 'apartado-guia' }, [
        h('summary', {}, [U.icono(a.icono, 20), h('span', { texto: a.titulo }), U.icono('chev', 18)]),
        h('ul', {}, a.puntos.map(function (p) { return conNegritas(h, 'li', p); }))
      ]);
    }))));
    capa.addEventListener('click', function (e) { if (e.target === capa) cerrar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(capa);
    document.body.classList.add('sin-scroll');
    bCerrar.focus();
  }

  window.FitclubGuia = { de: de, seccion: seccion };
})();
