// Набор иконок Qadam: 24×24, обводка 2px currentColor, охристая заливка-акцент как у знака.
// Вставляется один раз в документ как SVG-спрайт, используется через ic('имя').
const A = 'fill="#F2B33D"'; // акцент
const I = {
  route: `<circle cx="6" cy="18" r="2.6" ${A}/><circle cx="18" cy="6" r="2.6"/><path d="M8.6 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.4"/>`,
  passport: `<rect x="5" y="2.5" width="14" height="19" rx="2.2"/><circle cx="12" cy="10" r="3.2" ${A}/><path d="M9 17h6"/>`,
  shop: `<path d="M4.5 11v9.5h15V11"/><path d="M3 9.5 4.5 4h15L21 9.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" ${A}/><path d="M10 20.5V15h4v5.5"/>`,
  unlock: `<rect x="4.5" y="11" width="15" height="10" rx="2.2" ${A}/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/><path d="M12 15v2"/>`,
  signal: `<path d="M5 20v-3M10 20v-7M15 20V9"/><path d="M20 20V5" stroke-opacity=".35"/>`,
  shield: `<path d="M12 2.8 19.5 6v5.8c0 4.9-3.3 8-7.5 9.4-4.2-1.4-7.5-4.5-7.5-9.4V6Z" ${A}/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>`,
  hourglass: `<path d="M6.5 3h11M6.5 21h11"/><path d="M8 3c0 4.5 8 5 8 9s-8 4.5-8 9h8c0-4.5-8-5-8-9s8-4.5 8-9" /><path d="M9.5 19.5h5l-2.5-3Z" ${A}/>`,
  home: `<path d="M3.5 11 12 3.8l8.5 7.2v9.5h-17Z"/><rect x="9.8" y="14" width="4.4" height="6.5" ${A}/>`,
  users: `<circle cx="9" cy="8" r="3.2" ${A}/><path d="M2.8 20.5c0-3.6 2.8-6.3 6.2-6.3s6.2 2.7 6.2 6.3"/><circle cx="17.2" cy="9" r="2.5"/><path d="M16 14.4c3.1-.3 5.3 2 5.3 5.2"/>`,
  any: `<path d="M3 7h3.5l10 10H21M3 17h3.5l3-3M14 10l2.5-3H21"/><path d="m18.5 4.5 2.5 2.5-2.5 2.5M18.5 14.5l2.5 2.5-2.5 2.5"/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  plus: `<circle cx="12" cy="12" r="9" ${A}/><path d="M12 8v8M8 12h8"/>`,
  scale: `<path d="M12 4v16M7.5 20.5h9M4.5 7.5h15"/><path d="m4.5 7.5-3 6.2a3 3 0 0 0 6 0Z" ${A}/><path d="m19.5 7.5-3 6.2a3 3 0 0 0 6 0Z" ${A}/>`,
  share: `<circle cx="18" cy="5" r="2.6" ${A}/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.7 7.4-4.4M8.3 13.3l7.4 4.4"/>`,
  chat: `<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.3 3.2Z"/><path d="M9 9.5c.3 2.6 2.2 4.6 5 5l1.2-1.3-1.8-1-1 .8a3.5 3.5 0 0 1-2-2l.8-1-1-1.8Z" fill="currentColor" stroke="none"/>`,
  pin: `<path d="M12 21.5s-7-6.2-7-11.3a7 7 0 0 1 14 0c0 5.1-7 11.3-7 11.3Z"/><circle cx="12" cy="10" r="2.7" ${A}/>`,
  cap: `<path d="M2 9 12 4l10 5-10 5Z" ${A}/><path d="M6 11.2V16c3.3 2.6 8.7 2.6 12 0v-4.8M22 9v5"/>`,
  refresh: `<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/>`,
  chart: `<path d="M4 3.5v17h16.5"/><path d="M8.5 16v-4M13 16V8M17.5 16v-6"/>`,
  warn: `<path d="M12 3 22 20.5H2Z" ${A}/><path d="M12 9.5v5M12 17.6v.2"/>`,
  star: `<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z" ${A}/>`,
  // направления
  it: `<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="m9.5 8.3-2.2 2 2.2 2M14.5 8.3l2.2 2-2.2 2"/><path d="M2 20h20" /><path d="M8 20h8v-3.5H8Z" ${A}/>`,
  design: `<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.2-1-1.5-1-2.6 0-1 .9-1.5 2-1.5h2.2A3.8 3.8 0 0 0 21 11.2C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11.5" r="1.6" ${A}/><circle cx="10.5" cy="7.3" r="1.6" ${A}/><circle cx="15.5" cy="7.6" r="1.6" ${A}/>`,
  med: `<path d="M12 20.5s-8.5-4.6-8.5-11A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.9c0 6.4-8.5 11-8.5 11Z" ${A}/><path d="M6.5 12h3l1.4-2.5 2.2 5 1.4-2.5h3"/>`,
  energy: `<path d="M13.5 2 4.5 13.5h7l-1 8.5 9-11.5h-7Z" ${A}/>`,
  service: `<path d="M4 8.5h13v4.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" ${A}/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8.5 2.5v3M12.5 2.5v3M3 21h15"/>`,
  edu: `<path d="M4 19.5V5a2 2 0 0 1 2-2h14v14.5H6a2 2 0 0 0-2 2Zm0 0A2 2 0 0 0 6 21.5h14"/><path d="M9 3v8l2.5-1.6L14 11V3" ${A}/>`,
  eco: `<path d="M4.5 19.5C4.5 10 10.5 4.5 20 4.5c0 9.5-5.5 15.5-15 15Z" ${A}/><path d="M4.5 19.5c3.2-4.3 6.4-7.3 10.5-9.5"/>`,
  // квиз
  film: `<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5.5 3-5.5 3Z" ${A}/>`,
  help: `<path d="M3 21v-6h4l4.5 1.8h3a1.6 1.6 0 0 1 0 3.2H11"/><path d="m14.5 20 5-2a1.6 1.6 0 0 1 1.8 2.6L16 22H7"/><path d="M15.5 3.6a2.6 2.6 0 0 1 4 3.4l-4 3.8-4-3.8a2.6 2.6 0 0 1 4-3.4Z" ${A}/>`,
  wrench: `<path d="M15 3.5a5 5 0 0 0-4.6 6.9L3.5 17.3V20.5h3.2l6.9-6.9A5 5 0 0 0 20.5 9l-3.2 1.2-2.5-2.5L16 4.5a5 5 0 0 0-1-1Z" ${A}/>`,
  talk: `<path d="M3.5 4.5h17v11.5h-11l-6 4.5Z" ${A}/><path d="M8 9h8M8 12h5"/>`,
  phones: `<path d="M4 16v-4a8 8 0 0 1 16 0v4"/><rect x="2.8" y="14" width="4.4" height="7" rx="1.6" ${A}/><rect x="16.8" y="14" width="4.4" height="7" rx="1.6" ${A}/>`,
  building: `<rect x="5" y="2.5" width="14" height="19" rx="1"/><path d="M9 6.5h2M13 6.5h2M9 10.5h2M13 10.5h2M9 14.5h2M13 14.5h2"/><path d="M10.5 21.5V18h3v3.5" ${A}/>`,
  bulb: `<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.2 6.2 0 0 0-3.7 11.2c.7.5 1.2 1.3 1.2 2.3h5c0-1 .5-1.8 1.2-2.3A6.2 6.2 0 0 0 12 2.5Z" ${A}/>`,
};

export function mountIcons() {
  const g = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const sprite = Object.entries(I).map(([n, d]) => `<symbol id="i-${n}" viewBox="0 0 24 24"><g ${g}>${d}</g></symbol>`).join('');
  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${sprite}</svg>`;
  document.body.prepend(box);
}
export const ic = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const ICON_NAMES = Object.keys(I);
