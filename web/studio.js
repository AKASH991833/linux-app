let panel = "",
  exam = null,
  interviewAt = 0,
  reveal = false,
  track = 0,
  report = false;
const paths = [
  "Linux fresher",
  "L1 support",
  "L2 administration",
  "L3 administration",
  "Desktop support",
  "Technical support",
  "Cloud support",
  "DevOps basics",
  "HR interview",
  "System scenarios",
];
const interviews = `
What is the difference between the kernel and a shell?|The kernel manages resources. A shell interprets user commands.|Bash asks the kernel to start a process and access files. uname -r shows the running kernel release. echo $SHELL shows the configured shell variable.|Kernel hardware sambhalta hai. Shell commands samajhta hai.
How would you explain chmod 640?|Owner can read and write. Group can read. Others have no access through the normal mode bits.|Read is 4 and write is 2. Check ls -l after changing a regular file and inspect ACLs when effective access is unexpected.|6 owner ke liye, 4 group ke liye aur 0 others ke liye hai.
A user says a website is down. What do you ask first?|Confirm impact, affected URL, exact error and start time.|Check whether other users are affected. Compare DNS lookup, the HTTP response and service health. Record evidence before escalating.|Pehle scope samjho aur exact error likho.
A user cannot log in. What do you check?|Identify the failure stage and verify the account status.|Check whether the host is reachable. Inspect the login service logs, getent passwd and chage output. Verify identity before any reset.|Network aur account problem ko alag check karo.
Why can a filesystem refuse writes when df shows free space?|Inodes or a quota may be exhausted. The mount may also be read-only.|Compare df -h and df -i, inspect quota and findmnt options, then check logs for filesystem errors.|Sirf GB dekhne se inode ka issue nahi dikhta.
What is your process for growing an XFS logical volume?|Verify the mount, backups, LV mapping and free VG extents before an approved expansion.|Use findmnt, lvs and vgs. Plan LV and filesystem growth, then verify the new capacity. XFS cannot be shrunk in place.|LV aur filesystem dono ka size verify karo.
What is split brain?|Two isolated cluster members may both believe they own a resource.|Quorum controls which partition can operate. Fencing isolates a failed node before restarting shared workloads elsewhere.|Dono nodes ek hi storage par write karenge to data risk mein hai.
How would you investigate high load with low CPU use?|Check for blocked tasks and I/O pressure.|Compare vmstat blocked tasks with disk latency and processes in D state. Look for storage or network mount delays before tuning CPU.|Load mein I/O wait wale tasks bhi ho sakte hain.
A USB drive is missing from the desktop. What next?|Check enumeration, block devices and mount state.|Compare lsusb and lsblk, then read recent kernel messages. Avoid formatting a disk whose contents are unknown.|Pehle device detect hua ya nahi dekho.
Only one desktop user has a blank screen. How do you narrow it down?|Compare a known working session and the affected user’s session logs.|Check the home filesystem, ownership, session type and failed user services. Preserve the profile before any changes.|User profile ko bina backup delete mat karo.
How do you escalate a support ticket?|Include impact, timeline, evidence and the specific help required.|Summarize completed checks and results. Redact passwords and customer data. Assign ownership and give a next update time.|Sirf issue forward karne ke bajay kiye hue checks bhi bhejo.
How do you verify a fix?|Reproduce the original operation and confirm the outcome with the user.|Check metrics and logs after the fix. Record the change and any rollback instructions before closing.|Service start hone ke baad actual user ka kaam test karo.
Which storage fits a VM disk and which fits archive objects?|Use block storage for the VM disk and object storage for archive objects.|On AWS compare EBS with S3. Review access, lifecycle, recovery and cost requirements.|VM disk aur backup object ka use alag hai.
A cloud VM is unreachable. Where do you start?|Check instance health and the expected access path.|Verify address, route and cloud firewall rules. Then inspect the host firewall and service through an approved console.|Cloud aur VM ke network controls dono dekho.
What does idempotence mean in Ansible?|Repeated runs converge on the same desired state without unnecessary changes.|A package task requesting present should do nothing on the second run if already installed. Check changed counts.|Same task dobara chalne par extra change nahi hona chahiye.
How would you investigate an exiting container?|Read its exit code, logs and configured entrypoint.|Compare docker ps -a with docker logs and inspect. Check environment, mounts and resource limits without exposing secrets.|Pehle exit reason samjho phir restart karo.
Tell me about yourself as a fresher.|Give your education, practical Linux work and target role.|Use a real example. I practiced user management and service troubleshooting on a RHEL VM. I am looking for a junior Linux support role. Adapt this to your own experience.|Apni actual practice ko short example se batao.
What do you do when you do not know the answer?|Acknowledge the gap, collect facts and ask for guidance when risk is high.|Explain how you would check documentation, reproduce in a lab and share a verified result. Avoid claiming experience you do not have.|Guess karne ke bajay verification ka plan batao.
Why might a web server return 403 despite correct Unix permissions?|Access may be restricted by server rules, parent directory permissions or SELinux.|Check the error log, namei -l, file labels and AVC records. Correct the specific policy or label issue after validation.|SELinux disable karne se pehle denial ka reason dekho.
How do you handle a full production filesystem?|Confirm impact, find the largest consumers and protect critical data.|Compare df, du and open deleted files. Coordinate approved cleanup or expansion, then verify writes and add monitoring.|Bina review logs delete mat karo. Pehle root cause dekho.
`
  .trim()
  .split("\n")
  .map((s) => s.split("|"));
