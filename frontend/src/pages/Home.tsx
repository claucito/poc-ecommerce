import { useState, useEffect } from 'react'
import { api, type HomeBlock } from '../api/client'
import HomeBlockRenderer from '../components/home/HomeBlockRenderer'

export default function Home() {
  const [blocks, setBlocks] = useState<HomeBlock[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get<HomeBlock[]>('/design')
      .then((data) => setBlocks(Array.isArray(data) ? data : []))
      .catch(() => setBlocks([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-stone-500">
        Cargando...
      </div>
    )
  }

  const blockList = blocks ?? []
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {blockList.map((block) => (
        <HomeBlockRenderer key={block.id} block={block} />
      ))}
      {blockList.length === 0 && (
        <p className="py-12 text-center text-stone-500">No hay bloques configurados. Configurá el diseño desde el admin.</p>
      )}
    </div>
  )
}
