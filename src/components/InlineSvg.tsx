import { cn } from '@/lib/utils'

function toCurrentColor(svg: string): string {
  const normalized = svg
    .replace(/fill="#0098EA"/g, 'fill="currentColor"')
    .replace(/fill="#696969"/g, 'fill="currentColor"')
    .replace(/fill="#ffffff"/g, 'fill="currentColor"')
    .replace(/fill="#FFFFFF"/g, 'fill="currentColor"')

  return normalized.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => {
    const cleaned = attrs.replace(/\s(width|height)="[^"]*"/g, '')
    return `<svg${cleaned} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block">`
  })
}

export default function InlineSvg(props: { svg: string; className?: string }) {
  return (
    <span
      className={cn('inline-flex items-center justify-center', props.className)}
      dangerouslySetInnerHTML={{ __html: toCurrentColor(props.svg) }}
    />
  )
}
