"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bot,
  Braces,
  Briefcase,
  ChevronRight,
  CircleHelp,
  Layers,
  MessageCircle,
  MessageSquare,
  Search,
  Server,
  UserRound,
} from "lucide-react";
import styles from "@/app/landing.module.css";

const examples = [
  {
    label: "Local LLMs",
    icon: Braces,
    prompt: "Which local LLMs can I run with 8 GB of VRAM?",
    takeaway: "Start with a smaller model in 4-bit.",
    summary:
      "If you want more room for a long context, try Gemma 3 4B. For coding, Qwen2.5-Coder 7B in 4-bit is another starting point.",
    detail:
      "When comparing benchmarks, check how much context was used and whether the run offloaded layers to system RAM.",
    sources: [
      { community: "LocalLLaMA", title: "Best models by VRAM budget", id: "1k4avlq", score: 384 },
      { community: "LocalLLaMA", title: "Local coding models on 8 GB", id: "1vx4k9g", score: 27 },
    ],
  },
  {
    label: "Self-hosting",
    icon: Server,
    prompt: "How do people back up a self-hosted photo library?",
    takeaway: "Run Immich for browsing. Keep a separate backup.",
    summary:
      "People use Syncthing to move photos into a library that Immich can read. That gives them more control over how their originals arrive.",
    detail:
      "Keep another copy on a separate machine or off-site. If you back up an Immich instance, include its database as well as the media.",
    sources: [
      { community: "selfhosted", title: "Using Syncthing with Immich", id: "1it3xsl", score: 6 },
      { community: "immich", title: "How do you back up your photos?", id: "1jp478y", score: 1 },
    ],
  },
  {
    label: "Dev careers",
    icon: Briefcase,
    prompt: "How does a staff engineer get decisions made?",
    takeaway: "Find out who owns the decision.",
    summary:
      "Staff engineers describe building support for technical proposals through relationships and examples. Their formal authority varies by organization.",
    detail:
      "If you are assessing a role, ask who sets priorities and where the staff engineer has room to make decisions across teams.",
    sources: [
      { community: "ExperiencedDevs", title: "Decision-making power at staff level", id: "1frd8eh", score: 199 },
      { community: "ExperiencedDevs", title: "When a staff role has little autonomy", id: "1nxykqj", score: 154 },
    ],
  },
];

type ExampleSource = (typeof examples)[number]["sources"][number];

function threadUrl(source: ExampleSource) {
  return `https://www.reddit.com/r/${source.community}/comments/${source.id}/`;
}

