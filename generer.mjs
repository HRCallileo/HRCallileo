// Génère la bannière (claire et sombre) et les quatre lunes. Lancer : node generer.mjs
// Si la photo de profil change, remplacer assets/avatar.png, ajuster CADRE, puis relancer.
import { readFileSync, writeFileSync } from 'node:fs';
const W = 1200, H = 420, CX = 600, CY = 210;
const CADRE = { x: 70, y: 58, l: 322, h: 336 }; // partie utile de l'avatar, dont les bords sont vides
const avatar = readFileSync(new URL('assets/avatar.png', import.meta.url)).toString('base64');
// Amplitudes resserrées ; périodes dans le vrai rapport Io, Europe, Ganymède, Callisto (1,77 / 3,55 / 7,15 / 16,69 jours).
const lunes = [
  { n: 'I',   a: 230, j: 1.77,  r: 11, c: '#00d5e0', dy: -84,  phase: .94 },
  { n: 'II',  a: 315, j: 3.55,  r: 11, c: '#019de7', dy: 84,   phase: .42 },
  { n: 'III', a: 420, j: 7.15,  r: 15, c: '#8b8da3', dy: -108, phase: .43 },
  { n: 'IV',  a: 530, j: 16.69, r: 14, c: '#ff005a', dy: 108,  phase: .07 },
];
const S = 5; // secondes par jour
const themes = {
  sombre: { fond: '#0b0a36', encre: '#e8e8ec', ligne: .3 },
  claire: { fond: '#eef0f8', encre: '#0b0a36', ligne: .3 },
};
let g = 1609; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
const etoiles = [];
while (etoiles.length < 46) {
  const x = 24 + alea() * (W - 48), y = 22 + alea() * (H - 44), r = .8 + alea() * 1.5;
  if (Math.abs(x - CX) < 175 || Math.abs(y - CY) < 28) continue;
  etoiles.push([x.toFixed(0), y.toFixed(0), r.toFixed(1)]);
}
const x0 = l => { const t = l.phase * 2; const u = t < 1 ? t : 2 - t; return (-Math.cos(Math.PI * u) * l.a).toFixed(1); };
for (const [nom, t] of Object.entries(themes)) {
  const css = lunes.map((l, i) => {
    const T = l.j * S, d = -(l.phase * T).toFixed(2);
    return `@keyframes o${i}{from{transform:translateX(${-l.a}px)}to{transform:translateX(${l.a}px)}}
.o${i}{transform:translateX(${x0(l)}px);animation:o${i} ${(T/2).toFixed(3)}s cubic-bezier(.364,0,.636,1) ${d}s infinite alternate}
.d${i}{opacity:0;animation:devant ${T.toFixed(3)}s step-end ${d}s infinite}`;
  }).join('\n');
  const corps = l => `<circle r="${l.r}" fill="${l.c}" stroke="${t.encre}" stroke-width="1.5"/>`;
  writeFileSync(new URL(`assets/banniere-${nom}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="L'emblème de HRCallileo, entouré de quatre lunes numérotées de I à IV.">
<style>
@keyframes devant{0%{opacity:1}50%{opacity:0}}
${css}
text{font-family:"Segoe UI",system-ui,-apple-system,Helvetica,Arial,sans-serif;font-weight:600;fill:${t.encre}}
@media (prefers-reduced-motion:reduce){[class]{animation:none!important}}
</style>
<rect width="${W}" height="${H}" rx="14" fill="${t.fond}"/>
<g fill="${t.encre}" opacity=".5">${etoiles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
<path d="M56 ${CY}H${W - 56}" stroke="${t.encre}" stroke-opacity="${t.ligne}" stroke-dasharray="2 9" stroke-linecap="round" stroke-width="2"/>
${lunes.map((l, i) => { const s = Math.sign(l.dy); return `<g transform="translate(${CX} ${CY})"><g class="o${i}"><path d="M0 ${s * (l.r + 6)}V${l.dy - s * 6}" stroke="${t.encre}" stroke-opacity=".5" stroke-width="1.5"/>${corps(l)}<text y="${l.dy + (s < 0 ? -10 : 26)}" font-size="28" text-anchor="middle">${l.n}</text></g></g>`; }).join('\n')}
<svg x="${CX - CADRE.l / 2}" y="${CY - CADRE.h / 2}" width="${CADRE.l}" height="${CADRE.h}" viewBox="${CADRE.x} ${CADRE.y} ${CADRE.l} ${CADRE.h}"><image width="460" height="460" href="data:image/png;base64,${avatar}"/></svg>
${lunes.map((l, i) => `<g transform="translate(${CX} ${CY})"><g class="d${i}"><g class="o${i}">${corps(l)}</g></g></g>`).join('\n')}
</svg>
`);
}
const relief = [
  '<circle cx="13" cy="14" r="3" fill="#096882"/><circle cx="25" cy="24" r="4" fill="#0aa5b5"/><circle cx="24" cy="11" r="2" fill="#096882"/>',
  '<path d="M4 15C14 12 22 19 36 14M7 28C16 20 24 27 33 9M12 6C16 16 13 26 20 36" fill="none" stroke="#0b4f8f" stroke-width="1.6"/>',
  '<path d="M3 17C10 9 18 13 21 20S12 33 7 30Z" fill="#5d6470"/><circle cx="28" cy="13" r="3" fill="#e8e8ec"/><circle cx="27" cy="29" r="2" fill="#e8e8ec"/>',
  '<circle cx="14" cy="14" r="5" fill="#b8004a"/><circle cx="14" cy="14" r="2.4" fill="#ff8fb5"/><circle cx="27" cy="25" r="2.6" fill="#b8004a"/><circle cx="14" cy="29" r="1.8" fill="#ff8fb5"/><circle cx="29" cy="13" r="1.5" fill="#ff8fb5"/>',
];
lunes.forEach((l, i) => writeFileSync(new URL(`assets/lune-${i + 1}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" role="img" aria-label="Lune ${l.n}"><clipPath id="c"><circle cx="20" cy="20" r="17"/></clipPath><circle cx="20" cy="20" r="17" fill="${l.c}"/><g clip-path="url(#c)">${relief[i]}</g><circle cx="20" cy="20" r="17" fill="none" stroke="#6b7690" stroke-width="1.5"/></svg>\n`));