function openPanel(name) {
  drawer = false;
  if (name === "history") historyAt = -1;
  panel = name;
  render();
}
function closePanel() {
  if (panel === "exam" && exam && !report) pauseExam();
  panel = "";
  drawer = false;
  render();
}
function subhead(s) {
  return (
    "<header>" +
    icon("closePanel()", "arrow-left", "Back") +
    '<b class="grow">' +
    s +
    "</b>" +
    B("drawer=!drawer;render(false)", "Aa", "ic", "Reading settings") +
    "</header>" +
    (drawer ? reading() : "")
  );
}
function say(s) {
  if (window.NativePrep) NativePrep.speak(s);
  else if (window.speechSynthesis) {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(s));
  } else alert("Speech is unavailable on this device.");
}
function interview() {
  let [q, a, detail, h] = interviews[interviewAt];
  return (
    subhead("Interview room") +
    '<select class="wide" aria-label="Interview role" onchange="interviewAt=+this.value*2;reveal=false;render()">' +
    paths
      .map(
        (v, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === Math.floor(interviewAt / 2) ? "selected" : "") +
          ">" +
          v +
          "</option>",
      )
      .join("") +
    '</select><div class="sheet"><small>QUESTION ' +
    (interviewAt + 1) +
    " OF " +
    interviews.length +
    "</small><h2>" +
    q +
    "</h2>" +
    B("say(interviews[interviewAt][0])", I("volume-2") + " Listen", "link") +
    voiceUI() +
    '<textarea id="response" placeholder="Speak or type your answer" oninput="d.responses[interviewAt]=this.value;delete d.checked[interviewAt]; save()" maxlength="1600">' +
    esc(d.responses[interviewAt] || "") +
    "</textarea></div>" +
    (reveal
      ? '<article class="paper"><h3>Short answer</h3><p class="lead">' +
        a +
        "</p><h3>Explain it</h3><p>" +
        detail +
        '</p><div class="box soft">' +
        h +
        "</div></article>" +
        B(
          "checkedAnswer()",
          d.checked[interviewAt] ? "Reviewed ✓" : "I compared my answer",
          "btn",
        ) +
        B("say(interviews[interviewAt][1])", "Listen to answer", "link")
      : btn("reveal=true;render(false)", "Show model answer")) +
    '<div class="row">' +
    B("changeInterview(-1)", "← Previous", "link") +
    B("changeInterview(1)", "Next question →", "link") +
    "</div>"
  );
}
function changeInterview(n) {
  interviewAt = (interviewAt + n + interviews.length) % interviews.length;
  reveal = false;
  render();
}
function examStart() {
  let id = +$("#paper").value,
    seed = id * 9103,
    arr = [];
  if (!$("#examSize").reportValidity()) return;
  const size = +$("#examSize").value;
  for (let i = 0; i < size; i++) {
    let n = (seed + i * 313) % 6000;
    arr.push(n);
  }
  exam = {
    list: arr,
    id,
    at: 0,
    picks: {},
    flag: {},
    left: size * 60,
    negative: $("#negative").checked,
  };
  report = false;
  resumeExam();
}
function resumeExam() {
  exam = d.exam || exam;
  report = false;
  exam.end = Date.now() + 1000 * exam.left;
  d.exam = exam;
  save();
  openPanel("exam");
}
function pauseExam() {
  exam.left = Math.max(0, Math.ceil((exam.end - Date.now()) / 1000));
  delete exam.end;
  d.exam = exam;
  save();
}
function finishExam() {
  report = true;
  let solved = 0,
    incorrect = 0;
  exam.list.forEach((n, j) => {
    if (exam.picks[j] == null) return;
    let correct = exam.picks[j] === question(n).right;
    d.scores[n] = +correct;
    if (correct) d.earned[n] = 1;
    correct ? solved++ : incorrect++;
  });
  d.days[day()] = (d.days[day()] || 0) + solved + incorrect;
  exam.score = solved - (exam.negative ? 0.25 : 0) * incorrect;
  let answers = {};
  exam.list.forEach((n, j) => {
    if (exam.picks[j] != null) answers[n] = exam.picks[j];
  });
  rememberRound("Exam", exam.list, answers, exam.score);
  d.results.unshift({
    id: exam.id,
    score: exam.score,
    size: exam.list.length,
    date: day(),
  });
  d.results = d.results.slice(0, 100);
  credit("quiz");
  d.exam = null;
  save();
  render();
}
function examView() {
  if (!exam) return "";
  let i = exam.at,
    u = question(exam.list[i]),
    choice = exam.picks[i];
  return (
    subhead("Mock paper " + exam.id) +
    (report
      ? "<h2>Score · " +
        exam.score +
        " / " +
        exam.list.length +
        "</h2><small>Select a number to review your answer.</small>"
      : '<div class="row"><b id="timeLeft">' +
        clockText() +
        "</b>" +
        B("closePanel()", "Pause & exit", "link") +
        "</div>") +
    (report
      ? ""
      : '<details class="box"><summary>Jump to question · ' +
        Object.keys(exam.picks).length +
        " answered</summary>") +
    '<div class="numbers">' +
    exam.list
      .map((n, j) =>
        B(
          "exam.at=" + j + ";render()",
          j + 1,
          j === i
            ? "selected"
            : report
              ? exam.picks[j] === question(n).right
                ? "ok"
                : "bad"
              : exam.flag[j]
                ? "flag"
                : exam.picks[j] != null
                  ? "ok"
                  : "",
        ),
      )
      .join("") +
    "</div>" +
    (report ? "" : "</details>") +
    "<small>" +
    u.a.name +
    " · " +
    (i + 1) +
    " / " +
    exam.list.length +
    "</small>" +
    promptUI(u) +
    u.options
      .map((v, j) =>
        B(
          report ? "" : "exam.picks[exam.at]=" + j + ";save();render(false)",
          "<b>" + "ABCD"[j] + "</b><span>" + v.join("<br>") + "</span>",
          "item opt " +
            (report && j === u.right
              ? "ok"
              : choice === j
                ? report
                  ? "bad"
                  : "chosen"
                : ""),
        ),
      )
      .join("") +
    (report
      ? '<div class="box">' +
        (choice == null
          ? "Skipped"
          : choice === u.right
            ? "Correct"
            : "Incorrect") +
        " · " +
        u.ids.map((k) => u.a.items[k].map(esc).join(" → ")).join("<br>") +
        "</div>"
      : B(
          "exam.flag[exam.at]=!exam.flag[exam.at];save();render(false)",
          exam.flag[i] ? "Unflag" : "Mark for review",
          "link",
        )) +
    '<div class="row">' +
    B("exam.at=Math.max(0,exam.at-1);render()", "Previous", "link") +
    B(
      "exam.at=(exam.at+1)%exam.list.length;render()",
      choice == null && !report ? "Skip →" : "Next →",
      "link",
    ) +
    "</div>" +
    (report ? "" : pad(u, true)) +
    (report
      ? btn("closePanel()", "Done")
      : btn(
          "if(confirm(&quot;Submit this exam?&quot;))finishExam()",
          "Submit · " + Object.keys(exam.picks).length + " answered",
        ))
  );
}
function clockText() {
  let left = Math.max(0, Math.ceil((exam.end - Date.now()) / 1000));
  return Math.floor(left / 60) + "m " + (left % 60) + "s";
}
setInterval(() => {
  if (panel === "exam" && exam && !report) {
    if (exam.end <= Date.now()) finishExam();
    else if ($("#timeLeft")) $("#timeLeft").textContent = clockText();
  }
}, 500);
function examSetup() {
  return (
    subhead("Timed exam") +
    '<h1>Choose your exam</h1><label>Questions · 1–100, one minute each<input class="wide" id="examSize" type="number" min="1" max="100" required step="1" inputmode="numeric" value="20"></label><p>Pick a mixed paper. Each correct answer earns one point. Skips score zero.</p><select id="paper" class="wide">' +
    Array.from(
      { length: 100 },
      (_, i) =>
        '<option value="' + (i + 1) + '">Mock paper ' + (i + 1) + "</option>",
    ).join("") +
    '</select><label class="row box">Deduct 0.25 for wrong answers <input type="checkbox" id="negative"></label>' +
    btn("examStart()", "Start exam") +
    d.results
      .slice(0, 10)
      .map(
        (r) =>
          "<p>Paper " +
          r.id +
          " · " +
          r.score +
          "/" +
          (Number.isInteger(r.size) ? r.size : 20) +
          " · " +
          r.date +
          "</p>",
      )
      .join("")
  );
}
function examEntry() {
  if (d.exam) {
    exam = d.exam;
    if (exam.end)
      exam.left = Math.max(0, Math.ceil((exam.end - Date.now()) / 1000));
    resumeExam();
  } else openPanel("setup");
}

