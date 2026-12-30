'use client';

import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'

const allExampleMessages = [
  { emoji: '✨', message: 'Why do stars twinkle?' },
  { emoji: '🦋', message: 'How do butterflies fly?' },
  { emoji: '🌈', message: 'Why is the sky blue?' },
  { emoji: '🐠', message: 'Do fish sleep?' },
  { emoji: '🌙', message: 'Why does the moon change shape?' },
  { emoji: '🦕', message: 'What did dinosaurs eat?' },
  { emoji: '🌋', message: 'How do volcanoes erupt?' },
  { emoji: '🌱', message: 'How do plants grow from seeds?' },
  { emoji: '🐘', message: 'Why do elephants have long trunks?' },
  { emoji: '🌊', message: 'Why is the ocean salty?' },
  { emoji: '🦜', message: 'How do birds fly?' },
  { emoji: '🌞', message: 'Why is the sun hot?' },
  { emoji: '🦒', message: 'Why do giraffes have long necks?' },
  { emoji: '🌈', message: 'How does a rainbow form?' },
  { emoji: '🐝', message: 'Why do bees make honey?' },
  { emoji: '❄️', message: 'How do snowflakes form?' },
  { emoji: '🌎', message: 'Why is Earth round?' },
  { emoji: '🦘', message: 'Why do kangaroos hop?' },
  { emoji: '🌳', message: 'Why do leaves change color in fall?' },
  { emoji: '🦉', message: 'Why do owls hoot at night?' },
  { emoji: '🦅', message: 'How far can eagles see?' },
  { emoji: '🌊', message: 'Why are waves formed in the ocean?' },
  { emoji: '🦇', message: 'How do bats find their way in the dark?' },
  { emoji: '🌵', message: 'How do cactuses live in the desert?' },
  { emoji: '🐙', message: 'How many hearts does an octopus have?' },
  { emoji: '🌠', message: 'What causes shooting stars?' },
  { emoji: '🦋', message: 'How do caterpillars turn into butterflies?' },
  { emoji: '🌪️', message: 'How do tornadoes form?' },
  { emoji: '🐬', message: 'How do dolphins talk to each other?' },
  { emoji: '🌺', message: 'Why do flowers smell nice?' },
  { emoji: '🦔', message: 'Why do hedgehogs have spines?' },
  { emoji: '🌈', message: 'Can we touch a rainbow?' },
  { emoji: '🦚', message: 'Why do peacocks spread their feathers?' },
  { emoji: '🌋', message: 'What\'s inside a volcano?' },
  { emoji: '🐒', message: 'Why do monkeys like bananas?' },
  { emoji: '🌜', message: 'Why can we sometimes see the moon during the day?' },
  { emoji: '🦩', message: 'Why are flamingos pink?' },
  { emoji: '🌱', message: 'How do seeds know which way to grow?' },
  { emoji: '🐢', message: 'Why do turtles have shells?' },
  { emoji: '🌈', message: 'How many colors are in a rainbow?' }
]

const NUM_DISPLAY_MESSAGES = 4

const getRandomMessages = () => {
  const shuffled = [...allExampleMessages].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, NUM_DISPLAY_MESSAGES)
}

export function EmptyScreen({
  submitMessage
}: {
  submitMessage: (message: string) => void
}) {
  const [messages, setMessages] = useState<typeof allExampleMessages>([])

  useEffect(() => {
    setMessages(getRandomMessages())
  }, [])

  return (
    <div className="mt-5 min-h-[288px] md:mt-6 md:min-h-[168px]">
      <p className="mb-2 text-lg md:mb-3">Or pick one of these:</p>
      <div className="grid gap-2 md:grid-cols-2 md:gap-3">
        {messages.map(({ emoji, message }) => (
          <Button
            key={message}
            variant="outline"
            className="h-auto min-h-14 w-full justify-start gap-3 whitespace-normal rounded-xl px-4 py-3 text-left text-lg leading-6"
            onClick={() => submitMessage(message)}
          >
            <span aria-hidden="true" className="text-2xl leading-6">
              {emoji}
            </span>
            {message}
          </Button>
        ))}
      </div>
    </div>
  )
}
