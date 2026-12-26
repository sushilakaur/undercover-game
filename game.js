"use strict";
const MIN = 3, MAX = 20, KEY = "undercover-v1";
const app = document.getElementById("app");
const ROLE = { civ: "Civilian", uc: "Undercover", white: "Mr. White" };

const suggest = n => n < 5 ? [1, 0] : n < 7 ? [1, 1] : n < 10 ? [2, 1] : n < 13 ? [3, 1] : n < 16 ? [4, 1] : n < 19 ? [4, 2] : [5, 2];
const maxBad = n => Math.floor((n - 1) / 2);

let S = {
  screen: "setup", names: ["", "", "", "", ""], scores: [0, 0, 0, 0, 0], uc: 1, white: 1,
  cats: Object.keys(PACKS), custom: "", used: [], game: null, theme: "classic"
};
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
S.cats = S.cats.filter(c => PACKS[c]);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

// ---------- helpers ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el[k] = v;
    else if (k === "disabled" || k === "value") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(k => k !== null && k !== false));
  return el;
}
const btn = (label, onclick, cls = "main", extra = {}) => h("button", { type: "button", class: cls, onclick, ...extra }, label);
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const norm = s => s.toLowerCase().normalize("NFD").replace(/\(.*?\)/g, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/^the(?=.{3})/, "");
function dist(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
// Forgives a one-letter typo in longer words, but never accepts the Undercover word.
function guessMatches(guess, word, other) {
  const g = norm(guess), w = norm(word);
  if (!g) return false;
  if (g === w) return true;
  if (g === norm(other)) return false;
  return w.length >= 5 && dist(g, w) <= 1;
}
function customPairs() {
  return S.custom.split("\n").map(l => l.split("/").map(x => x.trim()))
    .filter(p => p.length === 2 && p[0] && p[1] && norm(p[0]) !== norm(p[1]))
    .map(([a, b]) => ({ cat: "Custom", a, b }));
}
const pool = () => [...PAIRS.filter(p => S.cats.includes(p.cat)), ...customPairs()];
const go = screen => { S.screen = screen; render(); scrollTo(0, 0); };

// ---------- game rules ----------
function start() {
  let options = pool();
  if (!options.length) return;
  const id = p => p.a + "/" + p.b;
  let fresh = options.filter(p => !S.used.includes(id(p)));
  if (!fresh.length) { const ids = options.map(id); S.used = S.used.filter(u => !ids.includes(u)); fresh = options; }
  const pair = fresh[Math.floor(Math.random() * fresh.length)];
  S.used.push(id(pair));
  const [civ, uc] = shuffle([pair.a, pair.b]);

  const seen = {};
  const names = S.names.map((n, i) => {
    const base = n.trim() || "Player " + (i + 1);
    const k = base.toLowerCase();
    seen[k] = (seen[k] || 0) + 1;
    return seen[k] > 1 ? `${base} (${seen[k]})` : base;
  });
  const n = names.length;
  const roles = shuffle([...Array(S.uc).fill("uc"), ...Array(S.white).fill("white"), ...Array(n - S.uc - S.white).fill("civ")]);
  // Seating order is kept; a random player starts, but never Mr. White.
  const starters = roles.map((r, i) => i).filter(i => roles[i] !== "white");
  S.game = {
    civ, uc, turn: 0, round: 1, first: starters[Math.floor(Math.random() * starters.length)],
    players: names.map((name, i) => ({ name, role: roles[i], alive: true })), pick: null, peek: null, winner: null, note: ""
  };
  go("pass");
}
const wordOf = p => p.role === "civ" ? S.game.civ : p.role === "uc" ? S.game.uc : null;
function order() {
  const { players, first } = S.game, n = players.length;
  return players.map((_, k) => (first + k) % n).filter(i => players[i].alive);
}
function check() {
  const live = S.game.players.filter(p => p.alive);
  const civ = live.filter(p => p.role === "civ").length;
  if (civ === live.length) return "civ";
  return civ <= 1 ? "bad" : null;
}
function finish(winner, note = "") {
  const G = S.game;
  G.winner = winner; G.note = note;
  G.players.forEach((p, i) => {
    let pts = 0;
    if (winner === "civ" && p.role === "civ") pts = 2;
    if (winner === "bad" && p.role !== "civ") pts = 5;
    if (winner === "white" && i === G.pick) pts = 6;
    G.players[i].pts = pts;
    S.scores[i] = (S.scores[i] || 0) + pts;
  });
  go("over");
}
function afterOut() {
  const w = check();
  if (w) return finish(w);
  S.game.round++; S.game.pick = null;
  go("clues");
}

// ---------- screens ----------
const screens = {
  setup() {
    const n = S.names.length, cap = maxBad(n);
    const resize = d => {
      if (d > 0) { S.names.push(""); S.scores.push(0); } else { S.names.pop(); S.scores.pop(); }
      [S.uc, S.white] = suggest(S.names.length);
      render();
    };
    const stepper = (label, val, dec, inc, canDec, canInc) => h("div", { class: "row" }, h("span", {}, label),
      h("div", { class: "step" }, btn("−", dec, "", { "aria-label": "Fewer: " + label, disabled: !canDec }), h("b", {}, String(val)),
        btn("+", inc, "", { "aria-label": "More: " + label, disabled: !canInc })));
    const count = h("p", { class: "soft" });
    const startBtn = btn("Deal the words", start);
    const refresh = () => { const c = pool().length; count.textContent = c ? `${c} word pairs in play` : "Pick at least one category or add your own pairs."; startBtn.disabled = !c; };
    const chips = h("div", { class: "chips" }, Object.keys(PACKS).map(c =>
      btn(c, e => {
        S.cats = S.cats.includes(c) ? S.cats.filter(x => x !== c) : [...S.cats, c];
        e.currentTarget.setAttribute("aria-pressed", S.cats.includes(c)); refresh(); save();
      }, "", { "aria-pressed": S.cats.includes(c) })));
    const all = btn("Select all or none", () => { S.cats = S.cats.length === Object.keys(PACKS).length ? [] : Object.keys(PACKS); render(); }, "quiet");
    refresh();
    return [
      h("div", {}, h("p", { class: "kicker" }, "who's faking it?"), h("h1", { class: "logo" }, "Undercover")),
      h("p", { class: "soft" }, "Everyone gets a secret word. Someone's is slightly different. One phone, 3 to 20 players."),
      h("section", {}, h("h2", {}, "Theme"), h("div", { class: "themes" }, Object.entries(THEMES).map(([id, t]) =>
        btn([h("span", { class: "dots", "data-theme": id }, ["--bg", "--title", "--btn"].map(c => h("i", { style: `background:var(${c})` }))), t.name],
          () => { S.theme = id; applyTheme(id); const y = scrollY; render(); scrollTo(0, y); app.querySelector(".themes [aria-pressed=true]").focus({ preventScroll: true }); }, "", { "aria-pressed": S.theme === id })))),
      h("section", {},
        stepper("Players", n, () => resize(-1), () => resize(1), n > MIN, n < MAX),
        h("div", { class: "names" }, S.names.map((v, i) => h("input", {
          value: v, placeholder: "Player " + (i + 1), "aria-label": "Name of player " + (i + 1), maxlength: 18, autocomplete: "off",
          oninput: e => { S.names[i] = e.target.value; save(); }
        })))),
      h("section", {},
        stepper("Undercover", S.uc, () => { S.uc--; render(); }, () => { S.uc++; render(); }, S.uc > 0 && S.uc + S.white > 1, S.uc + S.white < cap),
        stepper("Mr. White", S.white, () => { S.white--; render(); }, () => { S.white++; render(); }, S.white > 0 && S.uc + S.white > 1, S.uc + S.white < cap),
        h("p", { class: "soft" }, `${n - S.uc - S.white} Civilians. Mr. White gets no word and has to bluff.`)),
      h("section", {}, h("h2", {}, "Categories"), chips, all, count),
      h("details", {}, h("summary", {}, "Add your own pairs"),
        h("p", { class: "soft" }, "One pair per line, split with a slash. They stay on this phone."),
        h("textarea", { rows: 4, value: S.custom, placeholder: "Dad's car/Mum's car", "aria-label": "Your own word pairs", oninput: e => { S.custom = e.target.value; refresh(); save(); } })),
      h("details", {}, h("summary", {}, "How to play"),
        h("p", {}, "1. Pass the phone around. Each player peeks at their word in secret. The Undercover isn't told their word is different."),
        h("p", {}, "2. Take turns giving one short clue about your word. Don't say the word itself."),
        h("p", {}, "3. Discuss, then vote someone out. The game shows their role."),
        h("p", {}, "4. Civilians win by voting out every Undercover and Mr. White. The others win if only one Civilian is left."),
        h("p", {}, "5. A voted-out Mr. White gets one guess at the Civilians' word. A right guess wins the game."),
        h("p", {}, "Points: Civilians 2 each, surviving side 5 each, Mr. White 6 for a correct guess.")),
      S.scores.some(Boolean) && btn("Reset scores", () => { S.scores = S.names.map(() => 0); render(); }, "quiet"),
      startBtn
    ];
  },

  pass() {
    const G = S.game, p = G.players[G.turn];
    app.className = "center";
    return [
      h("p", { class: "soft" }, `${G.turn + 1} of ${G.players.length}`),
      h("div", {}, h("p", { class: "kicker" }, "pass the phone to"), h("h1", {}, p.name)),
      btn("Tap to see your word", () => go("word"), "word shut"),
      h("p", { class: "soft" }, "Make sure nobody else is looking.")
    ];
  },

  word() {
    const G = S.game, peeking = G.peek !== null, p = G.players[peeking ? G.peek : G.turn], w = wordOf(p);
    app.className = "center";
    const last = G.turn === G.players.length - 1;
    return [
      h("p", { class: "kicker" }, p.name),
      h("div", { class: "word" + (w ? "" : " white") }, w || "You are Mr. White"),
      h("p", { class: "soft" }, w ? "Remember it, and don't say it out loud." : "You have no word. Listen closely and blend in."),
      btn(peeking || last ? "Hide my word" : "Hide and pass on", () => {
        if (peeking) { G.peek = null; return go("clues"); }
        if (last) return go("clues");
        G.turn++; go("pass");
      })
    ];
  },

  clues() {
    const G = S.game, live = G.players.filter(p => p.alive);
    const left = r => live.filter(p => p.role === r).length;
    return [
      h("div", {}, h("p", { class: "kicker" }, "round " + G.round), h("h1", {}, "Give your clues")),
      h("p", {}, "One short clue each, in this order. Then talk it out and vote."),
      h("ol", {}, order().map((i, k) => h("li", {}, h("span", {}, `${k + 1}. ${G.players[i].name}`)))),
      h("p", { class: "soft note" }, `Still hiding: ${left("uc")} Undercover, ${left("white")} Mr. White`),
      h("div", { class: "spacer" }),
      btn("Time to vote", () => go("vote")),
      btn("I forgot my word", () => go("forgot"), "quiet"),
      btn("End this game", () => { if (confirm("End this game and go back to setup?")) { S.game = null; go("setup"); } }, "quiet")
    ];
  },

  forgot() {
    const G = S.game;
    return [
      h("h1", {}, "Who forgot?"), h("p", { class: "soft" }, "Tap your own name, with nobody else looking."),
      h("div", { class: "grid" }, order().map(i => btn(G.players[i].name, () => { G.peek = i; go("word"); }, ""))),
      btn("Back", () => go("clues"), "quiet")
    ];
  },

  vote() {
    const G = S.game;
    return [
      h("div", {}, h("p", { class: "kicker" }, "on three, point!"), h("h1", {}, "Who got the most votes?")),
      h("div", { class: "grid" }, order().map(i => btn(G.players[i].name, () => { G.pick = i; go("confirm"); }, ""))),
      h("div", { class: "spacer" }),
      btn("It's a tie, play another round", () => { G.round++; go("clues"); }, "quiet"),
      btn("Back to clues", () => go("clues"), "quiet")
    ];
  },

  confirm() {
    const G = S.game, p = G.players[G.pick];
    app.className = "center";
    return [
      h("div", {}, h("p", { class: "kicker" }, "voting out"), h("h1", {}, p.name)),
      btn("Reveal their role", () => { p.alive = false; go("reveal"); }),
      btn("Go back", () => { G.pick = null; go("vote"); }, "quiet")
    ];
  },

  reveal() {
    const G = S.game, p = G.players[G.pick];
    app.className = "center";
    const top = h("div", {}, h("p", { class: "kicker" }, p.name + " was"), h("h1", {}, ROLE[p.role]));
    if (p.role !== "white") return [top, h("p", {}, p.role === "civ" ? "Oops. An innocent one is gone." : "Nice catch!"), btn("Continue", afterOut)];
    const input = h("input", { placeholder: "The Civilians' word is…", "aria-label": "Mr. White's guess", autocomplete: "off", maxlength: 40 });
    return [top, h("p", {}, "One last chance: guess the Civilians' word to win."),
      h("form", { onsubmit: e => {
        e.preventDefault();
        if (!input.value.trim()) return input.focus();
        if (guessMatches(input.value, G.civ, G.uc)) return finish("white", `${p.name} guessed the word!`);
        G.guess = input.value.trim(); go("wrong");
      }, style: "display:grid;gap:12px" }, input, h("button", { class: "main" }, "Lock in the guess"))];
  },

  wrong() {
    app.className = "center";
    return [h("div", {}, h("p", { class: "kicker" }, "not quite"), h("h1", {}, `“${S.game.guess}” is wrong`)), btn("Continue", afterOut)];
  },

  over() {
    const G = S.game;
    const title = { civ: "Civilians win!", bad: S.uc && S.white ? "The impostors win!" : S.uc ? "Undercover wins!" : "Mr. White wins!", white: "Mr. White wins!" }[G.winner];
    const board = G.players.map((p, i) => ({ ...p, total: S.scores[i] })).sort((a, b) => b.total - a.total);
    return [
      h("div", {}, h("p", { class: "kicker" }, "game over"), h("h1", {}, title)),
      G.note ? h("p", {}, G.note) : null,
      h("ul", {},
        h("li", {}, h("span", {}, "Civilian word"), h("span", { style: "color:var(--title)" }, G.civ)),
        h("li", {}, h("span", {}, "Undercover word"), h("span", { style: "color:var(--kick)" }, G.uc))),
      h("h2", {}, "Scoreboard"),
      h("ol", {}, board.map(p => h("li", { class: p.alive ? "" : "out" }, h("span", {}, p.name),
        h("span", {}, `${ROLE[p.role]} · ${p.total}${p.pts ? ` (+${p.pts})` : ""}`)))),
      h("div", { class: "spacer" }),
      btn("Play again", start),
      btn("Change players or categories", () => { S.game = null; go("setup"); }, "quiet")
    ];
  }
};

function render() {
  if (!screens[S.screen] || (S.screen !== "setup" && !S.game)) S.screen = "setup";
  app.className = "";
  app.replaceChildren(...screens[S.screen]().filter(Boolean));
  save();
}
// After a reload, never reopen straight onto a secret word.
if (!THEMES[S.theme]) S.theme = "classic";
applyTheme(S.theme);
if (S.screen === "word" && S.game) { S.screen = S.game.peek !== null ? "clues" : "pass"; S.game.peek = null; }
render();
