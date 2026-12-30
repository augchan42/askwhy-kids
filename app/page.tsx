import { Chat } from '@/components/chat'
import { generateId } from 'ai'
import { AI } from './actions'
import Image from 'next/image'
import GoogleAnalytics from '@/components/GoogleAnalytics'


export const maxDuration = 60

// export default function Page() {
//   const id = generateId()
//   return (
//     <AI initialAIState={{ chatId: id, messages: [] }}>
//       <Chat id={id} />
//     </AI>
//   )
// }

export default function Page() {
  const id = generateId()
  return (
    // <main className="flex min-h-screen flex-col items-center p-24">
    <>
      <GoogleAnalytics />
      <AI initialAIState={{ chatId: id, messages: [] }}>
        <div className="mx-auto max-w-3xl sm:px-12 sm:pt-6">
          <Image
            src="/images/askwhy-kid2.jpg"
            alt=""
            width={800}
            height={448}
            priority
            className="h-40 w-full object-cover object-top sm:h-[280px] sm:rounded-xl"
          />
        </div>
        <Chat />
      </AI>
    </>
    // </main>
  )
}