function overview() {
  const a = d.last;
  return (
    hub() +
    studioSix() +
    '<div class="row"><h2>Study studio</h2>' +
    B("go(5)", "All 60 topics " + I("chevron-right"), "link") +
    '</div><div class="tiles">' +
    [
      ["go(4)", "square-terminal", "Terminal", "25 guided tasks and repairs"],
      [
        "openPanel(\'interview\')",
        "briefcase-business",
        "Interview",
        "10 job categories",
      ],
      ["openPanel(\'guide\')", "brain", "Study helper", "Search by problem"],
      ["openPanel(\'plan\')", "route", "My roadmap", d.plan + " day plan"],
    ]
      .map(([f, n, title, desc], i) =>
        B(
          f,
          tile(n, [0, 2, 3, 1][i]) +
            "<b>" +
            title +
            "</b><small>" +
            desc +
            "</small>",
          "box",
        ),
      )
      .join("") +
    '</div><div class="row"><h2>Up next</h2>' +
    B("go(2)", "Saved", "link") +
    "</div>" +
    item(
      "openTopic(" + ((a + 1) % 60) + ")",
      topics[(a + 1) % 60].icon,
      3,
      topics[(a + 1) % 60].name,
      "Learn · Q&A · MCQ",
    ) +
    item(
      "openPanel('resources')",
      "graduation-cap",
      2,
      "Career toolkit",
      "RHCSA, RHCE, portfolio & résumé",
    )
  );
}
function records() {
  return (
    '<div class="box"><div class="row"><b>Last 7 days</b><small>MCQ attempts</small></div><div class="week">' +
    Array.from({ length: 7 }, (_, i) => {
      let dt = new Date();
      dt.setDate(dt.getDate() - 6 + i);
      let n = d.days[dt.toDateString()] || 0;
      return (
        "<div>" +
        n +
        '<i style="height:' +
        (4 + Math.min(62, (62 * n) / d.goal)) +
        'px"></i>' +
        dt.toDateString().slice(0, 2) +
        "</div>"
      );
    }).join("") +
    "</div><small>" +
    Object.keys(d.labs).length +
    "/20 labs · " +
    Object.keys(d.units).length +
    "/300 exercises · " +
    Math.floor(Object.values(d.minutes).reduce((a, b) => a + b, 0) / 60) +
    " min active · " +
    Object.keys(d.days).length +
    " days</small></div>" +
    item(
      "openPanel('notes')",
      "notebook-pen",
      1,
      "Study notes",
      "Read, print and back up your work",
    ) +
    item(
      "go(2)",
      "bookmark",
      2,
      "Saved questions",
      Object.keys(d.marks).length + " saved",
    )
  );
}
let lastAction = Date.now();
document.addEventListener("pointerdown", () => (lastAction = Date.now()));
document.addEventListener("keydown", () => (lastAction = Date.now()));
setInterval(() => {
  if (!document.hidden && Date.now() - lastAction < 90000) {
    d.minutes[day()] = (d.minutes[day()] || 0) + 15;
    save();
  }
}, 15000);
function notebook() {
  return (
    subhead("My notebook") +
    "<h2>Saved notes</h2>" +
    Object.entries(d.memo)
      .filter(([k, v]) => v)
      .map(
        ([k, v]) =>
          '<div class="box"><b>' +
          topics[k].name +
          '</b><p style="white-space:pre-wrap">' +
          esc(v) +
          "</p></div>",
      )
      .join("") +
    "<small>Write a note in any topic’s Learn tab. Backups include your notes, answers and progress. Store them privately.</small>" +
    btn("printNotes()", "Print / Save PDF") +
    B("backup()", "Export backup", "link") +
    '<textarea id="dataBox" placeholder="Paste your Linux Prep backup here"></textarea>' +
    B("restore()", "Restore from text", "link") +
    '<p id="backupStatus" role="status"></p>'
  );
}
function printNotes() {
  if (window.NativePrep) NativePrep.printPage();
  else window.print();
}
async function copyText(s) {
  if (window.NativePrep) NativePrep.copyText(s);
  else
    try {
      await navigator.clipboard.writeText(s);
    } catch {
      prompt("Copy the text", s);
    }
}
function backup() {
  let x = JSON.stringify({ version: 3, progress: { ...d, exam: null } });
  $("#dataBox").value = x;
  copyText(x);
  $("#backupStatus").textContent = "Save the backup text in a private file.";
}
function restore() {
  try {
    const p = JSON.parse($("#dataBox").value);
    if (
      p.version !== 3 ||
      !p.progress ||
      JSON.stringify(p.progress).length > 2000000
    )
      throw Error();
    let v = p.progress,
      clean = { ...d };
    for (const k of [
      "scores",
      "marks",
      "pos",
      "memo",
      "responses",
      "labs",
      "units",
      "highlights",
      "days",
      "minutes",
      "due",
    ]) {
      let obj = v[k];
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw Error();
      let dest = {};
      for (const [id, x] of Object.entries(obj)) {
        if (["days", "minutes"].includes(k)) {
          if (
            !/^[A-Za-z]{3} [A-Za-z]{3} \d\d \d{4}$/.test(id) ||
            !Number.isSafeInteger(x) ||
            x < 0
          )
            throw Error();
        } else {
          if (
            !/^(0|[1-9]\d*)$/.test(id) ||
            +id >=
              ({
                scores: 6000,
                marks: 6000,
                due: 600,
                labs: 20,
                units: 300,
                highlights: 600,
                responses: 20,
              }[k] || 60)
          )
            throw Error();
          if (["memo", "responses"].includes(k)) {
            if (typeof x !== "string" || x.length > 5000) throw Error();
          } else if (k === "due") {
            if (
              !Number.isSafeInteger(x.at) ||
              !Number.isInteger(x.stage) ||
              x.stage < 0 ||
              x.stage > 4
            )
              throw Error();
          } else if (
            !Number.isInteger(x) ||
            x < 0 ||
            x > (k === "pos" ? 99 : 1)
          )
            throw Error();
        }
        dest[id] = x;
      }
      clean[k] = dest;
    }
    for (const k of ["read", "lesson", "viva", "activity"]) {
      if (v[k] == null) continue;
      const out = {};
      for (const [id, x] of Object.entries(v[k])) {
        if (k === "activity") {
          if (
            !/^[A-Za-z]{3} [A-Za-z]{3} \d\d \d{4}$/.test(id) ||
            typeof x !== "object" ||
            !x
          )
            throw Error();
          out[id] = { learn: !!x.learn, lab: !!x.lab, quiz: !!x.quiz };
          continue;
        }
        if (!/^(0|[1-9]\d*)$/.test(id) || +id >= (k === "read" ? 600 : 60))
          throw Error();
        if (k === "read" && x !== 1) throw Error();
        if (k === "lesson" && (!Number.isInteger(x) || x < 0 || x > 9))
          throw Error();
        if (k === "viva" && (typeof x !== "string" || x.length > 2000))
          throw Error();
        out[id] = x;
      }
      clean[k] = out;
    }
    if (Number.isInteger(v.last) && v.last >= 0 && v.last < 60)
      clean.last = v.last;
    if (
      Array.isArray(v.results) &&
      v.results.every(
        (x) =>
          x &&
          Number.isInteger(x.id) &&
          x.id > 0 &&
          x.id <= 100 &&
          Number.isFinite(x.score) &&
          typeof x.date === "string" &&
          /^[A-Za-z]{3} [A-Za-z]{3} \d\d \d{4}$/.test(x.date),
      )
    )
      clean.results = v.results.slice(0, 100);
    if (
      !confirm(
        "Replace notes, answers, bookmarks and study progress on this device?",
      )
    )
      return;
    for (const [key, max] of Object.entries({
      checked: 20,
      fixes: 5,
      earned: 6000,
      read: 600,
    })) {
      clean[key] = {};
      for (const [id, val] of Object.entries(v[key] || {})) {
        if (!/^(0|[1-9]\d*)$/.test(id) || Number(id) >= max || val !== 1)
          throw Error();
        clean[key][id] = 1;
      }
    }
    for (const n in clean.scores) if (clean.scores[n]) clean.earned[n] = 1;
    clean.exam = null;
    d = clean;
    save();
    render();
  } catch {
    $("#backupStatus").textContent = "Invalid backup. Current data was kept.";
  }
}
function roadmap() {
  let now = new Date(),
    start = new Date(d.start),
    num = Math.min(
      d.plan,
      Math.max(1, 1 + Math.floor((now - start) / 86400000)),
    );
  return (
    subhead("My roadmap") +
    '<div class="tabs">' +
    [30, 60, 90]
      .map((n) =>
        B(
          "d.plan=" + n + ";save();render()",
          n + " days",
          n === d.plan ? "active" : "",
        ),
      )
      .join("") +
    "</div><h2>Day " +
    num +
    " · " +
    d.plan +
    " day plan</h2><p>Learn the concept, explain it out loud and finish your daily MCQ goal.</p>" +
    bar((num * 100) / d.plan) +
    Array.from({ length: d.plan }, (_, j) => {
      let i = (j + num - 1) % d.plan,
        a = Math.floor((i * 60) / d.plan),
        b = Math.floor(((i + 1) * 60) / d.plan);
      return item(
        "openTopic(" + a + ")",
        topics[a].icon,
        a,
        "Day " + (i + 1) + " · " + topics[a].name,
        b === a
          ? "Review with flashcards"
          : b === a + 2
            ? "Then " + topics[a + 1].name
            : "Lesson & quiz",
      );
    }).join("")
  );
}
function resources() {
  return (
    subhead("Career toolkit") +
    "<h1>Prepare for the job</h1>" +
    [
      ["RHCSA practice", [2, 3, 4, 11, 12, 25, 51]],
      ["RHCE practice", [26, 32, 55, 30]],
      ["Support portfolio", [5, 15, 18, 31, 57, 58]],
    ]
      .map(
        ([name, ids]) =>
          "<h3>" +
          name +
          "</h3>" +
          ids
            .map((i) =>
              B(
                "openPanelTopic(" + i + ")",
                topics[i].name + " →",
                "link chip",
              ),
            )
            .join(""),
      )
      .join("") +
    "<h3>Portfolio project</h3><p>Build two test VMs. Serve a static page, restrict the service to your lab network and document one outage. Record symptoms, checks, fix and verification in your README.</p><h3>Résumé practice</h3><p>Use the action, tool and verified result. Example after completing the lab — Configured Apache on RHEL, diagnosed a service outage with journalctl and verified recovery with curl.</p><small>Study suggestions only. These are not official exam objectives.</small>"
  );
}
function openPanelTopic(i) {
  panel = "";
  openTopic(i);
}
function guide() {
  return (
    subhead("Study helper") +
    '<p>Search offline by command or symptom. Try “disk full”, “login” or “permission”.</p><input id="ask" type="search" aria-label="Search study guide" placeholder="What are you working on?" oninput="findHelp(this.value)"><div id="helpList" class="grid"></div>'
  );
}
function findHelp(v) {
  let words = v
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 1 || w === "/"),
    rank = (s) =>
      words.reduce((a, w) => a + Number(s.toLowerCase().includes(w)), 0);
  let hits = topics.map((a, i) => [
    rank([a.name, a.h, ...notes[i], ...a.items.flat()].join(" ")),
    item("openPanelTopic(" + i + ")", a.icon, i, a.name, notes[i][0]),
  ]);
  incidents.forEach((x, i) =>
    hits.push([
      rank(x.join(" ")),
      item(
        "page=4;startLab(" + (10 + i) + ")",
        "wrench",
        4,
        x[0],
        "Practice incident",
      ),
    ]),
  );
  $("#helpList").innerHTML =
    hits
      .filter((a) => a[0])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 8)
      .map((a) => a[1])
      .join("") || "Try another command or topic.";
}
function panelView() {
  if (panel === "readiness") return readiness();
  if (panel === "calendar") return calendarView();
  if (panel === "diagrams") return diagramBrowser();
  if (panel === "revision") return revisionView();
  if (panel === "focus") return focusView();
  if (panel === "history") return quizHistory();
  if (panel === "quizSize") return pickView();
  return {
    drill: drillView,
    lab: consoleUI,
    interview,
    setup: examSetup,
    exam: examView,
    plan: roadmap,
    notes: notebook,
    resources,
    guide,
  }[panel]();
}

