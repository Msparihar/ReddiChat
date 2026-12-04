"use client";

import { useState, type FormEvent, type MouseEventHandler } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { setChatDraft } from "@/lib/chat-draft";
import styles from "@/app/landing.module.css";

type Source = {
  community: string;
  title: string;
  id: string;
  score?: number;
};

const examples: { label: string; prompt: string; answers: [string, string]; sources: [Source, Source] }[] = [
  {
    label: "Local LLMs on 8 GB",
    prompt: "Which local LLMs can I run with 8 GB of VRAM?",
    answers: [
      "Start with Gemma 3 4B in 4-bit if you want room for longer prompts. It’s the 8 GB pick in one community comparison that tested at a 48K context.",
      "The community also reports good results with Qwen3 8B in 4-bit. Start with a shorter context and increase it as your GPU memory allows.",
    ],
    sources: [
      { community: "LocalLLaMA", title: "Best models by VRAM budget", id: "1k4avlq", score: 384 },
      { community: "LocalLLaMA", title: "Model recommendations for an 8 GB GPU", id: "1sc8gj2" },
    ],
  },
  {
    label: "Traefik vs Caddy",
    prompt: "Should I use Traefik or Caddy for my homelab?",
    answers: [
      "Try Caddy if you have a few stable routes. People in r/selfhosted describe keeping those routes in a short Caddyfile and letting Caddy manage HTTPS.",
      "Traefik is popular when services come and go. Its Docker provider can discover containers and read the routes from labels in each Compose file.",
    ],
    sources: [
      { community: "selfhosted", title: "Caddy vs Traefik: Which do you use?", id: "1jdy2gn" },
      { community: "selfhosted", title: "Traefik or Caddy?", id: "dmve6n" },
    ],
  },
  {
    label: "Staff engineer interviews",
    prompt: "How should I prepare for a staff engineer interview?",
    answers: [
      "Expect system design and behavioral questions with a broader scope than a senior interview. Ask the recruiter which rounds matter for this team.",
      "Prepare examples of how you scoped a project, brought teams to agreement, and measured the results. Explain the trade-offs you made along the way.",
    ],
    sources: [
      { community: "ExperiencedDevs", title: "Tips for staff and lead engineer interviews", id: "1ov15bd" },
      { community: "ExperiencedDevs", title: "What staff-level interviewers look for", id: "ql9dqj" },
    ],
  },
];

function threadUrl(source: Source) {
  return `https://www.reddit.com/r/${source.community}/comments/${source.id}/`;
}

export function LandingPreview({ onLookup }: { onLookup: MouseEventHandler<HTMLButtonElement> }) {
  const [mode, setMode] = useState<"chat" | "lookup">("chat");
  const [exampleIndex, setExampleIndex] = useState(0);
  const example = examples[exampleIndex];
  const router = useRouter();

  function openChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = String(new FormData(event.currentTarget).get("prompt") ?? "").trim();
    setChatDraft(prompt);
    router.push("/chat");
  }

  return (
    <>
      <form className={styles.promptBar} onSubmit={openChat}>
        <input
          name="prompt"
          type="text"
          aria-label="Ask anything across Reddit"
          placeholder="Ask anything across Reddit…"
          autoComplete="off"
        />
        <button type="submit" aria-label="Continue to chat" className={styles.submitPrompt}>
          <ArrowUp size={19} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </form>

      <div className={styles.examples} role="group" aria-label="Example prompts">
        {examples.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            className={styles.quietLink}
            aria-controls="landing-preview-content"
            aria-pressed={mode === "chat" && exampleIndex === index}
            onClick={() => {
              setExampleIndex(index);
              setMode("chat");
            }}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className={styles.quietLink}
          aria-controls="landing-preview-content"
          aria-pressed={mode === "lookup"}
          onClick={() => setMode("lookup")}
        >
          User Lookup
        </button>
      </div>

      <section id="preview" className={styles.sheet} aria-label="Interactive product preview">
        <div className={styles.sheetHeader}>
          <h2 className={mode === "lookup" ? styles.redditLabel : undefined} aria-live="polite">
            {mode === "chat" ? example.prompt : "u/example_redditor"}
          </h2>
          <div className={styles.previewToggle} role="group" aria-label="Preview view">
            <button type="button" className={styles.quietLink} aria-controls="landing-preview-content" aria-pressed={mode === "chat"} onClick={() => setMode("chat")}>Chat</button>
            <span aria-hidden="true">/</span>
            <button type="button" className={styles.quietLink} aria-controls="landing-preview-content" aria-pressed={mode === "lookup"} onClick={() => setMode("lookup")}>User Lookup</button>
          </div>
        </div>

        <div id="landing-preview-content" aria-live="polite">
          {mode === "chat" ? (
            <div key={example.label} className={styles.previewContent}>
              <div className={styles.answer}>
                {example.answers.map((paragraph, index) => (
                  <p key={paragraph}>
                    {paragraph}{" "}
                    <sup><a className={styles.citation} href={threadUrl(example.sources[index])} target="_blank" rel="noopener noreferrer" aria-label={`Read source ${index + 1}`}>[{index + 1}]</a></sup>
                  </p>
                ))}
              </div>
              <ol className={styles.sources} aria-label="Reddit sources">
                {example.sources.map((source) => (
                  <li key={source.id}>
                    <a href={threadUrl(source)} target="_blank" rel="noopener noreferrer">
                      <span className={styles.redditLabel}>r/{source.community}</span>
                      <span className={styles.sourceDot} aria-hidden="true">·</span>
                      <span className={styles.sourceTitle}>
                        {source.title} <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" />
                      </span>
                    </a>
                    {source.score !== undefined && <span className={styles.sourceScore}>{source.score} upvotes</span>}
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <div className={styles.previewContent}>
              <p className={styles.profileSummary}>
                <span>Sample profile</span>
                <span><strong>1,284</strong> post karma</span>
                <span><strong>3,607</strong> comment karma</span>
              </p>
              <ul className={styles.activity} aria-label="Recent activity from the sample profile">
                <li><span><span className={styles.redditLabel}>r/selfhosted</span> · Moving my photo library</span><span>Post</span></li>
                <li><span><span className={styles.redditLabel}>r/LocalLLaMA</span> · Comparing two models on the same GPU</span><span>Comment</span></li>
              </ul>
              <button type="button" className={styles.primary} onClick={onLookup}>Look up a Reddit user</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
