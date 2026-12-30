import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { createOllama } from 'ai-sdk-ollama'
import { createOpenAI } from '@ai-sdk/openai'
import { google } from '@ai-sdk/google'
import { anthropic } from '@ai-sdk/anthropic'
import {
  LanguageModel,
  ModelMessage,
  defaultSettingsMiddleware,
  wrapLanguageModel
} from 'ai'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type Provider = 'ollama' | 'openai' | 'google' | 'anthropic'

// The provider that answers questions: the first one with its keys set
export function getProvider(): Provider | null {
  if (process.env.OLLAMA_BASE_URL && process.env.OLLAMA_MODEL) return 'ollama'
  if (process.env.OPENAI_API_KEY) return 'openai'
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return 'google'
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  return null
}

export function getModel(useSubModel = false): LanguageModel {
  switch (getProvider()) {
    case 'ollama': {
      const ollama = createOllama({ baseURL: process.env.OLLAMA_BASE_URL })
      const subModel = process.env.OLLAMA_SUB_MODEL
      return ollama(
        useSubModel && subModel ? subModel : process.env.OLLAMA_MODEL!
      )
    }
    case 'openai': {
      const baseURL = process.env.OPENAI_API_BASE
      const model = process.env.OPENAI_API_MODEL || 'gpt-6-luna'
      const openai = createOpenAI({
        baseURL, // optional base URL for proxies etc.
        apiKey: process.env.OPENAI_API_KEY
      })
      // OpenAI-compatible proxies often support only Chat Completions
      if (baseURL) return openai.chat(model)

      // GPT-6 Luna can use tools and reasoning together only through the
      // Responses API. That API keeps responses by default, so turn it off.
      return wrapLanguageModel({
        model: openai.responses(model),
        middleware: defaultSettingsMiddleware({
          settings: { providerOptions: { openai: { store: false } } }
        })
      })
    }
    case 'google':
      return google('gemini-1.5-pro-latest')
    case 'anthropic':
      return anthropic('claude-haiku-5-5')
    default:
      throw new Error(
        'Missing environment variables for Ollama, OpenAI, Google or Anthropic'
      )
  }
}

/**
 * Takes an array of AIMessage and modifies each message where the role is 'tool'.
 * Changes the role to 'assistant' and converts the content to a JSON string.
 * Returns the modified messages as an array of ModelMessage.
 *
 * @param aiMessages - Array of AIMessage
 * @returns modifiedMessages - Array of modified messages
 */
export function transformToolMessages(messages: ModelMessage[]): ModelMessage[] {
  return messages.map(message =>
    message.role === 'tool'
      ? {
        ...message,
        role: 'assistant',
        content: JSON.stringify(message.content),
        type: 'tool'
      }
      : message
  ) as ModelMessage[]
}

/**
 * Sanitizes a URL by replacing spaces with '%20'
 * @param url - The URL to sanitize
 * @returns The sanitized URL
 */
export function sanitizeUrl(url: string): string {
  return url.replace(/\s+/g, '%20')
}
