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
    // Normalize WhatsApp weird spaces and invisible characters
    const normalizedData = chatData
      .replace(/\u202F/g, " ") // narrow no-break space → normal space
      .replace(/\u00A0/g, " ") // no-break space → normal space
      .replace(/[\u200E\u200F\u202A-\u202E\uFEFF]/g, "") // remove LTR/RTL marks, BOM
      .replace(/\r\n/g, "\n")
  
    const lines = normalizedData.split("\n").filter((line) => line.trim())
    const parsedMessages: ChatMessage[] = []
    let pendingMessage: ChatMessage | null = null
  
    lines.forEach((line) => {
      let match = null
      
      // Try format 1: [9/22/24, 6:46:57 PM] Name: Message (short year)
      match = line.match(/^\[(\d{1,2}\/\d{1,2}\/\d{2}),\s*(\d{1,2}:\d{2}(?::\d{2})?\s*[AP]M)\]\s*(.+)$/i)
      
      // Try format 2: [11/11/2024, 13:57:23] Name: Message (full year)
      if (!match) {
        match = line.match(/^\[(\d{2}\/\d{2}\/\d{4}),\s*(\d{1,2}:\d{2}(?::\d{2})?)\]\s*(.+)$/)
      }
      
      // Try format 3: 17/06/2025, 10:14 am - Name: Message (dash format)
      if (!match) {
        match = line.match(/^(\d{2}\/\d{2}\/\d{4}),\s*(\d{1,2}:\d{2}\s*[ap]m)\s*-\s*(.+)$/)
      }

      if (match) {
        // Push any previous multi-line message
        if (pendingMessage) parsedMessages.push(pendingMessage)

        const date = match[1]
        const time = match[2]
        const content = match[3]

        // Check if it's a user message (contains colon after sender name)
        const userMessageMatch = content.match(/^([^:]+):\s*(.*)$/)

        if (userMessageMatch) {
          const [, sender, rawMessage] = userMessageMatch
          let processedMessage = rawMessage.trim()

          // Handle special message types
          if (processedMessage === "<Media omitted>") {
            processedMessage = "📷 Media"
          } else if (processedMessage === "This message was deleted") {
            processedMessage = "🚫 This message was deleted"
          } else if (processedMessage.includes("<This message was edited>")) {
            processedMessage = processedMessage.replace("<This message was edited>", "✏️")
          } else if (processedMessage === "null") {
            processedMessage = "📄 Document"
          }

          pendingMessage = {
            timestamp: `${date}, ${time}`,
            sender: sender.trim(),
            message: processedMessage,
            type: "message",
          }
        } else {
          // System message (no colon separator)
          let type: ChatMessage["type"] = "system"
          
          if (content.includes("joined using") || content.includes("was added") || content.includes("You were added") || content.includes("added ~")) {
            type = "join"
          } else if (content.includes("left")) {
            type = "leave"
          } else if (
            content.includes("changed") ||
            content.includes("created") ||
            content.includes("pinned") ||
            content.includes("changed their phone number") ||
            content.includes("joined using this group's invite link")
          ) {
            type = "admin"
          }

          pendingMessage = {
            timestamp: `${date}, ${time}`,
            sender: "",
            message: content.trim(),
            type,
          }
        }
      } else if (pendingMessage) {
        // Multi-line message continuation
        pendingMessage.message += "\n" + line.trim()
      }
    })

    // Push the last pending message
    if (pendingMessage) parsedMessages.push(pendingMessage)

    return parsedMessages
  }, [chatData])

  const getInitials = (name: string) => {
    if (name.startsWith("+") || name.match(/^\+?\d+/)) {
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
    if (type === "join" || message.includes("joined") || message.includes("was added") || message.includes("You were added")) {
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
    <Card className="max-w-4xl mx-auto bg-white shadow-lg h-screen flex flex-col">
      {/* Header */}
      <div className="bg-green-600 text-white p-4 rounded-t-lg flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold">WhatsApp Chat</h2>
            <p className="text-green-100 text-sm">
              Group chat • {messages.length} messages
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-2">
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
      <div className="bg-gray-100 p-3 rounded-b-lg border-t flex-shrink-0">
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