let drill = 0,
  feedback = "";
function drillSpec(n) {
  let i = n % 100;
  if (n < 100) {
    let octal = ((i * 73 + 416) % 512).toString(8).padStart(3, "0");
    let bits = octal
      .split("")
      .map((v) => ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"][v]);
    return [
      "File permissions",
      "Set the exact mode shown on report.txt in this disposable exercise.",
      bits.map((v, j) => [["Owner", "Group", "Others"][j], v]),
      "chmod " + octal + " report.txt",
      "Add 4 for read, 2 for write and 1 for execute in each column.",
      "Command using three octal digits",
    ];
  }
  if (n < 200) {
    let prefix = 24 + (i % 7),
      block = 2 ** (32 - prefix),
      host = 1 + ((i * 47) % 253),
      base = Math.floor(host / block) * block,
      ip = "192.0.2.";
    return [
      "IPv4 boundaries",
      "Find the network and broadcast addresses for " +
        ip +
        host +
        "/" +
        prefix +
        ".",
      [
        ["Prefix", "/" + prefix],
        ["Block", block],
        ["Host", "." + host],
      ],
      ip + base + " " + ip + (base + block - 1),
      "The block starts at the largest multiple of " +
        block +
        " no larger than " +
        host +
        ". The last address is the start plus " +
        (block - 1) +
        ".",
      "Two IPv4 addresses separated by a space",
    ];
  }
  let free = 4 + ((i * 13) % 41),
    used = 10 + i * 2,
    add = 1 + ((i * 7) % free);
  return [
    "LVM capacity",
    "Grow a " +
      used +
      " GiB logical volume by " +
      add +
      " GiB. Assume whole GiB extents and no extra allocations. What is the new LV size and remaining VG free space?",
    [
      ["LV", used + " GiB"],
      ["Free", free + " GiB"],
      ["Growth", "+" + add],
    ],
    used + add + " " + (free - add),
    "Add the growth to the LV size and subtract it from VG free space. Filesystem growth is a separate check.",
    "Two numbers in GiB separated by a space",
  ];
}
function openDrill(n) {
  drill = n;
  feedback = "";
  openPanel("drill");
}
function drillView() {
  let [title, prompt, blocks, answer, hint, format] = drillSpec(drill);
  return (
    subhead("Skills lab") +
    '<select aria-label="Exercise" class="wide" onchange="openDrill(+this.value)">' +
    Array.from(
      { length: 300 },
      (_, n) =>
        '<option value="' +
        n +
        '" ' +
        (drill === n ? "selected" : "") +
        ">" +
        (d.units[n] ? "✓ " : "") +
        (n + 1) +
        " · " +
        drillSpec(n)[0] +
        "</option>",
    ).join("") +
    '</select><div class="sheet"><small>' +
    title +
    "</small><h2>" +
    prompt +
    '</h2><div class="blocks">' +
    blocks
      .map(([k, v]) => "<div><small>" + k + "</small><b>" + v + "</b></div>")
      .join("") +
    "</div><small>" +
    format +
    '</small><form onsubmit="event.preventDefault();gradeDrill()"><input id="solution" required autocomplete="off" autocapitalize="off" aria-label="Solution" placeholder="Your answer"><button class="btn">Check answer</button></form></div><div role="status" id="feedback">' +
    feedback +
    '</div><details class="box"><summary>Show worked answer</summary><p>' +
    hint +
    '</p><code class="terminal">' +
    answer +
    "</code></details>" +
    btn("openDrill((drill+1)%300)", "Next exercise")
  );
}
function gradeDrill() {
  let v = $("#solution").value.trim().replace(/\s+/g, " "),
    s = drillSpec(drill);
  if (v === s[3]) {
    d.units[drill] = 1;
    save();
    feedback = '<div class="ok box">Correct · ' + s[4] + "</div>";
  } else feedback = '<div class="bad box">Try again. ' + s[4] + "</div>";
  $("#feedback").innerHTML = feedback;
}
function streakUI() {
  let date = new Date(),
    streak = 0;
  if (!d.days[day()]) date.setDate(date.getDate() - 1);
  while (d.days[date.toDateString()]) {
    streak++;
    date.setDate(date.getDate() - 1);
  }
  let active = 0,
    monthly = 0;
  for (let i = 0; i < 30; i++) {
    let x = new Date();
    x.setDate(x.getDate() - i);
    let v = d.days[x.toDateString()] || 0;
    monthly += v;
    if (v) active++;
  }
  let badges = [
    ["First steps", Object.keys(d.scores).length > 0],
    ["Lab starter", Object.keys(d.labs).length > 0],
    ["Seven days", streak >= 7],
    [
      "Exam ace",
      d.results.some((x) => x.score >= Math.ceil((x.size || 20) * 0.9)),
    ],
    ["Problem solver", Object.keys(d.units).length >= 10],
  ];
  return (
    '<div class="box"><b>' +
    streak +
    " day streak · " +
    active +
    " active days</b><p>" +
    monthly +
    " attempts in the last 30 days</p>" +
    badges
      .map(
        ([s, b]) =>
          '<span class="chip ' +
          (b ? "ok" : "muted") +
          '">' +
          (b ? "✓ " : "○ ") +
          s +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
function alternatives(u) {
  let rows = u.options.map((opt, i) => {
    if (i === u.right) return "";
    let messages = [];
    opt.forEach((v, j) => {
      if (v === u.options[u.right][j]) return;
      let pair = u.a.items.find((a) => esc(a[u.reverse ? 1 : 0]) === v);
      messages.push(
        v +
          " → " +
          (pair
            ? esc(pair[u.reverse ? 0 : 1])
            : "owner can also execute, group and others can read and execute"),
      );
    });
    return "<p><b>" + "ABCD"[i] + "</b> · " + messages.join("<br>") + "</p>";
  });
  return (
    '<details class="box"><summary>Why the other choices differ</summary>' +
    rows.join("") +
    "</details>"
  );
}
function suggest(s) {
  let v = s.trimStart(),
    list = [
      "pwd",
      "whoami",
      "hostname",
      "cd",
      "ls -l",
      "mkdir",
      "mkdir -p",
      "touch",
      "cat",
      "cp",
      "mv",
      "chmod",
      "useradd",
      "groupadd",
      "usermod -aG",
      "groups",
      "id",
      "history",
      "help",
      "clear",
      ...(lab >= 10 ? steps : []),
    ];
  $("#suggest").innerHTML = v
    ? list
        .filter((x) => x.startsWith(v) && v !== x)
        .slice(0, 4)
        .map((v) => B("fillCmd('" + v + " ')", v, "chip"))
        .join("")
    : "";
}
function extras() {
  return (
    '<details class="box"><summary>Study tools & reminders</summary>' +
    B("openPanel('notes')", "Notes & backup", "link chip") +
    B(
      "if(window.NativePrep)NativePrep.remind();else calendarFile()",
      "Calendar reminder",
      "link chip",
    ) +
    B(
      "if(window.NativePrep)NativePrep.updates();else window.open(&quot;https://github.com/AKASH991833/linux-app&quot;,&quot;_blank&quot;,&quot;noopener&quot;)",
      "Check downloads",
      "link chip",
    ) +
    B(
      "d.haptic=!d.haptic;save();render(false)",
      d.haptic ? "Haptics on" : "Haptics off",
      "link chip",
    ) +
    "<small>Reminders use your calendar. Select a time and notification there. Downloads open GitHub.</small></details>"
  );
}
function calendarFile() {
  let dt = new Date();
  dt.setDate(dt.getDate() + 1);
  dt.setHours(18, 0, 0, 0);
  let value = dt.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  let lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Linux Prep//Study//EN",
    "BEGIN:VEVENT",
    "UID:" + value + "@linuxprep.local",
    "DTSTAMP:" + value,
    "DTSTART:" + value,
    "DURATION:PT20M",
    "RRULE:FREQ=DAILY;COUNT=30",
    "SUMMARY:Linux Prep practice",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/calendar" }),
  );
  a.download = "LinuxPrep.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
document.addEventListener("click", (e) => {
  if (d.haptic && e.target.closest("button")) {
    if (window.NativePrep) NativePrep.tick();
    else if (navigator.vibrate) navigator.vibrate(12);
  }
});

const flows = {
  0: "User command|Shell|Kernel|Device",
  1: "Directory entry|Inode|Data blocks",
  2: "Owner matches?|Otherwise group?|Otherwise others",
  3: "Account|UID and groups|File access check",
  4: "Disk or partition|Physical volume|Volume group|Logical volume|Filesystem",
  5: "Application|TCP or UDP|IP route|Network interface",
  8: "Parent process|Child process|Exit status|Parent collects status",
  9: "DNF request|Resolve dependencies|RPM transaction|Verify package",
  10: "Firmware|GRUB|Kernel and initramfs|Real root|systemd",
  11: "Unit definition|Dependencies|Start service|Check journal",
  12: "Block device|Filesystem|Mount point|File path",
  15: "Application|NSS|Configured resolver|DNS answer",
  16: "Discover|Offer|Request|ACK",
  17: "Destination|Routing policy|Longest prefix|Next hop",
  18: "Connect|Verify host key|Authenticate|Session",
  19: "HTTP request|Virtual host|Content handler|Response",
  20: "Client|Nginx proxy|Upstream|Response",
  21: "Server export|Client mount|Local path",
  22: "SMB client|Share rules|Filesystem access",
  23: "sudo request|Policy check|Authentication if required|Run as target user",
  24: "Process context|Policy decision|Object access or denial",
  25: "Packet|Zone|Rule|Allow or deny",
  26: "Read input|Evaluate conditions|Run task|Exit code",
  27: "Schedule|Trigger|Job|Result log",
  28: "Source|Archive|Store copy|Restore test",
  29: "Samples|Baseline|Alert|Investigation",
  30: "Service|Journal|Filter by time|Evidence",
  31: "Symptom|Evidence|Hypothesis|Test|Verify",
  32: "Inventory|Playbook|Tasks|Recap",
  33: "Image|Container|Process",
  34: "Hardware|Hypervisor|Guest OS|Applications",
  36: "Failure detected|Quorum check|Fence unsafe node|Recover resource",
  38: "Standard input|Filter|Standard output",
  41: "Normal|Insert|Escape|Normal",
  46: "Client|Time source|Offset estimate|Clock correction",
  51: "Image|Podman|Container",
  52: "Deployment|ReplicaSet|Pod|Container",
  58: "Detect|Triage|Recover|Verify|Review",
  59: "Define targets|Back up|Restore|Measure recovery",
};
function visual(i) {
  if (!flows[i]) return "";
  return (
    '<div class="flow">' +
    flows[i]
      .split("|")
      .map((v) => "<span>" + v + "</span>")
      .join("<i>↓</i>") +
    "</div>"
  );
}
function studyTools(i) {
  return (
    '<details class="box"><summary>Quick revision · ' +
    topics[i].name +
    "</summary>" +
    visual(i) +
    "<p>" +
    topics[i].h +
    "</p>" +
    B("say(notes[t][0])", I("volume-2") + " Read definition", "link") +
    "</details>"
  );
}
function highlight(e) {
  let n = t * 10 + Number(e.dataset.index);
  if (d.highlights[n]) delete d.highlights[n];
  else d.highlights[n] = 1;
  if (e.closest(".row") && $(".lessonBody"))
    $(".lessonBody").classList.toggle("highlighted", !!d.highlights[n]);
  e.parentElement.classList.toggle("highlighted", !!d.highlights[n]);
  e.textContent = d.highlights[n] ? "Unhighlight" : "Highlight";
  save();
}
function libraryTools() {
  let data = Object.keys(d.highlights);
  return (
    "<h3>Highlights</h3>" +
    (data.length
      ? data
          .map((n) => {
            let i = Math.floor(n / 10),
              pair = topics[i].items[n % 10];
            return item(
              "jump(" + (100 * i + 10 + (Number(n) % 10)) + ")",
              topics[i].icon,
              i,
              esc(pair[0]),
              esc(pair[1]),
            );
          })
          .join("")
      : "<p>Highlight a command in Learn to keep it here.</p>")
  );
}
function studyStats() {
  const scores = topics.map((a, i) => {
      let [r, w] = stat(i);
      return { i, r, w };
    }),
    weak = scores.filter((x) => x.w).sort((a, b) => b.w - a.w)[0];
  let html =
    '<div class="box"><b>Interview preparation</b><p>' +
    Object.values(d.responses).filter((v) => v.trim()).length +
    "/20 answers drafted · " +
    d.results.length +
    " papers submitted</p>";
  return (
    html +
    (weak
      ? B(
          "openTopic(" + weak.i + ")",
          "Review " + topics[weak.i].name + " · " + weak.w + " errors",
          "link",
        )
      : "<small>Missed questions guide your next review.</small>") +
    "</div>"
  );
}
