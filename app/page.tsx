"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Upload, MessageCircle } from "lucide-react"
import ChatViewer from "@/components/chat-viewer"

export default function Home() {
  const [chatData, setChatData] = useState<string>("")
  const [fileName, setFileName] = useState<string>("")

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type === "text/plain") {
      setFileName(file.name)
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setChatData(content)
      }
      reader.readAsText(file)
    }
  }

  const loadSampleChat = async () => {
    try {
      const response = await fetch("/sample-chat.txt")
      const content = await response.text()
      setChatData(content)
      setFileName("sample-chat.txt")
    } catch (error) {
      console.error("Error loading sample chat:", error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <MessageCircle className="w-8 h-8 text-green-600" />
            <h1 className="text-3xl font-bold text-gray-800">WhatsApp Chat Viewer</h1>
          </div>
          <p className="text-gray-600">Upload your exported WhatsApp chat file to view it in the original format</p>
        </div>

        {!chatData ? (
          <Card className="max-w-md mx-auto p-8 text-center">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload Chat File</h3>
            <p className="text-gray-600 mb-6">Select your exported WhatsApp chat .txt file</p>

            <div className="space-y-4">
              <div>
                <input type="file" accept=".txt" onChange={handleFileUpload} className="hidden" id="file-upload" />
                <label htmlFor="file-upload">
                  <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                    <span className="cursor-pointer">Choose File</span>
                  </Button>
                </label>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or</span>
                </div>
              </div>

              <Button variant="outline" onClick={loadSampleChat} className="w-full bg-transparent">
                Load Sample Chat
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-green-600" />
                <span className="font-medium">{fileName}</span>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setChatData("")
                  setFileName("")
                }}
              >
                Upload New File
              </Button>
            </div>
            <ChatViewer chatData={chatData} />
          </div>
        )}
      </div>
    </div>
  )
}
