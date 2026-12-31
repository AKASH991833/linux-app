let deck = null,
  flipped = false,
  drawer = false;
function reading() {
  return (
    '<div class="box settings"><div class="row"><b>Reading settings</b>' +
    icon("drawer=false;render(false)", "x", "Close settings") +
    "</div>" +
    readerSettings() +
    '<small>Text size</small><div class="tabs">' +
    ["Standard", "Large", "Extra large"]
      .map((v, i) =>
        B(
          "d.size=" + i + ";save();render(false)",
          v,
          i === d.size ? "active" : "",
        ),
      )
      .join("") +
    "</div>" +
    B(
      "d.amoled=!d.amoled;d.dark=true;save();render(false)",
      d.amoled ? "Use Dark Glass" : "Use AMOLED black",
      "link",
    ) +
    '<small>Line spacing</small><div class="tabs">' +
    [1.4, 1.6, 1.9]
      .map((v, i) =>
        B(
          "d.spacing=" + v + ";save();render(false)",
          ["Compact", "Normal", "Relaxed"][i],
          v === d.spacing ? "active" : "",
        ),
      )
      .join("") +
    '</div><small>Display name</small><div class="row"><input id="displayName" maxlength="26" placeholder="Your name"><button class="link" onclick="studyName()">Save</button></div>' +
    '<small>Daily goal · MCQ attempts</small><div class="tabs">' +
    [5, 10, 20, 30]
      .map((n) =>
        B(
          "d.goal=" + n + ";save();render(false)",
          n,
          n === d.goal ? "active" : "",
        ),
      )
      .join("") +
    "</div>" +
    B(
      "d.dark=!d.dark;save();render(false)",
      I(d.dark ? "sun" : "moon") +
        " Use " +
        (d.dark ? "light" : "dark") +
        " mode",
      "link",
    ) +
    "</div>"
  );
}
function toolsRow() {
  let today = d.days[day()] || 0,
    per = Math.min(100, (100 * today) / d.goal);
  return (
    '<div class="quick">' +
    B("go(1);startCards()", I("layers") + " Flashcards", "flash") +
    B(
      "go(3)",
      '<span class="ring" style="--val:' +
        per +
        '%"></span> Today · ' +
        today +
        "/" +
        d.goal,
      "goal",
    ) +
    "</div>"
  );
}
function lookup() {
  const term = query.toLowerCase().trim();
  let hits = [];
  topics.forEach((a, i) => {
    if (a.name.toLowerCase().includes(term))
      hits.push(item("showTopic(" + i + ")", a.icon, i, a.name, "Open topic"));
    a.items.forEach(([cmd, what], j) => {
      if ((cmd + " " + what).toLowerCase().includes(term))
        hits.push(
          item(
            "jump(" + (100 * i + 10 + j) + ")",
            "square-terminal",
            i,
            esc(cmd),
            esc(what) + " · " + a.name,
          ),
        );
    });
  });
  return hits.join("") || "<p>No matches. Try chmod, SSH or memory.</p>";
}
function startCards(topic = -1) {
  let list = [];
  topics.forEach((a, i) =>
    a.items.forEach((_, j) => {
      const n = i * 10 + j;
      if (
        (topic === -1 || topic === i) &&
        (topic !== -1 || !d.due[n] || d.due[n].at <= Date.now())
      )
        list.push(n);
    }),
  );
  if (!list.length) {
    go(1);
    return;
  }
  for (let k = list.length - 1; k > 0; k--) {
    let r = Math.floor(Math.random() * (k + 1));
    [list[k], list[r]] = [list[r], list[k]];
  }
  list.sort((a, b) => Number(!d.due[a]) - Number(!d.due[b]));
  deck = { list: list.slice(0, 10), i: 0, known: 0, topic };
  flipped = false;
  drawer = false;
  render();
}
function rate(yes) {
  if (!flipped || !deck) return;
  const n = deck.list[deck.i],
    stage = yes ? Math.min(4, 1 + ((d.due[n] || {}).stage || 0)) : 0;
  d.due[n] = { stage, at: Date.now() + [0, 1, 3, 7, 15][stage] * 86400000 };
  deck.known += Number(yes);
  deck.i++;
  if (deck.i === deck.list.length) credit("lab");
  flipped = false;
  save();
  render();
}
function cards() {
  let x = deck,
    headUI =
      "<header>" +
      icon("endCards()", "arrow-left", "Back") +
      '<b class="grow">Flashcards</b>' +
      B("drawer=!drawer;render(false)", "Aa", "ic", "Reading settings") +
      "</header>" +
      (drawer ? reading() : "");
  if (x.i === x.list.length)
    return (
      headUI +
      '<h1>Round complete</h1><div class="box"><h2>' +
      x.known +
      " / " +
      x.i +
      " remembered</h2>Missed cards stay available for review. Correct answers return after 1, 3, 7 and 15 days.</div>" +
      btn("endCards()", "Done")
    );
  let n = x.list[x.i],
    a = topics[Math.floor(n / 10)],
    [cmd, task] = a.items[n % 10];
  return (
    headUI +
    '<div class="row"><b>' +
    a.name +
    "</b><small>" +
    (x.i + 1) +
    " / " +
    x.list.length +
    "</small></div>" +
    bar((x.i * 100) / x.list.length) +
    '<div class="sheet"><small>RECALL THE COMMAND OR TERM</small><h2>' +
    esc(task[0].toUpperCase() + task.slice(1)) +
    "</h2>" +
    (flipped
      ? '<code class="terminal">' + esc(cmd) + "</code><p>" + a.h + "</p>"
      : "") +
    "</div>" +
    (flipped
      ? '<div class="row">' +
        B("rate(false)", "Review again", "btn secondary") +
        B("rate(true)", "Got it", "btn") +
        "</div>"
      : btn("flipped=true;render()", "Show answer"))
  );
}
function endCards() {
  deck = null;
  drawer = false;
  render();
}
function dueCount() {
  return 600 - Object.values(d.due).filter((x) => x.at > Date.now()).length;
}
function showTopic(i) {
  level = 0;
  openTopic(i);
}
