// One practical passage per chapter. The reference example and review follow separately.
const fieldNotes = `
Two terminals on one host can have different users and working directories. Before changing anything, identify the machine, the account and the current path. This gives each relative filename a clear meaning.
Think of a directory as a list of names pointing to files. Copying creates a separate destination. Moving a file within the same filesystem changes the name or location associated with the existing data.
Suppose a team shares a report. Its author must edit it, colleagues need to read it, and everyone else should have no access. Linux expresses those three decisions in a fixed order, starting with the owner.
A process gets its identity when it starts. Changing account records does not automatically change the credentials of every running program. Compare a fresh session with an old one before diagnosing a missing permission.
Imagine two disks contributing space to one shared pool. A logical volume draws capacity from that pool, while a filesystem organizes the data inside the volume. Check both layers before promising more space to a user.
A working link confirms only one part of connectivity. A client still needs a suitable address, a route and a listening service. Check each layer in order to find the first place communication fails.
Suppose a log contains thousands of lines and a user gives you one error message. Locate the matching line, inspect the surrounding events and compare their timestamps before deciding which event caused the failure.
A directory entry names an inode. A second hard link gives that inode another name. A symbolic link stores a path instead, so moving its target can leave a link that exists but leads nowhere.
A service can start several processes. Identify the relevant PID, its parent and its owner before acting. Two matching names can belong to unrelated jobs with very different consequences if interrupted.
The package database describes installed software. Repository metadata describes what is available to install. Checking one does not answer every question about the other, especially on a machine that has been offline.
During boot, each stage prepares the next. A missing boot menu points to an earlier stage than an emergency shell that can already display disk devices. The last successful stage helps narrow the search.
A running service and a service configured to start after reboot are two separate states. Verify each independently, then check whether the process actually provides the expected response.
Consider a server with a separate data disk mounted under /data. If the disk fails to mount, writes may land in the root filesystem instead. Identify the filesystem backing a path before measuring it.
Striping spreads data across members. Mirroring keeps copies, and parity stores information used to reconstruct lost data. When a member fails, the array may still serve requests with less protection against another failure.
A Linux host can fill spare memory with useful cached data. Look at available memory and repeated paging activity before declaring a shortage. A single snapshot can miss a short burst or exaggerate a past problem.
An application usually asks the system resolver for an address. That lookup can consult local files before DNS. Compare the application’s view with a direct DNS query when two tools disagree.
A lease has a lifetime. A client normally attempts to renew before expiry, so an address can remain unchanged for weeks even though it is dynamically assigned. Check the lease before treating it as permanent.
A destination can match several routes. Inside the selected table, a longer matching prefix takes priority. A default route is the fallback when a more specific route does not cover the destination.
A remote login has two distinct identity checks. The client verifies which server it reached, and the server verifies which account may log in. An unexpected host fingerprint deserves investigation before you continue.
Several websites can share one IP address. The server uses request information to choose a virtual host. A successful request by address alone may therefore display a completely different site.
A reverse proxy receives the request first and sends it to another process. If the proxy returns a gateway error, inspect its upstream address and compare that with the backend listener.
A network mount looks like a local directory to an application. Access still depends on the server export and the identity the server receives. A local administrative account may have restricted remote privileges.
Opening a share and writing a file are separate checks. Samba first applies its share rules. The mapped account must also be able to access the target path on disk.
An authorization rule specifies who may perform which operation and under what identity. When a task fails, compare the exact requested command and target account with the allowed rule.
Conventional permissions and security policy both matter. A web server may be able to read ordinary mode bits yet encounter a policy denial because a file was moved from a home directory with its original label.
A firewall evaluates traffic in context. A rule in the default zone may be irrelevant to a connection using another zone. Identify the active interface and its zone before comparing rules.
A script receives arguments, environment variables and exit statuses. Test it with filenames containing spaces and with a missing input. The error path is as important as the successful run.
A scheduled task may run with a smaller environment than an interactive shell. Use explicit paths and record both output streams so a failed job leaves evidence for the next investigation.
A successful backup job tells you data was copied. A restore exercise establishes whether the copy can actually serve its purpose. Restore to an isolated location before comparing files or opening an application.
Start with the workload under normal conditions. Compare several samples and look for a change that coincides with the complaint. A busy CPU on a batch server may be normal, while the same activity on an idle host deserves attention.
Logs become easier to interpret when you narrow the time window. Start just before the symptom, include the relevant service and check whether a reboot or time-zone difference changes the sequence.
Use a small test that distinguishes two possible causes. A successful local request and a failed remote one shift attention toward addresses, listeners and network policy. Record each result before changing the system.
Inventory defines the target machines. A playbook expresses their desired state through tasks. Start with a small lab group and review the proposed target list before testing a change.
A container starts with a filesystem based on its image. Writes to the container layer are separate from the image. Store important application data in persistent storage that survives container removal.
A guest operating system sees virtual hardware presented by the hypervisor. A virtual disk can appear large inside the guest while the host still lacks space to grow its backing file.
Start with what the workload needs to do. A VM boot disk needs block access, while a collection of archived documents can often use object storage. The access pattern shapes the service choice.
Failover is safe only when the cluster can establish which member may own the resource. During a partition, voting rules and fencing help prevent two nodes from writing incompatible changes.
A shell remembers its current directory and, separately, its previous directory. Use those two locations to predict where a relative path will point before you operate on it.
A program can send normal results and diagnostic messages through different streams. When a pipeline looks empty, check whether the useful message was written to standard error.
An anchor restricts where a match may occur. Matching the word root anywhere can include a comment, while requiring it at the start of a line narrows the result considerably.
AWK reads one record at a time and splits it into fields. A whitespace-separated log and a colon-separated account file require different separators before the same field number has a useful meaning.
Vim interprets a key according to its current mode. If letters trigger unexpected actions, return to Normal mode first, then choose whether you want to navigate, edit or issue a command.
A named entry can appear to allow writing while the ACL mask limits effective access to reading. Inspect both the entry and the effective permission before changing the rule.
A shared project directory may need new files to inherit its group. A temporary directory may instead need to limit who can remove another user’s files. These are separate requirements with different permission bits.
A soft limit is the boundary a process currently operates under. The hard limit restricts how far an unprivileged process can raise that boundary. Inspect the live process when a service differs from a login shell.
A correct UTC clock can display the wrong local hour when the configured time zone is incorrect. Compare absolute time first, then check the zone and synchronization source separately.
A saved profile describes a potential configuration. The device shows what is active now. If an edit appears to have no effect, confirm the device is using the profile you changed.
Every extra network bit halves the number of addresses in an IPv4 block. For example, dividing a /24 into four equal subnets produces four /26 blocks, each containing 64 addresses.
Receiving an HTTP status means an HTTP component replied. Identify whether that response came from the application, a proxy or a gateway before interpreting the code.
A process can keep a file open even after rotation renames it. If the new log stays empty, check whether the service reopened its log or is still writing to the old file.
The working tree holds your edits. The index holds the snapshot you intend to commit. A file can have both staged changes and newer unstaged edits at the same time.
Rootless containers normally use storage belonging to the user who started them. An empty list under another account does not prove that the original container disappeared.
A workload may be waiting for a node, storage or setup work. Read the pod events first. They usually provide a more precise starting point than the high-level phase alone.
A target groups related units into an operating state. Changing the default target affects future boots. Inspect the active units separately when diagnosing the current session.
A device name can change when storage is attached in a different order. Compare the device size, serial, filesystem identifier and current mounts before deciding which disk you are looking at.
Choose a module that expresses the intended result. For example, managing a package as present lets the module inspect the existing state before deciding whether a change is needed.
A tar archive groups entries and metadata. Compression is a separate step. Knowing both the archive type and the compression format helps you inspect the contents without extracting them.
Start by checking whether another account or device shows the same symptom. This helps separate a personal configuration problem from a machine-wide failure before you change shared settings.
A good handover lets the next person continue from the last verified observation. Include impact, timestamps, completed checks, ownership and the next planned action.
A recovery time target describes how long service may be unavailable. A recovery point target describes how much recent data may be lost. A plan can meet one target while missing the other.
`
  .trim()
  .split("\n");

