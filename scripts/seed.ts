import {
  acceptReply,
  appendReply,
  createProduct,
  createThread,
  flushForumKeys,
  listProducts,
  listThreads,
  roleFor,
  upsertUser,
} from "../src/lib/repo";

const loadEnv = (path: string) => {
  try {
    (process as { loadEnvFile?: (path?: string) => void }).loadEnvFile?.(path);
  } catch {
    // file missing — fine
  }
};
// Local overrides win: Node's loadEnvFile never overwrites existing values,
// so .env.local must be loaded first.
loadEnv(".env.local");
loadEnv(".env");

/**
 * Seed the catalog with the real products and a few starter questions.
 * `pnpm seed` is idempotent; `pnpm seed:reset` clears Forum One's keys first.
 */

type SeedProduct = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: "web" | "mobile" | "desktop" | "cli" | "extension" | "service" | "infra" | "experiment";
  status: "live" | "beta" | "building" | "archived";
  tags: string[];
  url: string | null;
  docs?: string | null;
  repo?: string | null;
  raffSlug?: string | null;
};

const PRODUCTS: SeedProduct[] = [
  {
    slug: "forum-one-mobile",
    name: "Forum One Mobile",
    tagline: "The floor, in your pocket.",
    description:
      "The Android companion for this forum: browse every product, ask questions, answer, vote and accept — guests included — with the owner console built in. Released and updated through Raff.",
    category: "mobile",
    status: "beta",
    tags: ["companion", "android", "q&a"],
    url: "https://forum.aamsdn.space",
    repo: "https://github.com/ahmedamsoliman-1/forum",
    raffSlug: "forum-one",
  },
  {
    slug: "duewise",
    name: "Duewise",
    tagline: "Personal life admin: deadlines, documents, subscriptions and family vault.",
    description:
      "One Next.js app for the paperwork of life: deadlines, documents, subscriptions, inventory, family members, life events, and a family vault with a zoomable document tree.",
    category: "web",
    status: "live",
    tags: ["productivity", "family", "documents"],
    url: "https://duewise.aamsdn.space",
  },
  {
    slug: "gatewake",
    name: "Gatewake",
    tagline: "Owner-operated command center for personal digital operations.",
    description:
      "A Firebase-authenticated command center: private Headscale network, on-demand GCP exit gateway, and cloud pulse — devices, hosts and gateways in one console.",
    category: "infra",
    status: "live",
    tags: ["network", "vpn", "self-hosted"],
    url: "https://gate.aamsdn.space",
  },
  {
    slug: "raff",
    name: "Raff",
    tagline: "One shelf for everything you ship — downloads, versions, changelogs.",
    description:
      "Raff is the delivery shelf: builders push artifacts from CI, visitors get the latest build per platform, and every app can check whether it is outdated.",
    category: "web",
    status: "live",
    tags: ["releases", "downloads", "ci"],
    url: "https://raff.aamsdn.space",
    raffSlug: "raff",
  },
  {
    slug: "keep",
    name: "Keep",
    tagline: "Encrypted secrets, passwords, TOTP codes and prompts — API-first.",
    description:
      "Keep manages encrypted environment secrets, personal passwords, authenticator codes, reusable prompts, API keys, secret files and synced clipboard text across the devices where developers work.",
    category: "service",
    status: "live",
    tags: ["security", "secrets", "api"],
    url: "https://vault.aamsdn.space",
  },
  {
    slug: "horizon",
    name: "Horizon",
    tagline: "Key-issuing, metering and routing gateway in front of the models.",
    description:
      "Horizon sits in front of the AI models and handles the boring-but-critical parts: issuing keys, metering usage, routing requests and keeping one audit trail.",
    category: "service",
    status: "live",
    tags: ["ai", "gateway", "api-keys"],
    url: "https://horizon.aamsdn.space",
  },
  {
    slug: "orbit",
    name: "Orbit",
    tagline: "Project and hostname registry — retired into Gatewake.",
    description:
      "Orbit was the project registry, hostname inventory and Vercel sync. Those modules now live in Gatewake under Cloud Pulse; this entry stays for history.",
    category: "web",
    status: "archived",
    tags: ["registry", "vercel"],
    url: "https://orbit.aamsdn.space",
  },
  {
    slug: "person-gallery",
    name: "Person Gallery",
    tagline: "Full-stack image repository to browse, group and search your media.",
    description:
      "A modern React frontend over a Node API, PostgreSQL metadata and MinIO object storage — a private gallery built for grouping people and finding any photo fast.",
    category: "web",
    status: "live",
    tags: ["photos", "gallery", "search"],
    url: "https://gallery.aamsdn.space",
  },
  {
    slug: "jira",
    name: "Jira",
    tagline: "Issue tracking for the projects: tickets, epics and attachments.",
    description:
      "The team's Jira workspace — every ticket, epic and attachment behind one login. FindTicket brings the same workspace into VS Code.",
    category: "service",
    status: "live",
    tags: ["tracking", "work", "tickets"],
    url: "https://jira.aamsdn.space",
  },
  {
    slug: "pipelight",
    name: "Pipelight",
    tagline: "Browse and drive Jenkins from VS Code and the terminal.",
    description:
      "Pipelight puts the Jenkins pipeline view where the work happens: see builds, follow logs and trigger jobs without leaving the editor or the shell.",
    category: "extension",
    status: "live",
    tags: ["jenkins", "ci", "devtools"],
    url: "https://pipe.aamsdn.space",
  },
  {
    slug: "linkdeck",
    name: "LinkDeck",
    tagline: "Internal URL directory for services and platforms across environments.",
    description:
      "A modern internal directory for every service and platform URL — grouped by environment and cluster, searchable, and always the right link.",
    category: "web",
    status: "live",
    tags: ["catalog", "internal", "urls"],
    url: "https://link.aamsdn.space",
  },
  {
    slug: "prism",
    name: "Prism",
    tagline: "Interactive exhibits that make hidden math visible.",
    description:
      "Why doesn't 0.1 + 0.2 add up? What is really inside an emoji, a TLS padlock or a hex colour? Prism turns the invisible machinery of everyday computing into things you can play with.",
    category: "web",
    status: "live",
    tags: ["learning", "math", "interactive"],
    url: "https://prism.aamsdn.space",
  },
  {
    slug: "keyforge",
    name: "KeyForge",
    tagline: "Local-first password generator for strong and memorable passwords.",
    description:
      "A sleek, offline-first generator for strong random passwords and memorable passphrases. Nothing leaves your device.",
    category: "web",
    status: "live",
    tags: ["security", "offline", "passwords"],
    url: "https://keyforge.aamsdn.space",
  },
  {
    slug: "dev",
    name: "Dev Portal",
    tagline: "The development hub for docs, APIs and internal tooling.",
    description:
      "The developer-facing home: documentation, service URLs and the tools used to build and run everything else. (Tagline editable in the console.)",
    category: "web",
    status: "beta",
    tags: ["docs", "developer", "internal"],
    url: "https://dev.aamsdn.space",
  },
  {
    slug: "rgp",
    name: "RGP",
    tagline: "A government platform project.",
    description:
      "RGP is part of the portfolio. Add the full description and tagline in the console — the entry is ready for its cover image.",
    category: "web",
    status: "building",
    tags: ["government", "platform"],
    url: "https://rgp.aamsdn.space",
  },
];

