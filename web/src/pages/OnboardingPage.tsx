import { useState, useCallback, type ComponentType } from "react";
import {
  Brain,
  Check,
  Clock,
  Code,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  GitBranch,
  Globe,
  Layers,
  MessageSquare,
  Mic,
  Package,
  Shield,
  Star,
  Terminal,
  Wrench,
  BookOpen,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── types ───────────────────────────────────────────────────────────────────

type OsPlatform = "linux" | "windows" | "android";

interface CheckItem {
  id: string;
  label: string;
  cmd?: string;
}

interface ConceptCard {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  accent: string;
}

interface FeatureCard {
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  cmd: string;
}

// ─── data ────────────────────────────────────────────────────────────────────

const INSTALL_STEPS: Record<
  OsPlatform,
  Array<{ label: string; command: string; note?: string }>
> = {
  linux: [
    {
      label: "Download & install",
      command:
        "curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash",
    },
    {
      label: "Reload shell",
      command: "source ~/.bashrc   # or: source ~/.zshrc",
    },
    { label: "Start chatting", command: "hermes" },
  ],
  windows: [
    {
      label: "PowerShell (Early Beta)",
      command:
        "irm https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.ps1 | iex",
      note: "Restart terminal after install so PATH picks up. Handles uv, Python 3.11, Node 22, ripgrep, ffmpeg, and portable Git automatically.",
    },
  ],
  android: [
    {
      label: "Termux",
      command:
        "curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash",
      note: "Auto-detects Termux and uses pkg for system dependencies.",
    },
  ],
};

const CONCEPTS: ConceptCard[] = [
  {
    icon: Brain,
    title: "Persistent Memory",
    description:
      "Every conversation is stored in SQLite with FTS5 full-text search. The Curator agent runs after sessions to distill facts into MEMORY.md and build a USER.md profile over time.",
    accent: "text-[oklch(0.75_0.15_280)]",
  },
  {
    icon: Package,
    title: "Skills System",
    description:
      "Hermes creates and improves reusable skills from experience — procedural memory that compounds. Browse 20+ bundled skills and thousands of community skills at agentskills.io.",
    accent: "text-[oklch(0.75_0.15_155)]",
  },
  {
    icon: Wrench,
    title: "70+ Built-in Tools",
    description:
      "Terminal, file ops, web search & scraping, browser automation, vision, image generation, TTS, code execution, calendar, Spotify, and more — organized into per-platform toolsets.",
    accent: "text-[oklch(0.75_0.2_60)]",
  },
  {
    icon: Shield,
    title: "Security Model",
    description:
      "Dangerous commands require approval (manual / smart / off). Run in Docker, SSH remote, Modal, Daytona, Vercel Sandbox, or Singularity. URL blocklist + SSRF protection on MCP.",
    accent: "text-[oklch(0.75_0.15_30)]",
  },
];

const FEATURES: FeatureCard[] = [
  {
    icon: Globe,
    title: "Messaging Gateway",
    desc: "Deploy Hermes as a persistent bot on 20+ platforms — Telegram, Discord, Slack, WhatsApp, Signal, Matrix, Email, Teams, Google Chat, Home Assistant, and more.",
    cmd: "hermes gateway setup",
  },
  {
    icon: Clock,
    title: "Cron Scheduler",
    desc: "Schedule recurring tasks: daily briefings, monitoring checks, automated reports. Results delivered directly to your messaging platform of choice.",
    cmd: "hermes cron add",
  },
  {
    icon: Layers,
    title: "Delegation",
    desc: "Spawn isolated subagents for parallel workstreams. Orchestrate complex multi-step workflows across independent agents, each with their own context and tools.",
    cmd: "/delegate  # inside a session",
  },
  {
    icon: Code,
    title: "MCP Integration",
    desc: "Connect any Model Context Protocol server — GitHub, Slack, Notion, databases, REST APIs. Tool filtering and credential scrubbing applied automatically.",
    cmd: "mcp_servers:  # in config.yaml",
  },
  {
    icon: Mic,
    title: "Voice Mode",
    desc: "Real-time voice in CLI and messaging. Faster-Whisper STT (free, local), Edge TTS (default), or ElevenLabs / OpenAI / MiniMax for premium quality.",
    cmd: "/voice on  →  Ctrl+B to record",
  },
  {
    icon: Eye,
    title: "Vision & Browser",
    desc: "Web automation via Browserbase, Browser Use, local Chrome CDP, or Camofox. Screenshot analysis and full computer use (vision + browser + tools).",
    cmd: "hermes config set browser.provider browserbase",
  },
  {
    icon: Cpu,
    title: "30+ LLM Providers",
    desc: "OpenAI, Anthropic, OpenRouter, DeepSeek, NVIDIA NIM, Hugging Face, GitHub Copilot, AWS Bedrock, Azure, Ollama — switch instantly, no lock-in.",
    cmd: "hermes model",
  },
  {
    icon: GitBranch,
    title: "Git Worktrees",
    desc: "Agents work in isolated git worktrees simultaneously. Multiple parallel branches, no conflicts, each with full filesystem isolation.",
    cmd: "hermes config set worktrees.enabled true",
  },
];

const PLATFORMS = [
  "Telegram",
  "Discord",
  "Slack",
  "WhatsApp",
  "Signal",
  "Matrix",
  "Email",
  "SMS",
  "Teams",
  "Google Chat",
  "Mattermost",
  "DingTalk",
  "Feishu",
  "WeCom",
  "Weixin",
  "QQ Bot",
  "BlueBubbles",
  "Open WebUI",
  "Home Assistant",
  "Webhooks",
];

const SLASH_COMMANDS = [
  { cmd: "/help", desc: "Show all available slash commands" },
  { cmd: "/model", desc: "Switch LLM provider or model mid-session" },
  { cmd: "/tools", desc: "List available tools and their status" },
  { cmd: "/skills", desc: "Browse and install reusable skills" },
  { cmd: "/memory", desc: "View and edit your persistent MEMORY.md" },
  { cmd: "/save", desc: "Save and name the current conversation" },
  { cmd: "/voice on", desc: "Enable voice input — Ctrl+B to record" },
  { cmd: "/delegate", desc: "Spawn a subagent for parallel work" },
  { cmd: "/personality pirate", desc: "Switch agent personality on the fly" },
  { cmd: "/compress", desc: "Summarize context to free up token budget" },
  { cmd: "/cron", desc: "Manage scheduled automated tasks" },
  { cmd: "/search", desc: "Full-text search across all past sessions" },
];

const CHECKLIST: CheckItem[] = [
  {
    id: "install",
    label: "Install Hermes Agent",
    cmd: "curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash",
  },
  { id: "model", label: "Pick an LLM provider", cmd: "hermes model" },
  { id: "chat", label: "Have your first conversation", cmd: "hermes" },
  { id: "continue", label: "Resume a session", cmd: "hermes --continue" },
  { id: "tui", label: "Try the TUI interface", cmd: "hermes --tui" },
  { id: "terminal", label: 'Ask: "What\'s my disk usage? Top 5 dirs."' },
  { id: "slash", label: 'Type "/" and explore slash commands' },
  { id: "memory", label: "Check your memory file", cmd: "/memory" },
  {
    id: "skills",
    label: "Browse the skills catalog",
    cmd: "hermes skills search",
  },
  {
    id: "gateway",
    label: "Set up a messaging bot",
    cmd: "hermes gateway setup",
  },
  { id: "soul", label: "Customize personality via SOUL.md" },
  {
    id: "mcp",
    label: "Connect an MCP server (add to config.yaml)",
  },
];

const SECTIONS = [
  { id: "install", label: "Install" },
  { id: "first-run", label: "First Run" },
  { id: "concepts", label: "Concepts" },
  { id: "features", label: "Features" },
  { id: "platforms", label: "Platforms" },
  { id: "skills", label: "Skills" },
  { id: "config", label: "Config" },
  { id: "slash", label: "Commands" },
  { id: "mcp", label: "MCP" },
  { id: "checklist", label: "Checklist" },
  { id: "resources", label: "Resources" },
];

// ─── sub-components ───────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handle = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }, [text]);

  return (
    <button
      onClick={handle}
      title={copied ? "Copied!" : "Copy to clipboard"}
      className={cn(
        "shrink-0 flex items-center justify-center h-6 w-6 rounded",
        "border transition-all duration-150 cursor-pointer",
        "hover:bg-midground/10",
        copied
          ? "border-green-500/40 text-green-400"
          : "border-current/15 text-midground/30 hover:border-current/35 hover:text-midground/70",
      )}
    >
      {copied ? (
        <Check className="h-2.5 w-2.5" />
      ) : (
        <Copy className="h-2.5 w-2.5" />
      )}
    </button>
  );
}

