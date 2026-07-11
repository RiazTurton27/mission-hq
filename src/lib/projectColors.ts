import type { ProjectColor } from '../types'

export const PROJECT_COLOR_HEX: Record<ProjectColor, string> = {
  cyan: '#22D3EE',
  pink: '#F472B6',
  teal: '#2DD4BF',
  fuchsia: '#E879F9',
  lime: '#84CC16',
  periwinkle: '#A5B4FC',
}

export const PROJECT_COLOR_CLASSES: Record<ProjectColor, { text: string; bg: string; border: string; dot: string }> = {
  cyan: { text: 'text-project-cyan', bg: 'bg-project-cyan/15', border: 'border-project-cyan/40', dot: 'bg-project-cyan' },
  pink: { text: 'text-project-pink', bg: 'bg-project-pink/15', border: 'border-project-pink/40', dot: 'bg-project-pink' },
  teal: { text: 'text-project-teal', bg: 'bg-project-teal/15', border: 'border-project-teal/40', dot: 'bg-project-teal' },
  fuchsia: { text: 'text-project-fuchsia', bg: 'bg-project-fuchsia/15', border: 'border-project-fuchsia/40', dot: 'bg-project-fuchsia' },
  lime: { text: 'text-project-lime', bg: 'bg-project-lime/15', border: 'border-project-lime/40', dot: 'bg-project-lime' },
  periwinkle: {
    text: 'text-project-periwinkle',
    bg: 'bg-project-periwinkle/15',
    border: 'border-project-periwinkle/40',
    dot: 'bg-project-periwinkle',
  },
}
