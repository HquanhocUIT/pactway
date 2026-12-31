export type Goal = {
  guests: number
  budget: number
  hour: number
  vegetarian: boolean
}
export type Tariff = {
  role: 'venue' | 'catering'
  standard: number
  basic: number
  capacity: number
  start: number
  end: number
  vegetarian: boolean
}
export type Request = { id: string; goal: Goal; tier: 'basic' | 'standard' } & (
  | { type: 'propose' | 'counter' }
  | { type: 'commit' | 'rollback'; price: number }
)
export type Reply = { id: string } & (
  | { type: 'accept'; price: number }
  | { type: 'reject'; reason: 'capacity' | 'schedule' | 'diet' }
  | { type: 'committed' | 'cancelled'; price: number }
)
export function validateRequest(m: unknown): Request
export function goal(g: unknown): Goal
export function tariff(t: unknown): Tariff
export function quote(
  t: Tariff,
  g: Goal,
  tier: Request['tier'],
): Omit<Reply, 'id'>
