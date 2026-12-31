const homeDir = "/home/akash";
const incidents = [
  [
    "Website offline",
    "Check Apache service state and look for TCP listeners.",
    "systemctl status httpd|ss -lnt",
    "httpd.service • inactive (dead)|LISTEN 0 128 0.0.0.0:22",
    "Apache is stopped. Check the configuration and recent logs before starting it.",
  ],
  [
    "Uploads fail",
    "Compare filesystem space and inode capacity.",
    "df -h|df -i",
    "/dev/vda2 40G 21G 19G 53% /|/dev/vda2 1M 1M 0 100% /",
    "Inodes are exhausted. Locate directories with many small files and review retention.",
  ],
  [
    "Host name fails",
    "Compare the route to the lab host with a DNS lookup.",
    "ip route get 192.0.2.1|getent hosts lab",
    "192.0.2.1 dev eth0 src 192.0.2.10|No matching hosts • exit 2",
    "The route exists but name lookup failed. Check resolver settings and records.",
  ],
  [
    "SSH login refused",
    "Inspect SSH configuration and its journal.",
    "sshd -t|journalctl -u sshd",
    "Bad configuration option: Portt|sshd.service failed • status 255",
    "Correct the misspelled Port directive and validate before reloading. Keep the existing session open.",
  ],
  [
    "Slow server",
    "Check available memory and swap activity.",
    "free -h|vmstat 1 3",
    "Mem: 4Gi total, 65Mi available • Swap: 3Gi used|si    so\n0     0\n2400  3100\n2900  2800",
    "Low available RAM and ongoing paging indicate memory pressure. Check process RSS.",
  ],
  [
    "Unexpected 403",
    "Inspect the site directory context and recent SELinux denials.",
    "ls -Zd /var/www|ausearch -m AVC -ts recent",
    "unconfined_u:object_r:user_home_t:s0 /var/www|avc: denied { read } httpd_t → user_home_t",
    "Check the expected context and preview restorecon. Keep SELinux enforcing.",
  ],
  [
    "Volume full",
    "Compare free VG space and the mounted filesystem.",
    "vgs|df -h /data",
    "vgdata 1 PV 1 LV 12G free|/dev/mapper/vgdata-data 30G 30G 0G 100% /data",
    "Space remains in the VG. Check backups, filesystem type and an approved growth plan.",
  ],
  [
    "Clock drift",
    "Check clock synchronization and available sources.",
    "timedatectl status|chronyc sources -v",
    "System clock synchronized: no|^? time.lab  Stratum 0  Reach 0",
    "The time source is unreachable. Check connectivity, configuration and UDP 123.",
  ],
  [
    "Gateway error",
    "Read local response headers and the Nginx error log.",
    "curl -I http://localhost|tail /var/log/nginx/error.log",
    "HTTP/1.1 502 Bad Gateway|connect() failed: connection refused • upstream 127.0.0.1:8080",
    "The frontend is responding. Check the backend on port 8080.",
  ],
  [
    "Missed backup",
    "Inspect the scheduler and personal jobs.",
    "systemctl status crond|crontab -l",
    "crond.service • active (running)|0 2 * * 1 /opt/backup",
    "This runs only on Mondays at 02:00. Confirm the expected schedule.",
  ],
];
const basics = [
  ["First steps", "Print your username and current path.", "whoami|pwd"],
  [
    "Workspace",
    "Create a project folder under your home and enter it.",
    "mkdir project|cd project",
  ],
  [
    "New file",
    "Create notes.txt in your home, then inspect it.",
    "touch notes.txt|ls -l",
  ],
  [
    "Private notes",
    "Create notes.txt, give only the owner read and write, then verify.",
    "touch notes.txt|chmod 600 notes.txt|ls -l",
  ],
  [
    "Group access",
    "Create notes.txt. Set owner read/write, group read only and no other access. Verify.",
    "touch notes.txt|chmod 640 notes.txt|ls -l",
  ],
  [
    "Copy a file",
    "Make a copy of welcome.txt named backup and read the copy.",
    "cp welcome.txt backup|cat backup",
  ],
  [
    "Nested folders",
    "Create lab/logs with parents and enter logs.",
    "mkdir -p lab/logs|cd lab/logs",
  ],
  [
    "Rename a file",
    "Rename welcome.txt to guide and display its contents.",
    "mv welcome.txt guide|cat guide",
  ],
  [
    "User management",
    "Create a test user sam and inspect its identity.",
    "useradd sam|id sam",
  ],
  [
    "Group management",
    "Create the dev group. Add akash as a supplementary member and verify.",
    "groupadd dev|usermod -aG dev akash|groups akash",
  ],
];
let lab = -2,
  fs,
  cwd,
  users,
  groups,
  historyLog,
  trace,
  steps,
  step,
  tip,
  recall;
