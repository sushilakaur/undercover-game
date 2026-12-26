"use strict";
// Visual themes. Colours live in themes.css; the artwork below is original.
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// Spread-out but fixed positions, so scenes look the same on every load.
const spot = (i, m) => (i * 61.8 + 7) % m;

const hills = paths => `<svg class="hills" viewBox="0 0 800 300" preserveAspectRatio="none">${paths}</svg>`;
const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M0-150 38-88H22L56-40H34L74 14H-74L-34-40H-56L-22-88H-38Z"/><path d="M-9 14H9V34H-9Z" fill="#4a2f22"/></g>`;

// Mochi the ginger cat and the dandelion Puffs are original characters.
const MOCHI = `<g transform="translate(200 238)">
  <path class="tail" d="M15-6c22 2 25-14 17-24" fill="none" stroke="#e08a3c" stroke-width="7" stroke-linecap="round"/>
  <path d="M-17 0c-3-22 4-36 17-36s20 14 17 36Z" fill="#f0a04b"/><path d="M-8 0c-2-14 2-23 8-23s10 9 8 23Z" fill="#fff1da"/>
  <path d="M-20-48l1-19 14 9ZM20-48l-1-19-14 9Z" fill="#e08a3c"/>
  <ellipse cy="-46" rx="22" ry="17" fill="#f0a04b"/><path d="M-3-62h6l-3 9ZM-11-60h5l-1 7ZM11-60h-5l1 7Z" fill="#c96f28"/>
  <ellipse cy="-39" rx="10" ry="7" fill="#fff1da"/>
  <g fill="none" stroke="#4a2c1a" stroke-width="2" stroke-linecap="round"><path d="M-14-46q4-5 8 0M6-46q4-5 8 0M-4-38q2 3 4 0q2 3 4 0"/></g>
  <path d="M-2.5-42h5L0-39Z" fill="#c8553d"/>
  <path d="M-16-32q16 9 32 0l1 6q-17 9-34 0Z" fill="#2b8a86"/><path d="M7-26l9 13-9 2-5-12Z" fill="#23716e"/>
</g>`;
const PUFF = `<svg viewBox="0 0 40 52">
  <path d="M20 34q-2 9 1 17" fill="none" stroke="#6b9a4f" stroke-width="2.5" stroke-linecap="round"/>
  <g stroke="#fff" stroke-width="2" stroke-linecap="round">${repeat(16, i => `<path d="M20 19V2" transform="rotate(${i * 22.5} 20 19)"/>`)}</g>
  <circle cx="20" cy="19" r="12" fill="#fff6cf" stroke="#efd98f"/>
  <path d="M14 18q2-3 4 0M22 18q2-3 4 0M18 22q2 2 4 0" fill="none" stroke="#6a4a2a" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="13" cy="22" r="1.8" fill="#ffb3a0"/><circle cx="27" cy="22" r="1.8" fill="#ffb3a0"/>
</svg>`;

