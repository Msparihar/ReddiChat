"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, Loader2, Search } from "lucide-react";
import { UserSearchAutocomplete } from "@/components/UserSearchAutocomplete";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LandingPreview } from "@/components/LandingPreview";
import styles from "./landing.module.css";

const githubUrl = "https://github.com/Msparihar/ReddiChat";

const features = [
  {
    title: "Grounded in real threads",
    description: "Searches across subreddits and links every claim back to the original discussion.",
  },
  {
    title: "Multi-model streaming",
    description: "Switch between Gemini and OpenAI models and follow up in the same thread.",
  },
  {
    title: "Public user lookup",
    description: "Inspect any Reddit username’s posts, comments, media, and karma in one view.",
  },
];

export default function LandingPage() {
  const [userLookupInput, setUserLookupInput] = useState("");
  const [showUserLookup, setShowUserLookup] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const lookupTrigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  function openLookup(event: MouseEvent<HTMLButtonElement>) {
    lookupTrigger.current = event.currentTarget;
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
      <header className={`${styles.shell} ${styles.header}`}>
        <Link href="/" className={styles.brand} aria-label="ReddiChat home">
          <Bot size={24} strokeWidth={1.65} aria-hidden="true" />
          <span>ReddiChat</span>
        </Link>
        <nav aria-label="Main navigation" className={styles.headerNav}>
          <button type="button" className={styles.quietLink} onClick={openLookup}>User Lookup</button>
          <a className={styles.quietLink} href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
          <Link href="/chat" className={styles.primary}>Open app</Link>
        </nav>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="landing-title">
          <h1 id="landing-title">Ask Reddit, read the <em>threads.</em></h1>
          <p>An open-source AI assistant grounded in real subreddit discussions and user profiles.</p>
          <LandingPreview onLookup={openLookup} />
        </section>

        <section className={styles.features} aria-label="ReddiChat capabilities">
          {features.map(({ title, description }) => (
            <article key={title}>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className={`${styles.shell} ${styles.footer}`}>
        <p>ReddiChat · MIT License</p>
        <nav aria-label="Footer navigation">
          <Link href="/chat" className={styles.quietLink}>Chat</Link>
          <button type="button" className={styles.quietLink} onClick={openLookup}>User Lookup</button>
          <a className={styles.quietLink} href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </footer>

      <Dialog open={showUserLookup} onOpenChange={setShowUserLookup}>
        <DialogContent
          className={styles.lookupDialog}
          overlayClassName={styles.lookupBackdrop}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            lookupTrigger.current?.focus();
          }}
        >
          <DialogTitle>Reddit User Lookup</DialogTitle>
          <DialogDescription className={styles.lookupDescription}>
            Enter a Reddit username to view their public profile, posts, and comments.
          </DialogDescription>
          <form className={styles.lookupForm} onSubmit={(event) => { event.preventDefault(); goToUser(userLookupInput); }}>
            <UserSearchAutocomplete isDark={false} autoFocus onInputChange={setUserLookupInput} onSelect={goToUser} />
            <button
              type="submit"
              disabled={!userLookupInput.trim() || isLookingUp}
              className={styles.primary}
            >
              {isLookingUp ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" /> : <Search size={16} />}
              {isLookingUp ? "Loading…" : "Look up user"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
