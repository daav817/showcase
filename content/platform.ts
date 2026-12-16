// The infrastructure every app ships on, and how it is run. Public-safe: no IPs, internal
// hostnames, device names or credentials. Every claim here is checkable in the infra repos.

export const pipeline = ["git push", "Lint · types · tests", "Image scan", "GHCR image", "Tag pinned in git", "Argo CD sync", "k3s rollout"];

export const traffic = [
  "Visitor",
  "Cloudflare edge (WAF, DDoS, rate limits)",
  "Cloudflare Tunnel (outbound only)",
  "Traefik ingress",
  "Authentik SSO + MFA (internal apps)",
  "Pod",
];

export const hardware: { role: string; spec: string }[] = [
  { role: "Control plane", spec: "Small-form-factor PC · Intel i5 · 8 GB · Ubuntu 24.04 LTS" },
  { role: "Worker × 2", spec: "Small-form-factor PCs · Intel i7 · 16 GB · Ubuntu 24.04 LTS" },
  { role: "Backup target", spec: "Network storage on the router · 2 × 4 TB" },
];

export const facts: { n: string; label: string }[] = [
  { n: "3", label: "nodes, bare metal" },
  { n: "0", label: "inbound ports open" },
  { n: "14", label: "nightly backups kept per volume" },
  { n: "1", label: "pipeline for every app" },
];

