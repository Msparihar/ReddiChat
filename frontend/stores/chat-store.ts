import { create } from "zustand";
import {
  generateUUID,
  parseSSEStream,
  handleStreamError,
  validateSSEEvent,
  SSEEvent,
} from "@/lib/streaming";
import { DEFAULT_MODEL_ID } from "@/lib/ai/models";

export interface FileAttachment {
  id: string;
  filename: string;
  originalFilename?: string;
  fileType: string;
  fileSize: number;
  mimeType: string;
  s3Url?: string;
  createdAt?: string;
}

export interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
  sources?: any[];
  toolUsed?: string | null;
  hasAttachments?: boolean;
  fileAttachments?: FileAttachment[];
  isPending?: boolean;
  isError?: boolean;
  canRetry?: boolean;
}

export interface Thread {
  id: string | null;
  title: string;
  createdAt: Date;
  lastMessage?: Message | null;
  messages?: Message[];
}

interface ChatState {
  threads: Thread[];
  currentThread: Thread | null;
  messages: Message[];
  isLoading: boolean;
  conversationId: string | null;
  isStreaming: boolean;
  pendingMessage: Message | null;
  currentTool: string | null;
  selectedModel: string;
  failedMessage: Message | null;
  retryCount: number;
  maxRetries: number;

  // Actions
  setSelectedModel: (modelId: string) => void;
  stopStreaming: () => void;
  startStreaming: (pendingMessage: Message) => void;
  updateStreamingContent: (delta: string) => void;
  updateCurrentTool: (tool: string | null) => void;
  finishStreaming: (finalMessage: Message) => void;
  handleStreamError: (errorMessage: string, canRetry?: boolean) => void;
  retryFailedMessage: () => Promise<void>;
  initializeConversation: () => Thread;
  createNewThread: () => Thread;
  selectThread: (threadId: string) => void;
  loadConversation: (conversationId: string) => Promise<void>;
  syncThreadsWithAPI: (apiConversations: any[]) => void;
  sendMessage: (content: string, files?: File[]) => Promise<void>;
  deleteThread: (threadId: string) => void;
  setMessages: (messages: Message[]) => void;
  exportAsMarkdown: () => void;
}

let activeStream: AbortController | null = null;

