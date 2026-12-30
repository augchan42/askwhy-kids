'use client'

import { useEffect } from 'react'
import { generateId } from 'ai'
import { usePathname } from 'next/navigation'
import { ChatPanel } from './chat-panel'
import { ChatMessages } from './chat-messages'
import { useAIState, useUIState } from '@ai-sdk/rsc'
import type { AI } from '@/app/actions'

type ChatProps = {
  query?: string
}

export function Chat({ query }: ChatProps) {
  const path = usePathname()
  const [messages] = useUIState()
  const [{ chatId }, setAIState] = useAIState<typeof AI>()

  // The home page is built once and served to everyone, so the chat ID in its
  // HTML is the same for every visitor. Give each new chat its own.
  useEffect(() => {
    if (query) return
    setAIState(state =>
      state.messages.length === 0 ? { ...state, chatId: generateId() } : state
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!path.includes('search') && messages.length === 1) {
      window.history.replaceState({}, '', `/search/${chatId}`)
    }
  }, [chatId, path, messages, query])

  return (
    <div className="px-8 sm:px-12 pt-12 md:pt-14 pb-14 md:pb-24 max-w-3xl mx-auto flex flex-col space-y-3 md:space-y-4">
      <ChatMessages messages={messages} />
      <ChatPanel messages={messages} query={query} />
    </div>
  )
}
