const plates = `
flow|How a command runs|You type ls|Shell finds ls|Program runs|Output appears|The shell finds an executable using PATH. The program asks the kernel to read the directory.
tree|A Linux directory tree|/|etc|home|var|Configuration lives under /etc, personal files under /home and changing data under /var.
tree|Reading chmod 640|notes.txt|Owner 6 = rw-|Group 4 = r--|Others 0 = ---|Read is 4 and write is 2. Only the owner gets both. Check with ls -l notes.txt.
tree|An account in context|akash|UID 1000|Primary GID|Extra groups|Use id akash to see the numeric identity and groups of this example user.
stack|From disk to /data|PV: /dev/sdb1|VG: vgdata|LV: lvdocs|XFS at /data|A physical volume contributes storage to a pool. A logical volume takes space from the pool. Its filesystem is mounted at /data.
flow|A packet leaves the LAN|Laptop|LAN switch|Router|Remote host|For a remote destination, the laptop sends its frame to the gateway. The router forwards the packet.
flow|Find errors in a log|app.log|grep ERROR|sort|uniq -c|Filtering keeps matching lines. Sorting puts equal lines together so uniq can count adjacent copies.
tree|Paths to the same data|One inode|name A|hard link B|Data blocks|A and B refer to one inode. A symbolic link instead stores a path that may stop resolving.
tree|Parent and child PIDs|Shell PID 420|ls 421|sleep 422|date 423|The shell can launch several child processes. Check the parent PID using ps -o pid,ppid,comm.
flow|Installing a package|Repository|Read metadata|Resolve deps|Install RPMs|DNF checks available versions and dependencies before it completes an RPM transaction.
flow|A typical Linux boot|UEFI|GRUB|Kernel + initrd|systemd|Firmware starts a bootloader. The kernel uses early userspace to locate the real root filesystem before the main system starts.
flow|A service starts|systemctl|systemd|Service unit|Main process|The manager reads unit settings and starts the program defined by ExecStart. Check its journal for startup errors.
stack|Where files live|Disk|Partition|Filesystem|Mount point|Mounting attaches a filesystem to a directory. Use findmnt to see the source and target.
pair|RAID 1 mirror|Write block A|RAID 1|Disk 1: A|Disk 2: A|The same write goes to both members. Deleting a file affects both copies. A mirror is not a backup.
tree|Where memory goes|Virtual memory|RAM pages|File mappings|Swap slots|Anonymous pages can move between RAM and swap. Clean file pages can be read again from their file.
flow|DNS lookup on a cache miss|Client|Resolver|DNS authority|IP returned|A recursive resolver follows referrals as needed. A cached answer can avoid another lookup.
flow|DHCP address lease|Discover|Offer|Request|ACK|The client broadcasts a discovery. A server offers an address, the client requests it and the server acknowledges the lease.
flow|Choosing the next hop|Destination IP|Route table|Best prefix|Next hop|Among applicable routes, the most specific matching prefix takes priority. Check ip route get for the chosen path.
flow|Opening an SSH session|TCP connection|Host key check|User login|Shell session|Check the host identity before user authentication. The client keeps the private key locally.
flow|Serving a static page|Browser|Apache|Virtual host|Document root|The Host header helps Apache select the site and its document root. Check access and error logs together.
flow|An Nginx reverse proxy|Browser|Nginx|Upstream app|Response|A working proxy can still return 502 if the upstream service cannot produce a valid response.
flow|Reading an NFS file|Client path|NFS mount|Server export|Server disk|The local mount points to an exported directory. Server permissions still apply to the request.
flow|Opening a Samba share|SMB client|Samba server|Share rules|File access|Both the share configuration and local filesystem permissions affect access.
flow|A sudo request|User command|Policy check|Auth if needed|Run as target|sudo checks the permitted command and target user. Use sudo -l to inspect your own allowed actions.
flow|Two permission checks|Process|Unix access|SELinux policy|Access allowed|For this example, both checks must allow access. Inspect labels and denial records before changing policy.
flow|An incoming connection|Packet|Input rules|Listening port|Application|Passing firewall policy does not guarantee a service is listening. Check the socket and application separately.
flow|A shell decision|Read input|Test condition|Pick branch|Exit status|In Bash, a zero exit status counts as success. An if statement uses that status to choose a branch.
flow|A scheduled job|Clock|cron match|Run script|Log outcome|Use explicit paths because a scheduled job may inherit a smaller environment than a login shell.
flow|Prove a backup works|Source files|Backup copy|Test restore|Verify data|Restore into a separate location and compare the recovered contents before depending on the backup.
tree|Three signals to watch|Server health|CPU load|Memory|Disk I/O|Compare these signals over the same time window. High load alone does not identify a CPU bottleneck.
flow|Trace a service event|Service|journald|Filter by unit|Read timeline|Use journalctl -u with a time range to separate the incident from earlier noise.
flow|A troubleshooting loop|Symptom|Collect facts|Test one idea|Verify result|Check one explanation at a time. If the test fails, return to the evidence.
tree|One play, several hosts|Control node|web01|web02|db01|Inventory groups define the targets. Tasks in a play apply to the selected managed hosts.
stack|Container storage|Image layers|Writable layer|Container files|App process|A container sees a merged view. A volume can keep data independent of the writable layer.
stack|A virtual machine|Hardware|Hypervisor|Guest kernel|Guest apps|The guest runs a separate kernel on virtual hardware provided by the hypervisor.
tree|A small cloud service|Application|Compute VM|Object store|Private network|Compute runs code, storage keeps objects and networking connects the components.
pair|Active and standby|Client|Service IP|Active node|Standby node|The service IP normally points to the active node. Failover transfers ownership after safety checks.
flow|Resolve a relative path|/home/akash|cd projects|cd ..|pwd|Moving up one directory returns to /home/akash in this example.
flow|Standard output as input|printf|stdout|Pipe|wc -l|A pipe connects the first command’s standard output to the next command’s standard input.
flow|Match a whole line|^|web|[0-9]+|$|In extended regex, ^web[0-9]+$ matches web12 but excludes web12.log.
flow|How awk reads a record|Read line|Split fields|Test pattern|Print field|The first field is $1. The entire input record is $0.
tree|Vim modes from Normal|Normal|i : Insert|v : Visual|: command|Press Escape to return to Normal mode after editing or selecting.
tree|Directory ACL entries|Directory|Owner entry|Named users|Default ACL|A default ACL is a template for new children. A mask can limit the effective rights of named users.
tree|Special permission bits|Mode bits|4 setuid|2 setgid|1 sticky|The leading digit sets special bits. For directories, setgid affects group inheritance and sticky restricts removal.
flow|Open file limits|Process|Open request|Soft limit|File descriptor|An open request may fail at the soft limit. The hard limit bounds ordinary increases of the soft limit.
flow|Synchronising time|Time sources|chronyd|Clock control|System clock|Check source reachability and offset. A running daemon alone does not prove synchronisation.
flow|Apply a network profile|Saved profile|NetworkManager|Interface|IP and routes|The connection name can differ from the device name. Verify the active profile before editing it.
tree|192.0.2.0/24|256 addresses|.0 network|.1 to .254|.255 broadcast|Eight host bits give 256 addresses. In a conventional /24 subnet, 254 can be assigned to hosts.
flow|Isolate an HTTP failure|Resolve DNS|Connect TCP|Check TLS|Read HTTP|For HTTPS, each step depends on the previous one. An HTTP status code means an HTTP response arrived.
flow|A log rotation cycle|Active log|Rename old|Reopen log|Compress old|After renaming, ensure the writer reopens the new log. Check retention and file ownership.
flow|Track a file in Git|Working tree|git add|Index|git commit|A commit records the staged snapshot. Later unstaged edits stay in the working tree.
flow|Rootless Podman|User account|User namespace|Container|App process|A container UID can map to a different host UID. Inspect the mapping when a mounted file is inaccessible.
flow|Kubernetes ownership|Deployment|ReplicaSet|Pod|Container|A Deployment manages ReplicaSets. Each ReplicaSet maintains the requested number of Pods.
tree|Starting a target|Target unit|Wants|Requires|After|Wants and Requires express dependencies. After expresses ordering when both units are scheduled.
tree|Read an lsblk tree|Disk sda|sda1 EFI|sda2 boot|sda3 LVM|The disk contains partitions. A partition can hold a filesystem or back a logical volume pool.
flow|An Ansible task|Task|Module|Desired state|Result|An idempotent module reports no change if the requested state already exists.
flow|Create a tar.gz file|Input paths|tar archive|gzip|archive.tar.gz|tar groups entries and gzip compresses the stream. List contents before extracting.
flow|A display problem|Power|Cable|Input source|OS settings|Confirm the physical display path before investigating the operating system configuration.
flow|Handling an incident|Detect|Triage|Recover|Review|Record impact and timeline, verify recovery with the user and follow up on the cause.
pair|Recovery targets|Recovery plan|Test restore|RPO: data gap|RTO: downtime|RPO describes acceptable data loss in time. RTO describes target recovery time. Test both against a real restore.
`
  .trim()
  .split("\n")
  .map((s) => s.split("|"));
