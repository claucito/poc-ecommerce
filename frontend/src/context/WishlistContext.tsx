import { createContext, useContext, useCallback, useState, useEffect, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { customerApi } from '../api/client'

type WishlistContextValue = {
  wishlistCount: number
  productIds: Set<number>
  isInWishlist: (productId: number) => boolean
  addToWishlist: (productId: number) => Promise<void>
  removeFromWishlist: (productId: number) => Promise<void>
  refreshWishlist: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [productIds, setProductIds] = useState<Set<number>>(new Set())

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setProductIds(new Set())
      return
    }
    try {
      const list = await customerApi.get<{ id: number }[]>('/customer/wishlist')
      const ids = Array.isArray(list) ? list.map((p) => p.id) : []
      setProductIds(new Set(ids))
    } catch {
      setProductIds(new Set())
    }
  }, [user])

  useEffect(() => {
    refreshWishlist()
  }, [refreshWishlist])

  const isInWishlist = useCallback(
    (productId: number) => productIds.has(productId),
    [productIds]
  )

  const addToWishlist = useCallback(
    async (productId: number) => {
      if (!user) return
      try {
        await customerApi.post('/customer/wishlist', { product_id: productId })
        setProductIds((prev) => new Set(prev).add(productId))
      } catch {
        // ignore
      }
    },
    [user]
  )

  const removeFromWishlist = useCallback(
    async (productId: number) => {
      if (!user) return
      try {
        await customerApi.delete(`/customer/wishlist/${productId}`)
        setProductIds((prev) => {
          const next = new Set(prev)
          next.delete(productId)
          return next
        })
      } catch {
        // ignore
      }
    },
    [user]
  )

  const value: WishlistContextValue = {
    wishlistCount: productIds.size,
    productIds,
    isInWishlist,
    addToWishlist,
    removeFromWishlist,
    refreshWishlist,
  }

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
