// The shared infrastructure every app ships on. Public-safe: no IPs, internal hostnames or credentials.
export const pipeline = ["git push", "GitHub Actions", "GHCR image", "Manifest tag pinned", "Argo CD sync", "k3s rollout"];

export const traffic = ["Visitor", "Cloudflare Tunnel", "Ingress (Traefik)", "Service", "Pod"];

export const pillars: { title: string; body: string; items: string[] }[] = [
  {
    title: "GitOps delivery",
    body: "Every app deploys the same way. CI builds an image, pins its tag in the manifests and Argo CD reconciles the cluster, with self-heal and pruning.",
    items: ["GitHub Actions", "GHCR", "Kustomize", "Argo CD"],
  },
  {
    title: "Kubernetes home lab",
    body: "A self-hosted k3s cluster runs production workloads with replicated storage and scheduled backups.",
    items: ["k3s", "Longhorn", "MetalLB", "CronJobs"],
  },
  {
    title: "Zero exposed ports",
    body: "Public traffic arrives through an outbound-only Cloudflare Tunnel. Internal tools sit behind single sign-on.",
    items: ["Cloudflare Tunnel", "Traefik", "Authentik SSO", "Network policies"],
  },
  {
    title: "Observability",
    body: "Metrics and alerting cover the cluster and the apps, including backup health.",
    items: ["Prometheus", "Alertmanager", "Health probes"],
  },
];
