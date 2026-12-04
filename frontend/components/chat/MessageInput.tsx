"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, X, Check, ChevronDown, Lock, Square } from "lucide-react";
import { useChatStore } from "@/stores/chat-store";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";
import { takeChatDraft } from "@/lib/chat-draft";
import { pickDefaultModelId } from "@/lib/ai/models";
import { isModelAllowedForRole, UserRole } from "@/lib/tiers";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "motion/react";
import { useUsage } from "@/hooks/use-usage";
import { useModels } from "@/hooks/use-models";

const OPENAI_ICON = (
  <>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 260"
      className="w-3.5 h-3.5 dark:hidden block"
    >
      <path d="M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z" />
    </svg>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 260"
      className="w-3.5 h-3.5 hidden dark:block"
    >
      <path
        fill="#fff"
        d="M239.184 106.203a64.716 64.716 0 0 0-5.576-53.103C219.452 28.459 191 15.784 163.213 21.74A65.586 65.586 0 0 0 52.096 45.22a64.716 64.716 0 0 0-43.23 31.36c-14.31 24.602-11.061 55.634 8.033 76.74a64.665 64.665 0 0 0 5.525 53.102c14.174 24.65 42.644 37.324 70.446 31.36a64.72 64.72 0 0 0 48.754 21.744c28.481.025 53.714-18.361 62.414-45.481a64.767 64.767 0 0 0 43.229-31.36c14.137-24.558 10.875-55.423-8.083-76.483Zm-97.56 136.338a48.397 48.397 0 0 1-31.105-11.255l1.535-.87 51.67-29.825a8.595 8.595 0 0 0 4.247-7.367v-72.85l21.845 12.636c.218.111.37.32.409.563v60.367c-.056 26.818-21.783 48.545-48.601 48.601Zm-104.466-44.61a48.345 48.345 0 0 1-5.781-32.589l1.534.921 51.722 29.826a8.339 8.339 0 0 0 8.441 0l63.181-36.425v25.221a.87.87 0 0 1-.358.665l-52.335 30.184c-23.257 13.398-52.97 5.431-66.404-17.803ZM23.549 85.38a48.499 48.499 0 0 1 25.58-21.333v61.39a8.288 8.288 0 0 0 4.195 7.316l62.874 36.272-21.845 12.636a.819.819 0 0 1-.767 0L41.353 151.53c-23.211-13.454-31.171-43.144-17.804-66.405v.256Zm179.466 41.695-63.08-36.63L161.73 77.86a.819.819 0 0 1 .768 0l52.233 30.184a48.6 48.6 0 0 1-7.316 87.635v-61.391a8.544 8.544 0 0 0-4.4-7.213Zm21.742-32.69-1.535-.922-51.619-30.081a8.39 8.39 0 0 0-8.492 0L99.98 99.808V74.587a.716.716 0 0 1 .307-.665l52.233-30.133a48.652 48.652 0 0 1 72.236 50.391v.205ZM88.061 139.097l-21.845-12.585a.87.87 0 0 1-.41-.614V65.685a48.652 48.652 0 0 1 79.757-37.346l-1.535.87-51.67 29.825a8.595 8.595 0 0 0-4.246 7.367l-.051 72.697Zm11.868-25.58 28.138-16.217 28.188 16.218v32.434l-28.086 16.218-28.188-16.218-.052-32.434Z"
      />
    </svg>
  </>
);

const GEMINI_ICON = (
  <svg
    className="w-3.5 h-3.5"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient
        id="gemini-gradient"
        x1="0%"
        x2="68.73%"
        y1="100%"
        y2="30.395%"
      >
        <stop offset="0%" stopColor="#1C7DFF" />
        <stop offset="52.021%" stopColor="#1C69FF" />
        <stop offset="100%" stopColor="#F0DCD6" />
      </linearGradient>
    </defs>
    <path
      d="M12 24A14.304 14.304 0 000 12 14.304 14.304 0 0012 0a14.305 14.305 0 0012 12 14.305 14.305 0 00-12 12"
      fill="url(#gemini-gradient)"
      fillRule="nonzero"
    />
  </svg>
);

