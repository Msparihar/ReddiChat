const chatDraftKey = "reddichat:landing-draft";

export function setChatDraft(prompt: string) {
  try {
    if (prompt) {
      sessionStorage.setItem(chatDraftKey, prompt);
    } else {
      sessionStorage.removeItem(chatDraftKey);
    }
  } catch {
    // Chat can still open when browser storage is unavailable.
  }
}

export function takeChatDraft() {
  try {
    const draft = sessionStorage.getItem(chatDraftKey);
    sessionStorage.removeItem(chatDraftKey);
    return draft;
  } catch {
    return null;
  }
}
