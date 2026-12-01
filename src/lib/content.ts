export const REPO = "https://github.com/uwaserver/uwas";
export const VERSION = "v0.11.44";
export const REVIEW_DATE = "December 1, 2026";
export const INSTALL =
  "curl -fsSL https://raw.githubusercontent.com/uwaserver/uwas/main/install.sh | sh";
export const SOURCE_REVISION = "ffddadc6e113481b73df38e4985b46f7afa1f730";

export const configurations = {
  "Static site": `global:
  acme:
    email: hello@example.com

domains:
  - host: example.com
    type: static
    root: /var/www/example.com
    ssl:
      mode: auto`,
  WordPress: `domains:
  - host: blog.example.com
    type: php
    root: /var/www/wordpress
    ssl:
      mode: auto
    php:
      fpm_address: "unix:/var/run/php/php8.3-fpm.sock"
    htaccess:
      mode: import
    cache:
      enabled: true
      ttl: 1800`,
  "Reverse proxy": `domains:
  - host: api.example.com
    type: proxy
    ssl:
      mode: auto
    proxy:
      algorithm: least_conn
      websocket: true
      upstreams:
        - address: "http://127.0.0.1:3000"
        - address: "http://127.0.0.1:3001"
      health_check:
        path: /health
        interval: 10s`,
  Application: `# /etc/uwas/apps.d/my-api.yaml
name: my-api
runtime: node
work_dir: /var/lib/uwas/apps/my-api
port: 0
env:
  NODE_ENV: production

# Route in uwas.yaml
domains:
  - host: api.example.com
    type: proxy
    ssl:
      mode: auto
    proxy:
      upstreams:
        - address: "apps://my-api"`,
};

export const features = [
  {
    id: "https",
    icon: "lock",
    group: "Web server",
    title: "HTTPS, handled.",
    description:
      "Automatic Let’s Encrypt certificates and renewals. HTTP/2 and HTTP/3 over QUIC, with automatic HTTPS redirects.",
    tags: ["ACME", "HTTP/3", "SNI"],
    doc: "https",
  },
  {
    id: "cache",
    icon: "zap",
    group: "Web server",
    title: "A cache with depth.",
    description:
      "L1 memory and L2 disk caching, stale-while-revalidate, grace mode, tag-based purge and ESI fragment assembly.",
    tags: ["Memory + disk", "ESI", "Tag purge"],
    doc: "caching",
  },
  {
    id: "proxy",
    icon: "network",
    group: "Web server",
    title: "Traffic, intelligently routed.",
    description:
      "Six balancing algorithms, weighted upstreams, health checks, sticky sessions, canary routing and circuit breakers.",
    tags: ["Load balancing", "WebSocket", "gRPC"],
    doc: "reverse-proxy",
  },
  {
    id: "php",
    icon: "code",
    group: "Web server",
    title: "Your PHP has a home.",
    description:
      "Serve PHP 8.2+ over FastCGI, manage version updates and removal, and import .htaccess rewrite rules for existing sites.",
    tags: ["PHP-FPM", "WordPress", ".htaccess"],
    doc: "wordpress",
  },
  {
    id: "apps",
    icon: "box",
    group: "Platform",
    title: "From commit to running app.",
    description:
      "Deploy Node.js, Python, Ruby, Go, custom and Docker apps with Git builds, live logs and HTTP health checks.",
    tags: ["Git deploy", "Health checks", "Docker"],
    doc: "applications",
  },
  {
    id: "panel",
    icon: "layout",
    group: "Platform",
    title: "See the whole picture.",
    description:
      "An integrated dashboard for domains, apps, files, databases, DNS, backups and terminal access. No separate panel to install.",
    tags: ["42 pages", "REST API", "Dark + light"],
    doc: "dashboard",
  },
  {
    id: "security",
    icon: "shield",
    group: "Security",
    title: "Protection in the request path.",
    description:
      "Per-domain WAF, rate limits, IP access rules and bandwidth caps, plus connection-level auto-block configuration.",
    tags: ["WAF", "IP ACL", "Rate limits"],
    doc: "security",
  },
  {
    id: "users",
    icon: "users",
    group: "Security",
    title: "The right level of access.",
    description:
      "Admin, reseller and user roles, TOTP two-factor authentication, audit logs and per-domain SFTP confinement.",
    tags: ["RBAC", "2FA", "SFTP"],
    doc: "security",
  },
  {
    id: "mcp",
    icon: "sparkles",
    group: "Operations",
    title: "An interface for your AI.",
    description:
      "A built-in Model Context Protocol server lets compatible AI clients inspect and manage your server through structured tools.",
    tags: ["MCP", "Structured tools", "AI-native"],
    doc: "mcp",
  },
  {
    id: "monitoring",
    icon: "activity",
    group: "Operations",
    title: "Know what’s happening.",
    description:
      "Prometheus metrics, latency percentiles, domain analytics, uptime checks, signed webhooks and operator-facing alerts.",
    tags: ["Prometheus", "Analytics", "Alerts"],
    doc: "observability",
  },
  {
    id: "backups",
    icon: "database",
    group: "Operations",
    title: "Have a way back.",
    description:
      "Schedule local, S3 or SFTP backups while retaining complete recovery points. Clone sites for staging or migrate over SSH with database conflict checks.",
    tags: ["S3 + SFTP", "Staging", "Migration"],
    doc: "backups",
  },
  {
    id: "config",
    icon: "terminal",
    group: "Platform",
    title: "Configuration you can read.",
    description:
      "One YAML entry point, optional per-domain files, CLI validation and SIGHUP configuration reloads.",
    tags: ["YAML", "CLI", "Hot reload"],
    doc: "configuration",
  },
];