export const useChatStore = create<ChatState>((set, get) => ({
  threads: [],
  currentThread: null,
  messages: [],
  isLoading: false,
  conversationId: null,
  isStreaming: false,
  pendingMessage: null,
  currentTool: null,
  selectedModel: DEFAULT_MODEL_ID,
  failedMessage: null,
  retryCount: 0,
  maxRetries: 3,

  setSelectedModel: (modelId: string) => {
    set({ selectedModel: modelId });
  },

  stopStreaming: () => {
    if (!activeStream) return;

    activeStream.abort();
    activeStream = null;

    const { pendingMessage } = get();
    if (pendingMessage?.content) {
      get().finishStreaming({ ...pendingMessage, isPending: false });
      return;
    }

    set((state) => ({
      messages: state.messages.filter((message) => message.id !== pendingMessage?.id),
      isStreaming: false,
      isLoading: false,
      pendingMessage: null,
      currentTool: null,
    }));
  },

  startStreaming: (pendingMessage: Message) => {
    set({
      isStreaming: true,
      pendingMessage,
      currentTool: null,
    });
  },

  updateStreamingContent: (delta: string) => {
    set((state) => {
      if (!state.pendingMessage) return state;

      return {
        pendingMessage: {
          ...state.pendingMessage,
          content: state.pendingMessage.content + delta,
        },
        messages: state.messages.map((msg) =>
          msg.id === state.pendingMessage!.id
            ? { ...msg, content: msg.content + delta }
            : msg
        ),
      };
    });
  },

  updateCurrentTool: (tool: string | null) => {
    set({ currentTool: tool });
  },

  finishStreaming: (finalMessage: Message) => {
    set((state) => {
      const updatedMessages = state.messages.map((msg) =>
        msg.id === state.pendingMessage?.id ? finalMessage : msg
      );

      return {
        isStreaming: false,
        pendingMessage: null,
        currentTool: null,
        messages: updatedMessages,
        isLoading: false,
      };
    });
  },

  handleStreamError: (errorMessage: string, canRetry: boolean = true) => {
    set((state) => {
      const errorMessageObj: Message = {
        id: state.pendingMessage?.id || generateUUID(),
        content: errorMessage,
        role: "assistant",
        timestamp: new Date(),
        sources: [],
        toolUsed: null,
        hasAttachments: false,
        fileAttachments: [],
        isError: true,
        canRetry: canRetry && state.retryCount < state.maxRetries,
      };

      const updatedMessages = state.pendingMessage
        ? state.messages.map((msg) =>
            msg.id === state.pendingMessage!.id ? errorMessageObj : msg
          )
        : [...state.messages, errorMessageObj];

      return {
        isStreaming: false,
        pendingMessage: null,
        currentTool: null,
        messages: updatedMessages,
        isLoading: false,
        failedMessage: canRetry ? state.pendingMessage : null,
      };
    });
  },

  retryFailedMessage: async () => {
    const { failedMessage, retryCount, maxRetries } = get();

    if (!failedMessage || retryCount >= maxRetries) {
      return;
    }

    set({ retryCount: retryCount + 1 });

    set((state) => ({
      messages: state.messages.filter((msg) => !msg.isError),
      failedMessage: null,
    }));

    await get().sendMessage(failedMessage.content, []);
  },

  initializeConversation: () => {
    get().stopStreaming();
    const newThread: Thread = {
      id: null,
      title: "New Chat",
      createdAt: new Date(),
      lastMessage: null,
    };

    set((state) => ({
      threads: [newThread, ...state.threads],
      currentThread: newThread,
      messages: [],
      conversationId: null,
    }));

    return newThread;
  },

  createNewThread: () => {
    return get().initializeConversation();
  },

  selectThread: (threadId: string) => {
    const { threads } = get();
    const thread = threads.find((t) => t.id === threadId);

    if (thread) {
      get().stopStreaming();
      set({
        currentThread: thread,
        messages: thread.messages || [],
        conversationId: threadId,
      });
    }
  },

  loadConversation: async (conversationId: string) => {
    get().stopStreaming();
    try {
      set({ isLoading: true });

      const response = await fetch(`/api/chat/history/${conversationId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const conversationData = await response.json();

      const transformedMessages: Message[] = (conversationData.messages || [])
        .map((msg: any) => ({
          id: msg.id,
          content: msg.content,
          role: msg.role as "user" | "assistant",
          timestamp: new Date(msg.timestamp),
          sources: msg.sources || [],
          toolUsed: msg.tool_used || null,
          hasAttachments: msg.has_attachments || false,
          fileAttachments: msg.file_attachments || [],
        }))
        .sort(
          (a: Message, b: Message) =>
            a.timestamp.getTime() - b.timestamp.getTime()
        );

      const thread: Thread = {
        id: conversationData.id,
        title: conversationData.title,
        createdAt: new Date(conversationData.created_at),
        lastMessage:
          transformedMessages.length > 0
            ? transformedMessages[transformedMessages.length - 1]
            : null,
        messages: transformedMessages,
      };

      set((state) => {
        const existingThreadIndex = state.threads.findIndex(
          (t) => t.id === conversationId
        );
        const updatedThreads =
          existingThreadIndex >= 0
            ? state.threads.map((t) => (t.id === conversationId ? thread : t))
            : [thread, ...state.threads];

        return {
          currentThread: thread,
          messages: thread.messages || [],
          conversationId: conversationId,
          threads: updatedThreads,
          isLoading: false,
        };
      });
    } catch (error) {
      console.error("Error loading conversation:", error);
      set({ isLoading: false });
      throw error;
    }
  },

  syncThreadsWithAPI: (apiConversations: any[]) => {
    set((state) => {
      const syncedThreads = apiConversations.map((conv) => {
        const existingThread = state.threads.find((t) => t.id === conv.id);

        return (
          existingThread || {
            id: conv.id,
            title: conv.title,
            createdAt: new Date(conv.created_at || conv.createdAt),
            lastMessage: null,
            messages: [],
          }
        );
      });

      return {
        ...state,
        threads: syncedThreads,
      };
    });
  },

  sendMessage: async (content: string, files: File[] = []) => {
    if (activeStream || get().isLoading) return;

    let { currentThread } = get();

    if (!currentThread) {
      get().initializeConversation();
      currentThread = get().currentThread;
    }

    const stream = new AbortController();
    activeStream = stream;

    const userMessageId = generateUUID();
    const userMessage: Message = {
      id: userMessageId,
      content,
      role: "user",
      timestamp: new Date(),
      hasAttachments: files.length > 0,
      fileAttachments: files.map((file, index) => ({
        id: `temp-${index}`,
        filename: file.name,
        fileType: file.type.split("/")[0] || "unknown",
        fileSize: file.size,
        mimeType: file.type,
      })),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
    }));

    const pendingMessageId = generateUUID();
    const pendingMessage: Message = {
      id: pendingMessageId,
      content: "",
      role: "assistant",
      timestamp: new Date(),
      sources: [],
      toolUsed: null,
      hasAttachments: false,
      fileAttachments: [],
      isPending: true,
    };

    set((state) => ({
      messages: [...state.messages, pendingMessage],
      isStreaming: true,
      pendingMessage,
      currentTool: null,
    }));

    try {
      const formData = new FormData();
      formData.append("message", content);
      formData.append("model", get().selectedModel);

      if (currentThread?.id) {
        formData.append("conversation_id", currentThread.id);
      }

      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch("/api/chat/stream", {
        method: "POST",
        body: formData,
        signal: stream.signal,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (stream.signal.aborted) return;

      const conversationId = response.headers.get("X-Conversation-Id");
      if (conversationId && currentThread && currentThread.id !== conversationId) {
        const savedThread = { ...currentThread, id: conversationId };
        set((state) => ({
          conversationId,
          currentThread: savedThread,
          threads: state.threads.map((thread) => thread === currentThread ? savedThread : thread),
        }));
      }

      let hasReceivedContent = false;
      let finalConversationId: string | null = null;
      let finalMessageId: string | null = null;
      let finalSources: any[] = [];
      let finalToolUsed: string | null = null;
      let finalFileAttachments: any[] = [];

      await parseSSEStream(
        response,
        (event: SSEEvent) => {
          if (stream.signal.aborted) return;
          if (!validateSSEEvent(event)) {
            console.warn("Invalid SSE event received:", event);
            return;
          }

          switch (event.type) {
            case "content":
              if (!hasReceivedContent) {
                set({ isLoading: false });
                hasReceivedContent = true;
              }
              if (event.delta) {
                get().updateStreamingContent(event.delta);
              }
              break;

            case "tool_start":
              get().updateCurrentTool(event.tool || null);
              break;

            case "tool_end":
              get().updateCurrentTool(null);
              break;

            case "done":
              finalConversationId = event.conversation_id || null;
              finalMessageId = event.message_id || null;
              finalSources = event.sources || [];
              finalToolUsed = event.tool_used || null;
              finalFileAttachments = event.file_attachments || [];

              const finalMessage: Message = {
                id: finalMessageId || pendingMessageId,
                content: event.content || get().pendingMessage?.content || "",
                role: "assistant",
                timestamp: new Date(),
                sources: finalSources,
                toolUsed: finalToolUsed,
                hasAttachments: finalFileAttachments.length > 0,
                fileAttachments: finalFileAttachments,
                isPending: false,
              };

              set((state) => {
                const updatedThread = state.currentThread
                  ? {
                      ...state.currentThread,
                      id: finalConversationId,
                      lastMessage: finalMessage,
                      title:
                        state.messages.length === 1
                          ? content.length > 50
                            ? content.substring(0, 50) + "..."
                            : content
                          : state.currentThread.title,
                    }
                  : null;

                return {
                  conversationId: finalConversationId,
                  currentThread: updatedThread,
                  threads: state.threads.map((thread) =>
                    thread.id === state.currentThread?.id ||
                    (thread.id === null && state.currentThread?.id === null)
                      ? updatedThread!
                      : thread
                  ),
                };
              });

              get().finishStreaming(finalMessage);
              break;

            case "error":
              get().handleStreamError(
                event.content ||
                  "An error occurred while processing your message"
              );
              break;
          }
        },
        (error: Error) => {
          if (stream.signal.aborted) return;
          console.error("Stream parsing error:", error);
          handleStreamError(error, (message, canRetry) => {
            get().handleStreamError(message, canRetry);
          });
        },
        () => {
          console.log("Stream completed");
        }
      );
    } catch (error) {
      if (stream.signal.aborted) return;
      console.error("Error sending message:", error);

      const fallbackAiMessage: Message = {
        id: generateUUID(),
        content:
          "Sorry, there was an error processing your message. Please try again.",
        role: "assistant",
        timestamp: new Date(),
        sources: [],
        toolUsed: null,
        hasAttachments: false,
        fileAttachments: [],
        isPending: false,
        isError: true,
        canRetry: true,
      };

      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.id === pendingMessageId ? fallbackAiMessage : msg
        ),
        isLoading: false,
        isStreaming: false,
        pendingMessage: null,
        currentTool: null,
      }));
    } finally {
      if (activeStream === stream) activeStream = null;
    }
  },

  deleteThread: (threadId: string) => {
    if (get().currentThread?.id === threadId) get().stopStreaming();
    set((state) => ({
      threads: state.threads.filter((t) => t.id !== threadId),
      currentThread:
        state.currentThread?.id === threadId ? null : state.currentThread,
      messages: state.currentThread?.id === threadId ? [] : state.messages,
    }));
  },

  setMessages: (messages: Message[]) => {
    set({ messages });
  },

  exportAsMarkdown: () => {
    const { messages, currentThread } = get();
    if (messages.length === 0) return;

    const title = currentThread?.title || "Conversation";
    let md = `# ${title}\n\n`;

    for (const msg of messages) {
      const role = msg.role === "user" ? "You" : "Assistant";
      md += `## ${role}\n\n${msg.content}\n\n`;

      if (msg.sources && msg.sources.length > 0) {
        md += `### Sources\n\n`;
        for (const source of msg.sources) {
          md += `- [${source.title || "Link"}](${source.url || source.permalink || "#"})\n`;
        }
        md += `\n`;
      }
    }

    // Trigger download
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[^a-zA-Z0-9]/g, "_")}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
}));