function plate(i) {
  const [kind, title, ...parts] = plates[i],
    caption = parts.pop();
  let lines = "",
    nodes = "";
  const symbols = {
    disk: "M2 6 C2 0 27 0 27 6 S2 12 2 6 V24 C2 31 27 31 27 24 V6 M2 15 C3 21 27 21 27 15",
    screen:
      "M1 3 L29 2 L29 22 L1 22 Z M15 22 V28 M8 28 H23 M6 9 l4 3 -4 4 M13 16 h7",
    folder: "M1 25 L1 5 H12 L16 9 H29 V25 Z M2 12 H29",
    server:
      "M2 2 H28 V12 H2 Z M2 17 H28 V27 H2 Z M6 7 H8 M6 22 H8 M16 7 H23 M16 22 H23",
    user: "M8 9 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M2 28 Q3 8 27 21 L29 28 Z",
    file: "M5 2 H18 L26 10 V29 H5 Z M18 2 V11 H26 M10 16 H20 M10 21 H18",
    net: "M15 9 V16 M5 21 V16 H25 V21 M10 2 H20 V9 H10 Z M1 21 H10 V28 H1 Z M20 21 H29 V28 H20 Z",
    gear: "M15 2 a13 13 0 1 0 .1 0 M8 14 l5 6 10 -11",
  };
  function box(k, x, y, w, h) {
    const v = parts[k],
      pic = /disk|pv:|vg:|lv:|raid|storage|swap|volume|block/i.test(v)
        ? "disk"
        : /client|shell|laptop|browser|terminal|^git|command|^ls|printf|^cd|pwd|you type/i.test(
              v,
            )
          ? "screen"
          : /server|host|node|kernel|vm|router|systemd|hardware/i.test(v)
            ? "server"
            : /file|log|archive|record|^sda|notes|image/i.test(v)
              ? "file"
              : /user|owner|group|akash|uid|gid/i.test(v)
                ? "user"
                : /net|route|dns|lan|ip |switch|interface|pod/i.test(v)
                  ? "net"
                  : /home|var|etc|^\/|mount|path|root|xfs|dir/i.test(v)
                    ? "folder"
                    : "gear";
    const ink = ["#225693", "#075f62", "#894526", "#403782"][k];
    const curve =
      "M3 2 Q" +
      w / 2 +
      " -1 " +
      (w - 3) +
      " 2 Q" +
      (w + 1) +
      " " +
      h / 2 +
      " " +
      (w - 2) +
      " " +
      (h - 2) +
      " Q" +
      w / 2 +
      " " +
      (h + 1) +
      " 2 " +
      (h - 1) +
      " Q-1 " +
      h / 2 +
      " 3 2Z";
    nodes +=
      '<g transform="translate(' +
      x +
      " " +
      y +
      ')" stroke="' +
      ink +
      '" stroke-width="1.8"><path d="' +
      curve +
      '" fill="#fffdf3"/><path transform="translate(1.6 -1.2)" d="' +
      curve +
      '" fill="none" opacity=".44" stroke-width=".8"/><path d="M10 ' +
      (h - 10) +
      " l" +
      (w - 19) +
      ' -3" stroke-width="9" opacity=".12"/><path transform="translate(12 ' +
      (h / 2 - 14) +
      ')" d="' +
      symbols[pic] +
      '" fill="none"/><text x="' +
      (w + 38) / 2 +
      '" y="' +
      (h / 2 + 6) +
      '" style="font-size:' +
      Math.min(20, (w - 50) / (v.length * 0.56)) +
      'px" stroke="none">' +
      esc(v) +
      "</text></g>";
  }
  function arrow(x, y, X, Y) {
    const m = (Y + y) / 2;
    lines +=
      '<path d="M' +
      x +
      " " +
      y +
      " C" +
      x +
      " " +
      m +
      " " +
      X +
      " " +
      m +
      " " +
      X +
      " " +
      (Y - 2) +
      ' l-5 -7 m5 7 l5 -8" fill="none" stroke="#4d586e" stroke-width="2"/>';
  }
  if (kind === "tree") {
    box(0, 14, 10, 192, 55);
    for (let k = 1; k < 4; k++) {
      const y = 18 + 72 * k;
      box(k, 113, y, 223, 51);
      lines +=
        '<path d="M55 65 L54 ' +
        (y + 24) +
        ' l57 1 -7 -6 m7 6 -7 5" stroke="#53586d" stroke-width="1.8" fill="none"/>';
    }
  } else if (kind === "pair") {
    box(0, 62, 8, 226, 54);
    box(1, 62, 99, 226, 54);
    arrow(175, 62, 175, 98);
    for (let k = 2; k < 4; k++) {
      box(k, 6 + (k - 2) * 172, 214, 162, 69);
      arrow(175, 154, 87 + (k - 2) * 172, 214);
    }
  } else if (kind === "stack") {
    for (let k = 0; k < 4; k++) {
      box(k, 9 + 13 * k, 230 - k * 73, 332 - 26 * k, 54);
      if (k < 3)
        lines +=
          '<path d="M175 ' +
          (229 - k * 73) +
          ' v-16 l-5 6 m5 -6 l5 6" stroke="#415674" stroke-width="2" fill="none"/>';
    }
  } else {
    for (let k = 0; k < 4; k++) {
      let x = k % 2 ? 104 : 14;
      let y = 6 + k * 76;
      box(k, x, y, 232, 52);
      if (k < 3) arrow(x + 116, y + 52, 234 - x + 14, y + 76);
      nodes +=
        '<text x="' +
        (k % 2 ? 74 : 275) +
        '" y="' +
        (y + 33) +
        '" style="fill:#a84630;font-size:19px">0' +
        (k + 1) +
        "</text>";
    }
  }
  return (
    '<figure class="sketch"><small>FIELD NOTES &nbsp; / &nbsp; ' +
    String(i + 1).padStart(2, "0") +
    "</small><h3>" +
    esc(title) +
    '</h3><svg viewBox="0 0 350 298" role="img" aria-label="' +
    esc(title + " · " + parts.join(", ")) +
    '">' +
    lines +
    nodes +
    "</svg><figcaption>" +
    esc(caption) +
    "</figcaption></figure>"
  );
}
let artIndex = 4;
function diagramBrowser() {
  return (
    subhead("Visual notes") +
    '<select class="wide" aria-label="Diagram topic" onchange="artIndex=+this.value;render()">' +
    topics
      .map(
        (a, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === artIndex ? "selected" : "") +
          ">" +
          (i + 1) +
          " · " +
          esc(a.name) +
          "</option>",
      )
      .join("") +
    "</select>" +
    plate(artIndex) +
    '<div class="diagramNav">' +
    B("artIndex=(artIndex+59)%60;render()", "← Prev", "link") +
    B("panel='';go(5);visit(artIndex)", "Read lesson", "btn") +
    B("artIndex=(artIndex+1)%60;render()", "Next →", "link") +
    "</div>"
  );
}