// Each tool has a short note on the part it plays in its pillar, shown when its chip is clicked.
export type Tech = { name: string; role: string };
export const pillars: { title: string; body: string; items: Tech[] }[] = [
  {
    title: "Cluster",
    body: "k3s with embedded etcd, so more control-plane nodes can join without a migration. Calico for pod networking and network policy, MetalLB for bare-metal load balancers, and Traefik as the ingress. Heavy workloads are pinned to the workers, away from the control plane.",
    items: [
      { name: "k3s", role: "The Kubernetes distribution the cluster runs on. It is a full, certified Kubernetes packaged as a single small binary, which suits bare-metal machines: it schedules every app's containers, restarts them when they fail and rolls out new versions." },
      { name: "etcd", role: "The database where Kubernetes keeps the cluster's state: every deployment, secret and setting. Running it embedded in k3s means more control-plane nodes can join later for high availability without moving the data." },
      { name: "Calico", role: "The pod network. It gives every container an address, routes traffic between nodes and enforces the network policies that decide which apps may talk to which." },
      { name: "MetalLB", role: "Cloud providers hand out load-balancer addresses automatically; bare metal has nothing to do that. MetalLB fills the gap by giving services stable addresses on the local network and announcing them so traffic reaches the right node." },
      { name: "Traefik", role: "The ingress controller: the single front door inside the cluster. It receives web traffic from the tunnel and routes each hostname to the right app, applying headers and middleware on the way." },
      { name: "CoreDNS", role: "The cluster's internal DNS. Apps find each other and their databases by service name (for example, an app reaching its own Postgres) instead of by addresses that change when pods restart." },
      { name: "metrics-server", role: "Reports live CPU and memory use for every node and pod. It powers kubectl top and lets resource limits and capacity planning be based on real numbers." },
    ],
  },
  {
    title: "GitOps delivery",
    body: "Every app deploys the same way. CI tests and builds the image, pins its tag in the manifests with a commit, and Argo CD makes the cluster match git, with pruning and self-heal. A manual change in the cluster is reverted; a rollback is a git revert.",
    items: [
      { name: "GitHub Actions", role: "The CI pipeline. On every push it runs the tests, type checks and security scans, builds the container image, and commits the new image tag to the manifests so the release is recorded in git." },
      { name: "GHCR", role: "GitHub Container Registry, where built images are stored. Each image is tagged with its version, so any release can be pulled again exactly, and the cluster pulls it with a read-only credential." },
      { name: "Kustomize", role: "Describes each app's Kubernetes resources (deployment, service, ingress, policies, sealed secrets) as plain files in its repo, with the image tag pinned in one place for CI to update." },
      { name: "Argo CD", role: "The deployer. It watches every app's repo and makes the cluster match what is in git: it applies changes, removes what was deleted and reverts manual edits, so git is the single source of truth." },
      { name: "SemVer releases", role: "Every build gets a version number (major.minor.patch plus a build number). The running version is visible in each app, and rolling back means returning git to an earlier version." },
    ],
  },
  {
    title: "Edge and identity",
    body: "Nothing on the home network accepts inbound connections. Two cloudflared replicas open an outbound tunnel; Cloudflare adds WAF rules, DDoS protection, bot rules and rate limits. Internal tools sit behind Authentik single sign-on with a second factor.",
    items: [
      { name: "Cloudflare Tunnel", role: "How the public internet reaches the apps without opening a single port on the home router. Two cloudflared pods dial out to Cloudflare and keep the connection open; requests come back down that tunnel to Traefik." },
      { name: "Cloudflare WAF", role: "The filter in front of everything. Requests pass Cloudflare's firewall rules, DDoS protection, bot rules and rate limits before they ever reach the tunnel, so most attacks stop at the edge." },
      { name: "Authentik SSO", role: "The identity provider for internal tools. Admin consoles and dashboards are not public; they sit behind one sign-in that checks who you are before the request reaches the tool." },
      { name: "MFA", role: "A second factor on that sign-in, so a stolen password alone can't open the cluster's tools." },
    ],
  },
  {
    title: "Network security",
    body: "App namespaces are moving one by one to a default-deny policy plus allow rules for only the traffic actually observed. Policies are first staged, so flow logs show what they would block, and are enforced once the logs are clean. The home network itself is split into separate networks for people, guests and smart devices.",
    items: [
      { name: "Calico network policy", role: "Firewall rules for traffic between containers. They say, for example, that only an app's web pod may reach its database, and that the database may not start connections anywhere." },
      { name: "Default deny", role: "The starting point for every app: all traffic in and out is blocked, and only named, needed connections are allowed. A compromised app can't wander across the cluster." },
      { name: "Flow logs", role: "A record of the connections each pod actually makes. They show exactly which rules an app needs, and later prove nothing unexpected is being blocked or allowed." },
      { name: "Staged rollout", role: "New policies run first in a report-only mode: the flow logs show what they would block without blocking it. They are enforced only once the logs are clean, so tightening security never breaks an app by surprise." },
      { name: "Segmented VLANs", role: "The home network is split into separate networks for people, guests and smart devices, so a compromised camera or a guest's laptop can't reach the servers." },
    ],
  },
  {
    title: "Secrets and supply chain",
    body: "Secrets live in git only as Sealed Secrets, encrypted to the cluster's key, which is backed up off-cluster. CI scans every image with Trivy, and scheduled jobs rescan running images and rebuild when fixes appear. Secret scanning, static analysis, dependency audits, Renovate updates and SHA-pinned actions close the loop.",
    items: [
      { name: "Sealed Secrets", role: "Lets passwords and API keys live in git safely. They are encrypted with the cluster's public key, so the repo (even a public one) holds only ciphertext that only the cluster can decrypt." },
      { name: "Trivy", role: "Scans every container image for known vulnerabilities before it ships, and scheduled jobs rescan images already running so a newly published flaw triggers a rebuild." },
      { name: "Gitleaks", role: "Scans commits for passwords, tokens and keys so a secret pasted by mistake is caught before it reaches the repository." },
      { name: "Semgrep", role: "Static analysis of the source code itself, catching risky patterns such as injection, unsafe deserialization or missing checks while the code is still in review." },
      { name: "npm audit", role: "Checks every third-party JavaScript package against the advisory database, so a vulnerable dependency fails the build instead of shipping." },
      { name: "Renovate", role: "Opens pull requests to update dependencies, base images and CI actions as new versions come out, so patches arrive steadily and get tested like any other change." },
    ],
  },
  {
    title: "Storage and backups",
    body: "Longhorn replicates volumes across the nodes, so losing a machine loses no data. Every night the critical volumes are backed up to network storage off the cluster, keeping 14 copies each. Apps whose data lives in cloud services export it nightly too. Restores are tested with a script, not assumed.",
    items: [
      { name: "Longhorn", role: "The storage layer for databases and app data. Each volume is copied onto more than one node, so if a machine dies the data is still there and the app can restart elsewhere." },
      { name: "Nightly off-cluster backups", role: "Replicas protect against a failed machine but not against a mistake or a lost cluster. Every night the critical volumes are copied to separate network storage, keeping two weeks of history." },
      { name: "Scripted restore tests", role: "A backup only counts if it restores. A script restores a backup and checks the data, so recovery is a practiced, known procedure rather than a hope." },
    ],
  },
  {
    title: "Observability",
    body: "Prometheus collects metrics from the cluster and the apps, Grafana shows them, and Alertmanager emails when something breaks, including a backup that didn't run. Loki keeps the logs. Apps expose health endpoints that feed a status page.",
    items: [
      { name: "Prometheus", role: "Collects numbers over time from the nodes, Kubernetes and the apps themselves: CPU, memory, request rates, errors, queue lengths. It also evaluates the alert rules." },
      { name: "Grafana", role: "Dashboards on top of Prometheus and Loki, showing the health of the cluster and each app at a glance, with history for spotting trends." },
      { name: "Alertmanager", role: "Turns failing alert rules into emails, grouped and de-duplicated, so a crashed app, a full disk or a backup that didn't run gets noticed without anyone watching a dashboard." },
      { name: "Loki", role: "Stores the logs of every container in one searchable place, so a problem can be traced across apps without logging into machines." },
      { name: "Promtail", role: "The agent on each node that ships container logs to Loki, labeled with the app and namespace they came from." },
      { name: "PodMonitor rules", role: "Declarations that tell Prometheus which app pods to scrape and which alert rules apply to them, so a new app is monitored as soon as it is deployed." },
    ],
  },
  {
    title: "Server and fleet management",
    body: "Nodes are managed over SSH with keys, and the cluster with kubectl, k9s and Headlamp, a web console behind SSO. MeshCentral gives remote management of the PCs, with a Wake-on-LAN relay to power them on. An internal portal shows a status light for every app, runs backups and links to each tool.",
    items: [
      { name: "SSH keys", role: "How the server machines themselves are administered: key-based logins only, no passwords, for updates and maintenance of the operating system." },
      { name: "kubectl", role: "The standard Kubernetes command line, used to inspect, debug and operate the cluster." },
      { name: "k9s", role: "A terminal dashboard for the cluster that makes it quick to watch pods, follow logs and act on problems." },
      { name: "Headlamp", role: "A web console for the cluster, reachable only through single sign-on, for checking workloads from a browser without a terminal." },
      { name: "MeshCentral", role: "Remote management for the PCs on the network: remote desktop, terminal and file transfer from one console." },
      { name: "Wake-on-LAN", role: "A small relay that can power on sleeping machines remotely, so PCs don't need to run all day to stay manageable." },
      { name: "Internal status portal", role: "One page for the operator: a status light for every app from its health endpoint, buttons to run backups, and links to each tool." },
    ],
  },
];
