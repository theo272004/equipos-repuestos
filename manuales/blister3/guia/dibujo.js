// Dibujo del formado visto de lado. Es un esquema para entender, no un plano a escala:
// el orden de las partes y los movimientos salen del manual (págs. 75, 85 a 88 y 316 del PDF).
// Se calcula de izquierda a derecha y se pinta en espejo: de frente, el rollo queda a la derecha.
const NS = 'http://www.w3.org/2000/svg', Y = 150, P = 90, MOLDE = 345, GIRO = 7000;
const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mezcla = (a, b, k) => a + (b - a) * k;
const FOCOS = { todo: [0, 28, 690, 282], rollo: [0, 84, 230, 200], tunel: [150, 62, 190, 190], dos: [160, 40, 260, 230], formado: [238, 44, 214, 262], salida: [290, 50, 240, 190], avance: [430, 66, 250, 180] };
const ANCHO = 690; for (const f of Object.values(FOCOS)) f[0] = ANCHO - f[0] - f[2];

// El sellado va por arriba y de izquierda a derecha, así que no se pinta en espejo.
Object.assign(FOCOS, { sTodo: [0, 0, 690, 336], sello: [188, 44, 250, 288], sFrio: [330, 90, 230, 170], sAvance: [440, 100, 250, 180] });
const r = (x, y, w, h, c, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`;
const ZIG = (x, y) => [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x - 9} ${y + i * 5}L${x + 9} ${y + i * 5 + (i % 2 ? -3 : 3)}" class="zig" stroke-width="2.4"/>`).join('');
const MAQUINA = `
<g data-p="rollo"><circle cx="62" cy="218" r="43" class="cl"/><circle cx="62" cy="218" r="33" fill="none" stroke="#8d9799" stroke-width="1.5"/><circle cx="62" cy="218" r="23" fill="none" stroke="#8d9799" stroke-width="1.5"/>
<g id="giro"><circle cx="62" cy="218" r="13" class="osc"/><path d="M62 207v22M51 218h22" stroke="#cfd4d2" stroke-width="2.5"/></g>
<g id="pendulo"><path d="M132 262L132 214" stroke="#515c61" stroke-width="5"/><circle cx="132" cy="212" r="10" class="ac"/></g><circle cx="160" cy="${Y + 9}" r="8" class="ac2"/></g>
<g data-p="juntas"><rect x="150" y="118" width="13" height="20" rx="2" fill="#2b78a8"/><circle cx="156.5" cy="133" r="2.4" fill="#7ed321"/></g>
<g data-p="tunel"><g id="tArriba"><rect x="188" y="100" width="108" height="8" rx="2" class="cl"/><path d="M206 88V122M278 88V122" stroke="#363e41" stroke-width="6"/><rect x="198" y="84" width="16" height="7" rx="3" class="osc"/><rect x="270" y="84" width="16" height="7" rx="3" class="osc"/><rect x="184" y="122" width="112" height="13" rx="2" class="caliente"/></g>
<g id="tAbajo"><rect x="184" y="165" width="112" height="13" rx="2" class="caliente"/><path d="M206 178V194M278 178V194" stroke="#363e41" stroke-width="10"/><rect x="188" y="194" width="108" height="9" rx="2" class="cl"/></g></g>
<g data-p="indicador"><rect x="232" y="203" width="20" height="30" rx="2" class="osc"/><path d="M236 210H248" stroke="#f3f3f0" stroke-width="3"/><circle cx="242" cy="224" r="4.5" class="cl"/></g>
<g data-p="guias"><rect x="310" y="74" width="6" height="190" class="cl"/><rect x="374" y="74" width="6" height="190" class="cl"/></g>
<g data-p="moldeArriba molde">${r(304, 64, 82, 24, 'ac')}<path d="M308 88H382V${Y - 2}H376V136a8 8 0 0 0 -18 0V${Y - 2}H354V136a8 8 0 0 0 -18 0V${Y - 2}H332V136a8 8 0 0 0 -18 0V${Y - 2}H308Z" class="ac2"/><path d="M323 88V128M345 88V128M367 88V128" stroke="#363e41" stroke-width="1.6"/></g>
<g data-p="agua"><circle cx="334" cy="106" r="5" fill="#8fc3e0"/><circle cx="356" cy="106" r="5" fill="#8fc3e0"/>${r(404, 158, 66, 12, 'cl', 3)}<circle cx="420" cy="164" r="3.5" fill="#8fc3e0"/><circle cx="437" cy="164" r="3.5" fill="#8fc3e0"/><circle cx="454" cy="164" r="3.5" fill="#8fc3e0"/></g>
<g id="mesa"><g data-p="pre"><g id="pre">${[323, 345, 367].map((x) => r(x - 4, 154, 8, 40, 'osc', 3)).join('')}</g><rect x="338" y="206" width="14" height="38" rx="2" class="osc"/></g>
<g data-p="moldeAbajo molde"><path d="M308 153H316V166H330V153H338V166H352V153H360V166H374V153H382V180H308Z" class="ac2"/></g>
<g data-p="aire"><path d="M308 173H290Q280 173 280 183V240" fill="none" stroke="#2f7fb5" stroke-width="6"/><rect x="298" y="167" width="12" height="12" rx="2" class="osc"/></g>
<g data-p="resortes">${r(304, 180, 82, 7, 'ac', 2)}${ZIG(320, 191)}${ZIG(370, 191)}<path d="M320 186V226M370 186V226" stroke="#a7b0b2" stroke-width="3"/>${r(314, 222, 12, 8, 'osc', 2)}${r(364, 222, 12, 8, 'osc', 2)}</g>
${r(304, 212, 82, 8, 'ac', 2)}<path d="M330 220H360V246H330Z" class="ac2"/><circle cx="345" cy="250" r="8" class="cl"/></g>
<g data-p="leva"><g id="leva"><ellipse cx="345" cy="282" rx="17" ry="24" class="ac"/><circle cx="345" cy="282" r="4" class="cl"/></g></g>
<g data-p="avance"><g id="fijaA">${r(484, 118, 20, 26, 'ac')}</g><g id="fijaB">${r(484, 156, 20, 26, 'ac')}</g>
<g id="carro"><g id="movA">${r(520, 110, 24, 34, 'ac2')}</g><g id="movB">${r(520, 156, 24, 34, 'ac2')}</g><path d="M526 196h12v14h-12z" class="ac2"/></g><path d="M505 212H660" stroke="#a7b0b2" stroke-width="5"/></g>`;

