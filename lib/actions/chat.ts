'use server'

import type { Chat } from '@/lib/types'

// The app has no authenticated per-visitor identity. Disable all persistent
// chat actions, including legacy callers, until ownership can be enforced
// server-side. Do not connect to Redis or alter existing records here.
export async function getChats(_userId?: string | null): Promise<Chat[]> {
  return []
}

export async function getChat(
  _id: string,
  _userId: string = 'anonymous'
): Promise<Chat | null> {
  return null
}

export async function clearChats(
  _userId: string = 'anonymous'
): Promise<{ error?: string }> {
  return { error: 'Saved chat history is disabled.' }
}

export async function saveChat(
  _chat: Chat,
  _userId: string = 'anonymous'
): Promise<void> {
  // Intentionally disabled. Conversations can continue in the active tab.
}

export async function getSharedChat(_id: string): Promise<Chat | null> {
  return null
}

export async function shareChat(
  _id: string,
  _userId: string = 'anonymous'
): Promise<Chat | null> {
  return null
}
