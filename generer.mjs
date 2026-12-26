// Génère la bannière (claire et sombre) et les quatre lunes. Lancer : node generer.mjs
import { writeFileSync } from 'node:fs';
const W = 1200, H = 420, CX = 600, CY = 268, R = 56;
// Amplitudes resserrées ; périodes dans le vrai rapport Io, Europe, Ganymède, Callisto (1,77 / 3,55 / 7,15 / 16,69 jours).
const lunes = [
  { n: 'I',   a: 125, j: 1.77,  r: 9,  c: '#e6c04a', dy: -84,  phase: .82 },
  { n: 'II',  a: 200, j: 3.55,  r: 8,  c: '#dfe4e6', dy: 84,   phase: .10 },
  { n: 'III', a: 320, j: 7.15,  r: 13, c: '#a8937c', dy: -108, phase: .33 },
  { n: 'IV',  a: 520, j: 16.69, r: 12, c: '#74809a', dy: 108,  phase: .44 },
];
const S = 5; // secondes par jour
const themes = {
  sombre: { fond: '#0f1729', encre: '#ece4d2', etoile: '#ece4d2', ligne: .28 },
  clair:  { fond: '#e6ebf2', encre: '#1b2843', etoile: '#1b2843', ligne: .3 },
};
let g = 1609; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
const etoiles = [];
while (etoiles.length < 46) {
  const x = 24 + alea() * (W - 48), y = 22 + alea() * (H - 44), r = .8 + alea() * 1.5;
  if (x < 590 && y < 150) continue;
  if (Math.abs(y - CY) < 28) continue;
  etoiles.push([x.toFixed(0), y.toFixed(0), r.toFixed(1)]);
}
const bande = (y, h, c, o = 1) => `<path d="M${CX-R} ${CY+y} q14 -3 28 0 t28 0 t28 0 t28 0 v${h} q-14 3 -28 0 t-28 0 t-28 0 t-28 0z" fill="${c}" opacity="${o}"/>`;
const x0 = l => { const t = l.phase * 2; const u = t < 1 ? t : 2 - t; return (-Math.cos(Math.PI * u) * l.a).toFixed(1); };
for (const [nom, t] of Object.entries(themes)) {
  const css = lunes.map((l, i) => {
    const T = l.j * S, d = -(l.phase * T).toFixed(2);
    return `@keyframes o${i}{from{transform:translateX(${-l.a}px)}to{transform:translateX(${l.a}px)}}
.o${i}{transform:translateX(${x0(l)}px);animation:o${i} ${(T/2).toFixed(3)}s cubic-bezier(.364,0,.636,1) ${d}s infinite alternate}
.d${i}{opacity:0;animation:devant ${T.toFixed(3)}s step-end ${d}s infinite}`;
  }).join('\n');
  const corps = l => `<circle r="${l.r}" fill="${l.c}" stroke="${t.encre}" stroke-width="1.5"/>`;
  writeFileSync(new URL(`assets/jupiter-${nom}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="HRCallileo. Jupiter et ses quatre lunes, numérotées de I à IV.">
<style>
@keyframes devant{0%{opacity:1}50%{opacity:0}}
${css}
text{font-family:"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;fill:${t.encre}}
@media (prefers-reduced-motion:reduce){[class]{animation:none!important}}
</style>
<defs>
<clipPath id="j"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>
<radialGradient id="o" cx=".36" cy=".32" r=".78"><stop offset=".45" stop-color="#2a1420" stop-opacity="0"/><stop offset="1" stop-color="#2a1420" stop-opacity=".62"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" rx="14" fill="${t.fond}"/>
<g fill="${t.etoile}" opacity=".55">${etoiles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
<text x="56" y="102" font-size="92" letter-spacing="-1.5">HRCallileo</text>
<path d="M56 ${CY}H${W - 56}" stroke="${t.encre}" stroke-opacity="${t.ligne}" stroke-dasharray="2 9" stroke-linecap="round" stroke-width="2"/>
${lunes.map((l, i) => { const s = Math.sign(l.dy); return `<g transform="translate(${CX} ${CY})"><g class="o${i}"><path d="M0 ${s * (l.r + 6)}V${l.dy - s * 6}" stroke="${t.encre}" stroke-opacity=".5" stroke-width="1.5"/>${corps(l)}<text y="${l.dy + (s < 0 ? -10 : 24)}" font-size="34" text-anchor="middle">${l.n}</text></g></g>`; }).join('\n')}
<g clip-path="url(#j)"><circle cx="${CX}" cy="${CY}" r="${R}" fill="#efd6ae"/>
${bande(-50, 12, '#b98a68', .75)}${bande(-27, 15, '#b0633f')}${bande(-7, 6, '#dcae78', .8)}${bande(9, 16, '#bd7549')}${bande(33, 7, '#cf9c6d', .8)}${bande(45, 14, '#a57c62', .8)}
<ellipse cx="${CX + 20}" cy="${CY + 25}" rx="13" ry="7.5" fill="#c4452d" stroke="#f3dfc0" stroke-width="2"/>
<circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#o)"/></g>
<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="${t.encre}" stroke-width="1.5"/>
${lunes.map((l, i) => `<g transform="translate(${CX} ${CY})"><g class="d${i}"><g class="o${i}">${corps(l)}</g></g></g>`).join('\n')}
</svg>
`);
}
const relief = [
  '<circle cx="13" cy="14" r="3" fill="#c2571f"/><circle cx="25" cy="24" r="4" fill="#d98a2b"/><circle cx="24" cy="11" r="2" fill="#8c4a1c"/>',
  '<path d="M4 15C14 12 22 19 36 14M7 28C16 20 24 27 33 9M12 6C16 16 13 26 20 36" fill="none" stroke="#a8684a" stroke-width="1.6"/>',
  '<path d="M3 17C10 9 18 13 21 20S12 33 7 30Z" fill="#75614e"/><circle cx="28" cy="13" r="3" fill="#e4d9c8"/><circle cx="27" cy="29" r="2" fill="#e4d9c8"/>',
  '<circle cx="14" cy="14" r="5" fill="#a9b3c6"/><circle cx="14" cy="14" r="2.4" fill="#eef1f6"/><circle cx="27" cy="25" r="2.6" fill="#a9b3c6"/><circle cx="14" cy="29" r="1.8" fill="#dbe1ec"/><circle cx="29" cy="13" r="1.5" fill="#dbe1ec"/>',
];
lunes.forEach((l, i) => writeFileSync(new URL(`assets/lune-${i + 1}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" role="img" aria-label="Lune ${l.n}"><clipPath id="c"><circle cx="20" cy="20" r="17"/></clipPath><circle cx="20" cy="20" r="17" fill="${l.c}"/><g clip-path="url(#c)">${relief[i]}</g><circle cx="20" cy="20" r="17" fill="none" stroke="#6b7690" stroke-width="1.5"/></svg>\n`));
