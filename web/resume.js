// Practice rounds use a running deadline until Pause or Back is pressed.
function checkpoint(paused = false) {
  if (!session || done) return;
  const now = Date.now();
  const s = {
    ...session,
    spent: now - session.started,
    saved: now,
    paused,
    left: session.deadline ? Math.max(0, session.deadline - now) : null,
  };
  d.pending = [s, ...(d.pending || []).filter((x) => x.uid !== s.uid)].slice(
    0,
    3,
  );
  save();
}
function continueRound(index) {
  const s = d.pending[index];
  if (!s) return;
  const now = Date.now();
  session = {
    ...s,
    started: s.paused ? now - s.spent : s.started,
    deadline: s.paused && s.left !== null ? now + s.left : s.deadline,
  };
  panel = "";
  drawer = false;
  deck = null;
  page = 1;
  done = false;
  mode = 2;
  const n = s.list[s.at];
  t = Math.floor(n / 100);
  q = n % 100;
  answer = s.picks[n] ?? -1;
  if (session.deadline && session.deadline <= now) {
    finishQuiz();
    return;
  }
  checkpoint();
  render();
}
function continueList(home = false) {
  const rows = d.pending || [];
  if (!rows.length) return "";
  return (
    '<section class="resumeList"><div class="row"><h2>Continue quiz</h2>' +
    (home
      ? B("go(1)", "Practice →", "link")
      : "<small>Last 3 unfinished</small>") +
    "</div>" +
    rows
      .slice(0, home ? 1 : 3)
      .map((s, i) => {
        const title =
          s.kind === 3
            ? topics[Math.floor(s.list[0] / 100)].name
            : s.name + " quiz";
        const expired = !s.paused && s.deadline && s.deadline <= Date.now();
        return item(
          "continueRound(" + i + ")",
          expired ? "clock-3" : "clipboard",
          1,
          esc(title),
          (expired
            ? "See score"
            : "Resume · Q" + (s.at + 1) + " of " + s.list.length) +
            " · " +
            Object.keys(s.picks).length +
            " answered" +
            (s.paused && s.left != null
              ? " · " + duration(s.left) + " left"
              : ""),
        );
      })
      .join("") +
    "</section>"
  );
}
function revisionView() {
  const groups = new Map();
  for (const n of wrong()) {
    const i = Math.floor(n / 100);
    groups.set(i, (groups.get(i) || 0) + 1);
  }
  return (
    subhead("Topic revision") +
    "<h2>Where to practise</h2><p>Topics with the most mistakes come first. A correct retry clears that question from this list.</p>" +
    (groups.size
      ? [...groups]
          .sort((a, b) => b[1] - a[1])
          .map(([i, count]) =>
            item(
              "reviseTopic(" + i + ")",
              topics[i].icon,
              i,
              topics[i].name,
              count + " to retry",
            ),
          )
          .join("")
      : '<div class="box">No mistakes to review yet.</div>' +
        btn("go(1)", "Choose a quiz"))
  );
}
function reviseTopic(i) {
  t = i;
  level = 0;
  askSize(3);
  filterMode = "mistakes";
  quizSize = Math.min(poolFor(3).length, d.lastCount || 10);
  render();
}
