export const API = '/api'

const ADMIN_TOKEN_KEY = 'admin_token'
export const USER_TOKEN_KEY = 'user_token'

function requestWithToken<T>(path: string, tokenKey: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(tokenKey)
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return fetch(API + path, { ...options, headers }).then((res) => {
    if (!res.ok) {
      return res.text().then((text) => {
        throw new Error(text || res.statusText)
      })
    }
    if (res.status === 204) return undefined as T
    return res.json()
  })
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  return requestWithToken<T>(path, ADMIN_TOKEN_KEY, options)
}

/** API para la tienda (cliente): usa user_token. Para login/register no hace falta token. */
export const customerApi = {
  get: <T>(path: string) => requestWithToken<T>(path, USER_TOKEN_KEY),
  post: <T>(path: string, body?: unknown) =>
    requestWithToken<T>(path, USER_TOKEN_KEY, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body: unknown) =>
    requestWithToken<T>(path, USER_TOKEN_KEY, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path: string) => requestWithToken<void>(path, USER_TOKEN_KEY, { method: 'DELETE' }),
  /** Login/register sin token (público) */
  auth: {
    login: (email: string, password: string) =>
      fetch(API + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      }).then((res) => {
        if (!res.ok) return res.text().then((t) => { throw new Error(t || res.statusText) })
        return res.json()
      }) as Promise<{ token: string; user: User }>,
    register: (body: RegisterBody) =>
      fetch(API + '/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }).then((res) => {
        if (!res.ok) return res.text().then((t) => { throw new Error(t || res.statusText) })
        return res.json()
      }) as Promise<{ token: string; user: User }>,
    forgotPassword: (email: string) =>
      fetch(API + '/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      }).then((res) => {
        if (!res.ok) return res.text().then((t) => { throw new Error(t || res.statusText) })
        return res.json()
      }) as Promise<{ reset_token: string; message?: string }>,
    resetPassword: (token: string, newPassword: string) =>
      fetch(API + '/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword }),
      }).then((res) => {
        if (!res.ok) return res.text().then((t) => { throw new Error(t || res.statusText) })
        return res.json()
      }),
  },
}

export type RegisterBody = {
  email: string
  password: string
  name?: string
  last_name?: string
  date_of_birth?: string
  address?: string
  phone?: string
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path: string) => request<void>(path, { method: 'DELETE' }),
  /** Sube una imagen y devuelve la URL pública (ej. /uploads/xxx.jpg) */
  uploadImage: async (file: File): Promise<{ url: string }> => {
    const token = localStorage.getItem('admin_token')
    const form = new FormData()
    form.append('file', file)
    const headers: HeadersInit = {}
    if (token) headers['Authorization'] = `Bearer ${token}`
    const res = await fetch(API + '/admin/upload-image', {
      method: 'POST',
      body: form,
      headers,
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || res.statusText)
    }
    return res.json()
  },
}

export type Category = {
  id: number
  parent_id?: number | null
  name: string
  menu_name?: string
  slug: string
  description: string
  active: boolean
  meta_title?: string
  meta_description?: string
  description_extended?: string
  created_at: string
}

export type Tag = {
  id: number
  name: string
  slug: string
  created_at: string
}

export type Product = {
  id: number
  category_id: number
  category?: Category
  name: string
  slug: string
  description: string
  price: number
  discount_type: '' | 'fixed' | 'percentage'
  discount_value: number
  stock: number
  image_url: string
  images?: string[]
  active: boolean
  featured: boolean
  is_new: boolean
  tags?: Tag[]
  created_at: string
  updated_at: string
}

/** Lista de URLs de imágenes del producto (siempre array; primera = imagen principal) */
export function productImages(p: Product): string[] {
  if (p.images && p.images.length > 0) return p.images
  if (p.image_url) return [p.image_url]
  return []
}

/** Precio original y final (con descuento aplicado si corresponde) */
export function productPrice(p: Product): { original: number; final: number; hasDiscount: boolean } {
  const original = p.price
  if (!p.discount_type || p.discount_value <= 0) {
    return { original, final: original, hasDiscount: false }
  }
  if (p.discount_type === 'fixed') {
    const final = Math.max(0, original - p.discount_value)
    return { original, final, hasDiscount: final < original }
  }
  if (p.discount_type === 'percentage') {
    const final = Math.max(0, original * (1 - p.discount_value / 100))
    return { original, final, hasDiscount: p.discount_value > 0 && p.discount_value < 100 }
  }
  return { original, final: original, hasDiscount: false }
}

export type Banner = {
  id: number
  image_url: string
  link: string
  sort_order: number
}

export type Order = {
  id: number
  customer_email: string
  customer_name: string
  address: string
  phone: string
  status: string
  total: number
  discount_total?: number
  coupon_code?: string
  items?: OrderItem[]
  created_at: string
  updated_at: string
}

export type OrderItem = {
  id: number
  order_id: number
  product_id: number
  product_name?: string
  product_slug?: string
  quantity: number
  unit_price: number
  subtotal: number
}

export type User = {
  id: number
  email: string
  name: string
  last_name?: string
  role: string
  date_of_birth?: string
  address?: string
  phone?: string
  created_at: string
}

export type Coupon = {
  id: number
  code: string
  type: 'fixed' | 'percentage'
  value: number
  scope: 'cart' | 'product' | 'products' | 'categories'
  product_id?: number | null
  product_ids?: number[]
  category_ids?: number[]
  active: boolean
  stackable: boolean
  min_order_amount: number
  max_discount_amount: number
  max_uses: number
  usage_count: number
  valid_from: string
  valid_until: string
  created_at: string
  updated_at: string
}

export type DailySale = { date: string; total: number; count: number }
export type MonthlySale = { year_month: string; total: number; count: number }
export type MetricsResult = {
  total_revenue: number
  order_count: number
  daily_sales?: DailySale[]
  monthly_sales?: MonthlySale[]
}

/** Bloque de la home configurable desde el editor de diseño */
export type HomeBlock = {
  id: string
  type: 'banner' | 'product_carousel' | 'product_grid' | 'category_blocks'
  visible: boolean
  config: Record<string, unknown>
}