const THEMES = {
  classic: { name: "Classic", bar: "#2b1a14", scene: "" },

  christmas: {
    name: "Christmas", bar: "#0b2a2b",
    scene:
      `<svg class="lights" viewBox="0 0 800 60" preserveAspectRatio="xMidYMin slice">
        <path d="M0 6Q100 44 200 8T400 8T600 8T800 6" fill="none" stroke="#06201d" stroke-width="3"/>
        ${repeat(20, i => {
          const x = 20 + i * 40, t = (x % 200) / 200, y = 8 + 72 * t * (1 - t) * (Math.floor(x / 200) % 2 ? .35 : 1);
          return `<g class="bulb" style="animation-delay:${-(i % 4) * .7}s"><rect x="${x - 3}" y="${y - 2}" width="6" height="6" fill="#06201d"/><ellipse cx="${x}" cy="${y + 12}" rx="6" ry="9" fill="${["#ff5a5f", "#ffd166", "#5ec8ff", "#7ddf8a"][i % 4]}"/></g>`;
        })}
      </svg>` +
      hills(`<path d="M0 150Q180 70 380 140T800 110V300H0Z" fill="#17553f"/><path d="M0 215Q220 140 460 205T800 180V300H0Z" fill="#1d654c"/>`) +
      `<svg class="feature" viewBox="0 0 400 260">
        ${pine(60, 215, .8, "#0d3a2b")}${pine(345, 220, .95, "#0d3a2b")}${pine(285, 228, .6, "#114634")}
        ${pine(170, 222, 1.25, "#0f4431")}
        <path d="M170 18l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z" fill="#ffd166"/>
        ${[[158, 85, 0], [184, 112, 1], [146, 134, 2], [172, 160, 0], [208, 174, 2], [132, 190, 1], [172, 212, 1], [216, 222, 0], [112, 226, 2]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${["#ff5a5f", "#ffd166", "#5ec8ff"][c]}"/>`).join("")}
      </svg>` +
      `<div class="bits snow">${repeat(34, i => `<i style="left:${spot(i, 100)}%;width:${3 + i % 4 * 1.6}px;height:${3 + i % 4 * 1.6}px;animation-duration:${9 + i % 7 * 1.7}s;animation-delay:${-spot(i, 15)}s"></i>`)}</div>`
  },

  ghibli: {
    name: "Ghibli", bar: "#8fd0ee",
    scene:
      ["8%|150|62|0", "52%|230|90|-30", "20%|290|115|-65"].map(s => {
        const [top, w, dur, delay] = s.split("|");
        return `<svg class="cloud" style="top:${top};width:${w}px;animation-duration:${dur}s;animation-delay:${delay}s" viewBox="0 0 200 90"><path d="M22 82a20 20 0 0 1 4-39 32 32 0 0 1 52-22 40 40 0 0 1 70 14 25 25 0 0 1 30 47Z" fill="#fff"/><path d="M22 82a20 20 0 0 1-12-9c40 6 60-9 82-4s62 4 97-6a25 25 0 0 1-11 19Z" fill="#d5ecf5"/></svg>`;
      }).join("") +
      hills(`<path d="M0 120Q150 40 330 110T800 70V300H0Z" fill="#a9d4a0"/><path d="M0 170Q240 90 480 165T800 140V300H0Z" fill="#8cc473"/><path d="M0 235Q200 180 420 225T800 210V300H0Z" fill="#76b35c"/>`) +
      `<svg class="feature" viewBox="0 0 400 260">
        <path d="M284 238c10-34 8-62 2-92l22-6c-2 34 0 66 14 98Z" fill="#7a5537"/>
        <g fill="#4f9450"><circle cx="248" cy="118" r="42"/><circle cx="352" cy="116" r="44"/><circle cx="300" cy="80" r="62"/><circle cx="296" cy="132" r="42"/></g>
        <g fill="#6fb35c"><circle cx="272" cy="66" r="30"/><circle cx="326" cy="58" r="24"/><circle cx="236" cy="104" r="20"/><circle cx="356" cy="98" r="22"/></g>
        <g><path d="M84 176h74v50H84Z" fill="#fff3dc"/><path d="M72 180l49-42 49 42Z" fill="#c8553d"/><path d="M138 146v-20h11v29Z" fill="#a5432f"/><path d="M112 198h18v28h-18Z" fill="#7a5537"/><path d="M92 190h13v13H92ZM137 190h13v13h-13Z" fill="#7cc3dd"/></g>
        ${repeat(16, i => `<g transform="translate(${12 + i * 25} ${240 + i % 3 * 6})"><path d="M0 0v12" stroke="#4d8a42" stroke-width="2"/><circle r="4.5" fill="${["#fff", "#ff9a8b", "#ffe07a"][i % 3]}"/><circle r="1.7" fill="#e0a030"/></g>`)}
        ${MOCHI}
      </svg>` +
      `<div class="bits puffs">${repeat(8, i => `<i style="--x:${[3, 88, 45, 15, 70, 92, 30, 60][i]}%;--wide:${[8, 84, 26, 17, 72, 93, 33, 66][i]}%;bottom:${[17, 24, 27, 3, 2, 8, 22, 19][i]}%;width:${[30, 26, 22, 34, 30, 34, 20, 24][i]}px;animation-delay:${-i * .8}s">${PUFF}</i>`)}</div>` +
      `<div class="bits leaves">${repeat(12, i => `<i style="top:${spot(i, 85)}%;animation-duration:${15 + i % 5 * 3}s;animation-delay:${-spot(i, 26)}s"></i>`)}</div>`
  },

  potter: {
    name: "Harry Potter", bar: "#0d1026",
    scene:
      `<div class="moon"></div>` +
      `<div class="bits stars">${repeat(46, i => `<i style="left:${spot(i, 100)}%;top:${(i * 37.7) % 72}%;width:${1 + i % 3}px;height:${1 + i % 3}px;animation-delay:${-i % 5}s"></i>`)}</div>` +
      hills(`<path d="M0 170L90 130 190 165 300 110 410 150 540 105 660 155 800 120V300H0Z" fill="#1d1b3c"/>`) +
      `<svg class="feature" viewBox="0 0 400 260">
        <path d="M20 260Q60 205 130 196H300Q352 210 390 260Z" fill="#0a0b1c"/>
        <g fill="#0a0b1c">
          <path d="M120 200V140h180v60Z"/><path d="M112 200V108h28v92Z"/><path d="M106 108l20-44 20 44Z"/>
          <path d="M164 200V74h34v126Z"/><path d="M157 74l24-60 24 60Z"/><path d="M200 146l34-34 34 34Z"/>
          <path d="M264 200V96h26v104Z"/><path d="M258 96l19-46 19 46Z"/><path d="M296 200v-68h24v68Z"/><path d="M291 132l17-36 17 36Z"/>
          <path d="M84 212v-52h20v52Z"/><path d="M79 160l15-32 15 32Z"/><path d="M180 14V2h12l-4 4 4 4h-10v4Z"/>
        </g>
        <g fill="#ffcf6b">${[[122, 122], [122, 150], [177, 92], [177, 116], [177, 140], [273, 112], [273, 138], [305, 146], [91, 174], [210, 160], [228, 160], [246, 160], [146, 164], [210, 180], [246, 180]].map(([x, y]) => `<path d="M${x} ${y + 10}v-7a4 4 0 0 1 8 0v7Z"/>`).join("")}</g>
      </svg>` +
      `<div class="bits candles">${repeat(9, i => `<i style="--x:${[89, 96.8, .8, 96.8, .8, 96.8, .8, 96.8, .8][i]}%;--wide:${[82, 93, 7, 88, 14, 95, 5, 84, 17][i]}%;top:${[4, 9, 24, 33, 42, 52, 60, 68, 78][i]}%;animation-delay:${-i * .9}s"></i>`)}</div>`
  }
};

function applyTheme(id) {
  const t = THEMES[id] || THEMES.classic;
  document.documentElement.dataset.theme = THEMES[id] ? id : "classic";
  document.getElementById("scene").innerHTML = t.scene;
  document.querySelector("meta[name=theme-color]").content = t.bar;
}
