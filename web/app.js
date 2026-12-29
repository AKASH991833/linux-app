const $ = (s) => document.querySelector(s),
  app = $("#app"),
  levels = ["All", "Basic", "Intermediate", "Advanced"],
  tabs = ["Learn", "Q&A", "MCQ"],
  pages = ["Topics", "Practice", "Saved", "Progress"],
  colors = ["326cea", "ba6800", "7234df", "098965", "dc4655", "0087ac"];
let d = {
    goal: 10,
    cursor: {},
    labs: {},
    units: {},
    highlights: {},
    haptic: false,
    memo: {},
    minutes: {},
    results: [],
    responses: {},
    plan: 60,
    start: Date.now(),
    exam: null,
    amoled: false,
    size: 0,
    due: {},
    marks: {},
    scores: {},
    pos: {},
    last: 2,
    dark: false,
    days: {},
  },
  storage = true;
try {
  Object.assign(d, JSON.parse(localStorage.getItem("prep1") || "{}"));
} catch (e) {
  storage = false;
}
function save() {
  try {
    localStorage.setItem("prep1", JSON.stringify(d));
  } catch (e) {
    storage = false;
  }
}
const day = () => new Date().toDateString(),
  I = (n) => icons[n],
  esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
  B = (f, s, c = "", label = "") =>
    `<button class="${c}" onclick="${f}" ${label ? 'aria-label="' + label + '"' : ""}>${s}</button>`,
  icon = (f, n, l) => B(f, I(n), "ic", l),
  btn = (f, s) => B(f, s + " " + I("arrow-right"), "btn"),
  bar = (x) => `<div class="bar"><div style="width:${x}%"></div></div>`;
let page = 0,
  t = 0,
  q = 0,
  mode = -1,
  level = 0,
  answer = -1,
  query = "",
  search = false,
  session = null,
  done = false;
const info = (i) => (i < 20 ? 1 : i < 65 ? 2 : 3),
  starts = [0, 0, 20, 65],
  key = (i, j) => 100 * i + j;
let sets = [];
for (let i = 0; i < 20; i++) sets.push([i % 10]);
for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) sets.push([i, j]);
for (let i = 0; i < 10; i++)
  for (let j = i + 1; j < 10; j++)
    for (let k = j + 1; k < 10; k++)
      if ((i + j + k) % 3 === 0 && sets.length < 100) sets.push([i, j, k]);