export type DocSection = {
  title: string;
  body: string;
  code?: string;
  note?: string;
};
export type Doc = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  source: string;
  sections: DocSection[];
};
export const docs: Doc[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    category: "Start here",
    summary: "Go from a fresh server to your first domain with UWAS.",
    source: "README.md",
    sections: [
      {
        title: "Install UWAS",
        body: "The upstream installer supports Linux and macOS and downloads a release binary. Read the script before executing it, or download a matching asset from GitHub Releases. PHP and Docker are optional dependencies for their respective workloads.",
        code: INSTALL,
      },
      {
        title: "Start the server",
        body: "Running UWAS without a configuration starts the first-run setup. To use an existing file, pass it explicitly. Production hosting with the systemd installer is a Linux workflow.",
        code: "uwas\n\n# Use an existing configuration\nuwas serve -c uwas.yaml",
      },
      {
        title: "Add your first domain",
        body: "Point the domain’s DNS to your server, make ports 80 and 443 reachable, and set a real ACME email. Replace the sample domain and web root with your own values.",
        code: configurations["Static site"],
        note: "Port 443/UDP must also be reachable to use HTTP/3. Certificate issuance depends on valid DNS and reachable ACME challenges.",
      },
      {
        title: "Validate and run",
        body: "Check the configuration, then start with that file. After subsequent edits, reload the running server.",
        code: "uwas config validate\nuwas serve -c uwas.yaml\n\n# After changing the running configuration\nuwas reload",
      },
      {
        title: "Open the dashboard",
        body: "The admin listener defaults to loopback at 127.0.0.1:9443. Use an SSH tunnel to access it from your workstation, then open the dashboard URL locally.",
        code: "ssh -L 9443:127.0.0.1:9443 user@your-server\n\n# Open in your browser:\n# http://127.0.0.1:9443/_uwas/dashboard/",
      },
    ],
  },
  {
    slug: "installation",
    title: "Installation & updates",
    category: "Start here",
    summary: "Choose a release binary, the installer, or a source build.",
    source: "README.md",
    sections: [
      {
        title: "Install a release",
        body: "Use the upstream Linux/macOS installer or select the platform and architecture from GitHub Releases. The web server itself is one Go binary; serving PHP requires PHP-FPM, and container workloads require Docker.",
        code: INSTALL,
      },
      {
        title: "Build from source",
        body: "The reviewed release’s go.mod requires Go 1.26.11 or newer. Check out the release tag and build with the project Makefile.",
        code: `git clone --branch ${VERSION} --depth 1 https://github.com/uwaserver/uwas.git\ncd uwas\nmake build\n\n# Binary: bin/uwas`,
      },
      {
        title: "Run as a Linux service",
        body: "Install the systemd service and start it. Review the generated unit and the configuration paths for your environment.",
        code: "sudo uwas install\nsudo systemctl start uwas\nuwas status\nuwas doctor",
      },
      {
        title: "Update intentionally",
        body: "Read UPGRADING.md and the release notes before updating, particularly on multi-user servers. Back up your configuration first. The update script downloads the latest binary and restarts the service.",
        code: "uwas backup\ncurl -fsSL https://raw.githubusercontent.com/uwaserver/uwas/main/update.sh | sh",
        note: "v0.11.44 needs no configuration or data migration. Review PHP worker permissions, database conflicts and webhook header validation before upgrading. Update host PHP separately and refresh PHP/WordPress images; replacing UWAS does not patch those runtimes. See the Upgrading guide for the changes since v0.11.31.",
      },
    ],
  },
  {
    slug: "upgrading",
    title: `Upgrading to ${VERSION}`,
    category: "Start here",
    summary: "Prepare for the runtime and operator changes since v0.11.31.",
    source: "UPGRADING.md",
    sections: [
      {
        title: "Plan the upgrade",
        body: "v0.11.44 is a drop-in security release with no configuration or data migration. Back up configuration and site data, read the intervening upgrade notes and verify your installed version after updating. Rebuild or pull fresh container images as well as replacing the UWAS binary.",
        code: "uwas version\nuwas backup\n\n# After updating\nuwas version\nuwas config validate\nuwas doctor",
      },
      {
        title: "Check PHP permissions and updates",
        body: "PHP-CGI workers run as the web account; wp-cli runs as the web-root owner, or the web account for a root-owned site. Ensure that account can read site files and wp-config.php. Manage installed PHP patches with uwas php update; end-of-life branches below 8.2 can only be removed. Updating UWAS alone does not update host PHP.",
        code: "uwas php list\nuwas php update all",
      },
      {
        title: "Check configuration and automation",
        body: "Unknown apps.d keys are rejected. An explicitly empty process environment variable overrides .env, while ${VAR:-fallback} uses its fallback for an empty value. Editing apps.d and reloading applies the new definition on the app’s next start or restart. MCP enable/disable and admin-key rotation take effect on reload.",
      },
      {
        title: "Protect backups and migration targets",
        body: "Incomplete backups do not prune older complete ones. A stopped MariaDB/MySQL container makes its backup incomplete; PostgreSQL Docker databases are not dumped. SSH migration refuses a local database that already contains tables and refuses an existing database user. Choose unused names before migrating. Validate backup schedules and test restoration.",
      },
      {
        title: "Review management API changes",
        body: "Own-password changes and API-key regeneration require the current password; database import requires the configured PIN. Duplicate database creation returns 409. Firewall delete/move supports an expected-rule check and returns 409 if that rule number changed. Webhook and notification headers must have valid HTTP token names, no control characters in values and no case-insensitive duplicate names.",
      },
      {
        title: "Verify traffic and operating tools",
        body: "Configure trusted proxies for a same-host nginx or cloudflared so bot-guard checks use the real client address. Test port-qualified wildcard hosts, Apache-compatible query-discard rewrites and app health paths. SFTP permits absolute symlinks only inside its root; the terminal may drain final shell output for up to two seconds. Doctor --fix targets Apache/Nginx listeners on ports 80/443 when listener information is available.",
      },
    ],
  },
  {
    slug: "configuration",
    title: "Configuration",
    category: "Core concepts",
    summary:
      "A readable YAML entry point for domains and global server settings.",
    source: "uwas.example.yaml",
    sections: [
      {
        title: "One entry point",
        body: "Global settings control listeners, ACME, logging and shared caches. Domain entries describe how individual hosts are served. The complete upstream example is the authoritative field reference.",
        code: configurations["Static site"],
      },
      {
        title: "Split domains into files",
        body: "Use domains_dir to load domain YAML files from a directory. Each file contains a domain object directly, without a domains wrapper. Dot-prefixed files are ignored. Domains loaded with include are saved back to their source file when edited from the dashboard.",
        code: "# uwas.yaml\ndomains_dir: domains.d\n\n# domains.d/example.com.yaml\nhost: example.com\ntype: static\nroot: /var/www/example.com\nssl:\n  mode: auto",
      },
      {
        title: "Environment values and validation",
        body: "The upstream example uses environment substitutions for sensitive values. ${VAR:-fallback} uses its fallback for an unset or empty variable; an explicitly empty process value overrides .env. Unknown keys in apps.d files and invalid enabled-backup schedules are rejected. Keep secrets outside version control.",
        code: 'global:\n  admin:\n    enabled: true\n    listen: "127.0.0.1:9443"\n    api_key: "${UWAS_ADMIN_KEY}"',
      },
      {
        title: "Apply changes",
        body: "The CLI can validate and reload configuration. A SIGHUP rebuilds per-domain request handling chains; MCP enable/disable and admin-key rotation take effect on reload. Edited apps.d definitions apply on the app’s next start or restart. Back up the working configuration before substantial changes.",
        code: "uwas config validate\nuwas reload",
      },
    ],
  },
  {
    slug: "https",
    title: "Automatic HTTPS & HTTP/3",
    category: "Core concepts",
    summary: "Certificate automation and modern transports in the server.",
    source: "uwas.example.yaml",
    sections: [
      {
        title: "Let the server manage certificates",
        body: "Set ssl.mode to auto on the domain and configure your ACME contact address. UWAS handles certificate acquisition, renewal and the HTTP-to-HTTPS redirect. DNS and network reachability remain prerequisites.",
        code: configurations["Static site"],
      },
      {
        title: "Enable HTTP/3",
        body: "QUIC uses UDP on the HTTPS port. UWAS advertises HTTP/3 with Alt-Svc only after its UDP listener binds successfully. Open UDP 443 alongside the standard TCP HTTP and HTTPS listeners.",
        code: 'global:\n  http_listen: ":80"\n  https_listen: ":443"\n  http3: true',
      },
      {
        title: "Inspect certificates",
        body: "Use the CLI certificate list and dashboard to inspect certificate state. For advanced ACME and DNS provider configuration, consult the full upstream configuration.",
        code: "uwas cert list\nuwas doctor",
      },
    ],
  },
  {
    slug: "caching",
    title: "Caching",
    category: "Core concepts",
    summary: "Memory, disk, stale responses and precise invalidation.",
    source: "uwas.example.yaml",
    sections: [
      {
        title: "Two cache layers",
        body: "UWAS combines an in-memory L1 response cache with an L2 disk cache. Enable caching globally, then choose per-domain behavior. Static file byte caching is a separate global setting.",
        code: "global:\n  cache:\n    enabled: true\n    memory_limit: 512MB\n    disk_path: /var/cache/uwas\n    disk_limit: 10GB\n    default_ttl: 3600\n    grace_ttl: 86400\n    stale_while_revalidate: true",
      },
      {
        title: "Control cacheability per domain",
        body: "Set a time-to-live appropriate to your content. A positive s-maxage or max-age from the origin caps the configured TTL. Dynamic and authenticated routes need deliberate bypass rules; review the full upstream configuration before enabling a cache for an application.",
        code: "domains:\n  - host: example.com\n    type: static\n    root: /var/www/html\n    cache:\n      enabled: true\n      ttl: 1800",
      },
      {
        title: "Freshness and invalidation",
        body: "Grace mode and stale-while-revalidate can serve an existing response during refresh. Client Cache-Control: no-cache and Pragma: no-cache headers no longer bypass the response cache; purge entries or configure a cache rule with bypass: true for fresh content. Purging a domain also clears its alias and www entries. Tag-based purge invalidates related content, and ESI assembles fragments.",
        code: "uwas cache stats\nuwas cache purge",
      },
      {
        title: "Response headers on proxy domains",
        body: "A cache rule’s cache_control value is sent to clients on proxied domains, on both cache misses and hits. Review these rules when upgrading because clients may start receiving headers previously overwritten by the origin.",
      },
      {
        title: "Keep dynamic PHP responses dynamic",
        body: "On PHP domains, extension-based caching applies only to files that exist on disk. PATH_INFO and front-controller URLs such as /index.php/app.js remain dynamic. Purges invalidate in-flight writes and promotions too, so a pending write cannot put a purged page back into the cache.",
      },
    ],
  },
  {
    slug: "reverse-proxy",
    title: "Reverse proxy & balancing",
    category: "Deploy workloads",
    summary: "Route to upstream apps with health-aware load balancing.",
    source: "README.md",
    sections: [
      {
        title: "Route to an upstream pool",
        body: "A proxy domain forwards traffic to one or more upstreams. This example enables WebSocket forwarding and periodic health checks.",
        code: configurations["Reverse proxy"],
      },
      {
        title: "Choose a balancing strategy",
        body: "UWAS supports round-robin, least connections, IP hash, URI hash, random and sticky routing. The YAML spelling for least connections is least_conn. WebSocket tunnels count toward active connections, and TE: trailers is preserved for trailer-aware backends. Weights, circuit breakers and canary routing tune distribution and failures.",
      },
      {
        title: "Proxy a managed app",
        body: "Applications managed by UWAS can be addressed through apps:// names. Keep the application definition in apps.d and the public host route in the domain configuration.",
        code: configurations["Application"],
      },
      {
        title: "Health paths and trusted proxies",
        body: "On a proxy domain, /healthz reaches the upstream; /.well-known/health remains the server-wide check. Behind a same-host nginx or cloudflared, configure trusted proxies so forwarding headers yield the real client address. Port-qualified wildcard hosts such as *.example.com:8443 match their port and provide fallback matching for other ports and SNI.",
      },
    ],
  },
  {
    slug: "wordpress",
    title: "WordPress & PHP",
    category: "Deploy workloads",
    summary: "Serve PHP-FPM and import familiar rewrite rules.",
    source: "README.md",
    sections: [
      {
        title: "Connect PHP-FPM",
        body: "UWAS provides the FastCGI client and connection pooling; PHP-FPM still executes PHP. PHP 8.2 or newer is supported, and the installer refuses older branches. Point fpm_address at the runtime’s actual socket or TCP listener.",
        code: configurations["WordPress"],
      },
      {
        title: "Update PHP alongside UWAS",
        body: "The php2shell fixes are in PHP 8.2.35, 8.3.36, 8.4.27 and 8.5.12 or newer within those branches. UWAS also recognizes Debian/Ubuntu changelog evidence of backported fixes. Use the dashboard’s Update now / Update all actions or the CLI to patch installed PHP; replacing the UWAS binary does not patch it. Rebuild PHP and WordPress container images too.",
        code: "uwas php list\nuwas php update all\n\n# Remove an unused version; attached domains prevent removal\nuwas php uninstall 8.1",
      },
      {
        title: "Install from supported package sources",
        body: "On Debian/Ubuntu, installation uses the distribution archive when it has the requested version, otherwise packages.sury.org on supported releases. Preview the install plan before running it. PHP updates and removal support Debian/Ubuntu, the RHEL family and Alpine; unsupported distributions receive an explanatory message.",
        code: "uwas php install-info 8.3",
      },
      {
        title: "Choose worker identity and limits deliberately",
        body: "PHP-CGI runs as the web account; wp-cli runs as the site’s owner, falling back to the web account for root-owned roots. Site files and wp-config.php must be readable by that account. Per-domain resource limits cannot be enforced on a shared system PHP-FPM pool; UWAS logs that limitation as an error at start and on update.",
      },
      {
        title: "Bring your rewrite rules",
        body: "Set htaccess.mode to import to use the Apache-compatible rewrite engine. Review application-specific directives during migration: rewrite compatibility does not imply support for every Apache module.",
      },
      {
        title: "Manage from the dashboard",
        body: "The WordPress page includes install and management workflows, plugin updates, debug mode and error logs. Installation refuses conflicting directories such as an existing wp-content before changing the site. Per-domain PHP settings let sites use different installed versions; verify extensions, permissions and database connectivity.",
      },
    ],
  },
  {
    slug: "applications",
    title: "Applications & Git deploy",
    category: "Deploy workloads",
    summary: "Run native or container apps, and deploy from a Git repository.",
    source: "README.md",
    sections: [
      {
        title: "Describe the app",
        body: "Create apps from the Applications page or as files under /etc/uwas/apps.d. Native runtimes include Node.js, Python, Ruby and Go; Docker and custom processes are supported too.",
        code: configurations["Application"],
      },
      {
        title: "Connect Git",
        body: "Persist deploy settings in the app definition or use the dashboard. When build_cmd is empty, UWAS attempts build detection. A health_path requires a 2xx/3xx response; redirects are accepted without being followed. Manual deploy forms can override the branch and health path for one deploy.",
        code: "deploy:\n  git_url: https://github.com/your-org/your-app.git\n  git_branch: main\n  health_path: /health\n  branch_filter: main",
      },
      {
        title: "Private repos and deploy events",
        body: "Private repositories support HTTPS tokens or SSH deploy keys. Deploy webhooks act on push events and preserve an operator-stopped app’s state. Live deploy logs stream to the dashboard. Failed deployments can reset an existing repository to its previous commit; this does not roll back external databases.",
      },
      {
        title: "Lifecycle changes during a build",
        body: "Post-build restarts use the app’s currently stored definition, preserving edits made during the build and leaving deleted apps deleted. Docker deploy cancellation is refused during container replacement so it cannot leave the domain halfway through the swap. Review child-process environment filtering when builds or apps need their own credentials.",
      },
    ],
  },
  {
    slug: "dashboard",
    title: "Dashboard & administration",
    category: "Operate",
    summary: "A hosting control panel included in the binary.",
    source: "README.md",
    sections: [
      {
        title: "Reach the admin listener",
        body: "Keep the default admin bind address on loopback and use an SSH tunnel or a properly protected access layer. The public website is independent of this administration interface.",
        code: "ssh -L 9443:127.0.0.1:9443 user@your-server\n\n# http://127.0.0.1:9443/_uwas/dashboard/",
      },
      {
        title: "Work across the platform",
        body: "The dashboard contains 42 pages covering domains, applications, PHP lifecycle management, DNS, files, databases, backups, metrics, logs, terminal access and settings. PHP update/uninstall tasks expose progress, and backup schedules preserve non-day and compound intervals. Dark and light themes are built in.",
      },
      {
        title: "Choose an interface",
        body: "Use the dashboard for visual workflows, the CLI for routine commands, the REST admin API for integrations, or MCP for compatible AI clients. They expose the same server platform through different interfaces.",
        code: "uwas status\nuwas domain list\nuwas php list\nuwas user list\nuwas doctor",
      },
    ],
  },
  {
    slug: "security",
    title: "Security & access",
    category: "Operate",
    summary:
      "Configure request protections and administrative access for your deployment.",
    source: "uwas.example.yaml",
    sections: [
      {
        title: "Protect each domain",
        body: "The request path supports WAF rules, IP access controls, rate limiting and bandwidth caps. Configure these for the traffic you expect. Request-level WAF and connection-level auto-block address different layers of traffic.",
        code: "domains:\n  - host: example.com\n    type: static\n    root: /var/www/html\n    security:\n      rate_limit:\n        requests: 100\n        window: 1m",
      },
      {
        title: "Administrative access",
        body: "UWAS includes admin, reseller and user roles, TOTP two-factor authentication and audit logging. Own-password changes and API-key regeneration require the current password; database import requires the configured PIN. Keep admin and MCP listeners private. Legacy plaintext API-key fallback is opt-in.",
      },
      {
        title: "Auto-block and the firewall",
        body: "Connection-level thresholds can identify aborted handshakes and excessive connections. Canonical-host redirects now count toward domain rate limits, and global rate-limit rejections feed auto-block when feed_rate_hits is enabled. Observe dry-run behavior and review max_rate_hits for shared NAT clients before enforcing thresholds. Behind a proxy, configure trusted proxies and allowlists carefully.",
      },
      {
        title: "Files and SFTP stay within the site",
        body: "Static files, X-Sendfile, location roots and directory listings check the file actually opened against the document root. PHP variant sources, Composer dependency trees, node_modules and lock files are blocked from static serving. SFTP supports parent-directory navigation and absolute symlink targets inside its root; paths through links leaving the root remain refused.",
      },
      {
        title: "Report a vulnerability",
        body: "Use the repository’s Security tab and security policy for disclosure guidance. Read UPGRADING.md for changes to authentication and multi-user defaults. Validate the server against your own deployment and security requirements.",
      },
    ],
  },
  {
    slug: "mcp",
    title: "AI management with MCP",
    category: "Operate",
    summary:
      "Connect a compatible AI client to structured UWAS management tools.",
    source: "internal/mcp/server.go",
    sections: [
      {
        title: "A built-in management interface",
        body: "UWAS includes a Model Context Protocol server. It exposes structured operations for compatible AI clients rather than requiring those clients to edit server files or parse shell output.",
      },
      {
        title: "Enable the listener",
        body: "The upstream sample uses a loopback MCP listener on port 9444. Changing global.mcp.enabled takes effect on save and reload. Review your client’s supported transport and keep the management listener private.",
        code: 'global:\n  mcp:\n    enabled: true\n    listen: "127.0.0.1:9444"',
      },
      {
        title: "Keep a human in the loop",
        body: "Give an AI client access appropriate to its task. Start with inspection, review proposed changes and verify results in the CLI or dashboard. For cache_purge, an absent or empty-string tag requests a full purge; null and non-string tags are rejected. Check operation payloads against the reviewed server implementation.",
      },
    ],
  },
  {
    slug: "observability",
    title: "Metrics, logs & webhooks",
    category: "Operate",
    summary: "Understand request behavior and respond to operational events.",
    source: "README.md",
    sections: [
      {
        title: "Metrics and traffic",
        body: "UWAS provides Prometheus metrics, p50/p95/p99 latency percentiles, per-domain traffic analytics and uptime checks. Use the dashboard to inspect trends and validate that your monitoring sees the right domains.",
      },
      {
        title: "Logs for operations",
        body: "Configure JSON, text or common-log output globally. A bounded logging queue prevents backed-up output from blocking requests and reports dropped lines. Audit entries cover mutating operations. The web terminal drains final shell output for up to two seconds after exit; tunnel log tails retain the connector’s final messages.",
        code: "global:\n  log_level: info\n  log_format: json",
      },
      {
        title: "Connect operational events",
        body: "Webhooks support HMAC-SHA256 signatures and retries. Receivers should verify signatures and handle duplicate deliveries. Header names must be valid HTTP tokens, header values cannot contain control characters, and names cannot repeat with different casing; invalid saves return 400. Removing, disabling or unsubscribing a webhook stops its queued deliveries and retries.",
      },
    ],
  },
  {
    slug: "backups",
    title: "Backups & migration",
    category: "Operate",
    summary: "Plan recovery, stage changes and bring existing sites across.",
    source: "README.md",
    sections: [
      {
        title: "Back up before changing",
        body: "The platform supports scheduled local, S3 and SFTP backups. Configure destinations, retain copies outside the host, and test restoration. The CLI backup command creates a configuration backup; use dashboard site backup workflows for site data.",
        code: "uwas backup\nuwas restore",
      },
      {
        title: "Retain complete recovery points",
        body: "A backup missing domain files, certificates or a database dump is incomplete and does not prune older complete backups. A stopped MariaDB/MySQL Docker container also makes its backup incomplete; PostgreSQL Docker databases are not dumped. Restore paths and opened source files are checked against their allowed roots.",
      },
      {
        title: "Keep the schedule you intended",
        body: "Enabled-backup schedules are validated during configuration loading. The dashboard preserves intervals such as 36h and compound durations such as 1h30m0s instead of rounding them to whole days. Overlapping saves keep the persisted configuration and running schedule aligned.",
      },
      {
        title: "Clone and migrate sites",
        body: "Dashboard workflows clone domains for staging and migrate files over SSH with database dump/import. SSH migration refuses a local database that already contains tables and an existing database user; choose unused names. Failed copies and database clones stop and report partial work instead of claiming success. Review credentials, storage and DNS cutover before moving a live site.",
      },
      {
        title: "Convert existing configurations",
        body: "CLI migration helpers translate Nginx or Apache configurations. Treat conversion output as a starting point: inspect it, validate it, and test redirects, rewrites, headers and dynamic routes before switching traffic.",
        code: "uwas migrate nginx /etc/nginx/sites-available/example\nuwas migrate apache /etc/apache2/sites-available/example.conf\nuwas config validate",
      },
    ],
  },
  {
    slug: "cli",
    title: "CLI reference",
    category: "Reference",
    summary:
      "The everyday commands for serving, inspecting and maintaining UWAS.",
    source: "cmd/uwas/main.go",
    sections: [
      {
        title: "Serve and inspect",
        body: "Start with an explicit configuration or let the first-run flow create one. Use version and status to inspect the installed binary and running server. Run help for the complete command list and current options.",
        code: "uwas version\nuwas serve -c uwas.yaml\nuwas status\nuwas help",
      },
      {
        title: "Validate and reload",
        body: "Validate a specific configuration before applying changes. The config test command also lists loaded domains. Reload asks the running server to apply configuration changes.",
        code: "uwas config validate -c uwas.yaml\nuwas config test -c uwas.yaml\nuwas reload",
      },
      {
        title: "Inspect the platform",
        body: "These commands expose domain, certificate, cache, PHP and user information through the administration interface. The CLI can load its API key from ~/.uwas/.env.",
        code: "uwas domain list\nuwas cert list\nuwas cache stats\nuwas php list\nuwas user list\nuwas doctor",
      },
      {
        title: "PHP lifecycle and diagnostics",
        body: "Inspect installed PHP and apply patch updates through the admin API. Uninstall refuses versions attached to domains. Doctor checks the configured certificate/domain directories; --fix targets Apache/Nginx using ports 80/443, with legacy behavior only when the listener list cannot be read.",
        code: "uwas php list\nuwas php update all\nuwas php uninstall 8.1\nuwas doctor",
      },
      {
        title: "Manage the lifecycle",
        body: "Use stop and restart for the running instance. Installing and uninstalling the systemd service is a Linux administration workflow. Review the command help before operations that change service state.",
        code: "uwas restart\nuwas stop\n\n# Linux systemd setup\nsudo uwas install\nsudo systemctl start uwas",
      },
    ],
  },
  {
    slug: "api",
    title: "Admin API",
    category: "Reference",
    summary:
      "Build integrations against the server’s REST management interface.",
    source: "internal/admin/routes.go",
    sections: [
      {
        title: "A private management API",
        body: "The dashboard is backed by REST routes under /api/v1. Keep the management listener private and use the authentication mechanism configured for your instance. The current route registrations are the authoritative endpoint inventory.",
      },
      {
        title: "Useful read endpoints",
        body: "The route table includes health, system information, server statistics, domain listings and cache statistics. These paths are shown as a reference, without embedding any real credential.",
        code: "GET /api/v1/health\nGET /api/v1/system\nGET /api/v1/stats\nGET /api/v1/domains\nGET /api/v1/cache/stats\nGET /api/v1/metrics",
      },
      {
        title: "Changes are privileged operations",
        body: "Domain creation and deletion, reloads, cache purges and application deployment change the server. Use narrowly scoped credentials where supported, check response status codes, and avoid exposing the admin API to a public frontend. Never put management credentials into browser-delivered code.",
      },
      {
        title: "Handle validation and conflicts",
        body: "Treat status codes as part of the contract: creating an existing database returns 409; SSH migration rejects populated databases and existing users; invalid webhook/notification headers return 400. Firewall delete/move can send expect with the rule previously read and receive 409 if its number now refers to another rule. Database import and credential changes require their configured PIN or password checks.",
      },
      {
        title: "Verify against the running version",
        body: "Endpoint details and payloads evolve. Use internal/admin/routes.go and the corresponding handlers for your exact version, rather than assuming this introductory guide is a generated API schema.",
      },
    ],
  },
  {
    slug: "docker",
    title: "Docker deployment",
    category: "Deploy workloads",
    summary:
      "Run UWAS with containers using the upstream Docker configuration.",
    source: "docker-compose.yml",
    sections: [
      {
        title: "Start with the upstream stack",
        body: "The repository includes a Dockerfile, a Compose file, a PHP service and a MariaDB service. Clone the repository and inspect docker-compose.yml and docker/uwas.yaml before starting.",
        code: `git clone --branch ${VERSION} --depth 1 https://github.com/uwaserver/uwas.git\ncd uwas`,
      },
      {
        title: "Provide your secrets",
        body: "The Compose stack requires UWAS_ADMIN_KEY, DB_ROOT_PASSWORD and DB_PASSWORD. Generate separate strong values, put them in a local .env file and keep the file outside version control. The Compose configuration intentionally has no default passwords.",
        code: "# Generate each secret separately\nopenssl rand -hex 24\n\n# Required .env keys:\n# UWAS_ADMIN_KEY\n# DB_ROOT_PASSWORD\n# DB_PASSWORD",
      },
      {
        title: "Build and launch",
        body: "Once the required variables are present, validate the resolved Compose configuration and start the stack. Named volumes persist the configuration, certificates, cache and database.",
        code: "docker compose config --quiet\ndocker compose up -d --build\ndocker compose logs -f uwas",
        note: "The current upstream Compose mapping publishes TCP 80/443 and loopback admin 9443. Add an explicit 443:443/udp mapping if you enable HTTP/3.",
      },
      {
        title: "Refresh PHP and WordPress images",
        body: "The reviewed PHP image uses PHP 8.3.36 and upgrades affected Alpine packages; v0.11.43 also refreshes packages across UWAS, WordPress and MariaDB images. Rebuild or pull fresh images when upgrading. Replacing only the UWAS binary leaves the container runtimes unchanged.",
      },
      {
        title: "Reach the dashboard privately",
        body: "The Compose stack binds the admin publication to 127.0.0.1. Access it locally or forward it over SSH. Mount and back up persistent data deliberately; container removal and data recovery are separate operations.",
        code: "ssh -L 9443:127.0.0.1:9443 user@your-server\n\n# http://127.0.0.1:9443/_uwas/dashboard/",
      },
    ],
  },
];

