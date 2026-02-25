'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Upload, Camera } from 'lucide-react'
import { createItem } from '@/app/actions/items'

const CATEGORIES = [
  'Tops',
  'Bottoms',
  'Footwear',
  'Outerwear',
  'Underwear',
  'Accessories',
  'Toiletries',
]

type Props = {
  collectionId: string
  /** When provided, renders as a pure modal (no trigger button). Parent controls visibility. */
  onClose?: () => void
}

export default function AddItemModal({ collectionId, onClose }: Props) {
  const isControlled = !!onClose
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState(CATEGORIES[0])
  const [quantity, setQuantity] = useState(1)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  function handleClose() {
    if (isControlled) {
      onClose!()
    } else {
      setOpen(false)
    }
    setCategory(CATEGORIES[0])
    setQuantity(1)
    setPreview(null)
    setError(null)
    formRef.current?.reset()
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    formData.set('category', category)
    formData.set('quantity', String(quantity))
    formData.set('collection_id', collectionId)

    startTransition(async () => {
      const result = await createItem(formData)
      if (result?.error) {
        setError(result.error)
      } else {
        handleClose()
        router.refresh()
      }
    })
  }

  const isOpen = isControlled || open

  return (
    <>
      {!isControlled && (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 text-sm font-medium bg-zinc-900 text-white px-3 py-1.5 rounded-lg hover:bg-zinc-700 transition"
        >
          <Plus size={15} />
          Add item
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-zinc-900">Add item</h2>
              <button
                onClick={handleClose}
                className="text-zinc-400 hover:text-zinc-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
              {/* Category */}
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition ${
                        category === cat
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block" htmlFor="item-name">
                  Name <span className="text-zinc-400">(optional)</span>
                </label>
                <input
                  id="item-name"
                  name="name"
                  type="text"
                  placeholder="e.g. White linen shirt"
                  className="w-full text-sm border border-zinc-200 rounded-lg px-3 py-2 outline-none focus:border-zinc-400 transition placeholder:text-zinc-300"
                />
              </div>

              {/* Quantity */}
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Quantity</label>
                <div className="inline-flex items-center gap-3 border border-zinc-200 rounded-lg px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="text-zinc-500 hover:text-zinc-900 w-5 h-5 flex items-center justify-center text-base leading-none transition"
                  >
                    −
                  </button>
                  <span className="text-sm font-medium text-zinc-900 w-4 text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="text-zinc-500 hover:text-zinc-900 w-5 h-5 flex items-center justify-center text-base leading-none transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Photo upload */}
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
                  Photo <span className="text-zinc-400">(optional)</span>
                </label>

                {/* Gallery input */}
                <input
                  ref={fileInputRef}
                  name="image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                {/* Camera input — opens camera directly on mobile */}
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleImageChange}
                />

                {preview ? (
                  <div className="relative w-24 h-24">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-24 h-24 rounded-xl object-cover border border-zinc-200"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreview(null)
                        if (fileInputRef.current) fileInputRef.current.value = ''
                        if (cameraInputRef.current) cameraInputRef.current.value = ''
                      }}
                      className="absolute -top-1.5 -right-1.5 bg-white border border-zinc-200 rounded-full p-0.5 text-zinc-500 hover:text-zinc-900 transition"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-xl px-4 py-3 hover:border-zinc-400 hover:text-zinc-700 transition"
                    >
                      <Upload size={15} />
                      Gallery
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex items-center gap-2 text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-xl px-4 py-3 hover:border-zinc-400 hover:text-zinc-700 transition"
                    >
                      <Camera size={15} />
                      Camera
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <p className="text-xs text-red-500">{error}</p>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-sm text-zinc-500 hover:text-zinc-900 px-4 py-2 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="text-sm font-medium bg-zinc-900 text-white px-4 py-2 rounded-lg hover:bg-zinc-700 transition disabled:opacity-50"
                >
                  {isPending ? 'Adding…' : 'Add item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
