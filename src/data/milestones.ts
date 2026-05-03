export interface Milestone {
  stars: number
  cashValue: number
  label: string
}

export const MILESTONES: Milestone[] = [
  { stars: 50, cashValue: 1.0, label: '$1.00' },
  { stars: 100, cashValue: 2.5, label: '$2.50' },
  { stars: 250, cashValue: 7.0, label: '$7.00' },
]