function providerIcon(provider: "google" | "openai") {
  return provider === "google" ? GEMINI_ICON : OPENAI_ICON;
}

export function MessageInput() {
  const [message, setMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const { sendMessage, stopStreaming, isLoading, isStreaming, selectedModel, setSelectedModel } =
    useChatStore();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const draft = takeChatDraft();
    if (draft) setMessage(draft);
  }, []);

  const { data: models = [], isLoading: modelsLoading } = useModels();
  const { data: usageData, isLoading: usageLoading, isError: usageError } = useUsage();
  const role = (usageData?.role ?? "free") as UserRole;

  const allowed = models.filter((m) => isModelAllowedForRole(role, m));
  const currentModel = models.find((m) => m.id === selectedModel) ?? models[0];

  useEffect(() => {
    if (models.length === 0) return;
    const allowedIds = models
      .filter((m) => isModelAllowedForRole(role, m))
      .map((m) => m.id);
    if (!allowedIds.includes(selectedModel)) {
      setSelectedModel(allowedIds[0] ?? pickDefaultModelId(models));
    }
  }, [models, role, selectedModel, setSelectedModel]);

  const messagesRemaining = usageData
    ? usageData.limits.messages - usageData.usage.messages
    : null;

  const usageExhausted = messagesRemaining !== null && messagesRemaining <= 0;

  const getUsageColor = () => {
    if (messagesRemaining === null) return isDark ? "text-gray-500" : "text-gray-400";
    if (messagesRemaining > 20) return isDark ? "text-gray-500" : "text-gray-400";
    if (messagesRemaining > 5) return "text-amber-500";
    if (messagesRemaining > 0) return "text-red-500";
    return "text-red-500 font-bold";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!message.trim() && selectedFiles.length === 0) || isLoading || isStreaming)
      return;

    await sendMessage(message, selectedFiles);
    setMessage("");
    setSelectedFiles([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles((prev) => [...prev, ...files]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      {selectedFiles.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {selectedFiles.map((file, index) => (
            <div
              key={index}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg border",
                isDark
                  ? "bg-[#1b1b1e] border-[rgba(255,255,255,0.06)]"
                  : "bg-gray-100 border-gray-200"
              )}
            >
              <span
                className={cn(
                  "text-sm truncate max-w-[120px]",
                  isDark ? "text-gray-200" : "text-gray-800"
                )}
              >
                {file.name}
              </span>
              <button
                type="button"
                onClick={() => removeFile(index)}
                className={cn(
                  "p-1 rounded-full transition-colors",
                  isDark ? "hover:bg-gray-600" : "hover:bg-gray-200"
                )}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative">
        <div
          className={cn(
            "relative border rounded-xl transition-colors",
            isDark
              ? "bg-[#141416] border-[rgba(255,255,255,0.08)] focus-within:border-[rgba(255,255,255,0.15)]"
              : "bg-white border-[rgba(0,0,0,0.10)] focus-within:border-[rgba(0,0,0,0.15)]"
          )}
        >
          {/* Textarea */}
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isStreaming
                  ? "AI is responding..."
                  : "Ask about Reddit posts, search subreddits, or upload files..."
              }
              disabled={isLoading || isStreaming}
              className={cn(
                "w-full bg-transparent px-4 py-3 text-sm resize-none focus:outline-none min-h-[48px] max-h-32 placeholder:text-gray-400 scrollbar-thin",
                isDark ? "text-gray-100" : "text-gray-900",
                (isLoading || isStreaming) && "opacity-50 cursor-not-allowed"
              )}
              rows={1}
              style={{
                height: "auto",
                minHeight: "48px",
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height =
                  Math.min(target.scrollHeight, 128) + "px";
              }}
            />
          </div>

          {/* Bottom bar with model selector, attach, and send */}
          <div
            className={cn(
              "flex items-center justify-between px-3 py-2 border-t",
              isDark ? "border-[rgba(255,255,255,0.06)]" : "border-gray-100"
            )}
          >
            <div className="flex items-center gap-2">
              {/* Model selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    aria-label="Select AI model"
                    className={cn(
                      "flex items-center gap-1.5 h-7 px-2 text-xs rounded-md",
                      isDark
                        ? "text-gray-300 hover:bg-[#222226]"
                        : "text-gray-600 hover:bg-gray-100"
                    )}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedModel}
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center gap-1.5"
                      >
                        {currentModel ? providerIcon(currentModel.provider) : null}
                        <span>{currentModel?.displayName ?? (modelsLoading ? "Loading models…" : "Select model")}</span>
                        <ChevronDown className="w-3 h-3 opacity-50" />
                      </motion.div>
                    </AnimatePresence>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className={cn(
                    "min-w-[12rem] max-sm:min-w-[calc(100vw-2rem)]",
                    isDark
                      ? "bg-[#141416] border-[rgba(255,255,255,0.06)]"
                      : "bg-white border-gray-200"
                  )}
                >
                  {models.map((model) => {
                    const isAllowed = isModelAllowedForRole(role, model);
                    return (
                      <DropdownMenuItem
                        key={model.id}
                        onSelect={() => isAllowed && setSelectedModel(model.id)}
                        className={cn(
                          "flex items-center justify-between gap-2 cursor-pointer",
                          isDark ? "hover:bg-[#222226]" : "hover:bg-gray-50",
                          !isAllowed && "opacity-50 cursor-not-allowed"
                        )}
                        disabled={!isAllowed}
                      >
                        <div className="flex items-center gap-2">
                          {providerIcon(model.provider)}
                          <div className="flex flex-col">
                            <span className="text-sm">{model.displayName}</span>
                            <span className={cn("text-[10px]", isDark ? "text-gray-500" : "text-gray-400")}>
                              {model.description}
                            </span>
                          </div>
                        </div>
                        {selectedModel === model.id ? (
                          <Check className="w-4 h-4 text-brand" />
                        ) : !isAllowed ? (
                          <Lock className="w-3.5 h-3.5 text-gray-400" />
                        ) : null}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Divider */}
              <div
                className={cn(
                  "h-4 w-px",
                  isDark ? "bg-[#2a2a2f]" : "bg-[#e8e7e5]"
                )}
              />

              {/* File attach */}
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept="image/*,.pdf,.txt,.md"
                multiple
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "p-1.5 rounded-md transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center",
                  isDark
                    ? "text-gray-400 hover:bg-[#222226]"
                    : "text-gray-500 hover:bg-gray-100",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                )}
                title="Attach files"
                aria-label="Attach files"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* Divider */}
              <div
                className={cn(
                  "h-4 w-px",
                  isDark ? "bg-[#2a2a2f]" : "bg-[#e8e7e5]"
                )}
              />

              {/* Usage indicator */}
              <div
                role="status"
                aria-label={messagesRemaining !== null ? `${messagesRemaining} messages remaining today` : "Loading usage"}
                className={cn("text-[11px] flex items-center gap-1", getUsageColor())}
                title={
                  usageData
                    ? `Messages: ${usageData.usage.messages}/${usageData.limits.messages} | Tokens: ${usageData.usage.tokens.toLocaleString()}/${usageData.limits.tokens.toLocaleString()} | Uploads: ${usageData.usage.uploads}/${usageData.limits.uploads}`
                    : "Loading usage..."
                }
              >
                {usageLoading || usageError ? (
                  <span>—</span>
                ) : messagesRemaining !== null ? (
                  <span>{messagesRemaining} msgs left</span>
                ) : null}
              </div>
            </div>

            {/* Stop / Send button */}
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                className={cn(
                  "p-1.5 rounded-md transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center",
                  "bg-brand hover:bg-brand-hover text-white",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                )}
                aria-label="Stop generating"
                title="Stop generating"
              >
                <Square className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!message.trim() || isLoading || usageExhausted}
                className={cn(
                  "p-1.5 rounded-md transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center",
                  message.trim() && !isLoading
                    ? "bg-brand hover:bg-brand-hover text-white"
                    : isDark
                      ? "bg-[#1b1b1e] text-gray-500 cursor-not-allowed"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                )}
                title="Send message"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="text-xs text-gray-500 mt-2 text-center">
          Press Enter to send, Shift + Enter for new line
        </div>
      </form>
    </div>
  );
}

export default MessageInput;