export const releases = [
  {
    version: VERSION,
    date: "December 1, 2026",
    type: "Latest release",
    title: "Stronger file boundaries. Safer operations.",
    items: [
      "Docroot checks validate the file actually opened, closing symlink-swap escapes in static serving, X-Sendfile, location roots, directory listings and CLI backups.",
      "SSH migration refuses populated databases and existing database accounts. App deploys preserve edits and deletions made while a build is running.",
      "Cloudflare tunnel lifecycle and final logs, PHP pool addresses, backup schedules and blocked-host persistence stay consistent during concurrent changes.",
      "Port-qualified wildcard hosts match correctly. Doctor avoids stopping Apache/Nginx on unrelated ports when it can inspect listeners, and self-update re-exec works without systemd.",
      "SFTP parent navigation and in-root absolute symlinks work; terminal sessions retain final shell output. Webhook and notification saves reject invalid or duplicate headers.",
      "Brotli moves to v1.2.7; dashboard react-router and cross-spawn dependencies receive advisory fixes.",
    ],
  },
  {
    version: "v0.11.43",
    date: "November 22, 2026",
    type: "Security maintenance",
    title: "Refreshed dependencies and container packages.",
    items: [
      "golang.org/x/net moves to v0.62.0 with updated x/crypto, x/sync, x/sys and x/text dependencies.",
      "UWAS, PHP, WordPress and MariaDB images update affected Alpine/Ubuntu packages, including musl, zlib, libxml2, libexpat, MariaDB client and apt.",
      "No configuration or data migration. Docker users should rebuild or pull fresh images.",
    ],
  },
  {
    version: "v0.11.42",
    date: "November 22, 2026",
    type: "Security & reliability",
    title: "More reliable isolation, reloads and recovery.",
    items: [
      "Source builds require Go 1.26.11. Re-added hostnames no longer inherit prior owners’ cache, analytics or cron history; duplicate database creation returns 409.",
      "Incomplete backups retain older recovery points. Firewall rule updates can detect stale rule numbers, and concurrent cache writes cannot undo a purge.",
      "Admin-key rotation, MCP enable/disable and edited application definitions take effect through their reload/start lifecycle. Deploy health checks honor 2xx/3xx responses.",
      "RewriteCond backreferences and query-string discard match Apache behavior; SFTP shutdown, terminal sessions, PHP worker lifecycle and Route53 concurrency receive fixes.",
      "Includes v0.11.41 fixes for cleaned-path guards, failed clone/migration cleanup and backup completeness.",
    ],
  },
  {
    version: "v0.11.40",
    date: "October 31, 2026",
    type: "Security & operations",
    title: "Safer tenant files and runtime identities.",
    items: [
      "PHP-CGI workers and wp-cli run under the appropriate web/site account. Root-owned tenant writes and ownership changes refuse unsafe symlinks.",
      "PHP variant sources, Composer dependency trees, node_modules and lock files are blocked from static serving; configuration exports redact secrets.",
      "Database import requires the configured PIN, and regenerating your own API key requires the current password.",
      "Shutdown, domain include persistence, Nginx/Apache migration and request/cache resource bounds receive reliability fixes.",
    ],
  },
  {
    version: "v0.11.39",
    date: "October 27, 2026",
    type: "Authentication & caching",
    title: "Keep dynamic PHP private and 2FA usable.",
    items: [
      "PHP domains cache by extension only for files that exist on disk; PATH_INFO and front-controller output remain dynamic.",
      "Dashboard 2FA works across repeated requests, terminal and SSE streams, with a new prompt when the stored code expires.",
      "Bot-guard checks apply to same-host forwarded requests; cache hits honor Range and conditional requests. PHP images refresh curl packages.",
    ],
  },
  {
    version: "v0.11.38",
    date: "October 27, 2026",
    type: "Operations & diagnostics",
    title: "Clearer errors and more faithful protocols.",
    items: [
      "HTTP/3 is advertised only when its UDP listener binds. Enabled-backup schedules are validated, and mutating routes record audit entries.",
      "WordPress installation, Apache-compatible rewrites, DNS MX priorities and alert email formatting receive fixes.",
      "Dashboard pages expose load errors and retry states; API collections consistently return empty arrays rather than null.",
    ],
  },
  {
    version: "v0.11.37",
    date: "October 27, 2026",
    type: "Access & reliability",
    title: "Explicit failures, safer account changes.",
    items: [
      "Changing your own password requires the current password. Database remote access refuses an existing account instead of reporting an unset password.",
      "Clone creation and configuration-write failures report errors without hanging the panel or claiming success.",
      "Proxy-domain /healthz reaches the upstream; certificate ownership, PHP task progress and circuit-breaker probe handling receive fixes.",
    ],
  },
  {
    version: "v0.11.36",
    date: "October 24, 2026",
    type: "Security & compatibility",
    title: "Tighter package handling and predictable inputs.",
    items: [
      "PHP repository keyrings use a protected download location; uninstall checks attached domains when the task runs.",
      "Empty environment fallbacks follow POSIX semantics, MCP rejects null/non-string purge tags, and reverse proxies preserve TE: trailers.",
      "Dependency and PHP-image advisory fixes accompany the changes from the unpublished v0.11.35 tag.",
    ],
  },
  {
    version: "v0.11.34",
    date: "October 22, 2026",
    type: "PHP lifecycle & security",
    title: "Update and remove PHP from one place.",
    items: [
      "PHP Update now, Update all and Uninstall actions arrive in the dashboard, API and CLI, with background progress and attached-domain checks.",
      "Child processes filter more credential environment variables, uptime probes ignore proxy environment settings, and disabled PHP versions cannot be assigned.",
      "Docker build failures leave the live container running; negative cache limits are rejected at configuration load.",
    ],
  },
  {
    version: "v0.11.33",
    date: "October 22, 2026",
    type: "Security & installation",
    title: "Updated PHP sources and container dependencies.",
    items: [
      "Debian/Ubuntu PHP installation uses the distribution archive when possible, otherwise packages.sury.org on supported releases.",
      "PHP advisory detection recognizes Debian/Ubuntu backported fixes recorded in package changelogs.",
      "Docker builder/OpenSSL and dashboard dependencies receive advisory fixes; includes the v0.11.32 tag changes.",
    ],
  },
  {
    version: "v0.11.31",
    date: "October 21, 2026",
    type: "PHP & runtime security",
    title: "Updated PHP images and runtime safeguards.",
    items: [
      "PHP and WordPress container images move to PHP 8.3.36 for the php2shell fixes (CVE-2026-109618 and CVE-2026-109619). Update host PHP separately and rebuild container images when upgrading.",
      "PHP 8.2+ is the supported floor. The dashboard flags vulnerable and end-of-life installs, and the installer refuses older branches.",
      "Go 1.26.10 addresses certificate distrust in crypto/x509; dashboard and upstream docs dependencies receive Vite advisory fixes.",
      "Dashboard PHP installation passes the selected PHP version correctly. This release supersedes the unpublished v0.11.30 tag.",
    ],
  },
  {
    version: "v0.11.29",
    date: "October 20, 2026",
    type: "Security & reliability",
    title: "Steadier under load. More precise caching.",
    items: [
      "Go 1.26.9 and golang.org/x/net v0.60.0 address HTTP/2 vulnerabilities; proxy mirrors drop client-supplied forwarding headers.",
      "A bounded logging queue prevents backed-up log output from stalling requests; dropped lines are counted and reported.",
      "Canonical-host redirects respect domain rate limits, and global rate-limit rejections feed auto-block.",
      "Client no-cache headers no longer bypass the response cache. Origin freshness caps TTL, domain purges cover aliases and www, and cache_control rules reach proxy clients.",
      "Backup restore rechecks path containment, WordPress config rewriting avoids duplicate definitions, and database explorer limits handle SQL comments and identifiers.",
    ],
  },
  {
    version: "v0.11.28",
    date: "October 6, 2026",
    type: "Reliability & protection",
    title: "More dependable, down to the details.",
    items: [
      "Image conversions are published atomically so concurrent requests cannot read partially written files.",
      "Domain backups fail when a database dump fails, instead of appearing complete.",
      "WAF file_probe protection ships for scanner requests to backup and secret filenames.",
      "Alert titles explain operational events, including HTTP 5xx spikes.",
    ],
  },
  {
    version: "v0.11.26",
    date: "October 2, 2026",
    type: "Reliability & security",
    title: "Routing and operator safeguards.",
    items: [
      "Weighted round-robin honors configured backend weights; failed half-open probes re-open circuit breakers.",
      "The SQL explorer rejects EXPLAIN ANALYZE and Docker arguments reject short-flag bypasses.",
      "DNS record identifiers are escaped and nested zones use the longest matching name.",
      "WebSocket forwarding derives protocol and host from the actual connection.",
    ],
  },
  {
    version: "v0.11.25",
    date: "September 30, 2026",
    type: "Maintenance",
    title: "A fresh release, with dependency fixes.",
    items: [
      "Publishes the v0.11.24 changes with updated dashboard dependencies.",
      "File Manager pagination reaches every entry in a directory; new uploads and saves use mode 0600.",
      "Cache key components are length-prefixed to avoid collisions.",
    ],
  },
];