const QUESTIONS: {
  scope: string;
  title: string;
  body: string;
  tags: string[];
  guest: string;
  answers: { author: "owner" | "member"; name: string; body: string; accept?: boolean }[];
}[] = [
  {
    scope: "raff",
    title: "How do I publish a new build to Raff from GitHub Actions?",
    body: "I tagged a release but nothing appeared on the shelf. What is the recommended CI flow — do I need an API token, and which endpoint uploads the artifact?",
    tags: ["ci", "github-actions"],
    guest: "Omar",
    answers: [
      {
        author: "owner",
        name: "Ahmed",
        body: "Create a token in the Raff console (scope **publish**), then two calls from the workflow:\n\n1. `POST /api/v1/products/:slug/releases` with `{ version, channel, changelog }`.\n2. `POST /api/admin/artifacts` with the file and the release id.\n\nThe second call computes the SHA-256 and starts counting downloads. If the release exists but the shelf looks empty, check the upload step's response — a 413 means the file is over `MAX_UPLOAD_MB`.",
        accept: true,
      },
      {
        author: "member",
        name: "Sara",
        body: "Also make sure the tag matches your workflow trigger. I had `mobile-v*` configured but was pushing `v*` — nothing ran at all.",
      },
    ],
  },
  {
    scope: "gatewake",
    title: "Does Gatewake replace Orbit completely?",
    body: "Orbit's page says it is retired. Are the hostname inventory and Vercel sync gone, or can I still use Orbit for the registry?",
    tags: ["orbit", "registry"],
    guest: "Guest",
    answers: [
      {
        author: "owner",
        name: "Ahmed",
        body: "Orbit is retired. The project registry, hostname inventory, apex-domain notes and Vercel sync now live in Gatewake under **Cloud Pulse → Vercel registry**. Use that; Orbit stays online only for history.",
        accept: true,
      },
    ],
  },
  {
    scope: "general",
    title: "What is the difference between Forum One and Raff?",
    body: "Both list products. When should I use one or the other?",
    tags: ["forum-one", "raff"],
    guest: "Layla",
    answers: [
      {
        author: "owner",
        name: "Ahmed",
        body: "Raff is for **deliverables**: binaries, versions, channels and downloads. Forum One is for **discovery and conversation**: what a product is, where to open it, and every question about it. Product pages here link to Raff when there is something to download.",
        accept: true,
      },
    ],
  },
  {
    scope: "keep",
    title: "Can Keep store secrets for a CI pipeline?",
    body: "I want the pipeline to fetch a token at runtime instead of pasting it into repository secrets. Is that supported?",
    tags: ["ci", "api"],
    guest: "Yousef",
    answers: [],
  },
  {
    scope: "prism",
    title: "Which exhibit should I start with?",
    body: "There are several and I do not know where to begin. Something short and surprising?",
    tags: ["getting-started"],
    guest: "Nour",
    answers: [
      {
        author: "member",
        name: "Maya",
        body: "Start with the floating-point one. It explains a bug everyone has hit at least once, and it is only a few minutes long.",
      },
    ],
  },
  {
    scope: "duewise",
    title: "How does the family vault decide what is expiring?",
    body: "Documents show amber and red colours. What is the threshold, and can I change it?",
    tags: ["family-vault", "documents"],
    guest: "Hana",
    answers: [],
  },
];

