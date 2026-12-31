"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRight, Send, Sparkles, X } from "lucide-react"

const ASSISTANT_ICON_SRC = "/assets/CaterPro%20Chef%20Assistant%20Icon.png"

import { useAuth } from "@/components/auth-provider"
import { API_BASE_URL, getAuthJwt } from "@/lib/api-client"
import { formatBDT } from "@/lib/caterpro-data"
import { cn } from "@/lib/utils"

interface SuggestedPackage {
  id: string
  title: string
  category: string
  pricePerGuest: number
  minGuests: number
  maxGuests: number
  estimatedTotal: number
  withinBudget: boolean | null
  capacityFits: boolean
}

interface ChatMessage {
  role: "user" | "assistant"
  content: string
  packages?: SuggestedPackage[]
}

const QUICK_PROMPTS = [
  "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a suitable catering package?",
  "How does booking and payment work on CaterPro?",
  "Suggest wedding catering packages for 200 guests.",
]

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/\*\*(.+?)\*\*/g)
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <strong key={`${keyPrefix}-${index}`} className="font-semibold">
        {part}
      </strong>
    ) : (
      <React.Fragment key={`${keyPrefix}-${index}`}>{part}</React.Fragment>
    )
  )
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split("\n")
  return (
    <div className="space-y-1.5">
      {lines.map((line, index) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={index} className="h-1.5" />
        if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
          return (
            <p key={index} className="flex gap-1.5">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>{renderInline(trimmed.slice(2), `line-${index}`)}</span>
            </p>
          )
        }
        return <p key={index}>{renderInline(line, `line-${index}`)}</p>
      })}
    </div>
  )
}

