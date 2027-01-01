import React from 'react'
import Link from 'next/link'
import { FaTwitter } from 'react-icons/fa'
import { Button } from './ui/button'

const Footer: React.FC = () => {
  return (
    <footer className="mx-auto max-w-2xl px-4 pt-8 pb-24 text-center text-base text-muted-foreground">
      <p>
        For grown-ups: AI writes these answers, and it can make mistakes. Please
        check important facts together.
      </p>
      <p className="mt-2">
        Saved history and share links are disabled. Keep this tab open to
        continue your question.
      </p>
      <Button
        variant={'ghost'}
        size={'icon'}
        className="mt-2 h-11 w-11"
        asChild
      >
        <Link
          href="https://twitter.com/digitalrainhq"
          target="_blank"
          aria-label="Digital Rain on Twitter"
        >
          <FaTwitter size={18} />
        </Link>
      </Button>
    </footer>
  )
}

export default Footer