function CodeLine({ code, dimmed }: { code: string; dimmed?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded border bg-black/40 px-4 py-2.5",
        dimmed ? "border-current/10" : "border-current/20",
      )}
    >
      <span className="select-none font-mono text-[0.65rem] text-midground/20">
        $
      </span>
      <code
        className={cn(
          "min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[0.72rem] normal-case",
          dimmed ? "text-midground/50" : "text-midground/80",
        )}
      >
        {code}
      </code>
      <CopyButton text={code} />
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded border border-current/15 bg-black/30 px-2.5 py-1 font-mono text-[0.6rem] tracking-wider text-midground/55 normal-case">
      {children}
    </span>
  );
}

function Section({
  id,
  num,
  title,
  children,
}: {
  id: string;
  num: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="space-y-6 scroll-mt-6">
      <div className="flex items-baseline gap-3 border-b border-current/15 pb-3">
        <span className="shrink-0 font-mono text-[0.58rem] text-midground/25">
          [{num}]
        </span>
        <h2 className="font-mondwest text-[0.85rem] tracking-[0.15em] text-midground">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const [platform, setPlatform] = useState<OsPlatform>("linux");
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggle = useCallback((id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const progress = Math.round((checked.size / CHECKLIST.length) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-16 pb-20">
      {/* ── jump nav ──────────────────────────────────────────────── */}
      <nav
        className="sticky top-0 z-10 -mx-3 overflow-x-auto border-b border-current/10 bg-black/80 backdrop-blur-sm sm:-mx-6"
        aria-label="Page sections"
      >
        <div className="flex min-w-max gap-px px-3 py-2 sm:px-6">
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className="px-3 py-1 font-mono text-[0.58rem] tracking-[0.15em] text-midground/35 transition-colors hover:text-midground/80 whitespace-nowrap"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* ── hero ──────────────────────────────────────────────────── */}
      <header className="space-y-8 pt-4 text-center">
        <div className="space-y-2">
          <p className="font-mono text-[0.6rem] tracking-[0.35em] text-midground/30">
            NOUS RESEARCH · v0.13.0
          </p>
          <h1 className="font-mondwest text-[3.5rem] leading-[0.88] tracking-[0.06em] text-midground sm:text-[5rem]">
            HERMES
            <br />
            AGENT
          </h1>
          <p className="font-mono text-[0.65rem] tracking-[0.3em] text-midground/45">
            SELF-IMPROVING AI AGENT
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-px">
          {(
            [
              ["70+", "Tools"],
              ["20+", "Platforms"],
              ["30+", "Providers"],
              ["v0.13.0", "Latest"],
            ] as const
          ).map(([num, label]) => (
            <div
              key={label}
              className="flex flex-col items-center border border-current/15 bg-black/20 px-7 py-3"
            >
              <span className="font-mondwest text-lg text-midground">{num}</span>
              <span className="font-mono text-[0.55rem] tracking-[0.2em] text-midground/35">
                {label}
              </span>
            </div>
          ))}
        </div>

        <p className="mx-auto max-w-md font-mono text-[0.65rem] leading-[1.9] tracking-[0.08em] text-midground/45 normal-case">
          A fully-featured AI agent that lives in your terminal, your messaging
          apps, and everywhere you work. It creates reusable skills from
          experience, remembers you across sessions, and gets smarter every day.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {[
            { icon: Terminal, label: "CLI + TUI" },
            { icon: Globe, label: "20+ Platforms" },
            { icon: Sparkles, label: "Self-Improving" },
            { icon: Zap, label: "Tool Ecosystem" },
            { icon: Database, label: "Persistent Memory" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 rounded border border-current/15 bg-black/20 px-3 py-2"
            >
              <Icon className="h-3 w-3 text-midground/50" />
              <span className="font-mono text-[0.6rem] tracking-[0.1em] text-midground/50">
                {label}
              </span>
            </div>
          ))}
        </div>
      </header>

      {/* ── 01 install ────────────────────────────────────────────── */}
      <Section id="install" num="01" title="Install">
        <div className="flex gap-px">
          {(
            [
              ["linux", "Linux / macOS / WSL2"],
              ["windows", "Windows"],
              ["android", "Android"],
            ] as [OsPlatform, string][]
          ).map(([p, label]) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={cn(
                "px-4 py-1.5 font-mono text-[0.6rem] tracking-[0.12em] transition-all cursor-pointer",
                "border",
                platform === p
                  ? "border-midground/30 bg-midground/10 text-midground"
                  : "border-current/15 text-midground/35 hover:text-midground/65 hover:bg-black/30",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {INSTALL_STEPS[platform].map((step, i) => (
            <div key={i} className="space-y-1.5">
              <p className="font-mono text-[0.58rem] tracking-[0.15em] text-midground/35">
                {step.label}
              </p>
              <CodeLine code={step.command} />
              {step.note && (
                <p className="pl-4 font-mono text-[0.58rem] leading-[1.8] text-midground/25 normal-case">
                  ↳ {step.note}
                </p>
              )}
            </div>
          ))}
        </div>

        {platform === "linux" && (
          <>
            <div className="grid grid-cols-3 gap-px">
              {(
                [
                  ["git", "Only prerequisite"],
                  ["uv · Python 3.11", "Auto-installed"],
                  ["Node 22 · ripgrep · ffmpeg", "Auto-installed"],
                ] as [string, string][]
              ).map(([pkg, note]) => (
                <div
                  key={pkg}
                  className="border border-current/10 bg-black/20 p-3 text-center space-y-1"
                >
                  <code className="font-mono text-[0.65rem] normal-case text-midground/60">
                    {pkg}
                  </code>
                  <p className="font-mono text-[0.55rem] tracking-[0.1em] text-midground/30">
                    {note}
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded border border-current/10 bg-black/20 p-4 space-y-2">
              <p className="font-mono text-[0.58rem] tracking-[0.18em] text-midground/30">
                TROUBLESHOOTING
              </p>
              <div className="space-y-1.5">
                {[
                  ["hermes: command not found", "source ~/.bashrc or check PATH"],
                  ["API key not set", "Run hermes model to configure provider"],
                  ["Config errors", "Run hermes doctor — it tells you exactly what's wrong"],
                ].map(([problem, fix]) => (
                  <div
                    key={problem as string}
                    className="flex gap-3 font-mono text-[0.6rem] normal-case"
                  >
                    <span className="shrink-0 text-midground/35">{problem}</span>
                    <span className="text-midground/25">→ {fix}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </Section>

      {/* ── 02 first run ──────────────────────────────────────────── */}
      <Section id="first-run" num="02" title="First Run">
        <div className="space-y-0">
          {(
            [
              {
                n: "1",
                title: "Choose a provider",
                desc: "Interactive selector. Pick from 30+ providers including OpenRouter, Anthropic, OpenAI, Nous Portal, DeepSeek. Minimum 64K context required.",
                cmd: "hermes model",
              },
              {
                n: "2",
                title: "Start chatting",
                desc: "Two interfaces — classic CLI and modern TUI with mouse support, modal overlays, and non-blocking input. Both share the same sessions, config, and slash commands.",
                cmd: "hermes       # classic CLI\nhermes --tui  # modern TUI",
              },
              {
                n: "3",
                title: "Verify sessions",
                desc: "Make sure session resume works before building on top. This matters when you have multiple setups or are running across machines.",
                cmd: "hermes --continue   # or: hermes -c",
              },
              {
                n: "4",
                title: "Test with a real task",
                desc: 'Give it something that requires a tool — "what\'s my disk usage?" triggers a terminal command, verifying the full tool pipeline.',
                cmd: "What's my disk usage? Show the top 5 largest directories.",
              },
            ] as const
          ).map(({ n, title, desc, cmd }, i, arr) => (
            <div key={n} className="flex gap-4">
              <div className="flex shrink-0 flex-col items-center gap-0 pt-0.5">
                <div
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                    "border border-current/25 bg-black/40",
                    "font-mono text-[0.6rem] text-midground/50",
                  )}
                >
                  {n}
                </div>
                {i < arr.length - 1 && (
                  <div className="w-px flex-1 min-h-[2rem] bg-current/10 my-1" />
                )}
              </div>
              <div className="flex-1 space-y-2 pb-6">
                <h3 className="font-mondwest text-[0.75rem] tracking-[0.12em] text-midground">
                  {title}
                </h3>
                <p className="font-mono text-[0.63rem] leading-[1.75] tracking-[0.06em] text-midground/45 normal-case">
                  {desc}
                </p>
                <CodeLine code={cmd} />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded border border-current/15 bg-black/20 p-4 space-y-3">
          <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
            RECOVERY TOOLKIT — run in this order when something feels off
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                "hermes doctor",
                "hermes model",
                "hermes setup",
                "hermes sessions list",
              ] as const
            ).map((cmd) => (
              <div
                key={cmd}
                className="flex items-center justify-between gap-2 rounded border border-current/10 bg-black/30 px-3 py-2"
              >
                <code className="font-mono text-[0.68rem] normal-case text-midground/65">
                  {cmd}
                </code>
                <CopyButton text={cmd} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ── 03 core concepts ──────────────────────────────────────── */}
      <Section id="concepts" num="03" title="Core Concepts">
        <div className="grid grid-cols-1 gap-px sm:grid-cols-2">
          {CONCEPTS.map(({ icon: Icon, title, description, accent }) => (
            <div
              key={title}
              className="space-y-3 border border-current/10 bg-black/20 p-5 transition-colors hover:bg-black/30"
            >
              <div className="flex items-center gap-3">
                <Icon className={cn("h-3.5 w-3.5 shrink-0", accent)} />
                <h3 className="font-mondwest text-[0.73rem] tracking-[0.12em] text-midground">
                  {title}
                </h3>
              </div>
              <p className="font-mono text-[0.63rem] leading-[1.75] tracking-[0.05em] text-midground/45 normal-case">
                {description}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded border border-current/15 bg-black/20 p-5 space-y-4">
          <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
            AGENT LOOP
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                "User Message",
                "→",
                "Context Assembly",
                "→",
                "LLM Call",
                "→",
                "Tool Execution",
                "→",
                "Memory Update",
                "→",
                "Response",
              ] as const
            ).map((item, i) =>
              item === "→" ? (
                <span key={i} className="font-mono text-[0.6rem] text-midground/20">
                  →
                </span>
              ) : (
                <span
                  key={i}
                  className="rounded border border-current/15 bg-black/40 px-2 py-1 font-mono text-[0.6rem] normal-case text-midground/55"
                >
                  {item}
                </span>
              ),
            )}
          </div>
          <p className="font-mono text-[0.6rem] leading-[1.75] text-midground/30 normal-case">
            Skills are created and improved during this loop. The Curator agent
            runs after sessions to update your profile. FTS5 search makes every
            past conversation retrievable via{" "}
            <code className="font-mono">/search</code>.
          </p>
        </div>
      </Section>

      {/* ── 04 features ───────────────────────────────────────────── */}
      <Section id="features" num="04" title="Features">
        <div className="grid grid-cols-1 gap-px sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, desc, cmd }) => (
            <div
              key={title}
              className="group flex flex-col gap-3 border border-current/10 bg-black/20 p-5 transition-colors hover:bg-black/30"
            >
              <div className="flex items-center gap-2">
                <Icon className="h-3.5 w-3.5 shrink-0 text-midground/50" />
                <h3 className="font-mondwest text-[0.73rem] tracking-[0.12em] text-midground">
                  {title}
                </h3>
              </div>
              <p className="flex-1 font-mono text-[0.62rem] leading-[1.75] tracking-[0.05em] text-midground/42 normal-case">
                {desc}
              </p>
              <div className="flex items-center gap-2 rounded border border-current/10 bg-black/30 px-3 py-1.5">
                <code className="min-w-0 flex-1 truncate font-mono text-[0.63rem] normal-case text-midground/40">
                  {cmd}
                </code>
                <CopyButton text={cmd} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 05 platforms ──────────────────────────────────────────── */}
      <Section id="platforms" num="05" title="Messaging Platforms">
        <p className="font-mono text-[0.63rem] leading-[1.8] tracking-[0.06em] text-midground/45 normal-case">
          One agent, everywhere you work. The gateway runs as a persistent
          background process, routing messages from 20+ platforms to the same
          agent engine. Per-platform tool configuration, user allowlists, and DM
          pairing are all supported.
        </p>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <Pill key={p}>{p}</Pill>
          ))}
        </div>
        <CodeLine code="hermes gateway setup   # interactive wizard" />
        <div className="grid grid-cols-1 gap-px sm:grid-cols-3">
          {(
            [
              [
                "Per-Platform Tools",
                "Your Telegram bot can have web search while your local CLI gets everything. Each platform is isolated.",
              ],
              [
                "User Authorization",
                "Allowlist of user IDs per platform. Unknown users are automatically rejected at the gateway layer.",
              ],
              [
                "DM Pairing",
                "Pair messaging accounts to your CLI session for cross-platform notifications and context sharing.",
              ],
            ] as [string, string][]
          ).map(([title, desc]) => (
            <div
              key={title}
              className="border border-current/10 bg-black/20 p-4 space-y-2"
            >
              <h4 className="font-mondwest text-[0.68rem] tracking-[0.12em] text-midground/80">
                {title}
              </h4>
              <p className="font-mono text-[0.6rem] leading-[1.75] text-midground/38 normal-case">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 06 skills ─────────────────────────────────────────────── */}
      <Section id="skills" num="06" title="Skills System">
        <div className="grid grid-cols-1 gap-px sm:grid-cols-3">
          {(
            [
              [
                "Auto-Created",
                "🔧",
                "Hermes creates skills when it solves novel problems. They live in ~/.hermes/skills/ and improve each time they're used.",
              ],
              [
                "Community Hub",
                "🌐",
                "Browse and install thousands of skills at agentskills.io — Kubernetes, GitHub, data analysis, content creation, and more.",
              ],
              [
                "20+ Bundled",
                "📦",
                "Web research, code review, git workflows, content creation, system ops, and more ship with every Hermes install.",
              ],
            ] as [string, string, string][]
          ).map(([title, emoji, desc]) => (
            <div
              key={title}
              className="border border-current/10 bg-black/20 p-5 space-y-3"
            >
              <div className="text-2xl">{emoji}</div>
              <h3 className="font-mondwest text-[0.73rem] tracking-[0.12em] text-midground">
                {title}
              </h3>
              <p className="font-mono text-[0.62rem] leading-[1.75] text-midground/42 normal-case">
                {desc}
              </p>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <CodeLine code="hermes skills search kubernetes" />
          <CodeLine code="hermes skills install openai/skills/k8s" />
          <CodeLine code="/skills   # browse inside a chat session" />
        </div>
      </Section>

      {/* ── 07 configuration ──────────────────────────────────────── */}
      <Section id="config" num="07" title="Configuration">
        <div className="grid grid-cols-1 gap-px sm:grid-cols-2">
          <div className="border border-current/10 bg-black/20 p-5 space-y-3">
            <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
              ~/.hermes/config.yaml
            </p>
            <pre className="overflow-x-auto font-mono text-[0.63rem] leading-[1.85] normal-case text-midground/55">
              {`model: anthropic/claude-opus-4.6
terminal:
  backend: local  # docker | ssh | modal
compression:
  enabled: true
memory:
  enabled: true
security:
  dangerous_command_approval: smart
tts:
  provider: edge  # elevenlabs | openai
web_search:
  provider: firecrawl`}
            </pre>
          </div>
          <div className="space-y-px">
            <div className="border border-current/10 bg-black/20 p-4 space-y-2">
              <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
                ~/.hermes/.env — secrets only
              </p>
              <pre className="font-mono text-[0.63rem] leading-[1.85] normal-case text-midground/50">
                {`ANTHROPIC_API_KEY=sk-ant-...
OPENROUTER_API_KEY=sk-or-...
OPENAI_API_KEY=sk-...`}
              </pre>
            </div>
            <div className="border border-current/10 bg-black/20 p-4 space-y-2">
              <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
                ~/.hermes/SOUL.md — personality
              </p>
              <p className="font-mono text-[0.62rem] leading-[1.75] normal-case text-midground/42">
                Define your agent's name, communication style, core values, and
                focus areas. Loaded as system context in every conversation.
              </p>
            </div>
            <div className="border border-current/10 bg-black/20 p-4 space-y-2">
              <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
                ~/.hermes/AGENTS.md — project context
              </p>
              <p className="font-mono text-[0.62rem] leading-[1.75] normal-case text-midground/42">
                Drop an AGENTS.md in any project directory. Hermes auto-loads it
                when you start a session in that directory.
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[0.58rem] tracking-[0.18em] text-midground/30">
            CLI SHORTCUTS — auto-routes secrets to .env
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(
              [
                "hermes config set model anthropic/claude-opus-4.6",
                "hermes config set terminal.backend docker",
                "hermes config set OPENAI_API_KEY sk-...",
                "hermes doctor",
              ] as const
            ).map((cmd) => (
              <div
                key={cmd}
                className="flex items-center gap-2 rounded border border-current/10 bg-black/30 px-3 py-2"
              >
                <code className="min-w-0 flex-1 break-all font-mono text-[0.62rem] normal-case text-midground/60">
                  {cmd}
                </code>
                <CopyButton text={cmd} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ── 08 slash commands ─────────────────────────────────────── */}
      <Section id="slash" num="08" title="Slash Commands">
        <p className="font-mono text-[0.63rem] tracking-[0.06em] text-midground/42 normal-case">
          Type <code className="font-mono text-midground/65">/</code> in any
          chat session for autocomplete. Below are the most useful commands —
          there are 40+ total, accessible via{" "}
          <code className="font-mono text-midground/65">/help</code>.
        </p>
        <div className="grid grid-cols-1 gap-px sm:grid-cols-2">
          {SLASH_COMMANDS.map(({ cmd, desc }) => (
            <div
              key={cmd}
              className="flex items-start gap-3 border border-current/10 bg-black/20 px-4 py-3 transition-colors hover:bg-black/30"
            >
              <code className="shrink-0 font-mono text-[0.68rem] normal-case text-midground/70">
                {cmd}
              </code>
              <span className="flex-1 font-mono text-[0.6rem] leading-[1.65] tracking-[0.05em] text-midground/38 normal-case">
                {desc}
              </span>
              <CopyButton text={cmd} />
            </div>
          ))}
        </div>
      </Section>

      {/* ── 09 mcp ────────────────────────────────────────────────── */}
      <Section id="mcp" num="09" title="MCP — Model Context Protocol">
        <p className="font-mono text-[0.63rem] leading-[1.8] tracking-[0.06em] text-midground/42 normal-case">
          Connect any MCP server to Hermes. Tool filtering, credential scrubbing,
          SSRF protection, and context-file injection scanning are applied
          automatically. Supports both stdio and HTTP transports.
        </p>
        <div className="border border-current/15 bg-black/20 p-5 space-y-3">
          <p className="font-mono text-[0.58rem] tracking-[0.18em] text-midground/35">
            ADD TO ~/.hermes/config.yaml
          </p>
          <pre className="overflow-x-auto font-mono text-[0.68rem] leading-[1.85] normal-case text-midground/60">
            {`mcp_servers:
  github:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "ghp_xxx"

  filesystem:
    command: npx
    args: ["-y", "@modelcontextprotocol/server-filesystem", "/home"]

  custom-http:
    url: "http://localhost:8080/mcp"
    transport: http`}
          </pre>
        </div>
        <div className="grid grid-cols-1 gap-px sm:grid-cols-3">
          {(
            [
              [
                "Credential Scrubbing",
                "API keys and tokens in MCP responses are automatically redacted before they reach the agent context.",
              ],
              [
                "Tool Filtering",
                "Whitelist or blacklist specific MCP tools per server. Control exactly what the agent can call.",
              ],
              [
                "SSRF Protection",
                "URL blocklist prevents MCP tools from calling internal network addresses or blocked domains.",
              ],
            ] as [string, string][]
          ).map(([title, desc]) => (
            <div
              key={title}
              className="border border-current/10 bg-black/20 p-4 space-y-2"
            >
              <h4 className="font-mondwest text-[0.68rem] tracking-[0.12em] text-midground/80">
                {title}
              </h4>
              <p className="font-mono text-[0.6rem] leading-[1.75] text-midground/38 normal-case">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 10 checklist ──────────────────────────────────────────── */}
      <Section id="checklist" num="10" title="Quick Start Checklist">
        <div className="space-y-2">
          <div className="flex justify-between font-mono text-[0.58rem] text-midground/30">
            <span>
              {checked.size} / {CHECKLIST.length} COMPLETE
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-px w-full bg-current/8">
            <div
              className="h-full bg-midground/40 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          {CHECKLIST.map(({ id, label, cmd }) => {
            const done = checked.has(id);
            return (
              <button
                key={id}
                onClick={() => toggle(id)}
                className={cn(
                  "w-full flex items-start gap-3 rounded border p-3 text-left",
                  "transition-all duration-150 cursor-pointer",
                  done
                    ? "border-midground/15 bg-midground/5"
                    : "border-current/10 bg-black/20 hover:border-current/20 hover:bg-black/30",
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded",
                    "border transition-all duration-200",
                    done
                      ? "border-midground/40 bg-midground/15 text-midground/70"
                      : "border-current/20 text-transparent",
                  )}
                >
                  <Check className="h-2.5 w-2.5" />
                </div>
                <div className="flex-1 space-y-1 min-w-0">
                  <p
                    className={cn(
                      "font-mono text-[0.68rem] tracking-[0.08em]",
                      done
                        ? "text-midground/30 line-through"
                        : "text-midground/75",
                    )}
                  >
                    {label}
                  </p>
                  {cmd && !done && (
                    <code className="block truncate font-mono text-[0.58rem] normal-case text-midground/30">
                      {cmd}
                    </code>
                  )}
                </div>
                {cmd && !done && <CopyButton text={cmd} />}
              </button>
            );
          })}
        </div>

        {checked.size === CHECKLIST.length && (
          <div className="rounded border border-midground/20 bg-midground/5 p-5 text-center space-y-2">
            <p className="font-mondwest text-[0.85rem] tracking-[0.2em] text-midground">
              YOU'RE FULLY SET UP
            </p>
            <p className="font-mono text-[0.6rem] text-midground/40 normal-case">
              Explore the docs, join Discord, or browse agentskills.io for
              community workflows.
            </p>
          </div>
        )}
      </Section>

      {/* ── 11 resources ──────────────────────────────────────────── */}
      <Section id="resources" num="11" title="Resources">
        <div className="grid grid-cols-1 gap-px sm:grid-cols-2">
          {(
            [
              {
                icon: BookOpen,
                title: "Documentation",
                desc: "Full docs, user guide, developer guide, reference, integrations, and example projects.",
                url: "https://hermes-agent.nousresearch.com/docs/",
              },
              {
                icon: Star,
                title: "GitHub",
                desc: "Source code, issues, pull requests, release notes, and contribution guide.",
                url: "https://github.com/NousResearch/hermes-agent",
              },
              {
                icon: MessageSquare,
                title: "Discord",
                desc: "Community support, announcements, showcase channels, and sharing workflows with other users.",
                url: "https://discord.gg/nousresearch",
              },
              {
                icon: Package,
                title: "Skills Hub",
                desc: "Browse, install, and publish community skills. Kubernetes, GitHub, data analysis, and thousands more.",
                url: "https://agentskills.io",
              },
            ] as const
          ).map(({ icon: Icon, title, desc, url }) => (
            <a
              key={title}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group flex gap-4 items-start",
                "border border-current/10 bg-black/20 p-5",
                "transition-all hover:bg-black/30 hover:border-current/25",
              )}
            >
              <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-midground/40 transition-colors group-hover:text-midground/70" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-mondwest text-[0.73rem] tracking-[0.12em] text-midground">
                    {title}
                  </h3>
                  <ExternalLink className="h-2.5 w-2.5 text-midground/25 transition-colors group-hover:text-midground/55" />
                </div>
                <p className="font-mono text-[0.62rem] leading-[1.65] text-midground/40 normal-case">
                  {desc}
                </p>
              </div>
            </a>
          ))}
        </div>

        <div className="rounded border border-current/15 bg-black/20 p-5 space-y-3">
          <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/35">
            COMMAND REFERENCE — COPY READY
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(
              [
                ["hermes", "Start chatting"],
                ["hermes --tui", "Modern TUI interface"],
                ["hermes model", "Pick or switch LLM provider"],
                ["hermes setup", "Full interactive setup wizard"],
                ["hermes doctor", "Diagnose config and auth issues"],
                ["hermes gateway setup", "Configure a messaging bot"],
                ["hermes skills search", "Browse available skills"],
                ["hermes update", "Update to latest version"],
              ] as [string, string][]
            ).map(([cmd, desc]) => (
              <div
                key={cmd}
                className="flex items-center gap-3 rounded border border-current/10 bg-black/30 px-3 py-2"
              >
                <code className="shrink-0 font-mono text-[0.68rem] normal-case text-midground/65">
                  {cmd}
                </code>
                <span className="flex-1 truncate font-mono text-[0.58rem] text-midground/30 normal-case">
                  {desc}
                </span>
                <CopyButton text={cmd} />
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-current/10 pt-4 text-center">
          <p className="font-mono text-[0.58rem] tracking-[0.2em] text-midground/25">
            HERMES AGENT · NOUS RESEARCH · MIT LICENSE
          </p>
        </div>
      </Section>
    </div>
  );
}
