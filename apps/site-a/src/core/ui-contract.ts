import type { Goal, Request, Tariff } from '@pactway/protocol'
export interface Peer {
  brand: string
  origin: string
  url: string
  rules: Tariff
}
export interface Offer {
  peer: Peer
  request: Request
  price: number
}
export interface Decision {
  goal: Goal
  offers: Offer[]
  total: number
  eligible: boolean
}
export interface EventRecord {
  at: string
  label: string
  payload: unknown
  ms: number
}