function TypingIndicator() {
  return (
    <span className="inline-flex items-center gap-1" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}

export function AiChatWidget() {
  const { user, isReady } = useAuth()
  const [isOpen, setIsOpen] = React.useState(false)
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm the **CaterPro Assistant**. Tell me your event type, guest count and budget (in BDT), and I'll suggest suitable catering packages from our live catalogue.",
    },
  ])
  const [input, setInput] = React.useState("")
  const [isStreaming, setIsStreaming] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, isStreaming, isOpen])

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim()
    if (!text || isStreaming) return

    const history = [...messages, { role: "user" as const, content: text }]
    setMessages([
      ...history,
      { role: "assistant", content: "", packages: [] },
    ])
    setInput("")
    setIsStreaming(true)

    const assistantIndex = history.length
    const appendToAssistant = (patch: Partial<ChatMessage>) => {
      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === assistantIndex ? { ...msg, ...patch, content: patch.content ?? msg.content } : msg
        )
      )
    }
    const appendText = (chunk: string) => {
      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === assistantIndex ? { ...msg, content: msg.content + chunk } : msg
        )
      )
    }

    try {
      const jwt = await getAuthJwt()
      const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
        },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
        }),
      })

      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => ({}))) as { error?: string }
        throw new Error(body.error || `Request failed (${response.status})`)
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""
        for (const line of lines) {
          if (!line.startsWith("data:")) continue
          try {
            const event = JSON.parse(line.slice(5).trim()) as {
              type?: string
              text?: string
              packages?: SuggestedPackage[]
              message?: string
            }
            if (event.type === "meta" && event.packages) {
              appendToAssistant({ packages: event.packages })
            } else if (event.type === "text" && event.text) {
              appendText(event.text)
            } else if (event.type === "error") {
              appendText(event.message || "Something went wrong. Please try again.")
            }
          } catch {
            // Ignore partial/malformed SSE lines.
          }
        }
      }

      setMessages((prev) =>
        prev.map((msg, idx) =>
          idx === assistantIndex && !msg.content.trim()
            ? {
                ...msg,
                content:
                  "Sorry, I couldn't generate a response right now. Please try again in a moment.",
              }
            : msg
        )
      )
    } catch (error) {
      appendText(
        `Sorry, I couldn't reach the assistant right now (${error instanceof Error ? error.message : "network error"}). Please check your connection and try again.`
      )
    } finally {
      setIsStreaming(false)
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage(input)
  }

  return (
    <>
      {/* Floating launcher */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open CaterPro Assistant"
            title="CaterPro Assistant"
            className="fixed right-5 bottom-5 z-50 flex size-14 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-gradient-to-b from-slate-100 to-slate-300 p-1.5 shadow-lg transition-transform hover:scale-105"
          >
            <Image
              src={ASSISTANT_ICON_SRC}
              alt="CaterPro Assistant"
              width={48}
              height={48}
              className="size-12 object-contain"
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="CaterPro Assistant chat"
            className="fixed inset-x-4 bottom-4 z-50 flex h-[min(36rem,85vh)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96"
          >
            <header className="flex items-center justify-between border-b border-border bg-brand-navy px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
                  <Image
                    src={ASSISTANT_ICON_SRC}
                    alt="CaterPro Assistant"
                    width={36}
                    height={36}
                    className="size-9 object-contain"
                  />
                </span>
                <div>
                  <p className="font-heading text-sm font-bold">CaterPro Assistant</p>
                  <p className="flex items-center gap-1 text-[11px] text-slate-300">
                    <Sparkles className="size-3" />
                    AI catering suggestions from live packages
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="cursor-pointer rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </header>

            {!isReady ? (
              <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                Loading assistant…
              </div>
            ) : !user ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <Image
                  src={ASSISTANT_ICON_SRC}
                  alt="CaterPro Assistant"
                  width={64}
                  height={64}
                  className="size-16 object-contain"
                />
                <p className="text-sm text-muted-foreground">
                  Sign in to chat with the CaterPro Assistant and get package
                  suggestions matched to your event, guests and budget.
                </p>
                <Link
                  href="/login?redirect=%2Fpackages"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Sign in
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            ) : (
              <>
                <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-muted/30 px-3.5 py-4">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex",
                        message.role === "user" ? "justify-end" : "justify-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                          message.role === "user"
                            ? "rounded-br-md bg-primary text-primary-foreground"
                            : "rounded-bl-md border border-border bg-card text-foreground shadow-xs"
                        )}
                      >
                        {message.role === "assistant" && !message.content && isStreaming ? (
                          <TypingIndicator />
                        ) : (
                          <FormattedMessage content={message.content} />
                        )}

                        {message.packages && message.packages.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {message.packages.map((pkg) => (
                              <div
                                key={pkg.id}
                                className="rounded-xl border border-border bg-background p-3"
                              >
                                <p className="text-sm font-bold text-foreground">{pkg.title}</p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {pkg.category} · {formatBDT(pkg.pricePerGuest)}/guest ·{" "}
                                  {pkg.minGuests}–{pkg.maxGuests} guests
                                </p>
                                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-mono text-xs font-bold text-primary">
                                    Est. {formatBDT(pkg.estimatedTotal)}
                                    {pkg.withinBudget === false && (
                                      <span className="ml-1 font-sans font-medium text-amber-600">
                                        over budget
                                      </span>
                                    )}
                                    {!pkg.capacityFits && (
                                      <span className="ml-1 font-sans font-medium text-amber-600">
                                        outside guest range
                                      </span>
                                    )}
                                  </span>
                                  <Link
                                    href={`/packages/${pkg.id}`}
                                    onClick={() => setIsOpen(false)}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                                  >
                                    View Details
                                    <ArrowRight className="size-3" />
                                  </Link>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {messages.length <= 1 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          disabled={isStreaming}
                          onClick={() => void sendMessage(prompt)}
                          className="cursor-pointer rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="flex items-center gap-2 border-t border-border bg-card p-3"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={isStreaming}
                    placeholder="Describe your event, guests & budget…"
                    aria-label="Message CaterPro Assistant"
                    className="h-10 flex-1 rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={isStreaming || !input.trim()}
                    aria-label="Send message"
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="size-4" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