function question(n) {
  let a = topics[Math.floor(n / 100)],
    j = n % 100,
    ids = sets[j],
    reverse = j >= 10 && j < 20;
  let pick = (v, r) => v.map((i) => esc(a.items[i][Number(r)]));
  let prompts = pick(ids, !reverse),
    good = pick(ids, reverse),
    title = reverse
      ? "What is this used for?"
      : ids.length > 1
        ? "Match the tasks in order"
        : "Which command or term fits?";
  let options = [good];
  if (n === 200)
    return {
      id: n,
      a,
      ids,
      title,
      prompts,
      options: [
        ["chmod 600 notes.txt"],
        good,
        ["chmod 644 notes.txt"],
        ["chmod 755 notes.txt"],
      ],
      right: 1,
      reverse,
    };
  for (let x = 1; x <= 3; x++) {
    let v = ids.slice(),
      p = (x + n) % v.length;
    if (x === 1 && v.length > 1) v.reverse();
    else {
      let z = (v[p] + x) % 10;
      while (
        ids.includes(z) ||
        options.some((o) => o[p] === pick([z], reverse)[0])
      )
        z = (z + 1) % 10;
      v[p] = z;
    }
    options.push(pick(v, reverse));
  }
  let seed = n + 371;
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    let r = Math.floor((seed / 4294967296) * (i + 1));
    [options[i], options[r]] = [options[r], options[i]];
  }
  return {
    id: n,
    a,
    ids,
    title,
    prompts,
    options,
    right: options.indexOf(good),
    reverse,
  };
}
function stat(i) {
  let r = 0,
    w = 0;
  for (let j = i * 100; j < i * 100 + 100; j++) {
    if (d.scores[j] === 1) r++;
    if (d.scores[j] === 0) w++;
  }
  return [r, w];
}
function tile(n, i) {
  let c = "#" + colors[i % 6];
  return `<span class="ic" style="background:${c}21;color:${d.dark ? "#cec8ff" : c}">${I(n)}</span>`;
}
function item(f, n, i, title, sub) {
  return B(
    f,
    tile(n, i) +
      `<span class="grow">${title}<small>${sub}</small></span>` +
      I("chevron-right"),
    "item",
  );
}
function homeList() {
  if (query.trim()) return lookup();
  return (
    topics
      .map((a, i) => {
        if (
          ![a.name, a.h, ...a.items.flat()]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase().trim())
        )
          return "";
        let [r, w] = stat(i);
        return item(
          "openTopic(" + i + ")",
          a.icon,
          i,
          a.name,
          level
            ? [0, 20, 45, 35][level] + " questions · " + levels[level]
            : "100 questions" + (r + w ? " · " + (r + w) + " tried" : ""),
        ).replace(
          'class="item"',
          i === d.last ? 'class="item current"' : 'class="item"',
        );
      })
      .join("") || "<p>No matches. Try chmod or DNS.</p>"
  );
}
function head() {
  return (
    `<header><img width="35" height="35" src="logo.png" alt=""><span class="grow">Linux Prep</span>${icon("d.dark=!d.dark;save();render(false)", d.dark ? "sun" : "moon", "Toggle theme")}<button class="avatar" aria-label="Reading settings" onclick="drawer=!drawer;render(false)">Aa</button></header>` +
    (drawer ? reading() : "")
  );
}
function home() {
  let i = d.last,
    a = topics[i],
    s = stat(i),
    visited = d.pos[i] != null;
  return (
    head() +
    `<h1>Learn Linux</h1>` +
    `<div class="row"><h2>Topics</h2>${icon("toggleSearch()", search ? "x" : "search", "Search topics")}</div><div class="chips">${levels.map((v, i) => B("level=" + i + ";render(false)", v, i === level ? "active" : "")).join("")}</div>${search ? '<input type="search" placeholder="Find a topic or command" oninput="filterList(this.value)">' : ""}<div class="grid" id="list">${homeList()}</div>`
  );
}
function filterList(v) {
  query = v;
  $("#list").innerHTML = homeList();
}
function toggleSearch() {
  query = "";
  search = !search;
  render(false);
  if (search) $("input").focus();
}
function go(i) {
  panel = "";
  deck = null;
  drawer = false;
  page = i;
  mode = -1;
  session = null;
  done = false;
  render();
}
function openTopic(i, resume = false) {
  drawer = false;
  answer = -1;
  t = i;
  q = resume || !level ? d.pos[i] || 0 : starts[level];
  mode = resume && d.mode != null ? d.mode : level || resume ? 1 : 0;
  if (mode === 2) {
    mode = 1;
    askSize(3);
    return;
  }
  remember();
  render();
}
function remember() {
  if (!session) {
    d.last = t;
    d.pos[t] = q;
    d.mode = mode;
    save();
  }
}
function show(m, j) {
  if (m === 2 && !session) {
    askSize(3);
    return;
  }
  mode = m;
  q = j;
  answer = -1;
  remember();
  render();
}
function jump(n) {
  drawer = false;
  t = Math.floor(n / 100);
  show(1, n % 100);
}
function mark(n) {
  if (d.marks[n]) delete d.marks[n];
  else d.marks[n] = 1;
  save();
  render(false);
}
function learn(a) {
  return (
    `<h3>Definition</h3><p>${notes[t][0]}</p><div class="box soft"><b>${I("lightbulb")} &nbsp; Hinglish</b><p style="margin-top:9px">${a.h}</p></div><div class="box"><b>${I("square-terminal")} Practice lab</b><p style="margin-top:9px">${esc(notes[t][1])}</p></div><h3>10 key examples</h3><small>Study on a test VM. Some examples need extra packages, admin access or a configured lab. Review changes before running commands.</small>` +
    a.items
      .map(
        ([c, e], i) =>
          `<div class="box ${d.highlights[t * 10 + i] ? "highlighted" : ""}"><button class="link" data-index="${i}" onclick="highlight(this)">${d.highlights[t * 10 + i] ? "Unhighlight" : "Highlight"}</button><br><b>${i + 1}. ${e[0].toUpperCase() + esc(e.slice(1))}</b><code class="terminal">${esc(c)}</code>${B("show(1," + (10 + i) + ")", "View Q&A " + I("chevron-right"), "link")}</div>`,
      )
      .join("") +
    btn("show(2,0)", "Practice MCQs")
  );
}
function explain(u) {
  if (u.id === 200)
    return `<h3>Definition</h3><p>chmod changes file permissions. The three digits set access for the owner, group and others.</p><section class="perm"><div><b>6</b>Owner<code>rw-</code></div><div><b>4</b>Group<code>r--</code></div><div><b>0</b>Others<code>---</code></div></section><h3>Example</h3><code class="terminal">$ chmod 640 notes.txt</code><div class="box soft"><b>${I("lightbulb")} Hinglish</b><div class="answer">Owner padh aur likh sakta hai. Group sirf padh sakta hai. Baaki users ko access nahi hai.</div></div>`;
  return (
    "<h3>Definition</h3><p>" +
    notes[t][0] +
    "</p><h3>Example" +
    (u.ids.length > 1 ? "s" : "") +
    "</h3>" +
    u.ids
      .map(
        (i) =>
          `<code class="terminal">${esc(u.a.items[i][0])}</code><p>Use this to ${esc(u.a.items[i][1])}.</p>`,
      )
      .join("") +
    (t === 2 && u.ids.includes(0)
      ? '<div class="box">6 &nbsp; Owner &nbsp; rw-<br>4 &nbsp; Group &nbsp; r--<br>0 &nbsp; Others &nbsp; ---</div>'
      : "") +
    `<div class="box soft"><b>${I("lightbulb")} Hinglish</b><div class="answer">${u.a.h}</div></div>`
  );
}
function promptUI(u) {
  if (u.id === 200)
    return (
      "<h2>" +
      (mode === 1
        ? "What does chmod 640 mean?"
        : "Which mode gives the owner read and write access, the group read only, and others no access?") +
      "</h2>"
    );
  if (u.ids.length === 1 && !u.reverse)
    return "<h2>How do you " + u.prompts[0] + "?</h2>";
  if (u.ids.length === 1)
    return (
      "<h2>" +
      (u.reverse
        ? "What is " + u.prompts[0] + " used for?"
        : "Which command or term fits this task?") +
      "</h2>" +
      (u.reverse
        ? ""
        : "<p>" +
          u.prompts[0][0].toUpperCase() +
          u.prompts[0].slice(1) +
          ".</p>")
    );
  return (
    `<h2>${u.title}</h2>` +
    (u.reverse
      ? `<code class="terminal">${u.prompts[0]}</code>`
      : `<ol class="list">${u.prompts.map((s) => "<li>" + s[0].toUpperCase() + s.slice(1) + "</li>").join("")}</ol>`)
  );
}
function lesson() {
  let a = topics[t],
    n = key(t, q),
    u = question(n),
    s = session;
  let html =
    `<header>${icon("go(page)", "arrow-left", "Back")}<b class="grow">${a.name}</b>${B("drawer=!drawer;render(false)", "Aa", "ic", "Reading settings")}${mode ? icon("mark(" + n + ")", d.marks[n] ? "bookmark-check" : "bookmark", "Bookmark") : ""}</header>` +
    (drawer ? reading() : "") +
    (s
      ? ""
      : `<div class="tabs">${tabs.map((l, i) => B("show(" + i + ",q)", l, mode === i ? "active" : "")).join("")}</div>`);
  if (!mode)
    return (
      html +
      `<details class="box"><summary>My study notes</summary><textarea placeholder="Notes for this topic" maxlength="5000" oninput="d.memo[t]=this.value;save()">${esc(d.memo[t] || "")}</textarea></details>` +
      studyTools(t) +
      learn(a).replace(
        "<h3>10 key examples",
        btn("startCards(t)", "Review this topic") + "<h3>10 key examples",
      )
    );
  html +=
    `<div class="row"><span class="pill soft">${levels[info(q)]}</span>${s ? "<b>" + s.name + " · " + (s.at + 1) + " / " + s.list.length + "</b>" : '<select aria-label="Jump to question" onchange="show(mode,+this.value)">' + sets.map((_, j) => '<option value="' + j + '" ' + (q === j ? "selected" : "") + ">Question " + (j + 1) + " / 100</option>").join("") + "</select>"}</div>` +
    bar(s ? ((s.at + 1) * 100) / s.list.length : q + 1) +
    promptUI(u);
  if (mode === 1)
    return (
      html +
      explain(u) +
      btn("askSize(3,q)", "Try an MCQ") +
      `<div class="row">${q ? B("show(1,q-1)", "← Previous", "link") : ""}${q < 99 ? B("show(1,q+1)", "Next question →", "link") : ""}</div>`
    );
  html += u.options
    .map((v, i) =>
      B(
        "choose(" + i + ")",
        `<span class="letter">${"ABCD"[i]}</span><span class="grow">${v.map((o) => (n === 200 ? o.split(" ")[1] : u.reverse ? o : "<code>" + o + "</code>")).join("<br>")}</span>` +
          (answer < 0
            ? ""
            : i === u.right
              ? I("circle-check")
              : i === answer
                ? I("x")
                : ""),
        "item opt " +
          (answer < 0 ? "" : i === u.right ? "ok" : i === answer ? "bad" : ""),
      ),
    )
    .join("");
  if (answer >= 0)
    html +=
      `<div id="result" role="status" class="box ${answer === u.right ? "ok" : "bad"}"><b>${I(answer === u.right ? "circle-check" : "circle-alert")} ${answer === u.right ? "Correct!" : "Correct answer · " + "ABCD"[u.right]}</b><div class="answer">${n === 200 ? "6 = read + write, 4 = read, 0 = no access." : u.ids.map((i) => esc(a.items[i][0]) + " → " + esc(a.items[i][1])).join("<br>")}</div></div>` +
      btn(
        "next()",
        s
          ? s.at === s.list.length - 1
            ? "View score"
            : "Next question"
          : q === 99
            ? "View progress"
            : "Next question",
      ) +
      alternatives(u) +
      explain(u);
  return html;
}
function choose(i) {
  if (answer >= 0) return;
  answer = i;
  let n = key(t, q),
    r = +(question(n).right === i);
  d.scores[n] = r;
  d.days[day()] = (d.days[day()] || 0) + 1;
  if (session) {
    session.score += r;
    if (!r) session.missed.push({ n, i });
    if (session.kind === 3) {
      const pool = sets
        .map((_, j) => j)
        .filter((j) => !session.level || info(j) === session.level);
      d.cursor[t + ":" + session.level] = (pool.indexOf(q) + 1) % pool.length;
      d.pos[t] = pool[(pool.indexOf(q) + 1) % pool.length];
      d.last = t;
      d.mode = 2;
    }
  }
  save();
  render(false);
  if ($("#result").getBoundingClientRect().bottom > innerHeight - 80)
    $("#result").scrollIntoView({ block: "center" });
}
function next() {
  if (session) {
    if (++session.at === session.list.length) {
      done = true;
      render();
    } else loadSession();
  } else if (q === 99) go(3);
  else show(2, q + 1);
}
function loadSession() {
  let n = session.list[session.at];
  t = Math.floor(n / 100);
  show(2, n % 100);
}
const wrong = () =>
  Object.keys(d.scores)
    .filter((n) => !d.scores[n])
    .map(Number);
