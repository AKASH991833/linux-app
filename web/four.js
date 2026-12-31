const dateKey = (dt = new Date()) => dt.toDateString();
function credit(name) {
  const key = day();
  if (!d.activity[key]) d.activity[key] = {};
  d.activity[key][name] = true;
  save();
}
function lessonIndex(i) {
  return d.lesson[i] || 0;
}
function visit(i) {
  level = 0;
  query = "";
  search = false;
  openTopic(i);
}
function taskButton(f, label, detail, symbol, color, checked) {
  return B(
    f,
    tile(symbol, color) +
      '<span class="grow">' +
      label +
      "<small>" +
      detail +
      "</small></span>" +
      I(checked ? "circle-check" : "chevron-right"),
    "item todayTask " + (checked ? "finished" : ""),
  );
}
function hub() {
  let a = d.last,
    i = lessonIndex(a),
    name = topics[a].name,
    doneCount = topics[a].items.filter((_, j) => d.read[a * 10 + j]).length,
    activity = d.activity[day()] || {},
    completed = [activity.learn, activity.lab, activity.quiz].filter(
      Boolean,
    ).length;
  const week = Array.from({ length: 7 }, (_, i) => {
    let date = new Date();
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + i);
    let k = dateKey(date),
      active = d.activity[k] || d.days[k];
    return (
      '<div class="' +
      (day() === k ? "now" : "") +
      '">' +
      "MTWTFSS"[i] +
      (active ? I("circle-check") : "<i></i>") +
      "</div>"
    );
  }).join("");
  const lab = labFor[a],
    missing = wrong().length;
  return (
    head() +
    `<div class="row greeting"><h1>Hi, ${esc(d.nickname)}</h1>${B("openPanel('focus')", I("clock-3") + ' <span id="focusBadge">' + (d.focusEnd ? focusTime() : "Focus") + "</span>", "focusBtn")}</div><section class="weekly"><b>Weekly<br>activity</b>${week}</section>` +
    B(
      "visit(" + a + ")",
      `<div><small>${d.pos[a] != null ? "Continue learning" : "Start learning"}</small><b>${name}</b><small>Lesson ${i + 1} of 10 · ${doneCount * 10}%</small><i class="track"><i style="width:${doneCount * 10}%"></i></i><span>${d.pos[a] != null ? "Resume" : "Start"} ${I("arrow-right")}</span></div><img src="tux.webp" alt="">`,
      "hero hero4",
    ) +
    continueList(true) +
    `<div class="row planTitle"><h2>Today’s plan</h2><b>${completed} / 3</b></div>` +
    taskButton(
      "visit(" + a + ")",
      "Read " + name,
      "Lesson " + (i + 1) + " · " + esc(topics[a].items[i][0]),
      "book-open",
      3,
      activity.learn,
    ) +
    taskButton(
      "practiceHere(" + a + ")",
      lab != null ? "Try the terminal" : "Test your recall",
      lab != null ? [...basics, ...incidents][lab][0] : name,
      "square-terminal",
      0,
      activity.lab,
    ) +
    taskButton(
      "topicQuiz(" + a + ")",
      "Take a quiz",
      "Choose your question count",
      "clipboard",
      1,
      activity.quiz,
    ) +
    (missing
      ? B(
          "askSize(2)",
          "Review " + missing + " mistake" + (missing === 1 ? "" : "s") + " →",
          "reviewLink",
        )
      : B(
          "openPanel('plan')",
          "Open my " + d.plan + "-day roadmap →",
          "reviewLink",
        )) +
    toolsRow() +
    dayCard()
  );
}
const labFor = {
  0: 0,
  1: 1,
  2: 4,
  3: 8,
  4: 16,
  5: 12,
  7: 6,
  11: 10,
  12: 11,
  14: 14,
  15: 12,
  18: 13,
  19: 10,
  20: 18,
  24: 15,
  27: 19,
  29: 14,
  30: 13,
  31: 10,
  37: 6,
  46: 17,
  48: 12,
  49: 18,
};
function practiceHere(i) {
  if (labFor[i] != null) startLab(labFor[i]);
  else startCards(i);
}
function topicQuiz(i) {
  level = 0;
  t = i;
  q = 0;
  askSize(3);
}
function dayCard() {
  let date = new Date(),
    n =
      Math.floor(
        Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) /
          86400000,
      ) % 600,
    i = Math.floor(n / 10),
    cmd = topics[i].items[n % 10];
  return (
    '<div class="box"><small>TERM OF THE DAY · ' +
    topics[i].name +
    '</small><code class="terminal">' +
    esc(cmd[0]) +
    "</code>" +
    esc(cmd[1]) +
    B(
      "jump(" + (100 * i + 10 + (n % 10)) + ")",
      "Read explanation →",
      "link wide",
    ) +
    "</div>"
  );
}
function shiftLesson(i) {
  d.lesson[t] = i;
  remember();
  render();
}
function completeLesson() {
  let j = lessonIndex(t);
  d.read[t * 10 + j] = 1;
  credit("learn");
  if (j < 9) shiftLesson(j + 1);
  else askSize(3);
}
const examples = {
  pwd: ["/home/akash", "This path depends on the current directory."],
  whoami: [
    "akash",
    "This is the effective user. It may differ from the login user.",
  ],
  "uname -r": [
    "6.12.0-55.el10.x86_64",
    "The kernel release does not identify the entire distribution.",
  ],
  "cd ..": [
    "pwd → /home",
    "This example starts at /home/akash. At / you stay at /.",
  ],
  "chmod 640 notes.txt": [
    "-rw-r----- 1 akash dev … notes.txt",
    "The command is silent on success. Check the result with ls -l notes.txt. A mode of 644 would also let others read.",
  ],
  "chmod 600 notes.txt": [
    "-rw------- 1 akash dev … notes.txt",
    "Only the owner has read and write mode bits. Check access to the containing directory separately.",
  ],
  "chmod 644 notes.txt": [
    "-rw-r--r-- 1 akash dev … notes.txt",
    "This allows other users to read. Avoid it for private data.",
  ],
  "chmod u+x run.sh": [
    "-rwxr--r-- 1 akash dev … run.sh",
    "Starting at 644, this adds execute for the owner only.",
  ],
  "umask 027": [
    "New file 640 · New directory 750",
    "Assumes requested modes 666 and 777 and no default ACL. It does not change existing files.",
  ],
  "systemctl is-active sshd": [
    "active",
    "Active does not guarantee the service starts after a reboot.",
  ],
  "systemctl is-enabled sshd": [
    "enabled",
    "Enabled does not prove the process is running now.",
  ],
  "df -h": [
    "/dev/vda2   40G   20G   20G  50% /",
    "Check df -i too. Free blocks do not guarantee free inodes.",
  ],
};
function miniLesson(a) {
  return bookLesson(a);
}
function focusTime() {
  let s = Math.max(
    0,
    d.focusEnd ? Math.ceil((d.focusEnd - Date.now()) / 1000) : d.focusLeft,
  );
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
function focusView() {
  return (
    subhead("Focus timer") +
    '<div class="sheet timerCard"><small>' +
    (d.breakMode ? "SHORT BREAK" : "FOCUS SESSION") +
    '</small><h1 id="counter">' +
    focusTime() +
    "</h1><p>" +
    (d.focusLeft === 0
      ? "Session finished. Choose your next step."
      : "The timer keeps running while you study.") +
    "</p>" +
    B(
      "toggleClock()",
      d.focusEnd ? "Pause" : d.focusLeft === 0 ? "Restart" : "Start",
      "btn",
    ) +
    '<div class="row">' +
    B("resetClock(false)", "25 min study", "link") +
    B("resetClock(true)", "5 min break", "link") +
    "</div></div>" +
    btn("closePanel()", "Back to study")
  );
}
function toggleClock() {
  if (d.focusEnd) {
    d.focusLeft = Math.max(0, Math.ceil((d.focusEnd - Date.now()) / 1000));
    d.focusEnd = 0;
  } else {
    if (!d.focusLeft) d.focusLeft = d.breakMode ? 300 : 1500;
    d.focusEnd = Date.now() + d.focusLeft * 1000;
  }
  save();
  render();
}
function resetClock(rest) {
  d.breakMode = rest;
  d.focusLeft = rest ? 300 : 1500;
  d.focusEnd = 0;
  save();
  render();
}
setInterval(() => {
  if (d.focusEnd) {
    for (let id of ["#counter", "#focusBadge"])
      if ($(id)) $(id).textContent = focusTime();
    if (Date.now() >= d.focusEnd) {
      d.focusEnd = d.focusLeft = 0;
      save();
      if (panel === "focus") render();
    }
  }
  if (session && !done && session.deadline) {
    if ($("#remaining"))
      $("#remaining").textContent = duration(session.deadline - Date.now());
    if (Date.now() >= session.deadline) finishQuiz();
  }
}, 400);
function duration(ms) {
  let s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

let quizSize = 10,
  filterMode = "all";
const mix = (a) => {
  for (let j = a.length - 1; j > 0; j--) {
    let i = Math.floor(Math.random() * (j + 1));
    [a[j], a[i]] = [a[i], a[j]];
  }
  return a;
};
function poolFor(k) {
  let cat = k === 3 ? quizLevel : 0;
  let pool =
    k === 3
      ? sets
          .map((_, j) => key(t, j))
          .filter(
            (n) => !cat || (cat === 4 ? n % 100 >= 80 : info(n % 100) === cat),
          )
      : k === 2
        ? wrong()
        : Array.from({ length: 6000 }, (_, i) => i);
  if (filterMode === "mistakes") pool = pool.filter((n) => d.scores[n] === 0);
  if (filterMode === "new") pool = pool.filter((n) => d.scores[n] == null);
  return pool;
}
function setting(label, iconName, property) {
  return (
    '<label class="switchRow">' +
    I(iconName) +
    '<span class="grow">' +
    label +
    '</span><input type="checkbox" ' +
    (d[property] ? "checked" : "") +
    ' onchange="d.' +
    property +
    '=this.checked;save()"></label>'
  );
}
function countChanged(input) {
  const n = input.valueAsNumber,
    limit = Number(input.max);
  quizSize = Number.isInteger(n) && n > 0 ? n : 0;
  const ok = quizSize > 0 && quizSize <= limit;
  $("#countHint").textContent = ok
    ? limit + " available"
    : "Enter a whole number from 1 to " + limit;
  $("#startSet").disabled = !ok;
  $("#startSet").textContent = ok
    ? "Start " + quizSize + (quizSize === 1 ? " question" : " questions")
    : "Choose a valid count";
  document
    .querySelectorAll(".sizeBtn")
    .forEach((b) => b.classList.toggle("picked", +b.innerText === quizSize));
}
function pickView() {
  let available = poolFor(quizKind).length,
    actual = Math.min(available, quizSize);
  const title = [
    "Daily challenge",
    "Interview mock test",
    "Review mistakes",
    topics[t].name,
  ][quizKind];
  return (
    subhead("MCQ practice") +
    '<section class="quiz4"><h1>' +
    title +
    "</h1>" +
    (quizKind === 3
      ? '<h3>Choose difficulty</h3><div class="levels4">' +
        [...levels, "Expert"]
          .map((s, i) =>
            B(
              "quizLevel=" + i + ";render(false)",
              s,
              quizLevel === i ? "active" : "",
            ),
          )
          .join("") +
        "</div>" +
        (quizLevel === 4
          ? "<small>Expert uses the final 20 advanced matching questions.</small>"
          : "")
      : "") +
    quizDesign() +
    (available
      ? '<label for="countBox">How many questions?</label><div class="countRow"><input id="countBox" type="number" inputmode="numeric" min="1" step="1" required max="' +
        available +
        '" value="' +
        (actual || "") +
        '" onfocus="this.select()" oninput="countChanged(this)">' +
        [8, 10, 15, 20]
          .filter((v) => v <= available)
          .map((v) =>
            B(
              "quizSize=" + v + ";render(false)",
              String(v),
              "sizeBtn " + (actual === v ? "picked" : ""),
            ),
          )
          .join("") +
        '</div><small id="countHint" role="status">' +
        available +
        " available</small>"
      : "<p>No matching questions. Change the filter or level.</p>") +
    (quizKind !== 2
      ? '<select class="wide" aria-label="Question filter" onchange="filterMode=this.value;render(false)">' +
        [
          ["all", quizKind === 3 ? "New questions first" : "All questions"],
          ["new", "Unattempted only"],
          ["mistakes", "Wrong answers only"],
        ]
          .map(
            ([v, l]) =>
              '<option value="' +
              v +
              '" ' +
              (filterMode === v ? "selected" : "") +
              ">" +
              l +
              "</option>",
          )
          .join("") +
        "</select>"
      : "") +
    setting("Show explanations", "book-open", "explainNow") +
    setting("Timer · 1 min per question", "clock-3", "timed") +
    '<details class="box"><summary>More settings</summary>' +
    setting("Shuffle questions", "refresh-cw", "shuffle") +
    setting("Deduct 0.25 for errors", "target", "penalty") +
    setting("Hindi instructions", "book-text", "hindi") +
    "<small>Commands and technical descriptions stay in English.</small></details>" +
    (available
      ? '<button id="startSet" class="btn" ' +
        (actual ? "" : "disabled") +
        ' onclick="startQuiz(document.getElementById(&quot;countBox&quot;).valueAsNumber)">' +
        (actual
          ? "Start " + actual + (actual === 1 ? " question" : " questions")
          : "Choose a valid count") +
        "</button>"
      : "") +
    "</section>"
  );
}
function startQuiz(size) {
  if (!Number.isInteger(size) || size < 1 || size > 6000) return;
  const k = quizKind;
  let pool = poolFor(k);
  if (!pool.length) return;
  if (k !== 2) d.lastCount = Math.min(size, pool.length);
  save();
  if (k === 3) {
    const pos = (d.cursor[t + ":" + quizLevel] || 0) % pool.length;
    pool = pool.slice(pos).concat(pool.slice(0, pos));
    if (d.shuffle) mix(pool);
    pool.sort(
      (a, b) => Number(d.scores[a] != null) - Number(d.scores[b] != null),
    );
    if (firstQuestion !== null && pool.includes(key(t, firstQuestion)))
      pool = [
        key(t, firstQuestion),
        ...pool.filter((n) => n !== key(t, firstQuestion)),
      ];
  } else if (k === 0 && !d.shuffle) {
    let seed = Math.floor(new Date().setHours(0, 0, 0, 0) / 86400000);
    for (let i = pool.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  } else if (k !== 2 || d.shuffle) mix(pool);
  startRound(pool.slice(0, size), k);
}
function finishQuiz() {
  if (!session || done) return;
  const s = session;
  s.elapsed = Math.min(
    Date.now() - s.started,
    s.deadline ? s.list.length * 60000 : Infinity,
  );
  s.skips = s.list.filter((n) => s.picks[n] == null);
  s.points = s.score - (s.penalty ? s.missed.length * 0.25 : 0);
  reviewPage = 0;
  d.pending = (d.pending || []).filter((x) => x.uid !== s.uid);
  rememberRound(s.name, s.list, s.picks, s.points);
  done = true;
  drawer = false;
  if (Object.keys(s.picks).length) credit("quiz");
  render();
}
function roundSummary() {
  const s = session,
    count = s.list.length,
    attempt = count - s.skips.length;
  return (
    head() +
    "<h1>" +
    s.name +
    ' complete</h1><div class="sheet results4"><small>SCORE</small><h2>' +
    s.points +
    " / " +
    count +
    "</h2>" +
    bar((s.score * 100) / count) +
    '<div class="blocks">' +
    [
      ["Correct", s.score],
      ["Wrong", s.missed.length],
      ["Skipped", s.skips.length],
    ]
      .map(([l, v]) => "<div><b>" + v + "</b><small>" + l + "</small></div>")
      .join("") +
    "</div><p>Accuracy · " +
    (attempt ? ((s.score * 100) / attempt).toFixed(1) + "%" : "—") +
    " of attempted</p><p>Time · " +
    duration(s.elapsed) +
    (s.penalty ? " · −0.25 per error" : "") +
    "</p></div>" +
    (s.missed.length
      ? btn("startRound(session.missed.map(x=>x.n),2)", "Retry mistakes")
      : "") +
    (s.skips.length
      ? btn("startRound(session.skips,2)", "Practice skipped")
      : "") +
    (s.kind === 3
      ? btn("askSize(3)", "Choose next set")
      : btn("go(1)", "Next test")) +
    "<p>Saved on this device in Practice → Quiz history.</p>" +
    reviewAnswers(s.list, s.picks) +
    btn("go(3)", "View progress")
  );
}
function sessionTools(u) {
  const s = session;
  return (
    (s.deadline
      ? '<div class="timerBar">' +
        I("clock-3") +
        ' <b id="remaining">' +
        duration(s.deadline - Date.now()) +
        "</b></div>"
      : "") +
    (d.hindi
      ? '<p class="hintHi">' +
        (u.reverse
          ? "इस कमांड का सही काम चुनें।"
          : u.ids.length > 1
            ? "कामों के क्रम में सही कमांड या विकल्प चुनें।"
            : "सही कमांड या विकल्प चुनें।") +
        "</p>"
      : "")
  );
}
function studyName() {
  const s = $("#displayName").value.trim();
  if (s) {
    d.nickname = s.slice(0, 26);
    save();
    render(false);
  }
}

const cases = `
Which Linux release is installed?|Read /etc/os-release for the distribution. uname -r reports the running kernel, which can change independently.|OS और kernel के version अलग हो सकते हैं।
Does renaming a file change its inode?|A rename within the same filesystem normally keeps the inode. A move across filesystems typically makes a new copy.|दूसरे filesystem में जाने पर inode बदल सकता है।
Why can a user delete a read-only file?|Removal changes the parent directory. Check directory write and search permission, sticky bit and applicable policy.|फ़ाइल हटाने के लिए उसके फ़ोल्डर की अनुमति भी देखें।
Why is a newly added group missing from my shell?|A running process retains its group list. Start a fresh login and compare id with id followed by the username.|नई सदस्यता देखने के लिए दोबारा लॉगिन करें।
The LV is larger but df is unchanged. Why?|The filesystem may still have its original size. Confirm its type and mount before choosing an appropriate growth tool.|LV और filesystem की क्षमता अलग जाँचें।
A site opens by IP but not by name. What comes next?|Check getent hosts, the resolver and local overrides. Also verify the site requires the correct HTTP host name.|पहले नाम का सही पता मिल रहा है या नहीं देखें।
How do you find errors with line numbers?|Use grep -in error on the log. The i flag ignores case and n shows the line number.|बड़ी और छोटी लिखावट दोनों खोजें।
What survives if a linked file is removed?|A second hard link still references the data. A symbolic link targeting the removed path becomes dangling.|हार्ड लिंक उसी डेटा तक पहुँच बनाए रखता है।
What makes a process a zombie?|It has exited but its parent has not collected the exit status. Investigate the parent rather than repeatedly signalling the exited process.|पैरेंट ने अभी तक exit status नहीं लिया है।
How would you locate the package owning a file?|Use rpm -qf with its installed path on an RPM system or dpkg -S on Debian-based systems.|फ़ाइल का पूरा path देना उपयोगी है।
What does initramfs do?|It provides early userspace tools and drivers to locate and mount the real root filesystem before switching into it.|असली root मिलने से पहले यह ज़रूरी टूल देता है।
Is starting a service the same as enabling it?|Start activates it now. Enable configures startup links for relevant targets. Check both states after changes.|अभी चलना और boot पर चलना अलग हैं।
What if you mount over a directory with existing files?|The existing contents are hidden by the mount. They remain on the underlying filesystem and become visible when safely unmounted.|पुरानी फ़ाइलें छिपती हैं, मिटती नहीं।
Can RAID replace backups?|A mirrored set repeats deletions and many corruptions. Keep independent restore points and test recovery.|गलती से मिटे डेटा के लिए अलग बैकअप चाहिए।
Does used swap prove memory pressure?|No. Inactive pages may remain there. Check available memory, swap activity and latency together.|अभी कितनी अदला-बदली हो रही है वह भी देखें।
Why might dig and getent disagree?|dig sends DNS queries while getent follows the system name-service configuration, including local files.|स्थानीय hosts फ़ाइल जवाब बदल सकती है।
Why does an address change after a reboot?|A dynamic lease may be renewed or replaced. Review server lease history, client identity and reservations.|स्थायी पते के लिए reservation जाँचें।
Which wins between a /24 and a /16 route?|Within the same routing table a matching /24 is more specific. Inspect policy rules if the observed path differs.|ज़्यादा विशिष्ट route को प्राथमिकता मिलती है।
What if a host key changes unexpectedly?|Stop and confirm the fingerprint through a trusted independent channel. A rebuild and an impersonated server can look similar.|पहले सही सर्वर की पहचान पक्की करें।
Why does Apache show the wrong website?|Check the requested Host header and virtual host mapping. Use the configuration dump to identify the default host.|गलत virtual host चुना गया हो सकता है।
What does a reverse proxy do?|It accepts client requests and forwards them to an upstream. Check both the frontend and the backend when diagnosing failures.|दोनों सिरों पर सेवा की स्थिति जाँचें।
Why can root on an NFS client get permission denied?|Root squashing may map the client identity to an anonymous user. Check exports and numeric identity mappings.|क्लाइंट का root सर्वर पर अलग पहचान पा सकता है।
A share is visible but cannot be written. Why?|The Samba share rules and underlying filesystem must both allow writes. Check the authenticated user and policy too.|शेयर और फ़ाइल सिस्टम दोनों की अनुमति चाहिए।
How do you check permitted sudo actions?|Run sudo -l for your own identity and read the allowed commands, target identities and restrictions.|दिए गए अधिकार पहले समझें।
How can a correctly owned file be blocked?|SELinux can deny an operation through policy. Check recent AVCs and compare its label to the expected context.|फ़ाइल के लेबल और denial logs की तुलना करें।
Why did a firewall rule disappear after a reload?|A runtime-only change can be replaced by the saved configuration. Compare the same zone in both views.|स्थायी और मौजूदा नियमों का अंतर देखें।
Why quote shell variables?|Double quotes protect the expanded text against word splitting and pathname expansion, keeping a path with spaces as one argument.|स्पेस वाला पाथ एक ही argument रहना चाहिए।
Why does a scheduled script fail when it works manually?|Check the job user, PATH, working directory and environment. Use explicit paths and capture output for diagnosis.|शेड्यूलर का वातावरण अलग हो सकता है।
How do you validate a backup?|Restore into an isolated location, compare contents and metadata, and test application use. A successful copy alone is insufficient.|बैकअप को वापस लाकर जाँचें।
How do you decide an alert threshold?|Measure the workload baseline and user impact. Prefer sustained signals and document when to escalate.|सामान्य उपयोग से तुलना करें।
How do you find logs from a prior boot?|Check journalctl --list-boots and use journalctl -b -1 if retained. Volatile journals may lack earlier boots.|पिछले boot के logs बचे होने चाहिए।
Why might df report more space than du?|An unlinked file can still be held open by a process. Inspect open deleted files and confirm both tools cover the same mount.|खुली हुई हटाई गई फ़ाइल अब भी जगह ले सकती है।
What is a check-mode limitation?|Some modules cannot fully simulate changes. Review task support and test on a lab host before rollout.|हर काम की पूरी नकल संभव नहीं होती।
What happens to a container's writable layer after removal?|It is normally deleted with the container. Use suitable persistent storage for data that must survive.|ज़रूरी डेटा अलग storage में रखें।
Why choose a VM for kernel practice?|A VM normally boots its own kernel, allowing isolated kernel and boot exercises without changing the host kernel.|VM का अपना kernel होता है।
What is a cloud region versus an availability zone?|A region is a geographic area. Zones are separate infrastructure locations within a region for fault isolation.|एक ही क्षेत्र में अलग ज़ोन हो सकते हैं।
Why is fencing important?|It isolates a failed or unreachable cluster member so it cannot keep writing shared resources during failover.|एक साथ असुरक्षित लिखाई रोकना ज़रूरी है।
What is the difference between cd .. and cd -?|The first moves to a parent. The second returns to the previous working directory tracked by the shell.|पिछला फ़ोल्डर हमेशा ऊपर वाला फ़ोल्डर नहीं होता।
What does a normal pipe carry?|It connects standard output to the next command's standard input. Standard error is separate unless redirected.|त्रुटियाँ अलग stream से आ सकती हैं।
How do you find a literal dot in text?|Use a fixed-string search such as grep -F with a quoted dot. A bare regex dot matches a character.|साधारण डॉट और regex डॉट अलग हैं।
How do NR and FNR differ?|NR counts all input records. FNR restarts for each new file.|दूसरी फ़ाइल पर FNR फिर शुरू होता है।
How can you undo an accidental Vim deletion?|Press Escape to return to Normal mode and use u. Inspect the result before saving.|सेव करने से पहले सुधार जाँचें।
Why does an ACL entry grant less than expected?|The ACL mask can restrict named users and the group class. Look at effective permissions in getfacl output.|मास्क वास्तविक अनुमति कम कर सकता है।
What is the sticky bit on a directory for?|It restricts removal and renaming in a shared writable directory to appropriate owners or privileged users.|साझा फ़ोल्डर में दूसरे की फ़ाइल सुरक्षित रहती है।
Why do shell limits differ from service limits?|Services inherit limits from their service manager. Inspect the unit and the live process limits separately.|सर्विस की सीमा अलग तय हो सकती है।
Why does a server show the wrong hour despite healthy synchronization?|Local time display depends on the configured time zone. Compare UTC time before investigating drift.|पहले time zone देखें।
Can a device have several connection profiles?|Yes. Several saved configurations can target one device. Identify which one is actually active.|सहेजी और सक्रिय प्रोफ़ाइल अलग हो सकती हैं।
How many conventional host addresses fit in a /26?|Six host bits give 64 addresses. Excluding network and broadcast leaves 62 conventional hosts.|कुल 64 में 62 सामान्य होस्ट पते मिलते हैं।
What is the difference between HTTP 401 and 403?|401 requests valid authentication. A 403 means the server refuses the operation, even when identity is known.|पहचान और अधिकार की परेशानी अलग होती है।
Why can log rotation fail to free space?|A process may still write to a renamed file. Confirm the application reopened its current log after rotation.|एप्लिकेशन कौन सी फ़ाइल लिख रहा है देखें।
What is staged in Git?|The index contains the changes prepared for the next commit. Review them with git diff --cached.|अगले commit का चयन यहाँ दिखता है।
Why does rootless Podman show different containers than root?|Each identity can have its own storage and runtime context. Check which account started the container.|कंटेनर चलाने वाला यूज़र जाँचें।
How do you investigate a Pending pod?|Inspect the pod events for scheduling, volume or image setup issues and compare requested resources with available capacity.|सबसे पहले pod के events पढ़ें।
Does changing the default target switch the running system immediately?|It affects the default for future boots. Current runtime state is separate.|अगले boot का लक्ष्य अभी की स्थिति से अलग है।
Why use filesystem UUIDs instead of device names?|Enumeration order can change device names. UUIDs usually stay stable, but cloned filesystems may duplicate them.|डिस्क का नाम बदल सकता है।
When would you use template rather than copy in Ansible?|Use template for configuration rendered from variables and copy for static files.|बदलती सेटिंग के लिए template उपयोगी है।
Why list an archive before extraction?|Review paths and contents, then extract in a safe isolated directory. Listing alone does not establish trust.|निकालने से पहले सामग्री देखें।
What if a printer works for everyone except one user?|Compare the selected queue, user settings and pending jobs before changing shared printer configuration.|पहले उस यूज़र की सेटिंग जाँचें।
What belongs in a support handover?|Include the impact, timeline, current owner, evidence, pending actions and next update time.|अगली टीम को बाकी काम साफ़ बताएं।
Can a daily backup meet a one-hour RPO by itself?|No. A daily schedule can leave nearly a day of changes unprotected. Use a recovery method that meets the stated target.|एक घंटे के लक्ष्य के लिए रोज़ एक बैकअप काफी नहीं।
`
  .trim()
  .split("\n")
  .map((x) => x.split("|"));
function viva(i) {
  let [prompt, model, hi] = cases[i];
  return (
    '<details class="box oral"><summary>Interview practice</summary><h3>' +
    esc(prompt) +
    "</h3>" +
    B("say(cases[t][0])", I("volume-2") + " Listen", "link") +
    '<textarea maxlength="2000" oninput="d.viva[t]=this.value;save()" placeholder="Write your answer or dictate with your keyboard">' +
    esc(d.viva[i] || "") +
    "</textarea><details><summary>Check model answer</summary><p>" +
    esc(model) +
    '</p><p lang="hi">' +
    hi +
    "</p>" +
    B("say(cases[t][1])", "Listen to answer", "link") +
    "</details></details>"
  );
}
const differences = {
  9: "RHEL: dnf and rpm. Ubuntu: apt and dpkg. Compare dnf info bash with apt show bash.",
  18: "RHEL usually calls the service sshd. Ubuntu commonly uses ssh.service or socket activation. Check the local unit list.",
  19: "RHEL usually uses httpd and /etc/httpd. Ubuntu uses apache2 and /etc/apache2.",
  23: "RHEL commonly grants admin rights through wheel. Ubuntu usually uses the sudo group. Local policy decides.",
  24: "RHEL commonly enables SELinux. Ubuntu generally uses AppArmor. Inspect the active policy on your host.",
  25: "RHEL commonly uses firewalld. Ubuntu often uses UFW. Verify the active firewall before making changes.",
  27: "Look for crond on RHEL and cron on Ubuntu. Systemd timers are also common on both.",
  30: "Where rsyslog is configured, compare /var/log/messages on RHEL with /var/log/syslog on Ubuntu. Both can use the journal.",
  5: "RHEL commonly uses NetworkManager. Ubuntu often uses Netplan to configure NetworkManager or systemd-networkd.",
  12: "RHEL installations often use XFS, while Ubuntu installations often use ext4. Check with findmnt before selecting filesystem tools.",
};

let reviewPage = 0,
  historyAt = -1;
function rememberRound(name, list, picks, points) {
  const row = { name, list, picks, points, when: Date.now() };
  d.rounds = [row, ...(d.rounds || [])].slice(0, 10);
  save();
}
function reviewAnswers(list, picks) {
  const rows = list
    .map((n, j) => ({
      n,
      j,
      i: picks[n],
      state: picks[n] == null ? 1 : picks[n] === question(n).right ? 2 : 0,
    }))
    .sort((a, b) => a.state - b.state);
  const total = Math.ceil(rows.length / 10);
  const page = Math.min(reviewPage, total - 1);
  return (
    "<h3>Review answers</h3><small>Wrong answers appear first</small>" +
    rows
      .slice(page * 10, page * 10 + 10)
      .map(({ n, j, i, state }) => {
        const u = question(n);
        return (
          '<details class="box correction" ' +
          (state === 0 ? "open" : "") +
          "><summary>" +
          (j + 1) +
          ". " +
          esc(u.a.name) +
          " · " +
          ["Wrong", "Skipped", "Correct"][state] +
          "</summary>" +
          promptUI(u) +
          (i == null
            ? ""
            : '<p class="box ' +
              (state === 0 ? "bad" : "") +
              '">Your answer · ' +
              "ABCD"[i] +
              " · " +
              u.options[i].join(" / ") +
              "</p>") +
          '<p class="box ok">Correct answer · ' +
          "ABCD"[u.right] +
          " · " +
          u.options[u.right].join(" / ") +
          "</p><p>" +
          u.ids.map((z) => u.a.items[z].map(esc).join(" — ")).join("<br>") +
          "</p>" +
          alternatives(u) +
          (state !== 2
            ? B("startRound([" + n + "],2)", "Try this question again", "link")
            : "") +
          "</details>"
        );
      })
      .join("") +
    (total > 1
      ? '<div class="row">' +
        (page
          ? B("reviewPage=" + (page - 1) + ";render()", "← Previous", "link")
          : "") +
        (page + 1) +
        " / " +
        total +
        (page + 1 < total
          ? B("reviewPage=" + (page + 1) + ";render()", "Next →", "link")
          : "") +
        "</div>"
      : "")
  );
}
function quizHistory() {
  const rows = d.rounds || [],
    s = rows[historyAt];
  if (!s)
    return (
      subhead("Quiz history") +
      "<h2>Last 10 rounds</h2>" +
      rows
        .map((r, i) =>
          item(
            "historyAt=" + i + ";reviewPage=0;render()",
            "book-open",
            1,
            r.name + " · " + r.points + " / " + r.list.length,
            new Date(r.when).toLocaleString(),
          ),
        )
        .join("")
    );
  const misses = s.list.filter(
    (n) => s.picks[n] != null && question(n).right !== s.picks[n],
  );
  return (
    subhead("Score · " + s.points + " / " + s.list.length) +
    B("historyAt=-1;render()", "All rounds", "link") +
    (misses.length ? btn("retryHistory()", "Retry mistakes") : "") +
    (s.list.some((n) => s.picks[n] == null)
      ? btn("retrySkippedHistory()", "Practice skipped")
      : "") +
    reviewAnswers(s.list, s.picks)
  );
}
function retryHistory() {
  const s = d.rounds[historyAt];
  startRound(
    s.list.filter(
      (n) => s.picks[n] != null && question(n).right !== s.picks[n],
    ),
    2,
  );
}

function retrySkippedHistory() {
  const s = d.rounds[historyAt];
  startRound(
    s.list.filter((n) => s.picks[n] == null),
    2,
  );
}