function startLab(i) {
  lab = i;
  fs = new Map();
  cwd = homeDir;
  users = { akash: ["akash"] };
  groups = ["akash"];
  historyLog = [];
  trace = [];
  tip = false;
  step = 0;
  recall = 0;
  for (let p of ["/", "/home", homeDir, "/tmp", "/var", "/etc"])
    fs.set(p, { dir: true, m: "755" });
  fs.set(cwd + "/welcome.txt", { m: "644", txt: "Welcome to Linux Prep." });
  steps =
    i >= 20
      ? repairs[i - 20][2]
      : i < 0
        ? []
        : [...basics, ...incidents][i][2].split("|");
  panel = "lab";
  render();
}
function resolvePath(path) {
  let p = path.replace(/^~(?=\/|$)/, homeDir),
    arr = p.startsWith("/") ? [] : cwd.split("/").filter(Boolean);
  for (let v of p.split("/"))
    if (v === "..") arr.pop();
    else if (v && v !== ".") arr.push(v);
  return "/" + arr.join("/");
}
const parentPath = (p) => p.slice(0, p.lastIndexOf("/")) || "/";
function command(line) {
  let [c, ...args] = line.split(" "),
    params = args.filter((x) => !x.startsWith("-")),
    a = params[0],
    b = params[1],
    p = resolvePath(a || "."),
    z = resolvePath(b || "."),
    obj = fs.get(p),
    err = () => {
      throw Error(
        "Check the path and arguments. Type help for supported syntax.",
      );
    };
  if (lab >= 20 && line !== "help" && line !== "history" && line !== "clear") {
    if (step >= steps.length) return "Repair verified.";
    if (line !== steps[step])
      return "Check the current step. Use Show hint for the expected command.";
    return repairs[lab - 20][3][step];
  }

  const incident = incidents[lab - basics.length];
  if (incident && steps.includes(line))
    return incident[3].split("|")[steps.indexOf(line)];
  const extra = shellText(line);
  if (extra !== null) return extra;
  if (c === "help" && lab >= 20)
    return "Follow the ticket steps using Show hint. Commands here are simulated.";
  if (c === "help")
    return "echo TEXT > FILE • echo TEXT >> FILE • grep WORD FILE • sort FILE • head FILE • tail FILE • wc -l FILE • pwd • whoami • hostname • cd PATH • ls [-l] • mkdir [-p] PATH • touch FILE • cat FILE • cp FILE COPY • mv FILE NEW • chmod 640 FILE • useradd NAME • groupadd NAME • usermod -aG GROUP USER • groups USER • id USER • history • clear\nIncident commands work inside their assigned ticket.";
  if (c === "history") return historyLog.join("\n");
  if (c === "clear") {
    trace = [];
    return "";
  }
  if (c === "hostname") return "rhel-lab";
  if (c === "pwd") return cwd;
  if (c === "whoami") return "akash";
  if (c === "cd") {
    if (!a) cwd = homeDir;
    else if (obj && obj.dir) cwd = p;
    else err();
    return "";
  }
  if (c === "ls") {
    if (!obj) err();
    let entries = obj.dir
      ? [...fs.keys()].filter((x) => x !== p && parentPath(x) === p)
      : [p];
    return entries
      .sort()
      .map((x) => {
        let o = fs.get(x);
        return (
          (args.includes("-l")
            ? (o.dir ? "d" : "-") +
              o.m
                .split("")
                .map(
                  (v) =>
                    ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"][v],
                )
                .join("") +
              " akash "
            : "") + x.split("/").pop()
        );
      })
      .join("\n");
  }
  if (!a) err();
  if (c === "mkdir") {
    if (args.includes("-p")) {
      let path = "";
      for (let v of p.split("/").filter(Boolean)) {
        path += "/" + v;
        if (fs.has(path) && !fs.get(path).dir) err();
        fs.set(path, { dir: true, m: "755" });
      }
    } else {
      if (obj || !fs.get(parentPath(p))?.dir) err();
      fs.set(p, { dir: true, m: "755" });
    }
    return "";
  }
  if (c === "touch") {
    if (!fs.get(parentPath(p))?.dir || obj?.dir) err();
    if (!obj) fs.set(p, { m: "644", txt: "" });
    return "";
  }
  if (c === "cat" && obj && !obj.dir) return obj.txt;
  if (c === "chmod" && /^[0-7]{3}$/.test(a) && b && fs.has(z)) {
    fs.get(z).m = a;
    return "";
  }
  if (
    ["cp", "mv"].includes(c) &&
    obj &&
    !obj.dir &&
    b &&
    !fs.has(z) &&
    fs.get(parentPath(z))?.dir
  ) {
    fs.set(z, { ...obj });
    if (c === "mv") fs.delete(p);
    return "";
  }
  if (!/^[a-z][a-z0-9_-]*$/.test(a)) err();
  if (c === "useradd" && !users[a] && !groups.includes(a)) {
    users[a] = [a];
    groups.push(a);
    return "";
  }
  if (c === "groupadd" && !groups.includes(a)) {
    groups.push(a);
    return "";
  }
  if (
    c === "usermod" &&
    args[0] === "-aG" &&
    groups.includes(a) &&
    Object.hasOwnProperty.call(users, b)
  ) {
    if (!users[b].includes(a)) users[b].push(a);
    return "";
  }
  if (["id", "groups"].includes(c) && Array.isArray(users[a]))
    return (
      (c === "id"
        ? "uid=" + (1000 + Object.keys(users).indexOf(a)) + " "
        : "") +
      a +
      " : " +
      users[a].join(" ")
    );
  err();
}
function stepValid(line) {
  if (lab < 0 || step >= steps.length) return false;
  if (lab >= 10 || [0, 8, 9].includes(lab)) return line === steps[step];
  let target =
    homeDir +
    "/" +
    ["", "", "notes.txt", "notes.txt", "notes.txt", "backup", "", "guide"][lab];
  if (lab === 1 || lab === 6) {
    let path = homeDir + (lab === 1 ? "/project" : "/lab/logs");
    return step ? cwd === path : fs.get(path)?.dir;
  }
  let o = fs.get(target);
  if (!o || o.dir) return false;
  if (lab === 5 || lab === 7)
    return (
      o.txt === "Welcome to Linux Prep." &&
      (lab !== 7 || !fs.has(homeDir + "/welcome.txt")) &&
      (!step || (line === "cat " + target.split("/").pop() && cwd === homeDir))
    );
  if (step === 0) return true;
  if (lab > 2 && o.m !== (lab === 3 ? "600" : "640")) return false;
  return step === steps.length - 1 ? line === "ls -l" && cwd === homeDir : true;
}
function execute() {
  let line = $("#cmd").value.trim().replace(/\s+/g, " ");
  if (!line) return;
  historyLog.push(line);
  recall = historyLog.length;
  trace.push("$ " + line);
  try {
    let out = command(line);
    if (out) trace.push(out);
    if (stepValid(line)) {
      step++;
      tip = false;
      if (step === steps.length) {
        if (lab >= 20) d.fixes[lab - 20] = 1;
        else d.labs[lab] = 1;
        credit("lab");
        save();
      }
    }
  } catch (e) {
    trace.push("! " + e.message);
  }
  render(false);
  let el = $("#output");
  el.scrollTop = el.scrollHeight;
  $("#cmd").focus();
}
function fillCmd(v) {
  $("#cmd").value = v;
  $("#cmd").focus();
}
function labMenu() {
  return (
    head() +
    "<h1>Terminal</h1><p>Offline simulator · No access to your phone or server.</p>" +
    btn("startLab(-1)", "Open free practice") +
    item("openDrill(0)", "layers", 2, "Skills lab", "300 graded exercises") +
    repairMenu() +
    ["Guided labs", "Incident tickets"]
      .map(
        (s, i) =>
          "<h3>" +
          s +
          '</h3><div class="grid">' +
          (i ? incidents : basics)
            .map(([title, desc], j) =>
              item(
                "startLab(" + (10 * i + j) + ")",
                d.labs[10 * i + j]
                  ? "circle-check"
                  : i
                    ? "wrench"
                    : "square-terminal",
                d.labs[10 * i + j] ? 3 : i ? 4 : 0,
                title,
                desc,
              ),
            )
            .join("") +
          "</div>",
      )
      .join("")
  );
}
function consoleUI() {
  let task = [...basics, ...incidents, ...repairs][lab],
    finish = task && step === steps.length;
  return (
    subhead(task ? task[0] : "Free practice") +
    "<small>SIMULATED SHELL · RHEL LAB</small>" +
    (task
      ? '<div class="box"><b>' +
        task[1] +
        "</b>" +
        bar((100 * step) / steps.length) +
        (finish
          ? '<b class="link">Completed ✓</b><p>' +
            (task[4] || "Your changes matched the lab goal.") +
            "</p>"
          : '<div class="row"><b>Step ' +
            (step + 1) +
            " of " +
            steps.length +
            "</b>" +
            B(
              "tip=!tip;render(false)",
              tip ? "Hide hint" : "Show hint",
              "link",
            ) +
            "</div>" +
            (tip
              ? B("fillCmd(steps[step])", esc(steps[step]), "terminal")
              : "")) +
        "</div>"
      : "") +
    '<div class="shell"><div class="shellHead">● &nbsp; akash@rhel-lab · ' +
    esc(cwd) +
    '</div><pre id="output" aria-live="polite">' +
    esc(trace.slice(-50).join("\n") || "Type help for commands.") +
    '</pre><form onsubmit="event.preventDefault();execute()"><label for="cmd">$</label><input id="cmd" oninput="suggest(this.value)" maxlength="160" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Enter command" onkeydown="if(event.key===\'ArrowUp\'){event.preventDefault();previousCmd()}"><button aria-label="Run command">' +
    I("arrow-right") +
    '</button></form></div><div id="suggest"></div><div class="row">' +
    B("previousCmd()", "↑ History", "link") +
    B("fillCmd('help')", "Help", "link") +
    B("startLab(lab)", "Reset lab", "link") +
    "</div>" +
    (finish
      ? btn(
          lab < 19 || (lab >= 20 && lab < 24)
            ? "startLab(lab+1)"
            : "closePanel()",
          "Continue",
        )
      : "")
  );
}
function previousCmd() {
  if (historyLog.length)
    fillCmd(historyLog[(recall = Math.max(0, recall - 1))]);
}
