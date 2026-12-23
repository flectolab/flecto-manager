import { useState } from 'react'

interface PathCellProps {
  value: string
  // maxWidth caps the cell; without it the cell takes the room its table can give.
  maxWidth?: string
  className?: string
}

// Smallest width a path may be truncated to, and the widest one it may claim when
// its table shares the room: a single huge URL must not starve the other columns.
const MIN_WIDTH = '20rem'
const MAX_CLAIMED_WIDTH = '48rem'

/**
 * Path with a copy button, truncated only when its column has no room left.
 *
 * An auto layout table sizes a column between the smallest and the ideal width of
 * its content. The font being monospace, both derive from the length of the path:
 * the smallest is set as min-width, the ideal by an invisible spacer. The visible
 * row claims nothing (w-0) and fills whatever the column ends up with (min-w-full).
 */
export function PathCell({ value, maxWidth, className = '' }: PathCellProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  if (!value) {
    return <span className="text-slate-400 dark:text-slate-500">-</span>
  }

  // The path, then the copy button and its gap.
  const fullWidth = `calc(${value.length}ch + 2.1rem)`

  return (
    <div
      className={`font-mono text-sm ${maxWidth ?? 'grow'}`}
      style={maxWidth ? undefined : { minWidth: `min(${fullWidth}, ${MIN_WIDTH})`, maxWidth: fullWidth }}
    >
      {!maxWidth && (
        <div aria-hidden="true" className="grid grid-cols-[minmax(0,1fr)] h-0 overflow-hidden">
          <div style={{ width: `min(${fullWidth}, ${MAX_CLAIMED_WIDTH})` }} />
        </div>
      )}
      <div className={`flex items-center gap-2 ${maxWidth ? '' : 'w-0 min-w-full'}`}>
        <button
          onClick={handleCopy}
          className="flex-shrink-0 p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          title={copied ? 'Copied!' : 'Copy to clipboard'}
        >
          {copied ? (
            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          )}
        </button>
        <span
          className={`truncate min-w-0 cursor-help ${className}`}
          title={value}
        >
          {value}
        </span>
      </div>
    </div>
  )
}