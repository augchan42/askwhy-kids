import React from 'react'
import { ModeToggle } from './mode-toggle'
import { IconLogo } from './ui/icons'
import { cn } from '@/lib/utils'
import HistoryContainer from './history-container'

export const Header: React.FC = async () => {
  return (
    <header className="fixed top-0 w-full h-14 px-4 flex justify-between items-center z-10 bg-background border-b">
      <div>
        <a
          href="/"
          aria-label="askwhy.kids home"
          className="flex h-11 items-center gap-2 text-xl font-bold"
        >
          <IconLogo className={cn('w-7 h-7')} />
          askwhy.kids
        </a>
      </div>
      <div className="flex gap-0.5">
        <ModeToggle />
        <HistoryContainer location="header" />
      </div>
    </header>
  )
}

export default Header
