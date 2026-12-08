import type { ReactNode } from 'react'
import type { StepIconName } from '../../types/catalog'

const paths: Record<StepIconName, ReactNode> = {
  camera: (
    <>
      <rect x="4.5" y="2.5" width="15" height="14" rx="2" />
      <circle cx="12" cy="9.5" r="3.6" />
      <circle cx="12" cy="9.5" r="1" fill="currentColor" stroke="none" />
      <path d="M12 16.5v3M7 21.5h10M8.5 19.5h7" />
    </>
  ),
  shield: <path d="M12 2.8 4.8 5.5v6.1c0 4.6 3 8.1 7.2 9.6 4.2-1.5 7.2-5 7.2-9.6V5.5L12 2.8Z" fill="#ededed" />,
  sensor: (
    <>
      <rect x="8.3" y="2.5" width="7.4" height="6" rx="1.4" />
      <path d="M10.6 5.5h.01M13.4 5.5h.01" strokeWidth="1.8" />
      <path d="M6.5 12.5c3.2 2 7.8 2 11 0M4 15.5c4.6 3 11.4 3 16 0M2 18.5c5.8 4 14.2 4 20 0" />
    </>
  ),
  grid: (
    <>
      {[
        [12, 3.5],
        [9.5, 7.5],
        [14.5, 7.5],
        [7, 11.5],
        [12, 11.5],
        [17, 11.5],
        [7, 15.5],
        [12, 15.5],
        [17, 15.5],
        [7, 19.5],
        [12, 19.5],
        [17, 19.5],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" />
      ))}
    </>
  ),
}

export function StepIcon({ name }: { name: StepIconName }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