const chapterTitles = [
  "Know your system",
  "Files and their names",
  "Who can read this file?",
  "Accounts and group access",
  "From disks to usable space",
  "Following a connection",
  "Reading a log",
  "One file, many names",
  "Following a process",
  "Where packages come from",
  "From power to login",
  "Running now or at boot?",
  "Where the data lives",
  "What a disk failure means",
  "Reading memory pressure",
  "How names become addresses",
  "The life of a lease",
  "Choosing a route",
  "Verifying an SSH connection",
  "Serving the right site",
  "Behind the reverse proxy",
  "A directory across the network",
  "Access to shared files",
  "Delegating a task",
  "When a label blocks access",
  "Traffic and zones",
  "Writing a predictable script",
  "Scheduling a reliable job",
  "Proving a backup works",
  "Recognising a change",
  "Reconstructing a timeline",
  "Finding the failing layer",
  "Describing a desired state",
  "Data inside containers",
  "Inside a virtual machine",
  "Choosing a storage service",
  "Safe failover",
];
function quizDesign() {
  return (
    '<div class="design"><small>Quiz layout</small><div class="tabs">' +
    ["Classic", "Tiles", "Compact"]
      .map((name, i) =>
        B(
          "d.quizView=" + i + ";save();render(false)",
          name,
          d.quizView === i ? "active" : "",
          "Quiz layout " + name,
        ),
      )
      .join("") +
    "</div></div>"
  );
}
function readerSettings() {
  return (
    quizDesign() +
    (d.dark && !d.amoled
      ? '<small>Glass blur</small><div class="tabs">' +
        [0, 8, 16, 24]
          .map((n, i) =>
            B(
              "d.glassBlur=" + n + ";save();render(false)",
              ["Off", "Low", "Mid", "High"][i],
              d.glassBlur === n ? "active" : "",
            ),
          )
          .join("") +
        "</div>"
      : "") +
    '<div class="readerPrefs"><small>Reading style</small><div class="tabs">' +
    ["Book", "Sans"]
      .map((n, i) =>
        B(
          "d.sans=" + i + ";save();render(false)",
          n,
          +!!d.sans === i ? "active" : "",
        ),
      )
      .join("") +
    '</div><small>Quiz hand</small><div class="tabs">' +
    ["Left", "Right"]
      .map((n, i) =>
        B(
          "d.leftHand=" + !i + ";save();render(false)",
          n,
          !!d.leftHand === !i ? "active" : "",
        ),
      )
      .join("") +
    "</div></div>"
  );
}
function folio(index, count, label, action, values) {
  return (
    '<div class="folio"><span>CHAPTER ' +
    String(t + 1).padStart(2, "0") +
    '</span><select aria-label="' +
    label +
    '" onchange="' +
    action +
    '">' +
    values
      .map(
        (v, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === index ? "selected" : "") +
          ">" +
          label +
          " " +
          (i + 1) +
          " of " +
          count +
          (v ? " · " + esc(v) : "") +
          "</option>",
      )
      .join("") +
    "</select></div>"
  );
}
function inBook(cmd, task, index, brief) {
  let sample = examples[cmd],
    mode = cmd.match(/^chmod (6[04][04]) /),
    text = "";
  if (mode) {
    let n = mode[1];
    text =
      '<p>The first digit sets the owner’s rights, the second applies to the group and the third covers everyone else. Read counts as 4, write as 2 and execute as 1. Add the values for each person’s role.</p><table class="rights"><thead><tr><th>Role</th><th>Value</th><th>Access</th></tr></thead><tbody>' +
      ["Owner", "Group", "Others"]
        .map(
          (role, i) =>
            "<tr><td>" +
            role +
            "</td><td>" +
            n[i] +
            "</td><td>" +
            { 6: "Read and write", 4: "Read only", 0: "None" }[n[i]] +
            "</td></tr>",
        )
        .join("") +
      "</tbody></table>";
  }
  return (
    '<section class="passage"><h3>' +
    (index == null ? "In practice" : "Step " + (index + 1)) +
    "</h3>" +
    (brief
      ? ""
      : "<p>Use <code>" + esc(cmd) + "</code> to " + esc(task) + ".</p>") +
    text +
    "<pre>" +
    esc(cmd) +
    "</pre>" +
    (sample
      ? "<h3>How to check the result</h3><p>" +
        esc(sample[1]) +
        "</p><pre>" +
        esc(sample[0]) +
        "</pre>"
      : "") +
    "</section>"
  );
}
function paper(a, ids, qa) {
  let j = ids[0],
    cmd = a.items[j][0],
    key = t * 10 + j,
    first = t === 2 && j === 0;
  let title =
    first && ids.length === 1
      ? "What does chmod 640 mean?"
      : ids.length > 1
        ? "How would you handle these tasks?"
        : qa
          ? "What is " + esc(cmd) + " used for?"
          : j === 0 && chapterTitles[t]
            ? chapterTitles[t]
            : esc(a.items[j][1][0].toUpperCase() + a.items[j][1].slice(1));
  let lead =
    first && ids.length === 1
      ? "The command gives the owner permission to read and change the file. Members of its group can read it, while other users have no access through the ordinary permission bits."
      : notes[t][0];
  let body =
    '<article class="paper lessonBody ' +
    (d.highlights[key] ? "highlighted" : "") +
    '"><h1>' +
    title +
    "</h1>" +
    (ids.length > 1
      ? "<ol>" +
        ids.map((i) => "<li>" + esc(a.items[i][1]) + "</li>").join("") +
        "</ol>"
      : "") +
    '<p class="lead">' +
    esc(lead) +
    "</p>" +
    (ids.length === 1 && !first && (qa || j !== 0)
      ? "<p>" +
        ids
          .map(
            (i) =>
              "<code>" +
              esc(a.items[i][0]) +
              "</code> lets you " +
              esc(a.items[i][1]) +
              ".",
          )
          .join(" ") +
        "</p>"
      : "") +
    "<p>" +
    esc(fieldNotes[t]) +
    "</p>" +
    (!qa && j === 0
      ? plate(t)
      : "<details><summary>View topic diagram</summary>" +
        plate(t) +
        "</details>") +
    ids
      .map((i, k) =>
        inBook(
          ...a.items[i],
          ids.length === 1 ? null : k,
          ids.length === 1 && (first || qa || j !== 0),
        ),
      )
      .join("") +
    "<aside><b>याद रखें</b><p>" +
    esc(cases[t][2]) +
    "</p><p>" +
    esc(a.h) +
    "</p></aside>" +
    "<h3>Apply what you learned</h3><p>" +
    esc(notes[t][1]) +
    "</p><small>Use a disposable lab for commands that change system settings.</small></article>";
  return body;
}
function bookLesson(a) {
  let j = lessonIndex(t),
    k = t * 10 + j;
  return (
    folio(
      j,
      10,
      "Lesson",
      "shiftLesson(+this.value)",
      a.items.map(([c]) => c),
    ) +
    paper(a, [j], false) +
    '<div class="row bookTools">' +
    B(
      "highlight(this)",
      d.highlights[k] ? "Unhighlight" : "Highlight",
      "link",
    ).replace("<button", '<button data-index="' + j + '"') +
    B(
      "copyText(topics[t].items[lessonIndex(t)][0])",
      I("copy") + " Copy",
      "link",
    ) +
    B(
      "say(document.querySelector('.paper').innerText)",
      I("volume-2") + " Listen",
      "link",
    ) +
    "</div>" +
    '<details class="box" id="note"><summary>My study notes</summary><textarea maxlength="5000" placeholder="Add a note" oninput="d.memo[t]=this.value; save()">' +
    esc(d.memo[t] || "") +
    "</textarea></details>" +
    viva(t) +
    (differences[t]
      ? '<details class="box"><summary>RHEL vs Ubuntu</summary><p>' +
        differences[t] +
        "</p></details>"
      : "") +
    studyTools(t) +
    '<details class="box"><summary>All examples & revision</summary>' +
    learn(a) +
    "</details>" +
    '<footer class="readFoot">' +
    (j
      ? icon("shiftLesson(" + (j - 1) + ")", "chevron-left", "Previous lesson")
      : "") +
    B("practiceHere(t)", labFor[t] != null ? "Terminal" : "Cards", "link") +
    B(
      "completeLesson()",
      j === 9 ? "Finish & quiz" : "Read & next " + I("arrow-right"),
      "btn",
    ) +
    "</footer>"
  );
}
function bookQA(a, u) {
  return (
    folio(
      q,
      100,
      "Question",
      "show(1,+this.value)",
      sets.map(() => ""),
    ) +
    paper(a, u.ids, true) +
    '<footer class="readFoot">' +
    (q ? icon("show(1,q-1)", "chevron-left", "Previous answer") : "") +
    B("askSize(3,q)", "Quiz", "link") +
    B(
      q < 99 ? "show(1,q+1)" : "show(0,0)",
      q < 99 ? "Next answer →" : "Read lesson",
      "btn",
    ) +
    "</footer>"
  );
}
function flipHand() {
  d.leftHand = !d.leftHand;
  save();
  render(false);
}
function pad(u, examMode = false) {
  let selected = examMode ? exam.picks[exam.at] : answer,
    locked = !examMode && selected >= 0,
    labels = "ABCD";
  let padButtons = [0, 1, 2, 3]
    .map((i) => {
      let cls = selected === i ? "selected" : "";
      if (locked && (session?.explain ?? d.explainNow))
        cls = i === u.right ? "ok" : selected === i ? "bad" : "";
      return (
        '<button class="key ' +
        cls +
        '" aria-label="Answer ' +
        labels[i] +
        '" ' +
        (locked ? "disabled" : "") +
        ' onclick="' +
        (examMode ? "selectExam(" + i + ")" : "choose(" + i + ")") +
        '">' +
        labels[i] +
        (locked && (session?.explain ?? d.explainNow)
          ? i === u.right
            ? " ✓"
            : i === selected
              ? " ×"
              : ""
          : "") +
        "</button>"
      );
    })
    .join("");
  let last = examMode
    ? exam.at === exam.list.length - 1
    : session.at === session.list.length - 1;
  let action = examMode ? "moveExam()" : "next()",
    caption = examMode
      ? last
        ? "Review & submit"
        : selected == null
          ? "Skip →"
          : "Next →"
      : locked
        ? last
          ? "See score"
          : "Next →"
        : last
          ? "Skip & finish"
          : "Skip →";
  return (
    '<footer class="pad ' +
    (d.leftHand ? "left" : "right") +
    '"><div class="padRows"><div class="padTools">' +
    B("flipHand()", d.leftHand ? "Left hand" : "Right hand", "swap") +
    (examMode
      ? B("flagExam()", exam.flag[exam.at] ? "Unflag" : "Flag", "swap")
      : locked && (session?.explain ?? d.explainNow)
        ? B("showWhy()", "Explain", "swap")
        : B(
            "mark(key(t,q))",
            d.marks[key(t, q)] ? "Saved ✓" : "Save",
            "swap",
          )) +
    B(action, caption, "padNext") +
    '</div><div class="keyGrid">' +
    padButtons +
    "</div></div></footer>"
  );
}
function selectExam(i) {
  if (exam.end <= Date.now()) {
    finishExam();
    return;
  }
  exam.picks[exam.at] = i;
  save();
  render(false);
}
function flagExam() {
  exam.flag[exam.at] = !exam.flag[exam.at];
  save();
  render(false);
}
function moveExam() {
  if (exam.at === exam.list.length - 1) {
    if (
      confirm(
        "Submit " + Object.keys(exam.picks).length + " answered questions now?",
      )
    )
      finishExam();
  } else {
    exam.at++;
    save();
    render();
  }
}
function showWhy() {
  let node = $("#why");
  if (!node) return;
  node.open = !node.open;
  if (node.open) node.scrollIntoView({ block: "start" });
  else window.scrollTo(0, 0);
}
function practiceQuestion(u) {
  let selected = answer,
    visible = selected >= 0 && (session?.explain ?? d.explainNow);
  return (
    '<div class="quizBody">' +
    promptUI(u) +
    u.options
      .map((v, i) =>
        B(
          "choose(" + i + ")",
          '<span class="letter">' +
            "ABCD"[i] +
            '</span><span class="grow">' +
            v
              .map((o) =>
                u.id === 200
                  ? o.split(" ")[1]
                  : u.reverse
                    ? o
                    : "<code>" + o + "</code>",
              )
              .join("<br>") +
            "</span>" +
            (visible && i === u.right
              ? I("circle-check")
              : visible && i === selected
                ? I("x")
                : ""),
          "item opt " +
            (visible && i === u.right
              ? "ok"
              : i === selected
                ? visible
                  ? "bad"
                  : "chosen"
                : ""),
        ),
      )
      .join("") +
    (selected >= 0
      ? '<div role="status" id="result" class="box ' +
        (visible ? (selected === u.right ? "ok" : "bad") : "") +
        '"><b>' +
        (visible
          ? selected === u.right
            ? "Correct!"
            : "Correct answer · " + "ABCD"[u.right]
          : "Answer recorded") +
        "</b>" +
        (visible
          ? "<p>" +
            u.ids.map((i) => u.a.items[i].map(esc).join(" — ")).join("<br>") +
            "</p>"
          : "") +
        "</div>"
      : "") +
    (visible
      ? '<details id="why"><summary>Read the explanation</summary>' +
        paper(u.a, u.ids, true) +
        alternatives(u) +
        "</details>"
      : "") +
    "</div>" +
    pad(u)
  );
}
