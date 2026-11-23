// Respaldo sin 3D: si el navegador no puede crear el contexto WebGL (pasó en
// un iPhone con Safari, donde la app web ya usa la tarjeta gráfica), la
// llamada sigue con el retrato del tutor, su voz y los subtítulos en lugar de
// quedarse en blanco. Misma interfaz que los avatares (load/dispose/alineado).
// El anillo acompaña la voz; no hay rebotes ni zoom.

/**
 * `fuente.muestra()` → { hablando, amplitud, … }.
 * `alineado`: se conserva el del avatar al que reemplaza, para que la voz se
 * siga pidiendo en el mismo formato (las frases ya descargadas sirven igual).
 */
export function createRetrato(stage, fuente, { alineado = false } = {}) {
  const capa = document.createElement('div');
  capa.className = 'retrato2d';
  const img = new Image();
  img.alt = '';
  img.className = 'retrato-img';
  capa.append(img);
  stage.prepend(capa);
  let eliminado = false, cargado = false, frameId, ultimo = 0;

  async function load(url) {
    img.src = new URL(url, location.href).href;
    await new Promise((ok, fallo) => {
      if (img.complete && img.naturalWidth) return ok();
      img.addEventListener('load', () => ok(), { once: true });
      img.addEventListener('error', () => fallo(new Error('No se pudo cargar el tutor. Revisa tu conexión.')), { once: true });
    });
    if (eliminado) return;
    cargado = true;
    stage.dataset.loaded = 'true';
  }

  function frame(ahora) {
    if (eliminado) return;
    frameId = requestAnimationFrame(frame);
    if (!cargado || ahora - ultimo < 50) return;
    ultimo = ahora;
    const m = fuente.muestra();
    capa.style.setProperty('--voz', m.hablando ? Math.min(1, m.amplitud * 1.6).toFixed(2) : '0');
  }
  frameId = requestAnimationFrame(frame);

  return {
    load,
    alineado,
    retrato: true,
    dispose() {
      eliminado = true;
      cancelAnimationFrame(frameId);
      capa.remove();
      delete stage.dataset.loaded;
    },
  };
}
