"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Bot, Github, Layers, Loader2, Menu, Search, UserRound, X, Zap } from "lucide-react";
import { useSession } from "@/lib/auth/client";
import { UserSearchAutocomplete } from "@/components/UserSearchAutocomplete";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LandingPreview } from "@/components/LandingPreview";
import styles from "./landing.module.css";

const githubUrl = "https://github.com/Msparihar/ReddiChat";

const features = [
  {
    icon: Layers,
    label: "Reddit research",
    title: "Read the threads behind the answer",
    description: "Search across subreddits, compare advice, and open the original discussions from linked source cards.",
  },
  {
    icon: Zap,
    label: "Streaming chat",
    title: "Follow up with Gemini or OpenAI",
    description: "Choose a model and read the answer as it streams. Continue the conversation in the same thread.",
  },
  {
    icon: UserRound,
    label: "User Lookup",
    title: "Browse a Reddit profile",
    description: "Find a public profile by username and browse its posts, comments, media, and karma in one place.",
  },
];

function Brand() {
  return (
    <Link href="/" className={styles.brand} aria-label="ReddiChat home">
      <span className={styles.brandMark}><Bot size={21} /></span>
      <span>ReddiChat</span>
    </Link>
  );
}

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userLookupInput, setUserLookupInput] = useState("");
  const [showUserLookup, setShowUserLookup] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const lookupTrigger = useRef<HTMLElement>(null);
  const { data: session } = useSession();
  const router = useRouter();
  const chatLabel = session ? "Go to Chat" : "Start Chatting";

  function openLookup() {
    lookupTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setUserLookupInput("");
    setIsLookingUp(false);
    setShowUserLookup(true);
  }

  function goToUser(username: string) {
    const value = username.trim();
    if (!value) return;

    setIsLookingUp(true);
    setShowUserLookup(false);
    router.push(`/u/${encodeURIComponent(value)}`);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`${styles.shell} ${styles.navBar}`}>
          <Brand />
          <nav aria-label="Main navigation" className={styles.desktopNav}>
            <a href="#preview">Preview</a>
            <a href="#features">Features</a>
            <button type="button" onClick={openLookup}>User Lookup</button>
          </nav>
          <div className={styles.navActions}>
            <a className={styles.github} href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={19} /></a>
            <Link href="/chat" className={styles.navChat}>Open Chat <ArrowUpRight size={15} /></Link>
          </div>
          <button
            type="button"
            ref={menuButton}
            className={styles.menuButton}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="landing-mobile-nav"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
          {isMenuOpen && (
            <nav id="landing-mobile-nav" aria-label="Mobile navigation" className={styles.mobileNav}>
              <a href="#preview" onClick={() => setIsMenuOpen(false)}>Preview</a>
              <a href="#features" onClick={() => setIsMenuOpen(false)}>Features</a>
              <button type="button" onClick={() => { setIsMenuOpen(false); openLookup(); }}>User Lookup</button>
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={15} /></a>
              <Link href="/chat" onClick={() => setIsMenuOpen(false)}>{chatLabel} <ArrowRight size={15} /></Link>
            </nav>
          )}
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.shell}>
            <div className={styles.heroCopy}>
              <div>
                <p className={styles.eyebrow}><span /> Open-source Reddit research</p>
                <h1>Ask Reddit.<br /><span>Follow the threads.</span></h1>
              </div>
              <div className={styles.heroDetails}>
                <p>Ask a question across subreddits, get an answer you can check, and jump straight to the threads behind it.</p>
                <div className={styles.actions}>
                  <Link href="/chat" className={styles.primary}>{chatLabel} <ArrowRight size={17} /></Link>
                  <a href="#preview" className={styles.secondary}>Try the preview</a>
                </div>
              </div>
            </div>
            <LandingPreview onLookup={openLookup} />
          </div>
        </section>

        <section id="features" className={`${styles.shell} ${styles.features}`}>
          <div className={styles.sectionIntro}>
            <p className={styles.eyebrow}><span /> What you can do</p>
            <h2>Go from question to source.</h2>
          </div>
          <div className={styles.featureGrid}>
            {features.map((feature) => (
              <article key={feature.label} className={styles.feature}>
                <div className={styles.featureTop}>
                  <span className={styles.featureIcon}><feature.icon size={20} /></span>
                  <p className={styles.microLabel}>{feature.label}</p>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.shell} ${styles.bottom}`}>
          <div className={styles.bottomPanel}>
            <h2>What are you curious about?</h2>
            <div className={styles.actions}>
              <Link href="/chat" className={styles.primary}>{chatLabel} <ArrowRight size={17} /></Link>
              <button type="button" className={styles.secondary} onClick={openLookup}><Search size={16} /> User Lookup</button>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={`${styles.shell} ${styles.footerInner}`}>
          <Brand />
          <p>Open source under the MIT License.</p>
          <nav aria-label="Footer navigation">
            <Link href="/chat">{chatLabel}</Link>
            <button type="button" onClick={openLookup}>User Lookup</button>
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} /></a>
          </nav>
        </div>
      </footer>

      <Dialog open={showUserLookup} onOpenChange={setShowUserLookup}>
        <DialogContent
          className="w-[calc(100%-2rem)] rounded-xl border border-white/15 bg-[#181514] text-[#fbf5f0]"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            (lookupTrigger.current?.isConnected ? lookupTrigger.current : menuButton.current)?.focus();
          }}
        >
          <DialogTitle>Reddit User Lookup</DialogTitle>
          <DialogDescription className="text-[#c2b5ad]">Enter a Reddit username to view their public profile, posts, and comments.</DialogDescription>
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); goToUser(userLookupInput); }}>
            <UserSearchAutocomplete isDark autoFocus onInputChange={setUserLookupInput} onSelect={goToUser} />
            <button
              type="submit"
              disabled={!userLookupInput.trim() || isLookingUp}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#ff6937] px-4 py-3 font-semibold text-[#18110e] hover:bg-[#ff865d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
            >
              {isLookingUp ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" /> : <Search size={16} />}
              {isLookingUp ? "Loading…" : "Look Up User"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