export function LandingPreview({ onLookup }: { onLookup: () => void }) {
  const [mode, setMode] = useState<"chat" | "lookup">("chat");
  const [exampleIndex, setExampleIndex] = useState(0);
  const example = examples[exampleIndex];

  return (
    <section id="preview" className={styles.workbench} aria-label="Interactive product preview">
      <div className={styles.windowBar}>
        <span className={styles.windowTitle}><Layers size={16} /> <span>Workspace preview</span></span>
        <div className={styles.tabs} role="group" aria-label="Preview view">
          <button type="button" aria-pressed={mode === "chat"} onClick={() => setMode("chat")}>
            <MessageSquare size={14} /> Chat
          </button>
          <button type="button" aria-pressed={mode === "lookup"} onClick={() => setMode("lookup")}>
            <UserRound size={14} /> User Lookup
          </button>
        </div>
        <Link href="/chat" className={styles.windowLink}><span>Open app</span> <ArrowUpRight size={15} /></Link>
      </div>

      <div className={styles.workspace}>
        <aside className={styles.promptRail} aria-label="Example prompts">
          <p className={styles.microLabel}>Try an example</p>
          <div className={styles.promptList}>
            {examples.map((item, index) => (
              <button
                type="button"
                key={item.label}
                aria-pressed={mode === "chat" && exampleIndex === index}
                onClick={() => {
                  setExampleIndex(index);
                  setMode("chat");
                }}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
                <ChevronRight size={13} className={styles.promptCaret} />
              </button>
            ))}
          </div>
          <p className={styles.railNote}><CircleHelp size={14} /> Sample answers use linked Reddit threads.</p>
        </aside>

        {mode === "chat" ? (
          <>
            <div className={styles.conversation} aria-live="polite">
              <div className={styles.userPrompt}>{example.prompt}</div>
              <div className={styles.assistant}>
                <span className={styles.assistantIcon}><Bot size={17} /></span>
                <div>
                  <p className={styles.assistantLabel}>ReddiChat <span>Example answer</span></p>
                  <h2>{example.takeaway}</h2>
                  <p>{example.summary}{" "}
                    <a className={styles.citation} href={threadUrl(example.sources[0])} target="_blank" rel="noopener noreferrer" aria-label="Read source 1">1</a>
                  </p>
                  <p>{example.detail}{" "}
                    <a className={styles.citation} href={threadUrl(example.sources[1])} target="_blank" rel="noopener noreferrer" aria-label="Read source 2">2</a>
                  </p>
                </div>
              </div>
              <Link href="/chat" className={styles.composer}>
                <span>Ask your own question</span><span className={styles.sendIcon}><ArrowRight size={15} /></span>
              </Link>
            </div>

            <aside className={styles.sources} aria-label="Reddit sources">
              <div className={styles.sourcesHeading}>
                <p className={styles.microLabel}>Reddit sources</p><span>{example.sources.length}</span>
              </div>
              <ol>
                {example.sources.map((source, index) => (
                  <li key={source.id}>
                    <a className={styles.sourceCard} href={threadUrl(source)} target="_blank" rel="noopener noreferrer">
                      <span className={styles.sourceTop}><span className={styles.community}>r/{source.community}</span><ArrowUpRight size={14} /></span>
                      <span className={styles.sourceTitle}>{source.title}</span>
                      <span className={styles.sourceMeta}><span className={styles.sourceNumber}>{index + 1}</span><ArrowUp size={14} /><span>{source.score} upvotes</span></span>
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
          </>
        ) : (
          <>
            <div className={styles.conversation} aria-live="polite">
              <div className={styles.lookupSearch}><Search size={16} /> u/example_redditor</div>
              <div className={styles.profile}>
                <span className={styles.profileAvatar}><UserRound size={24} /></span>
                <div><h2>u/example_redditor</h2><p>Sample Reddit profile</p></div>
              </div>
              <div className={styles.profileStats}>
                <div><strong>1,284</strong><span>Post karma</span></div>
                <div><strong>3,607</strong><span>Comment karma</span></div>
              </div>
              <button type="button" className={styles.composer} onClick={onLookup}>
                <span>Search for a Reddit user</span><span className={styles.sendIcon}><ArrowRight size={15} /></span>
              </button>
            </div>

            <aside className={styles.sources} aria-label="Profile activity">
              <div className={styles.sourcesHeading}><p className={styles.microLabel}>Sample activity</p></div>
              <div className={styles.activity}>
                <article className={styles.sourceCard}>
                  <span className={styles.sourceTop}><span className={styles.community}>r/selfhosted</span><Layers size={14} /></span>
                  <span className={styles.sourceTitle}>What I learned moving my photo library</span>
                  <span className={styles.sourceMeta}><ArrowUp size={14} /> 42 upvotes</span>
                </article>
                <article className={styles.sourceCard}>
                  <span className={styles.sourceTop}><span className={styles.community}>r/LocalLLaMA</span><MessageCircle size={14} /></span>
                  <span className={styles.sourceTitle}>Comparing two models on the same GPU</span>
                  <span className={styles.sourceMeta}><ArrowUp size={14} /> 18 upvotes</span>
                </article>
              </div>
            </aside>
          </>
        )}
      </div>
    </section>
  );
}
