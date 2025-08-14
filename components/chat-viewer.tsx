"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Users, UserPlus, UserMinus, Settings, Info, Phone } from "lucide-react"

interface ChatMessage {
  timestamp: string
  sender: string
  message: string
  type: "message" | "system" | "join" | "leave" | "admin"
}

interface ChatViewerProps {
  chatData: string
}

export default function ChatViewer({ chatData }: ChatViewerProps) {
  const messages = useMemo(() => {
    // Normalize narrow no-break spaces and line endings
    const normalizedData = chatData.replace(/\u202F/g, " ").replace(/\r\n/g, "\n")

    const lines = normalizedData.split("\n").filter((line) => line.trim())
    const parsedMessages: ChatMessage[] = []

    let pendingMessage: ChatMessage | null = null

    const messageRegex =
      /^(\d{2}\/\d{2}\/\d{4}, \d{1,2}:\d{2}(?:\s*[ap]m)?) - (.+)$/

    lines.forEach((line) => {
      const match = line.match(messageRegex)

      if (match) {
        // Push previous multi-line message if it exists
        if (pendingMessage) {
          parsedMessages.push(pendingMessage)
        }

        const [, timestamp, content] = match
        const userMessageMatch = content.match(/^([^:]+): (.+)$/)

        if (userMessageMatch) {
          const [, sender, message] = userMessageMatch
          let processedMessage = message

          if (message === "<Media omitted>") {
            processedMessage = "📷 Media"
          } else if (message === "This message was deleted") {
            processedMessage = "🚫 This message was deleted"
          } else if (message.includes("<This message was edited>")) {
            processedMessage = message.replace("<This message was edited>", "✏️")
          } else if (message === "null") {
            processedMessage = "📄 Document"
          }

          pendingMessage = {
            timestamp,
            sender: sender.trim(),
            message: processedMessage,
            type: "message",
          }
        } else {
          // System message
          let type: ChatMessage["type"] = "system"
          if (content.includes("joined using") || content.includes("was added")) {
            type = "join"
          } else if (content.includes("left")) {
            type = "leave"
          } else if (
            content.includes("changed") ||
            content.includes("created") ||
            content.includes("You pinned") ||
            content.includes("pinned") ||
            content.includes("changed to")
          ) {
            type = "admin"
          }

          pendingMessage = {
            timestamp,
            sender: "",
            message: content,
            type,
          }
        }
      } else if (pendingMessage) {
        // Continuation of a multi-line message
        pendingMessage.message += "\n" + line.trim()
      }
    })

    // Push last pending message
    if (pendingMessage) {
      parsedMessages.push(pendingMessage)
    }

    return parsedMessages
  }, [chatData])

  const getInitials = (name: string) => {
    if (name.startsWith("+233") || name.match(/^\+?\d+/)) {
      return <Phone className="w-3 h-3" />
    }
    const cleanName = name.replace(/[^\w\s]/g, "").trim()
    if (!cleanName) return "?"
    return cleanName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const getSystemIcon = (type: ChatMessage["type"], message: string) => {
    if (type === "join" || message.includes("joined") || message.includes("was added")) {
      return <UserPlus className="w-4 h-4 text-green-600" />
    }
    if (type === "leave" || message.includes("left")) {
      return <UserMinus className="w-4 h-4 text-red-500" />
    }
    if (type === "admin" || message.includes("changed") || message.includes("created") || message.includes("pinned")) {
      return <Settings className="w-4 h-4 text-blue-500" />
    }
    return <Info className="w-4 h-4 text-gray-500" />
  }

  return (
    <Card className="max-w-4xl mx-auto bg-white shadow-lg h-screen">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold">ACS WEEK CTF COMPETITION</h2>
            <p className="text-green-100 text-sm">
              Group chat • {messages.length} messages
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="h-96 overflow-y-auto bg-gray-50 p-4 space-y-2 h-full">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>No messages to display. Please check your chat format.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index}>
              {msg.type === "message" ? (
                <div className="flex items-start gap-3 mb-3">
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarFallback className="text-xs bg-green-100 text-green-700 flex items-center justify-center">
                      {getInitials(msg.sender)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="bg-white rounded-lg p-3 shadow-sm border">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-green-600 text-sm">{msg.sender}</span>
                        <span className="text-xs text-gray-500">
                          {msg.timestamp.split(", ")[1]}
                        </span>
                      </div>
                      <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                        {msg.message}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center my-2">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-full px-3 py-1 flex items-center gap-2 max-w-md">
                    {getSystemIcon(msg.type, msg.message)}
                    <span className="text-xs text-gray-600 text-center">{msg.message}</span>
                    <span className="text-xs text-gray-400">
                      {msg.timestamp.split(", ")[1]}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-100 p-3 rounded-b-lg border-t">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Messages are end-to-end encrypted</span>
          <span>
            {messages.filter((m) => m.type === "message").length} user messages •{" "}
            {messages.length} total
          </span>
        </div>
      </div>
    </Card>
  )
}
