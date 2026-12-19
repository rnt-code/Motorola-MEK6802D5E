(function() {
  const input = document.getElementById('buscador-6800');
  const btn = document.getElementById('btn-ir');
  const datalist = document.getElementById('lista-6800');
  const filas = Array.from(document.querySelectorAll('#maxitable tbody tr'));

  let mnemoActual = '';
  const indice = filas.map(tr => {
    const celdas = tr.querySelectorAll('td');
    let sintaxis = '', modo = '', hex = '';
    if (celdas.length >= 12) {
      mnemoActual = celdas[0].textContent.trim();
      sintaxis = celdas[1].textContent.trim();
      modo = celdas[2].textContent.trim();
      hex = celdas[4].textContent.trim();
    } else {
      sintaxis = celdas[0].textContent.trim();
      modo = celdas[1].textContent.trim();
      hex = celdas[3].textContent.trim();
    }
    const compacto = sintaxis.replace(/\s+/g, '');
    const etiquetaDatalist = `${sintaxis} (${modo}) — ${hex}`;
    const opt = document.createElement('option');
    opt.value = etiquetaDatalist;
    datalist.appendChild(opt);
    return { tr, mnemo: mnemoActual, sintaxis, compacto, modo, hex, etiquetaDatalist };
  });

  function saltarAInstruccion() {
    const q = input.value.trim().toUpperCase();
    if (!q) return;

    filas.forEach(f => f.classList.remove('resaltado-busqueda'));

    const qHex = q.startsWith('$') ? q : '$' + q;
    const qSinEspacios = q.replace(/\s+/g, '');

    // 1. Coincidencia exacta por hex, sintaxis completa o selección del desplegable
    const exacta = indice.find(item =>
      item.hex.toUpperCase() === qHex ||
      item.sintaxis.toUpperCase() === q ||
      item.compacto.toUpperCase() === qSinEspacios ||
      item.etiquetaDatalist.toUpperCase() === q
    );

    if (exacta) {
      exacta.tr.classList.add('resaltado-busqueda');
      exacta.tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // 2. Coincidencia de grupo/prefijo (ej: "LDA" pinta las 8 variantes; "LDAA" pinta las 4 de A)
    const coincidencias = indice.filter(item =>
      item.mnemo.toUpperCase() === q ||
      item.sintaxis.toUpperCase().startsWith(q) ||
      item.compacto.toUpperCase().startsWith(qSinEspacios)
    );

    if (coincidencias.length > 0) {
      coincidencias.forEach(item => item.tr.classList.add('resaltado-busqueda'));
      coincidencias[0].tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  btn.addEventListener('click', saltarAInstruccion);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') saltarAInstruccion(); });
  input.addEventListener('change', saltarAInstruccion);

    // Conectar los clics de Alphabet listing con el mismo resaltado de bloque
  document.querySelectorAll('.alpha-grid a').forEach(enlace => {
    enlace.addEventListener('click', e => {
      e.preventDefault();
      const mnemo = enlace.textContent.trim();
      input.value = mnemo;
      saltarAInstruccion();
    });
  });

    // Conectar los clics de las instrucciones en Decoding table con el resaltado
  document.querySelectorAll('#decoding-table tbody td a:first-child').forEach(enlace => {
    enlace.addEventListener('click', e => {
      e.preventDefault();
      const idDestino = enlace.getAttribute('href').slice(1); // ej: "LDA-A-IMM"
      const anclaDestino = document.querySelector(`#maxitable a[name="${idDestino}"]`);
      const fila = anclaDestino ? anclaDestino.closest('tr') : null;

      if (fila) {
        filas.forEach(f => f.classList.remove('resaltado-busqueda'));
        const item = indice.find(i => i.tr === fila);
        if (item) input.value = item.etiquetaDatalist;
        fila.classList.add('resaltado-busqueda');
        fila.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

    // Botón para volver arriba
  document.getElementById('btn-arriba').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

})();