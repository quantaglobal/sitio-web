// Dibuja las pistas de la portada y mueve el cabezal. Es decorativo: el sitio se lee completo sin JavaScript.
{
  const pistas = document.querySelector('.pistas');
  const control = pistas.querySelector('input');
  const TEAL = '#2cc4bf', AZUL = '#8db4ff', TENUE = '#7f97cf';

  // Azar con semilla fija, para que el dibujo sea siempre el mismo
  const azar = semilla => () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const rect = (x, y, w, h, c, r = 2, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
  const circulo = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

  const dibujos = {
    datos(W, H) {
      const a = azar(11), paso = 18;
      let crudo = '', listo = '';
      for (let x = 2, i = 0; x < W - 12; x += paso, i++) {
        for (let f = 0; f < 3; f++) {
          crudo += rect(x + a() * 14 - 7, 4 + a() * (H - 18), 4 + a() * 9, 4 + a() * 6, TENUE, 1, `transform="rotate(${a() * 50 - 25} ${x} ${H / 2})"`);
          listo += rect(x, H * .2 + f * H * .21, paso - 4, H * .16, (i + f * 2) % 7 < 2 ? AZUL : TEAL);
        }
      }
      return [crudo, listo];
    },
    analitica(W, H) {
      const a = azar(29), paso = 26;
      let crudo = '', listo = '', linea = [];
      for (let x = 4; x < W - 16; x += paso) {
        const v = .28 + .3 * (x / W) + .14 * Math.sin(x / 70) + a() * .1, h = v * H;
        crudo += circulo(x + a() * 18, 8 + a() * (H - 16), 2.5, TENUE) + circulo(x + a() * 18, 8 + a() * (H - 16), 2.5, TENUE);
        listo += rect(x, H - h, paso - 9, h, AZUL);
        linea.push(`${x + 8},${H - h - 9}`);
      }
      return [crudo, listo + `<polyline points="${linea.join(' ')}" fill="none" stroke="${TEAL}" stroke-width="3" stroke-linejoin="round"/>`];
    },
    ia(W, H) {
      const a = azar(47), paso = 62, columnas = [];
      for (let x = 14, i = 0; x < W; x += paso, i++) columnas.push((i % 2 ? [.5] : [.2, .8]).map(y => [x + a() * 10, H * y]));
      let crudo = '', lineas = '', nodos = '';
      columnas.forEach((col, i) => col.forEach(([x, y]) => {
        crudo += circulo(x + a() * 30 - 15, 8 + a() * (H - 16), 4, TENUE);
        (columnas[i + 1] || []).forEach(([x2, y2]) => lineas += `<path d="M${x} ${y}L${x2} ${y2}" stroke="${AZUL}" stroke-width="2"/>`);
        nodos += circulo(x, y, i % 2 ? 8 : 5.5, i % 2 ? TEAL : '#fff');
      }));
      return [crudo, lineas + nodos];
    },
    video(W, H) {
      const a = azar(83), alto = H * .62;
      let crudo = '', listo = '';
      for (let x = 0, i = 0; x < W; i++) {
        const w = Math.min(90 + a() * 90, W - x), y = 7;
        const id = `c${i}`;
        crudo += `<rect x="${x + 2}" y="${y}" width="${Math.max(w - 5, 1)}" height="${alto}" rx="4" fill="none" stroke="${TENUE}" stroke-dasharray="5 5"/>`;
        const escena = [
          circulo(x + w * .72, y + alto * .34, alto * .17, '#fff') + `<path d="M${x} ${y + alto}L${x + w * .35} ${y + alto * .35}L${x + w * .62} ${y + alto * .8}L${x + w * .8} ${y + alto * .55}L${x + w} ${y + alto}Z" fill="#0b777c"/>`,
          circulo(x + w / 2, y + alto * .38, alto * .2, '#fff') + `<ellipse cx="${x + w / 2}" cy="${y + alto * 1.08}" rx="${alto * .46}" ry="${alto * .42}" fill="#fff"/>`,
          [.3, .5, .42, .72].map((v, k) => rect(x + w * (.2 + k * .16), y + alto * (1 - v), w * .1, alto * v, '#0a2463', 1)).join('')
        ][i % 3];
        listo += `<clipPath id="${id}"><rect x="${x + 2}" y="${y}" width="${Math.max(w - 5, 1)}" height="${alto}" rx="4"/></clipPath><g clip-path="url(#${id})">${rect(x, y, w, alto, [AZUL, TEAL, '#dfe9ff'][i % 3], 0)}${escena}</g>`;
        x += w;
      }
      for (let x = 3; x < W; x += 6) {
        const h = 2 + Math.abs(Math.sin(x / 23) * Math.sin(x / 61)) * H * .2;
        listo += rect(x, H * .87 - h / 2, 3, h, '#fff', 1);
        crudo += rect(x, H * .87 - 1, 3, 2, TENUE, 1);
      }
      return [crudo, listo];
    }
  };

  const dibujar = () => pistas.querySelectorAll('.lienzo').forEach(l => {
    const [crudo, listo] = dibujos[l.dataset.pista](l.clientWidth, l.clientHeight);
    l.innerHTML = `<svg class="crudo">${crudo}</svg><svg class="listo">${listo}</svg>`;
  });
  const mover = v => { control.value = v; pistas.style.setProperty('--p', `${v}%`); };

  const tamano = new ResizeObserver(dibujar);
  tamano.observe(pistas);

  // Una sola pasada al cargar; se detiene en cuanto la persona toma el control
  const FINAL = 64;
  let animando = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  control.addEventListener('input', () => { animando = false; mover(control.value); });
  control.addEventListener('pointerdown', () => { animando = false; });
  if (!animando) mover(FINAL);
  else {
    const inicio = performance.now();
    const cuadro = t => {
      if (!animando) return;
      const k = Math.min(Math.max(t - inicio, 0) / 2600, 1);
      mover(8 + (FINAL - 8) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  }
}