const YS = 190, SELLO = 300;
const ZIG4 = (x, y) => [0, 1, 2].map((i) => [0, 1, 2, 3].map((k) => `<path d="M${x - 10} ${y + i * 8 + k * 1.6 + (i % 2 ? 5 : 0)}L${x + 10} ${y + i * 8 + k * 1.6 + (i % 2 ? 0 : 5)}" class="zig" stroke-width="1.1"/>`).join('')).join('');
const SELLADO = `
<g data-p="sFoil"><circle cx="470" cy="66" r="36" class="cl"/><circle cx="470" cy="66" r="25" fill="none" stroke="#8d9799" stroke-width="1.5"/><g id="sGiro"><circle cx="470" cy="66" r="12" class="osc"/><path d="M470 56v20M460 66h20" stroke="#cfd4d2" stroke-width="2.4"/></g><circle cx="196" cy="38" r="8" class="ac2"/><circle cx="196" cy="176" r="8" class="ac2"/></g>
<path d="M248 62H352V112H248Z" class="ac"/><rect x="256" y="70" width="88" height="30" rx="3" class="ac2"/>
<g data-p="sResortes"><path d="M270 50V146M330 50V146" stroke="#a7b0b2" stroke-width="5"/>${r(262, 46, 16, 14, 'osc', 2)}${r(322, 46, 16, 14, 'osc', 2)}${ZIG4(270, 114)}${ZIG4(330, 114)}</g>
<g id="sCabeza"><g data-p="sCalor sPlanchas"><rect x="250" y="142" width="100" height="22" rx="3" class="ac"/><circle cx="276" cy="153" r="4" fill="#e0603a"/><circle cx="300" cy="153" r="4" fill="#e0603a"/><circle cx="324" cy="153" r="4" fill="#e0603a"/><path d="M256 164H344V182H256Z" class="caliente"/><path d="M258 183H342" stroke="#5c2a17" stroke-width="3" stroke-dasharray="2 2"/></g></g>
<g id="sMesa"><g data-p="sAbajo sPlanchas"><path d="M256 193H262V204a10 10 0 0 0 20 0V193H290V204a10 10 0 0 0 20 0V193H318V204a10 10 0 0 0 20 0V193H344V224H256Z" class="ac2"/></g>
<g data-p="sAgua"><circle cx="286" cy="219" r="3.6" class="hielo"/><circle cx="314" cy="219" r="3.6" class="hielo"/><path d="M268 232Q262 268 240 284M332 232Q340 262 364 270" fill="none" stroke="#2f7fb5" stroke-width="5"/></g>
${r(250, 224, 100, 12, 'ac', 2)}<path d="M282 236H318V268H282Z" class="ac2"/><circle cx="300" cy="272" r="8" class="cl"/></g>
<g data-p="sLeva"><g id="sLeva"><ellipse cx="300" cy="304" rx="17" ry="24" class="ac"/><circle cx="300" cy="304" r="4" class="cl"/></g></g>
<g data-p="sFrio sAgua"><g id="sFria">${r(384, 168, 70, 14, 'cl', 3)}<circle cx="402" cy="175" r="3.4" class="hielo"/><circle cx="419" cy="175" r="3.4" class="hielo"/><circle cx="436" cy="175" r="3.4" class="hielo"/></g>${r(384, 212, 70, 14, 'cl', 3)}<circle cx="402" cy="219" r="3.4" class="hielo"/><circle cx="419" cy="219" r="3.4" class="hielo"/><circle cx="436" cy="219" r="3.4" class="hielo"/></g>
<g data-p="sAvance"><g id="sFijaA">${r(486, 158, 18, 24, 'ac')}</g><g id="sFijaB">${r(486, 212, 18, 24, 'ac')}</g><g id="sCarro"><g id="sMovA">${r(520, 150, 24, 32, 'ac2')}</g><g id="sMovB">${r(520, 212, 24, 32, 'ac2')}</g></g><path d="M500 262H660" stroke="#a7b0b2" stroke-width="5"/></g>`;

