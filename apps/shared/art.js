const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const tree = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">
<ellipse cy="2" rx="13" ry="5" fill="#99afa2" opacity=".4" stroke="none"/>
<path d="M0 0v-23" stroke="#775942" stroke-width="3"/>
<path d="M-11-22Q-9-44 0-45Q9-46 12-22C14-4-14-4-11-22" fill="#529c68"/>
<path d="M-10-24Q-7-44 0-44L4-42Q8-17-9-16" fill="#a4d371" stroke="none"/>
<path d="M0-9v-15m0 9-4-5" fill="none"/></g>`
export function building(id) {
  const kitchen = id === 'sprig',
    loft = id === 'foundry',
    hub = id === 'pactway'
  const front = loft ? '#da8764' : kitchen ? '#ffe7ac' : '#fbdec0',
    wall = loft ? '#af5744' : kitchen ? '#e7ad70' : '#d7a27c'
  const h = kitchen ? 44 : 62
  return `<svg viewBox="0 0 200 160" aria-hidden="true" class="art"><g stroke="#354f46" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">
 <path d="M12 114L91 74 191 113 119 154 17 129Z" stroke="none" fill="#a8c9af" opacity=".42"/>
 <path d="M12 112v6l104 32 72-36v-6" fill="#9ebda2"/>
 <path d="M12 112l73-36 103 32-72 36Z" fill="#e3ebd9"/>
 <path d="M27 110l89 27 61-30-90-26Z" fill="#f9f7e4" stroke="#aec1a3"/>
 ${tree(163, 100, 0.9)}
 ${
   hub
     ? `<path d="M45 95v12l63 20 48-24V90" fill="#2b7b61"/><path d="M45 95l64 20 47-25-64-20Z" fill="#92cea1"/>
 <path d="M50 75v18l58 18 43-22V70" fill="#19674f"/><path d="M50 75l58 18 43-23-59-17Z" fill="#c4f998"/>
 <path d="M50 54v15l58 18 43-22V49" fill="#237059"/><path d="M50 54l58 18 43-23-59-18Z" fill="#368866"/>
 <path d="M78 57 77 49 96 40 123 48 102 58 90 54M122 49v7l-20 9-13-4v-4" fill="none" stroke="#dcff9c" stroke-width="4"/>
 ${repeat(3, (i) => `<circle r="2" cx="${60 + 7 * i}" cy="${65 + i * 2}" fill="#caff89" stroke="none"/>`)}
 `
     : `
 <g transform="translate(45 105) skewY(17)">
 <path d="M0 0V-${h}H75V0Z" fill="${front}"/>
 ${repeat(
   3,
   (
     i,
   ) => `<g transform="translate(${7 + i * 23} -3)"><path d="M0 0v-23a8 8 0 0 1 16 0V0Z" fill="#426463"/>
 <path d="M2-19v-5q6-12 12 0v5" fill="#9dc8c2" stroke="none"/>
 <path d="M8 0v-29M0-18h16" stroke="#fee4ba" />
 ${i === 1 ? '' : '<rect x="-1" y="-7" width="18" height="6" fill="#668f54"/>'}</g>`,
 )}
 ${
   kitchen
     ? `<path d="M3-36h69v6H3Z" fill="#fefce5"/>
 ${repeat(9, (i) => `<path d="M${3 + i * 7.6}-34l-9 10v3q4 4 7.6 0v-3l9-10Z" fill="${i % 2 ? '#fff7d9' : '#3f9964'}" stroke-width=".8"/>`)}`
     : repeat(
         5,
         (i) =>
           `<path d="M${6 + i * 14}-39v-14h9v14Z" fill="#669297"/><path d="M${7 + i * 14}-48h7" stroke="#fee6c4"/>`,
       )
 }
 </g>
 <g transform="translate(120 128) skewY(-27)">
 <path d="M0 0V-${h}H40V0Z" fill="${wall}"/>
 ${repeat(2, (i) => `<path d="M${7 + i * 16}-7v-22h10v22Z" fill="#466563"/><path d="M${7 + i * 16}-19h10" stroke="#fff1c4"/>`)}
 ${kitchen ? '' : repeat(2, (i) => `<path d="M${7 + i * 16}-39v-14h10v14Z" fill="#567675"/>`)}
 </g>
 <g transform="translate(0 ${62 - h})"><path d="M40 42v6l80 24 44-23v-6" fill="#b47852"/>
 <path d="M40 42l44-22 80 23-44 23Z" fill="${loft ? '#5c7974' : kitchen ? '#eb9557' : '#fff1d1'}"/>
 <path d="M51 41l34-16 67 19-33 17Z" fill="${loft ? '#48665e' : kitchen ? '#f5b56f' : '#e8bc92'}"/>
 ${
   kitchen
     ? `<path d="M77 45v-17l29 9v17Z" fill="#276d4c"/><path d="M84 39q13-6 15 7-11 3-15-7" fill="#e7ffb1"/>`
     : loft
       ? `<path d="M117 37V8l9 3v29Z" fill="#c7694b"/><path d="M126 11l5-3v28l-5 4Z" fill="#934d3b"/><path d="M116 8l5-3 11 3-6 4Z" fill="#fed5aa"/>`
       : `<path d="M74 43V31l33 10v13Z" fill="#efc595"/><path d="M74 31l15-8 33 10-15 8Z" fill="#fff5d8"/><path d="M107 41l15-8v12l-15 9Z" fill="#bc8164"/><path d="M83 40l15 5" stroke-width="3"/>`
 }
 </g>`
 }
 ${tree(39, 114, 0.93)}${tree(147, 124, 0.65)}
 <path d="M76 123l20 6-7 4-20-6Z" fill="#c2b5a1"/>
 </g></svg>`
}
