import { useState, useEffect, useRef } from 'react'
import { api, type HomeBlock } from '../../api/client'

const BLOCK_TYPES: { value: HomeBlock['type']; label: string }[] = [
  { value: 'banner', label: 'Banner principal' },
  { value: 'product_carousel', label: 'Carrusel de productos' },
  { value: 'product_grid', label: 'Galería por categoría' },
  { value: 'category_blocks', label: 'Bloques por categoría' },
]

const DEFAULT_CONFIG: Record<HomeBlock['type'], Record<string, unknown>> = {
  banner: { size: 'large' },
  product_carousel: { title: 'Productos', source: 'new', limit: 8 },
  product_grid: { title: 'Productos', category_slug: '', limit: 8, columns: 4 },
  category_blocks: { limit_categories: 6, products_per_category: 8 },
}

function genId() {
  return `block_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export default function DesignEditor() {
  const [blocks, setBlocks] = useState<HomeBlock[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<HomeBlock[]>('/admin/design').then((data) => setBlocks(Array.isArray(data) ? data : [])).catch(() => setBlocks([])).finally(() => setLoading(false))
  }, [])

  const addBlock = (type: HomeBlock['type']) => {
    setBlocks((prev) => [
      ...prev,
      { id: genId(), type, visible: true, config: { ...DEFAULT_CONFIG[type] } },
    ])
  }

  const removeBlock = (id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id))
    if (editingId === id) setEditingId(null)
  }

  const blockList = blocks ?? []
  const moveBlock = (index: number, dir: number) => {
    const next = index + dir
    if (next < 0 || next >= blockList.length) return
    setBlocks((prev) => {
      const copy = [...prev]
      ;[copy[index], copy[next]] = [copy[next], copy[index]]
      return copy
    })
  }

  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null)
  const dragGhostRef = useRef<HTMLDivElement | null>(null)
  const lastHoverToIndexRef = useRef<number | null>(null)

  const reorderBlocks = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return
    setBlocks((prev) => {
      const copy = [...prev]
      const [removed] = copy.splice(fromIndex, 1)
      copy.splice(toIndex, 0, removed)
      return copy
    })
  }

  const handleDragStart = (e: React.DragEvent, id: string, index: number) => {
    lastHoverToIndexRef.current = null
    const block = blocks[index]
    const label = BLOCK_TYPES.find((t) => t.value === block.type)?.label ?? block.type
    e.dataTransfer.setData('text/plain', String(index))
    e.dataTransfer.effectAllowed = 'move'
    setDraggedId(id)

    // Imagen de arrastre visible: nodo fantasma con el nombre del bloque
    let ghost = dragGhostRef.current
    if (!ghost) {
      ghost = document.createElement('div')
      ghost.setAttribute('data-drag-ghost', 'true')
      document.body.appendChild(ghost)
      dragGhostRef.current = ghost
    }
    ghost.textContent = label
    ghost.className =
      'pointer-events-none fixed left-0 top-0 z-[9999] max-w-[280px] rounded-lg border-2 border-amber-400 bg-amber-50 px-4 py-3 text-sm font-medium text-stone-800 shadow-lg'
    ghost.style.left = '-9999px'
    ghost.style.top = '0'
    e.dataTransfer.setDragImage(ghost, 20, 16)
    // Limpiar el fantasma después de que el navegador haya capturado la imagen
    requestAnimationFrame(() => {
      ghost!.style.left = '-9999px'
    })
  }

  const handleDragOver = (e: React.DragEvent, overBlockId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (draggedId === null || draggedId === overBlockId) return
    const fromIndex = blockList.findIndex((b) => b.id === draggedId)
    const toIndex = blockList.findIndex((b) => b.id === overBlockId)
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return
    if (lastHoverToIndexRef.current === toIndex) return
    lastHoverToIndexRef.current = toIndex
    setDropTargetIndex(toIndex)
    reorderBlocks(fromIndex, toIndex)
  }

  const handleDragLeave = () => {
    setDropTargetIndex(null)
  }

  const handleDragEnd = () => {
    lastHoverToIndexRef.current = null
    setDraggedId(null)
    setDropTargetIndex(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDropTargetIndex(null)
    setDraggedId(null)
    // El orden ya se actualizó en vivo durante dragOver
  }

  const updateBlock = (id: string, patch: Partial<HomeBlock>) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    )
  }

  const save = async () => {
    setSaving(true)
    try {
      await api.put('/admin/design', blocks)
      setEditingId(null)
    } catch {
      // error
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="text-stone-500">Cargando diseño...</div>

  const editingBlock = blockList.find((b) => b.id === editingId)

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-800">Editor de diseño</h1>
        <div className="flex gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm text-stone-600 hover:bg-stone-50"
          >
            Ver tienda
          </a>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-white hover:bg-amber-600 disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
      <p className="mt-1 text-sm text-stone-500">
        Arrastrá los bloques (⋮⋮) o usá las flechas para reordenar; editá su configuración y guardá. Los cambios se ven en la home de la tienda.
      </p>

      <div className="mt-8 flex gap-6">
        {/* Lista de bloques (izquierda) */}
        <div className="w-80 shrink-0">
          <h2 className="text-sm font-semibold uppercase text-stone-500">Bloques</h2>
          <ul className="mt-2 space-y-1">
            {blockList.map((b, i) => (
              <li
                key={b.id}
                onDragOver={(e) => handleDragOver(e, b.id)}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex items-center gap-2 rounded-lg border p-3 transition-colors ${
                  editingId === b.id ? 'border-amber-500 bg-amber-50' : 'border-stone-200 bg-white'
                } ${draggedId === b.id ? 'opacity-50' : ''} ${
                  dropTargetIndex === i && draggedId !== b.id ? 'border-amber-400 border-dashed bg-amber-50/50' : ''
                }`}
              >
                <span
                  draggable
                  onDragStart={(e) => handleDragStart(e, b.id, i)}
                  onDragEnd={handleDragEnd}
                  className="cursor-grab shrink-0 select-none text-stone-400 active:cursor-grabbing"
                  title="Arrastrar para reordenar"
                  role="button"
                  aria-label="Arrastrar para reordenar"
                >
                  ⋮⋮
                </span>
                <span className="w-5 shrink-0 text-xs text-stone-400">{i + 1}</span>
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === b.id ? null : b.id)}
                  className="flex-1 text-left text-sm font-medium text-stone-800"
                >
                  {BLOCK_TYPES.find((t) => t.value === b.type)?.label ?? b.type}
                </button>
                <input
                  type="checkbox"
                  checked={b.visible}
                  onChange={(e) => updateBlock(b.id, { visible: e.target.checked })}
                  title="Visible"
                  className="h-4 w-4 rounded border-stone-300 text-amber-600"
                />
                <div className="flex gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveBlock(i, -1)}
                    disabled={i === 0}
                    className="rounded p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-30"
                    title="Subir"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(i, 1)}
                    disabled={i === blockList.length - 1}
                    className="rounded p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-30"
                    title="Bajar"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(b.id)}
                    className="rounded p-1 text-red-500 hover:bg-red-50"
                    title="Eliminar"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <label className="block text-xs font-medium text-stone-500">Agregar componente</label>
            <select
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              value=""
              onChange={(e) => {
                const v = e.target.value as HomeBlock['type']
                if (v) addBlock(v)
                e.target.value = ''
              }}
            >
              <option value="">Elegir tipo...</option>
              {BLOCK_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Editor del bloque seleccionado (derecha) */}
        <div className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white p-6">
          {editingBlock ? (
            <>
              <h2 className="font-semibold text-stone-800">
                {BLOCK_TYPES.find((t) => t.value === editingBlock.type)?.label}
              </h2>
              <div className="mt-4 space-y-4">
                {editingBlock.type === 'banner' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-stone-700">Tamaño</label>
                      <select
                        value={String(editingBlock.config?.size ?? 'large')}
                        onChange={(e) =>
                          updateBlock(editingBlock.id, {
                            config: { ...editingBlock.config, size: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                      >
                        <option value="large">Grande</option>
                        <option value="small">Pequeño</option>
                      </select>
                    </div>
                  </>
                )}
                {(editingBlock.type === 'product_carousel' || editingBlock.type === 'product_grid') && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-stone-700">Título</label>
                      <input
                        type="text"
                        value={String(editingBlock.config?.title ?? '')}
                        onChange={(e) =>
                          updateBlock(editingBlock.id, {
                            config: { ...editingBlock.config, title: e.target.value },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                      />
                    </div>
                    {editingBlock.type === 'product_carousel' && (
                      <div>
                        <label className="block text-sm font-medium text-stone-700">Origen</label>
                        <select
                          value={String(editingBlock.config?.source ?? 'new')}
                          onChange={(e) =>
                            updateBlock(editingBlock.id, {
                              config: { ...editingBlock.config, source: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                        >
                          <option value="new">Novedades</option>
                          <option value="featured">Destacados</option>
                        </select>
                      </div>
                    )}
                    {editingBlock.type === 'product_grid' && (
                      <div>
                        <label className="block text-sm font-medium text-stone-700">Slug de categoría</label>
                        <input
                          type="text"
                          value={String(editingBlock.config?.category_slug ?? '')}
                          onChange={(e) =>
                            updateBlock(editingBlock.id, {
                              config: { ...editingBlock.config, category_slug: e.target.value },
                            })
                          }
                          placeholder="ej. electronica"
                          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-stone-700">Cantidad</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={Number(editingBlock.config?.limit ?? 8)}
                        onChange={(e) =>
                          updateBlock(editingBlock.id, {
                            config: { ...editingBlock.config, limit: parseInt(e.target.value, 10) || 8 },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                      />
                    </div>
                    {editingBlock.type === 'product_grid' && (
                      <div>
                        <label className="block text-sm font-medium text-stone-700">Columnas</label>
                        <select
                          value={Number(editingBlock.config?.columns ?? 4)}
                          onChange={(e) =>
                            updateBlock(editingBlock.id, {
                              config: { ...editingBlock.config, columns: parseInt(e.target.value, 10) },
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                        >
                          <option value={2}>2</option>
                          <option value={4}>4</option>
                        </select>
                      </div>
                    )}
                  </>
                )}
                {editingBlock.type === 'category_blocks' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-stone-700">Cantidad de categorías</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={Number(editingBlock.config?.limit_categories ?? 6)}
                        onChange={(e) =>
                          updateBlock(editingBlock.id, {
                            config: { ...editingBlock.config, limit_categories: parseInt(e.target.value, 10) || 6 },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700">Productos por categoría</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={Number(editingBlock.config?.products_per_category ?? 8)}
                        onChange={(e) =>
                          updateBlock(editingBlock.id, {
                            config: { ...editingBlock.config, products_per_category: parseInt(e.target.value, 10) || 8 },
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2"
                      />
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <p className="text-stone-500">Seleccioná un bloque de la lista para editarlo.</p>
          )}
        </div>
      </div>
    </div>
  )
}