const HATCH = '<pattern id="raya" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" class="raya"/></pattern>';
// Cada pareja son dos arandelas juntas. 1 = borde de afuera arriba; -1 = borde de afuera abajo.
const COLUMNA = { bien: [1, -1, 1, -1, 1, -1], mal: [1, -1, -1, 1, 1, -1], mide: [1, -1, 1, -1, 1, -1], arma: [1, -1, 1, -1, 1, -1], rota: [1, -1, 1, -1, 1, -1] };
function columna(tipo) {
  const o = COLUMNA[tipo], cono = 12, g = 5, x0 = 168; let y = 47, s = '';
  o.forEach((d, i) => {
    if (i && o[i - 1] !== d) y += cono + g; else if (i) y += g;
    const fallo = tipo === 'mal' && ((i && o[i - 1] === d) || o[i + 1] === d), rota = tipo === 'rota' && i === 2;
    const col = fallo || rota ? '#b3261a' : i % 2 ? '#6d797e' : '#363e41';
    const lado = (m) => [0, g / 2].map((k) => { const a = x0 + m * 64, b = x0 + m * 17, ya = y + k + (d > 0 ? 0 : cono), yb = y + k + (d > 0 ? cono : 0);
      return rota && m > 0 ? `<path d="M${b} ${yb}L${mezcla(b, a, .45)} ${mezcla(yb, ya, .45)}M${mezcla(b, a, .58)} ${mezcla(yb, ya, .58) + 5}L${a} ${ya + 7}" stroke="${col}" stroke-width="2.5"/>` : `<path d="M${a} ${ya}L${b} ${yb}" stroke="${col}" stroke-width="2.3"/>`; }).join('');
    s += `<g class="pareja" style="--i:${i}">${lado(-1)}${lado(1)}${tipo === 'bien' || tipo === 'arma' ? `<text x="92" y="${y + 11}" class="letraA" text-anchor="end">${i + 1}</text>` : ''}</g>`;
  });
  const fin = y + cono + g, base = 47 + 5 * (cono + g) + cono + g, mide = tipo === 'mide';
  const letrero = { bien: ['6 parejas', 'alternadas'], arma: ['6 parejas', 'alternadas'], mal: ['Estas no', 'alternan: queda', 'más bajo y duro'], rota: ['Una partida:', 'ese lado', 'aprieta menos'], mide: [] }[tipo];
  return `<defs>${HATCH}</defs><rect x="92" y="14" width="152" height="26" fill="url(#raya)"/><path d="M92 40H244" class="cota"/>
<rect x="160" y="40" width="16" height="190" class="cl"/><path d="M104 41H150V45H104zM186 41H232V45H186z" class="osc"/>${s}
<path d="M92 ${base}H150V${base + 26}H92zM186 ${base}H244V${base + 26}H186z" fill="url(#raya)" stroke="#555d5e" stroke-width="1"/>
${tipo === 'mal' ? `<path d="M252 ${fin}H262M252 ${base}H262M257 ${fin}V${base}" stroke="#b3261a" stroke-width="1.6"/>` : ''}
<rect x="149" y="${base + 27}" width="38" height="20" class="cl"/><rect x="149" y="${base + 48}" width="38" height="4" class="osc"/>
<g transform="translate(0 ${mide ? 7 : 4})"><rect x="150" y="${base + 52}" width="36" height="10" rx="2" fill="${mide ? '#f58a1f' : '#515c61'}"/><path d="M151 ${base + 63}h34v11l-6 7h-22l-6-7z" class="ac"/></g>
${mide ? `<path d="M188 ${base + 52}H254M188 ${base + 59}H254" class="cota"/><text x="258" y="${base + 52}" class="letraA"><tspan x="258" style="font-size:15px;font-weight:700">0,2 a 0,3 mm</tspan><tspan x="258" dy="15">en las 4 columnas</tspan></text><path d="M236 47H254M248 47V${base}M236 ${base}H254" class="cota"/><text x="258" y="92" class="letraA"><tspan x="258" style="font-size:15px;font-weight:700">18,2 mm</tspan><tspan x="258" dy="15">molde cerrado</tspan></text>`
    : `<text class="letraA" x="268" y="96">${letrero.map((l, i) => `<tspan x="268" dy="${i ? 16 : 0}"${tipo === 'mal' || tipo === 'rota' ? ' fill="#b3261a"' : ''}>${l}</tspan>`).join('')}</text>`}`;
}

