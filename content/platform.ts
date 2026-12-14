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

export const pillars: { title: string; body: string; items: string[] }[] = [
  {
    title: "Cluster",
    body: "k3s with embedded etcd, so more control-plane nodes can join without a migration. Calico for pod networking and network policy, MetalLB for bare-metal load balancers, and Traefik as the ingress. Heavy workloads are pinned to the workers, away from the control plane.",
    items: ["k3s", "etcd", "Calico", "MetalLB", "Traefik", "CoreDNS", "metrics-server"],
  },
  {
    title: "GitOps delivery",
    body: "Every app deploys the same way. CI tests and builds the image, pins its tag in the manifests with a commit, and Argo CD makes the cluster match git, with pruning and self-heal. A manual change in the cluster is reverted; a rollback is a git revert.",
    items: ["GitHub Actions", "GHCR", "Kustomize", "Argo CD", "SemVer releases"],
  },
  {
    title: "Edge and identity",
    body: "Nothing on the home network accepts inbound connections. Two cloudflared replicas open an outbound tunnel; Cloudflare adds WAF rules, DDoS protection, bot rules and rate limits. Internal tools sit behind Authentik single sign-on with a second factor.",
    items: ["Cloudflare Tunnel", "Cloudflare WAF", "Authentik SSO", "MFA"],
  },
  {
    title: "Network security",
    body: "Each app namespace gets a default-deny policy plus allow rules for only the traffic actually observed. Policies are first staged, so flow logs show what they would block, and are enforced once the logs are clean. The home network itself is split into separate networks for people, guests and smart devices.",
    items: ["Calico network policy", "Default deny", "Flow logs", "Staged rollout", "Segmented VLANs"],
  },
  {
    title: "Secrets and supply chain",
    body: "Secrets live in git only as Sealed Secrets, encrypted to the cluster's key, which is backed up off-cluster. CI scans every image with Trivy, and scheduled jobs rescan running images and rebuild when fixes appear. Secret scanning, static analysis, dependency audits, Renovate updates and SHA-pinned actions close the loop.",
    items: ["Sealed Secrets", "Trivy", "Gitleaks", "Semgrep", "npm audit", "Renovate"],
  },
  {
    title: "Storage and backups",
    body: "Longhorn replicates volumes across the nodes, so losing a machine loses no data. Every night the critical volumes are backed up to network storage off the cluster, keeping 14 copies each. Apps whose data lives in cloud services export it nightly too. Restores are tested with a script, not assumed.",
    items: ["Longhorn", "Nightly off-cluster backups", "Scripted restore tests"],
  },
  {
    title: "Observability",
    body: "Prometheus collects metrics from the cluster and the apps, Grafana shows them, and Alertmanager emails when something breaks, including a backup that didn't run. Loki keeps the logs. Apps expose health endpoints that feed a status page.",
    items: ["Prometheus", "Grafana", "Alertmanager", "Loki", "Promtail", "PodMonitor rules"],
  },
  {
    title: "Server and fleet management",
    body: "Nodes are managed over SSH with keys, and the cluster with kubectl, k9s and Headlamp, a web console behind SSO. MeshCentral gives remote management of the PCs, with a Wake-on-LAN relay to power them on. An internal portal shows a status light for every app, runs backups and links to each tool.",
    items: ["SSH keys", "kubectl", "k9s", "Headlamp", "MeshCentral", "Wake-on-LAN", "Internal status portal"],
  },
];
