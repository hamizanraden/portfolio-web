import { useCopy } from '../content/data'
// Local adaptation of shadcn/ui Dialog using the standalone Radix package.
import * as Primitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ReactNode, Ref } from 'react'

export function Dialog({
  title,
  children,
  onClose,
  overlayRef,
}: {
  overlayRef?: Ref<HTMLDivElement>
  title: string
  children: ReactNode
  onClose: () => void
}) {
  const { close } = useCopy()
  return (
    <Primitive.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Primitive.Portal>
        <Primitive.Overlay ref={overlayRef} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Primitive.Content
          className="dialog-panel fixed left-1/2 top-1/2 z-50 max-h-[85dvh] overflow-y-auto shadow-xl"
          aria-describedby={undefined}
        >
          <Primitive.Close id="close" aria-label={close}>
            <X />
          </Primitive.Close>
          <article>
            <Primitive.Title className="pr-10">{title}</Primitive.Title>
            {children}
          </article>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
