import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string

export const supabase = createClient(url, key)

export const CATEGORIES = ['moda', 'belleza', 'experiencias', 'skincare'] as const
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_LABEL: Record<Category, string> = {
  moda: '👗 Moda',
  belleza: '💄 Belleza',
  experiencias: '✨ Experiencias',
  skincare: '🧴 Skincare',
}

export type Profile = { id: string; name: string }

export type Item = {
  id: string
  owner_id: string
  title: string
  store: string
  price: number
  currency: string
  size: string
  reference: string
  url: string
  image_url: string | null
  category: Category
}

export type Reservation = { item_id: string; buyer_id: string }