let quizKind = 3,
  firstQuestion = null,
  quizLevel = 0;
function askSize(kind, first = null) {
  quizKind = kind;
  firstQuestion = first;
  quizLevel = kind === 3 && page === 5 && !search ? level : 0;
  openPanel("quizSize");
}
function pickView() {
  const count = quizKind === 2 ? wrong().length : 100;
  const title = [
    "Daily challenge",
    "Interview mock test",
    "Review mistakes",
    topics[t].name,
  ][quizKind];
  return (
    subhead("MCQ practice") +
    '<div class="sheet quizPick"><small>' +
    title +
    "</small><h2>How many questions?</h2><p>Answer one at a time. See your score and review mistakes at the end.</p>" +
    (quizKind === 3
      ? '<div class="chips">' +
        levels
          .map((x, i) =>
            B(
              "quizLevel=" + i + ";render(false)",
              x,
              i === quizLevel ? "active" : "",
            ),
          )
          .join("") +
        "</div>"
      : "") +
    (count
      ? [10, 20]
          .filter((n) => count > 10 || n === 10)
          .map((n) =>
            B(
              "startQuiz(" + n + ")",
              '<span class="qty">' +
                Math.min(n, count) +
                '</span><span class="grow">' +
                (count <= n && quizKind === 2
                  ? "All mistakes"
                  : n === 10
                    ? "Quick practice"
                    : "Full practice") +
                "<small>" +
                Math.min(n, count) +
                " question" +
                (Math.min(n, count) === 1 ? "" : "s") +
                "</small></span>" +
                I("arrow-right"),
              "item sizeBtn",
            ),
          )
          .join("")
      : "<p>No mistakes to review yet.</p>") +
    "</div>"
  );
}
function startQuiz(size) {
  if (![10, 20].includes(size)) return;
  const k = quizKind;
  let list = [],
    seed = k
      ? Date.now() >>> 0
      : Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000);
  if (k === 3) {
    const pool = sets
      .map((_, j) => j)
      .filter((j) => !quizLevel || info(j) === quizLevel);
    const pos = d.cursor[t + ":" + quizLevel] || 0;
    for (let j = 0; j < pool.length; j++)
      list.push(key(t, pool[(pos + j) % pool.length]));
    // Prefer unseen questions. Keep the current item first when launched from a Q&A.
    list = list
      .filter((n) => d.scores[n] == null)
      .concat(list.filter((n) => d.scores[n] != null));
    if (firstQuestion !== null && pool.includes(firstQuestion)) {
      const n = key(t, firstQuestion);
      list = [n, ...list.filter((x) => x !== n)];
    }
    list = list.slice(0, size);
  } else if (k === 2) list = wrong().slice(0, size);
  else
    while (list.length < size) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const n = seed % 6000;
      if (!list.includes(n)) list.push(n);
    }
  startRound(list, k);
}
function startRound(list, k) {
  if (!list.length) return;
  panel = "";
  drawer = false;
  done = false;
  session = {
    name: ["Daily", "Mock", "Retry", "MCQ"][k],
    list,
    at: 0,
    score: 0,
    missed: [],
    kind: k,
    level: quizLevel,
  };
  loadSession();
}
function roundSummary() {
  const s = session;
  return (
    head() +
    "<h1>" +
    s.name +
    ' complete</h1><div class="box"><h2>' +
    s.score +
    " / " +
    s.list.length +
    " correct</h2>" +
    bar((s.score * 100) / s.list.length) +
    "<b>" +
    Math.round((s.score * 100) / s.list.length) +
    "% accuracy</b></div>" +
    (s.kind === 3 ? btn("askSize(3)", "Choose next set") : "") +
    (s.missed.length
      ? btn("startRound(session.missed.map(x=>x.n),2)", "Retry mistakes") +
        "<h3>Review answers</h3>" +
        s.missed
          .map(({ n, i }) => {
            let u = question(n);
            return (
              '<div class="box"><small>' +
              u.a.name +
              "</small><b>" +
              u.prompts.join(" · ") +
              '</b><p class="box bad">You chose<br>' +
              u.options[i].join("<br>") +
              '</p><p class="box ok">Correct answer<br>' +
              u.options[u.right].join("<br>") +
              "</p></div>"
            );
          })
          .join("")
      : '<div class="box ok">All answers correct!</div>') +
    btn("go(3)", "View progress")
  );
}
function practice() {
  return (
    head() +
    '<h1>Practice</h1><div class="grid">' +
    item(
      "examEntry()",
      "clock-3",
      2,
      d.exam ? "Resume exam" : "Timed exam",
      "100 papers · 10 or 20 questions",
    ) +
    item(
      "openPanel('interview')",
      "briefcase-business",
      1,
      "Interview room",
      "Practice speaking and writing",
    ) +
    item("go(2)", "bookmark", 0, "Saved questions", "Review bookmarks") +
    item("openDrill(0)", "layers", 3, "Skills lab", "300 graded exercises") +
    item(
      "askSize(0)",
      "calendar-days",
      0,
      "Daily challenge",
      "10 or 20 questions · Daily set",
    ) +
    item(
      "askSize(1)",
      "graduation-cap",
      2,
      "Interview mock test",
      "10 or 20 mixed questions",
    ) +
    item(
      "askSize(2)",
      "refresh-cw",
      4,
      "Review mistakes",
      wrong().length + " to retry",
    ) +
    (dueCount()
      ? item(
          "startCards()",
          "layers",
          3,
          "Flashcards",
          dueCount() + " new or due for review",
        )
      : "<p>All cards reviewed for now.</p>") +
    '</div><div class="box"><b>How practice works</b><p>Each topic has 10 examples. The 100 questions include 20 single prompts, 45 pairs and 35 triples. Match each task to its command or concept in the same order. Treat tasks independently.</p><small>Scores count your latest answer per question. Leaving a test ends that round.</small></div>'
  );
}
function saved() {
  return (
    head() +
    '<h1>Saved</h1><div class="grid">' +
    (Object.keys(d.marks)
      .map((n) => {
        let u = question(+n);
        return item(
          "jump(" + n + ")",
          u.a.icon,
          2,
          u.a.name + " · " + ((+n % 100) + 1),
          u.prompts.join(" · "),
        );
      })
      .join("") || "<p>Tap the bookmark on any question to save it here.</p>") +
    "</div>"
  );
}
function progress() {
  let total = Object.keys(d.scores).length,
    w = wrong().length;
  return (
    head() +
    `<h1>My progress</h1>${records()}${extras()}${studyStats()}${streakUI()}<div class="box"><div class="row"><b>${total} / 6,000 tried</b><b>${total ? Math.round((100 * (total - w)) / total) : 0}% correct</b></div>${bar(total / 60)}${total - w} correct · ${w} to review<small>${d.days[day()] || 0} attempts today · ${Object.keys(d.days).length} study days</small></div>${w ? btn("page=1;askSize(2)", "Retry mistakes") : ""}<h3>Topic accuracy</h3><div class="grid">${
      topics
        .map((a, i) => {
          let [r, w] = stat(i);
          return { i, a, r, w };
        })
        .filter((x) => x.r + x.w)
        .sort((a, b) => b.w - a.w)
        .map((x) =>
          item(
            "openTopic(" + x.i + ",true)",
            x.a.icon,
            x.i,
            x.a.name,
            x.r + " correct · " + x.w + " wrong",
          ),
        )
        .join("") || "<small>Answer an MCQ to start tracking.</small>"
    }</div><div class="box"><b>Device storage</b><p>Progress stays in this app on this device. Clearing app data removes it.</p><small id="offline">${location.protocol === "file:" ? "Local edition · Offline assets included" : "Checking offline status…"}</small></div>`
  );
}
function render(top = true) {
  document.body.dataset.scale = d.size;
  document.body.className =
    (d.dark ? (d.amoled ? "dark black " : "dark ") : "") +
    (panel || deck || (mode >= 0 && !done) ? "studying" : "");
  app.innerHTML =
    (!storage ? "<p>Storage unavailable. Progress is temporary.</p>" : "") +
    (panel
      ? panelView()
      : deck
        ? cards()
        : done
          ? roundSummary()
          : mode >= 0
            ? lesson()
            : [overview, practice, saved, progress, labMenu, home][page]() +
              (page === 2 ? libraryTools() : ""));
  $("nav").innerHTML = ["Home", "Learn", "Terminal", "Practice", "Profile"]
    .map((s, i) =>
      B(
        "go(" + [0, 5, 4, 1, 3][i] + ")",
        I(["house", "book-open", "square-terminal", "zap", "chart-column"][i]) +
          s,
        page === [0, 5, 4, 1, 3][i] ? "on" : "",
      ),
    )
    .join("");
  if (mode < 0 && !panel && !deck && page === 5 && search) {
    $(".chips").hidden = true;
    $(".chips").style.display = "none";
  }
  if ($("#list") && $("input[type=search]"))
    $("input[type=search]").value = query;
  if (mode === 0 && !panel && !deck) {
    document.querySelectorAll(".box code.terminal").forEach((el) => {
      let b = document.createElement("button");
      b.className = "link";
      b.innerHTML = I("copy") + " Copy";
      b.onclick = () => {
        copyText(el.textContent);
        b.textContent = "Copied";
      };
      el.after(b);
    });
  }
  if ($("#offline") && location.protocol !== "file:") {
    $("#offline").textContent = "Offline setup pending · Use HTTPS";
    if (navigator.serviceWorker)
      navigator.serviceWorker.ready.then(() => {
        if ($("#offline"))
          $("#offline").textContent = "Ready for offline study";
      });
  }
  if (top) window.scrollTo(0, 0);
}
function back() {
  if (panel) {
    closePanel();
    return true;
  }
  if (drawer) {
    drawer = false;
    render(false);
    return true;
  }
  if (deck) {
    endCards();
    return true;
  }
  if (search && mode < 0 && page === 5) {
    toggleSearch();
    return true;
  }
  if (mode >= 0 || page) {
    go(mode >= 0 ? page : 0);
    return true;
  }
  return false;
}
render();
if (location.protocol !== "file:" && navigator.serviceWorker)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