// Sellado: 3 grupos de 4, con la tuerca arriba (pág. 319). Aquí el signo es el mismo de arriba.
const GRUPOS = { 's-bien': [1, -1, 1], 's-mide': [1, -1, 1], 's-mal': [1, 1, -1] };
function columnaSello(tipo) {
  const o = GRUPOS[tipo], cono = 13, g = 11, x0 = 168, mide = tipo === 's-mide', tope = 104; let y = tope, s = '';
  o.forEach((d, i) => { if (i) y += o[i - 1] !== d ? cono + g + 1 : g;
    const malo = tipo === 's-mal' && i < 2, col = malo ? '#b3261a' : i % 2 ? '#7b878c' : '#363e41';
    for (const m of [-1, 1]) for (let k = 0; k < 4; k++) { const yy = y + k * 3.2 + 1; s += `<path d="M${x0 + m * 64} ${yy + (d > 0 ? 0 : cono)}L${x0 + m * 17} ${yy + (d > 0 ? cono : 0)}" stroke="${col}" stroke-width="2"/>`; }
    if (!mide && !malo) s += `<text x="92" y="${y + 17}" class="letraA" text-anchor="end">4</text>`; });
  const fin = y + cono + g + 1, base = tope + 3 * (cono + g + 1), sube = mide ? 7 : 3;
  const txt = tipo === 's-mal' ? ['Dos grupos', 'para el mismo', 'lado: queda', 'bajo y duro'] : ['3 grupos de 4', 'alternados'];
  return `<defs>${HATCH}</defs><rect x="160" y="40" width="16" height="${base - 30}" class="cl"/>${s}
<path d="M92 62H150V${tope}H92zM186 62H244V${tope}H186z" fill="url(#raya)" stroke="#555d5e" stroke-width="1"/><rect x="149" y="57" width="38" height="4" class="osc"/>
<g transform="translate(0 ${-sube})"><rect x="150" y="47" width="36" height="10" rx="2" fill="${mide ? '#f58a1f' : '#515c61'}"/><path d="M151 46h34V33l-6-6h-22l-6 6z" class="ac"/></g>
<rect x="92" y="${base}" width="152" height="24" fill="url(#raya)"/><path d="M92 ${base}H244" class="cota"/>
${tipo === 's-mal' ? `<path d="M252 ${fin}H262M252 ${base}H262M257 ${fin}V${base}" stroke="#b3261a" stroke-width="1.6"/>` : ''}
${mide ? `<path d="M188 50H254M188 57H254M236 ${tope}H254M248 ${tope}V${base}M236 ${base}H254" class="cota"/><text x="258" y="52" class="letraA"><tspan x="258" style="font-size:15px;font-weight:700">0,2 a 0,3 mm</tspan><tspan x="258" dy="15">en las 4 columnas</tspan></text><text x="258" y="140" class="letraA"><tspan x="258" style="font-size:15px;font-weight:700">13,2 mm</tspan><tspan x="258" dy="15">sellado cerrado</tspan></text>`
    : `<text class="letraA" x="268" y="134">${txt.map((l, i) => `<tspan x="268" dy="${i ? 16 : 0}"${tipo === 's-mal' ? ' fill="#b3261a"' : ''}>${l}</tspan>`).join('')}</text>`}`;
}