export const faqs = [
  {
    q: "What does “one binary” actually include?",
    a: "The HTTP server, TLS automation, cache, reverse proxy, rewrite engine, admin API, MCP server and dashboard ship together. PHP-FPM, application runtimes, databases and Docker remain separate dependencies when your workload needs them.",
  },
  {
    q: "Can I bring an existing WordPress site?",
    a: "Yes. UWAS connects to PHP over FastCGI, imports .htaccess rewrite rules and includes WordPress management. Check PHP extensions, file permissions and database connectivity before cutting over. SSH migration refuses populated target databases and existing database users, so choose unused names.",
  },
  {
    q: "Is UWAS open source?",
    a: "UWAS is available under AGPL-3.0, with a separate commercial licensing option. The current upstream LICENSE file defines the terms. There are no invented pricing tiers here; commercial terms are discussed directly with the project.",
  },
  {
    q: "Do I need to use the dashboard?",
    a: "No. Use YAML and the CLI, the REST admin API, or the built-in MCP interface. The dashboard is included when you want a visual way to manage the same platform.",
  },
  {
    q: "Where should I start for production?",
    a: "Start with the installation guide, configure a real domain and HTTPS, keep management listeners private, and test backup restoration. Read the release notes and UPGRADING.md, then validate with your own traffic and deployment requirements.",
  },
];
