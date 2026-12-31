let selectedDate = 0,
  speechAt = -1;
function voiceStatus(msg) {
  const node = $("#voiceStatus");
  if (node) node.textContent = msg;
}
function speechResult(text) {
  const i = speechAt;
  speechAt = -1;
  if (i < 0) return;
  if (!text) {
    voiceStatus("No transcript received. Try again or type your answer.");
    return;
  }
  d.responses[i] = ((d.responses[i] || "") + " " + text).trim().slice(0, 1600);
  delete d.checked[i];
  save();
  if (panel === "interview" && interviewAt === i) {
    $("#response").value = d.responses[i];
    voiceStatus("Transcript saved. Check Linux terms before comparing.");
  }
}
function dictate() {
  if (speechAt !== -1) return;
  speechAt = interviewAt;
  voiceStatus("Listening…");
  const lang = $("#speechLang").value;
  if (window.NativePrep?.dictate) {
    NativePrep.dictate(lang);
    return;
  }
  try {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new R();
    r.lang = lang;
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e) => speechResult(e.results[0][0].transcript);
    r.onerror = () => speechResult("");
    r.onend = () => {
      if (speechAt !== -1) speechResult("");
    };
    r.start();
  } catch {
    speechAt = -1;
    voiceStatus(
      "Voice input unavailable. Use your keyboard microphone or type.",
    );
  }
}
function voiceUI() {
  return (
    '<div class="row"><select aria-label="Speech language" id="speechLang"><option value="en-IN">English</option><option value="hi-IN">हिन्दी</option></select>' +
    B("dictate()", "Speak answer", "btn") +
    '</div><small id="voiceStatus" role="status">Your speech provider may process audio online. Only the transcript is saved by this app.</small>'
  );
}
function checkedAnswer() {
  if (!d.responses[interviewAt]?.trim()) {
    voiceStatus("Record or type an answer first.");
    return;
  }
  d.checked[interviewAt] = 1;
  save();
  render(false);
}
function reviewDate(i) {
  const dt = new Date();
  dt.setDate(dt.getDate() + i);
  return dt;
}
function scheduled(i) {
  const dt = reviewDate(i);
  dt.setHours(23, 59, 59, 999);
  return Object.keys(d.due)
    .map(Number)
    .filter((k) =>
      i
        ? new Date(d.due[k].at).toDateString() === dt.toDateString()
        : d.due[k].at <= dt,
    );
}
function calendarView() {
  const list = scheduled(selectedDate);
  return (
    subhead("Revision calendar") +
    '<h2>Next 16 days</h2><p>Remembered cards return after 1, 3, 7 and 15 days. Missed cards stay due today.</p><div class="dates">' +
    Array.from({ length: 16 }, (_, i) =>
      B(
        "selectedDate=" + i + ";render(false)",
        "<small>" +
          (i
            ? reviewDate(i).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })
            : "Today") +
          "</small><b>" +
          scheduled(i).length +
          "</b>",
        selectedDate === i ? "active" : "",
      ),
    ).join("") +
    "</div><h3>" +
    (selectedDate
      ? reviewDate(selectedDate).toDateString()
      : "Today and overdue") +
    "</h3>" +
    (list.length
      ? btn(
          "dateDeck()",
          selectedDate ? "Practise early" : "Review up to 10 cards",
        ) +
        list
          .map(
            (k) =>
              '<div class="box">' +
              esc(topics[Math.floor(k / 10)].name) +
              " · " +
              esc(topics[Math.floor(k / 10)].items[k % 10][0]) +
              "</div>",
          )
          .join("")
      : "<p>No cards scheduled. Rate a flashcard to add it here.</p>" +
        btn("panel='';startCards()", "Open flashcards"))
  );
}
function dateDeck() {
  const list = scheduled(selectedDate)
    .sort((a, b) => d.due[a].at - d.due[b].at)
    .slice(0, 10);
  if (!list.length) return;
  panel = "";
  deck = { list, i: 0, known: 0, topic: -1 };
  flipped = false;
  drawer = false;
  render();
}
function progressSix() {
  const count = (o) => Object.values(o || {}).filter(Boolean).length;
  const correct = count(d.scores),
    labs = count(d.labs),
    units = count(d.units),
    spoken = count(d.checked),
    fixed = count(d.fixes);
  const coverage = topics.map(
    (_, i) =>
      Array.from({ length: 100 }, (_, j) => d.scores[i * 100 + j]).filter(
        Boolean,
      ).length,
  );
  const broad = coverage.reduce((n, v) => n + Math.min(5, v), 0);
  const scores = [
    ["Topic practice", broad, 300, 35, "go(5)"],
    ["Terminal labs", labs, 20, 25, "go(4)"],
    ["Server repairs", fixed, repairs.length, 15, "go(4)"],
    ["Skills exercises", units, 300, 15, "openDrill(0)"],
    ["Interview self-review", spoken, 20, 10, "openPanel('interview')"],
  ];
  const score = Math.floor(
    scores.reduce((a, [, v, max, w]) => a + w * Math.min(v / max, 1), 0),
  );
  const xp =
    count(d.read) * 2 +
    count(d.earned) * 3 +
    labs * 25 +
    fixed * 40 +
    units * 5 +
    spoken * 10;
  return {
    score,
    scores,
    xp,
    level: 1 + Math.floor(xp / 250),
    badges: [
      ["First 10 correct", correct >= 10],
      ["Field reader", count(d.read) >= 30],
      ["Terminal operator", labs >= 10],
      ["Incident solver", fixed === repairs.length],
      ["Interview practice", spoken >= 5],
      ["All-rounder", score >= 75],
    ],
  };
}
function readiness() {
  const { score, scores, xp, level, badges } = progressSix();
  return (
    subhead("Job readiness") +
    '<section class="sheet"><small>STUDY PROGRESS</small><div class="sixScore">' +
    score +
    " / 100</div>" +
    bar(score) +
    "<p>A practice checklist, not a hiring prediction. Each topic contributes up to five correct questions. Interview credit is self-reported.</p></section><h2>Skills breakdown</h2>" +
    scores
      .map(([label, n, max, w, action]) =>
        item(
          action,
          "target",
          1,
          label,
          n + " / " + max + " · " + w + " points possible",
        ),
      )
      .join("") +
    "<h2>Level " +
    level +
    " · " +
    xp +
    " XP</h2>" +
    bar((xp % 250) / 2.5) +
    "<p>" +
    (250 - (xp % 250)) +
    ' XP to the next level</p><small>First completion only · Lesson 2, correct MCQ 3, exercise 5, interview review 10, lab 25, repair 40.</small><div class="sixGrid">' +
    badges
      .map(
        ([title, on]) =>
          '<div class="box">' +
          I(on ? "trophy" : "lock-keyhole") +
          " " +
          title +
          "<small>" +
          (on ? "Earned" : "Locked") +
          "</small></div>",
      )
      .join("") +
    "</div>"
  );
}
function studioSix() {
  const s = progressSix();
  return (
    '<h2>Job preparation</h2><div class="sixGrid">' +
    item(
      "openPanel('readiness')",
      "trophy",
      1,
      "Job readiness",
      s.score + "/100 · Level " + s.level,
    ) +
    item(
      "openPanel('calendar')",
      "calendar-days",
      3,
      "Revision",
      scheduled(0).length + " due today",
    ) +
    item(
      "openPanel('diagrams')",
      "notebook-pen",
      2,
      "Visual notes",
      "60 diagrams",
    ) +
    item(
      "openPanel('interview')",
      "volume-2",
      4,
      "Voice interview",
      "20 questions",
    ) +
    "</div>"
  );
}
const repairs = [
  [
    "Restore the website",
    "A deployment left the web service stopped. The configuration check has passed.",
    [
      "systemctl status httpd",
      "systemctl start httpd",
      "curl -I http://localhost",
    ],
    [
      "httpd.service · inactive (dead)",
      "Started httpd.service",
      "HTTP/1.1 200 OK",
    ],
    "Service recovery is complete only after the local HTTP check succeeds.",
  ],
  [
    "Restore the report",
    "The nightly report is missing. A known-good copy exists under /backup.",
    [
      "ls /reports",
      "cp /backup/daily.txt /reports/daily.txt",
      "cmp /backup/daily.txt /reports/daily.txt",
    ],
    ["(empty)", "Copy restored", "Files match · exit 0"],
    "Compare the restored copy to the expected source before closing the ticket.",
  ],
  [
    "Repair access",
    "The owner needs read/write and the team needs read-only access. The group assignment is already correct.",
    ["ls -l report", "chmod 640 report", "ls -l report"],
    [
      "-rw------- akash team report",
      "Mode changed",
      "-rw-r----- akash team report",
    ],
    "Only group read access was added. Other users still have no permissions.",
  ],
  [
    "Reload Nginx",
    "An approved configuration is ready. Validate it, reload the service and verify the local endpoint.",
    ["nginx -t", "systemctl reload nginx", "curl -I http://localhost"],
    [
      "Configuration test successful",
      "Reloaded nginx.service",
      "HTTP/1.1 200 OK",
    ],
    "Test syntax before a reload and check the application response afterwards.",
  ],
  [
    "Restore scheduling",
    "The scheduler should run now and after reboot. Its jobs are already configured.",
    [
      "systemctl is-enabled crond",
      "systemctl enable --now crond",
      "systemctl is-active crond",
      "systemctl is-enabled crond",
    ],
    ["disabled", "Enabled and started crond", "active", "enabled"],
    "Active describes the present state. Enabled describes boot configuration.",
  ],
];
function repairMenu() {
  return (
    "<h2>Server repairs</h2><small>Guided simulations · diagnose, change, verify</small>" +
    repairs
      .map(([name, desc], i) =>
        item(
          "startLab(" + (20 + i) + ")",
          d.fixes[i] ? "circle-check" : "wrench",
          3,
          name,
          desc,
        ),
      )
      .join("")
  );
}
function shellText(line) {
  const m = line.match(/^echo (.+?) (>>?) (\S+)$/);
  if (m) {
    const p = resolvePath(m[3]),
      f = fs.get(p);
    if (!fs.get(parentPath(p))?.dir || f?.dir)
      throw Error("Choose a file in an existing directory.");
    fs.set(p, {
      m: f?.m || "644",
      txt:
        (m[2] === ">>" ? f?.txt || "" : "") +
        m[1].replace(/^(['"])(.*)\1$/, "$2") +
        "\n",
    });
    return "";
  }
  const [op, arg, path] = line.split(" ");
  if (["grep", "wc", "sort", "head", "tail"].includes(op)) {
    const f = fs.get(
      resolvePath(op === "grep" || op === "wc" ? path || "." : arg || "."),
    );
    if (!f || f.dir) throw Error("Choose a text file.");
    const text = f.txt || "",
      rows = text ? text.replace(/\n$/, "").split("\n") : [];
    if (op === "wc" && arg === "-l")
      return text.split("\n").length - 1 + " " + path;
    if (op === "grep")
      return rows.filter((x) => x.includes(arg)).join("\n") || "No matches";
    if (op === "sort") return rows.sort().join("\n");
    if (op === "head" || op === "tail")
      return (op === "head" ? rows.slice(0, 10) : rows.slice(-10)).join("\n");
    throw Error("Try wc -l FILE");
  }
  return null;
}