export function crearDibujo(caja) {
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  caja.innerHTML = `<svg id="maq" role="img" aria-label="Esquema de frente: rollo a la derecha, túnel, molde y pinzas de avance a la izquierda" preserveAspectRatio="xMidYMid meet"><g id="escF" transform="translate(${ANCHO} 0) scale(-1 1)">${MAQUINA}
<path id="pvc" class="pvc"/><path id="pvcCal" class="pvcCal"/><g id="efecto"></g></g><g id="letras"><text x="622" y="160" class="letra">Rollo</text><text x="450" y="72" class="letra">Túnel</text><text x="345" y="54" class="letra">Molde</text><text x="145" y="96" class="letra">Pinzas</text></g><g id="escS" display="none">${SELLADO}<path id="sPvc" data-p="sPvc" class="pvc"/><g id="sCaps"></g><path id="sFoil" data-p="sFoil" class="foil"/><g id="sEfecto"></g><g id="sLetras"><text x="300" y="21" class="letra">Sellado</text><text x="419" y="150" class="letra">Frío</text><text x="552" y="140" class="letra">Pinzas</text><text x="566" y="72" class="letra">Aluminio</text></g></g></svg><svg id="col" viewBox="0 0 400 262" role="img" aria-label="Columna de arandelas cóncavas" hidden></svg>`;
  const $ = (q) => caja.querySelector(q), maq = $('#maq'), col = $('#col');
  let falla = '', vista = [...FOCOS.todo], meta = vista, t0 = quieto ? .47 : 0, antes = 0, paro = quieto, modo = 'maq', sello = false;
  const mueve = (q, x, y) => $(q).setAttribute('transform', `translate(${x} ${y})`);
  const azar = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };

  function pinta(t) {
    const ciclo = Math.floor(t), f = t - ciclo;
    // 0–.10 cierra · .14–.34 sopla · .50–.60 abre · .62–.90 avanza · .90–1 pinza se devuelve
    const cerrado = suave(0, .1, f) * (1 - suave(.5, .6, f)), sopla = suave(.14, .32, f), avance = suave(.63, .88, f), dx = avance * P;
    const tarde = falla === 'estira' ? 1 - suave(.58, .72, f) : 0, pegado = falla === 'pega' ? suave(.5, .6, f) * (1 - suave(.66, .8, f)) : 0;
    const tunel = Math.max(suave(0, .1, f) * (1 - suave(.5, .6, f)), f > .4 ? tarde : 0);
    mueve('#tArriba', 0, tunel * 13); mueve('#tAbajo', 0, -tunel * 13);
    const golpe = falla === 'ruido' && !paro ? Math.sin(t * 190) * 1.6 * (f < .2 || (f > .5 && f < .62) ? 1 : .15) : 0;
    const mesa = (1 - cerrado) * 14; mueve('#mesa', golpe, mesa);
    mueve('#pre', 0, -suave(.1, .16, f) * (1 - suave(.3, .4, f)) * 10);
    $('#leva').setAttribute('transform', `rotate(${90 * (1 - cerrado)} 345 282) `);
    const gira = (ciclo + avance) * 95; $('#giro').setAttribute('transform', `rotate(${gira} 62 218)`);
    const pend = Math.sin(avance * Math.PI) * -16; $('#pendulo').setAttribute('transform', `rotate(${pend * .5} 132 262)`);
    // La pinza que camina agarra durante el avance; la fija sostiene el resto.
    const regreso = suave(.9, 1, f), agarra = suave(.56, .62, f) * (1 - suave(.88, .9, f)), fija = 1 - agarra;
    mueve('#fijaA', 0, fija * 3); mueve('#fijaB', 0, -fija * 3 + (1 - fija) * 3);
    mueve('#carro', f > .9 ? P * (1 - regreso) : dx, 0); mueve('#movA', 0, agarra * 4 - (1 - agarra) * 4); mueve('#movB', 0, -agarra * 4 + (1 - agarra) * 4);

    // PVC: del rollo al péndulo, al rodillo y derecho; los alvéolos salen hacia arriba.
    const px = 132 + pend * .42, alto = (g, i) => {
      const b = 17;
      if (falla === 'todos') return b * .42; if (falla === 'mismo') return i === 1 ? b * .3 : b;
      if (falla === 'azar') return azar((ciclo - g) * 3 + i) > .62 ? b * .32 : b; if (falla === 'fuga') return b * .55; return b; };
    let d = `M88 184 Q${px - 24} 262 ${px - 9} 214 A10 10 0 0 1 ${px + 9} 210 L152 ${Y + 8} Q154 ${Y} 162 ${Y}`, x = 162;
    const corrido = falla === 'estira' ? Math.sin(t * 9) * 1.5 + 5 : 0;
    const sobre = (a, b, h) => { d += ` Q${(a + b) / 2} ${Y - h * 2} ${b} ${Y}`; };
    if (pegado) { d += ` L184 ${Y}`; sobre(184, 296, 13 * pegado); x = 296; }
    if (falla === 'estira') { d += ` L292 ${Y} Q303 ${Y + 14 * (.35 + avance * .65)} 313 ${Y}`; x = 313; }
    if (falla === 'pliegue') { d += ` L298 ${Y} L301 ${Y - 11} L305 ${Y + 2}`; x = 305; }
    const roto = falla === 'parte' ? avance * 20 : 0;
    if (falla === 'parte') { d += ` L${299} ${Y} L303 ${Y + 5} M${305 + roto} ${Y - 4} L${309 + roto} ${Y}`; x = 309 + roto; }
    for (let g = 0; g < 5; g++) { const cx = MOLDE + g * P + dx;
      for (let i = 0; i < 3; i++) { const c = cx + (i - 1) * 22 + (g ? corrido * g : 0), h = alto(g, i) * (g ? 1 : sopla); if (c - 8 > 700 || c - 8 < x) continue;
        if (h > .5) d += ` L${c - 8} ${Y} C${c - 8} ${Y - h * 1.25} ${c + 8} ${Y - h * 1.25} ${c + 8} ${Y}`; } }
    const tira = falla === 'pegaMolde' ? suave(.5, .6, f) * (1 - suave(.64, .78, f)) : 0;
    d += ` L700 ${Y}`; $('#pvc').setAttribute('d', d);
    $('#pvc').setAttribute('transform', tira ? `translate(0 ${-tira * 2})` : '');
    // Trozo caliente: se calienta en el túnel y camina al molde.
    const cal = suave(.06, .4, f), h0 = 184 + dx; let c = '';
    if (!['pega', 'pliegue', 'parte', 'estira'].includes(falla)) { c = `M${h0} ${Y}H${h0 + 112}`; if (sopla < 1) c += `M308 ${Y}H382`; }
    $('#pvcCal').setAttribute('d', c); $('#pvcCal').style.opacity = f < .62 && sopla >= 1 ? cal : f < .32 ? Math.max(1 - sopla, .0) : 1;

    let e = '';
    if (sopla > 0 && f < .46) for (const a of [323, 345, 367]) { const k = (t * 14) % 1; e += `<path class="aire" d="M${a} ${163 - k * 5}v-7" opacity="${falla === 'todos' ? .35 : .9}"/>`; }
    if (falla === 'fuga' && f > .12 && f < .5) for (const k of [0, .5]) { const s = ((t * 9 + k) % 1) * 18; e += `<path class="escape" d="M${304 - s} ${Y - 3 - s * .3}h-9M${304 - s} ${Y + 5 + s * .3}h-9M${386 + s} ${Y - 3 - s * .3}h9M${386 + s} ${Y + 5 + s * .3}h9"/>`; }
    if (falla === 'agua') for (const k of [0, .33, .66]) { const s = (t * 2.5 + k) % 1; e += `<path class="gota" opacity="${1 - s * .6}" d="M392 ${112 + s * s * 150}q5 8 0 11q-5-3 0-11z"/>`; }
    if (falla === 'ruido') for (const k of [0, 1, 2]) { const s = f < .25 ? f * 4 : f > .5 && f < .75 ? (f - .5) * 4 : 1; e += `<path class="escape" fill="none" opacity="${1 - s}" d="M${394 + k * 9} ${196 - k * 6}q${7 + k * 2} ${14 + k * 6} 0 ${28 + k * 12}"/>`; }
    $('#efecto').innerHTML = e;
  }
  function pintaSello(t) {
    const ciclo = Math.floor(t), f = t - ciclo;
    const cerrado = suave(0, .1, f) * (1 - suave(.46, .56, f)), avance = suave(.63, .88, f), dx = avance * P, sube = (1 - cerrado) * 16;
    const golpe = falla === 'sRuido' && !paro ? Math.sin(t * 190) * 1.6 * (f < .2 || (f > .46 && f < .6) ? 1 : .15) : 0;
    mueve('#sMesa', golpe, sube); mueve('#sFria', 0, cerrado * 4);
    $('#sCabeza').setAttribute('transform', falla === 'floja' ? `rotate(${2.6 + (paro ? 0 : Math.sin(t * 40) * .5)} 260 150)` : '');
    $('#sLeva').setAttribute('transform', `rotate(${90 * (1 - cerrado)} 300 304)`);
    $('#sGiro').setAttribute('transform', `rotate(${(ciclo + avance) * -110} 470 66)`);
    const agarra = suave(.56, .62, f) * (1 - suave(.88, .9, f)), fija = 1 - agarra;
    mueve('#sFijaA', 0, fija * 4); mueve('#sFijaB', 0, -fija * 4 + 4); mueve('#sCarro', f > .9 ? P * (1 - suave(.9, 1, f)) : dx, 0); mueve('#sMovA', 0, agarra * 5); mueve('#sMovB', 0, (1 - agarra) * 5);
    // Alvéolos boca arriba, cada uno con su cápsula; el aluminio entra por el rodillo y los tapa.
    const pega = falla === 'sPega' ? suave(.46, .56, f) * (1 - suave(.68, .8, f)) : 0;
    let d = `M0 ${YS}`, caps = '', marcas = '', e = '';
    for (let g = -4; g < 5; g++) for (let i = -1; i < 2; i++) { const x = SELLO + g * P + dx + i * 28, baja = pega && g === 0 ? pega * 7 : 0; if (x < 12 || x > 700) continue;
      d += ` L${x - 9} ${YS + baja * .4} C${x - 9} ${YS + 22 + baja} ${x + 9} ${YS + 22 + baja} ${x + 9} ${YS + baja * .4}`;
      caps += `<ellipse cx="${x}" cy="${YS + 8 + baja * .8}" rx="6" ry="4.4" class="capsula"/>`;
      const listo = g > 0 || (g === 0 && f > .3);
      if (listo) { marcas += `M${x - 15} ${YS - 3}v3M${x - 12} ${YS - 3}v3M${x + 12} ${YS - 3}v3M${x + 15} ${YS - 3}v3`;
        if (falla === 'filtra' || (falla === 'floja' && i === 1)) e += `<path class="escape" d="M${x + 8} ${YS - 6}l4-8M${x + 2} ${YS - 7}v-8"/>`;
        if (falla === 'perfora' && i === 0) e += `<path d="M${x - 5} ${YS - 3}h10" stroke="#eceeea" stroke-width="5"/><path d="M${x - 6} ${YS - 3}l3-6M${x + 6} ${YS - 3}l-3-6" stroke="#b3261a" stroke-width="2.5"/>`; } }
    $('#sPvc').setAttribute('d', d + ` L700 ${YS}`); $('#sCaps').innerHTML = caps;
    let foil = `M470 30H196A8 8 0 0 0 188 38V176A10 10 0 0 0 196 ${YS - 3}`;
    if (falla === 'arruga') { for (let x = 196; x < 700; x += 45) { const q = x + (dx % 45); foil += ` L${q + 14} ${YS - 3} l4 -9 l4 9`; } }
    $('#sFoil').setAttribute('d', foil + ` L700 ${YS - 3}`);
    e += `<path d="${marcas || 'M0 0'}" stroke="#4d5659" stroke-width="1.3"/>`;
    if (falla === 'calor') for (const x of [272, 300, 328]) { const k = (t * 5) % 1; e += `<path class="escape" fill="none" opacity="${1 - k}" d="M${x} ${140 - k * 16}q5-6 0-12t0-12"/>`; }
    if (falla === 'sRuido') for (const k of [0, 1, 2]) { const q = f < .25 ? f * 4 : f > .46 && f < .7 ? (f - .46) * 4 : 1; e += `<path class="escape" fill="none" opacity="${1 - q}" d="M${360 + k * 9} ${290 - k * 6}q${7 + k * 2} ${14 + k * 6} 0 ${28 + k * 12}"/>`; }
    $('#sEfecto').innerHTML = e;
  }
  const dibuja = (t) => (sello ? pintaSello : pinta)(t);
  const letras = () => { const w = maq.clientWidth || 400; $('#letras').style.opacity = meta === FOCOS.todo && w / 690 > .4 ? 1 : 0; $('#sLetras').style.opacity = meta === FOCOS.sTodo && w / 690 > .4 ? 1 : 0; };
  function cuadro(ms) {
    requestAnimationFrame(cuadro); if (document.hidden || modo !== 'maq') { antes = ms; return; }
    const dt = Math.min(60, ms - antes); antes = ms; if (!paro) t0 += dt / GIRO;
    const k = quieto ? 1 : 1 - Math.pow(.004, dt / 1000); let d = 0;
    vista = vista.map((v, i) => { d += Math.abs(meta[i] - v); return mezcla(v, meta[i], k); });
    if (paro && d < .05) return; maq.setAttribute('viewBox', vista.map((v) => v.toFixed(2)).join(' ')); dibuja(t0);
  }
  pinta(t0); requestAnimationFrame(cuadro);
  return {
    muestra(p) {
      caja.parentNode.classList.toggle('columna', !!p.arandelas);
      if (p.arandelas) { modo = 'col'; col.innerHTML = p.arandelas[1] === '-' ? columnaSello(p.arandelas) : columna(p.arandelas); col.setAttribute('viewBox', p.elige ? '0 0 400 310' : '0 0 400 262'); }
      else { modo = 'maq'; meta = FOCOS[p.foco || 'todo']; falla = p.falla || ''; const s = /^s[A-Z]|^sello/.test(p.foco || ''); if (quieto || s !== sello) vista = [...meta]; sello = s; $('#escF').setAttribute('display', s ? 'none' : ''); $('#letras').setAttribute('display', s ? 'none' : ''); $('#escS').setAttribute('display', s ? '' : 'none'); letras(); dibuja(t0); maq.setAttribute('viewBox', vista.join(' ')); }
      maq.toggleAttribute('hidden', modo !== 'maq'); col.toggleAttribute('hidden', modo !== 'col');
      maq.querySelectorAll('[data-p]').forEach((g) => g.classList.toggle('mira', !!p.pieza && g.dataset.p.split(' ').includes(p.pieza)));
    },
    para(v) { paro = v; }, parado: () => paro
  };
}