async function main() {
  const reset = process.argv.includes("--reset");
  if (reset) {
    const removed = await flushForumKeys();
    console.log(`Reset: removed ${removed} Forum One keys.`);
  }

  let created = 0;
  const existingProducts = await listProducts();
  for (const seed of PRODUCTS) {
    if (existingProducts.some((product) => product.slug === seed.slug)) continue;
    await createProduct({
      ...seed,
      maintainers: [],
      logo: null,
      cover: null,
    });
    created += 1;
  }
  console.log(`Products: ${created} created, ${PRODUCTS.length - created} already present.`);

  const ownerEmail = process.env.OWNER_EMAILS?.split(",")[0]?.trim().toLowerCase();
  const ownerName = process.env.SEED_OWNER_NAME ?? "Ahmed";
  const owner = ownerEmail ? await upsertUser(ownerEmail, ownerName) : null;
  console.log(
    owner
      ? `Owner: ${owner.email} (${await roleFor(owner.email)})`
      : "Owner: OWNER_EMAILS not set — seeded answers will post as guests.",
  );

  let threads = 0;
  const existingThreads = await listThreads({ limit: 120 });
  for (const seed of QUESTIONS) {
    if (existingThreads.some((thread) => thread.title === seed.title)) continue;

    const thread = await createThread({
      title: seed.title,
      body: seed.body,
      scope: seed.scope,
      tags: seed.tags,
      authorId: null,
      guestName: seed.guest,
    });
    threads += 1;

    for (const answer of seed.answers) {
      const reply = await appendReply({
        threadId: thread.id,
        body: answer.body,
        authorId: answer.author === "owner" && owner ? owner.id : null,
        guestName: answer.author === "owner" && owner ? null : answer.name,
      });
      if (answer.accept) {
        await acceptReply(thread.id, reply.id);
      }
    }
  }
  console.log(`Questions: ${threads} created.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
