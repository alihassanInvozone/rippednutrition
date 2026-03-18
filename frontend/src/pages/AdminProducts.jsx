import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { products } from '../api/client'

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [list, setList] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null) // 'new' or product id
  const [newBrandName, setNewBrandName] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')
  const [form, setForm] = useState({
    name: '',
    short_description: '',
    description: '',
    category: '',
    brand: '',
    is_active: true,
    image: null,
    percentage_off: 0,
  })
  const [variants, setVariants] = useState([]) // { id?, name, sku, price, stock } for form
  const [error, setError] = useState('')

  const toArray = (data) => (Array.isArray(data) ? data : (data?.results ?? []))

  const load = () => {
    setLoading(true)
    Promise.all([
      products.adminList().then((r) => r.data),
      products.categories().then((r) => r.data),
      products.brands().then((r) => r.data),
    ])
      .then(([productsList, cats, bds]) => {
        setList(toArray(productsList))
        setCategories(toArray(cats))
        setBrands(toArray(bds))
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false))
  }

  useEffect(() => load(), [])

  // Open product for editing when navigating with ?edit=productId (e.g. from Inventory)
  useEffect(() => {
    const editId = searchParams.get('edit')
    if (!editId || list.length === 0) return
    const id = Number(editId)
    if (Number.isNaN(id)) return
    const product = list.find((p) => p.id === id)
    if (product) {
      openEdit(product)
      setSearchParams({}, { replace: true }) // clear ?edit= from URL
    }
  }, [list, searchParams])

  const openNew = () => {
    setEditingId('new')
    setForm({ name: '', short_description: '', description: '', category: '', brand: '', is_active: true, image: null, percentage_off: 0 })
    setVariants([{ name: '', sku: '', price: '', stock: 0 }])
    setError('')
  }

  const openEdit = (p) => {
    setEditingId(p.id)
    setForm({
      name: p.name,
      short_description: p.short_description || '',
      description: p.description || '',
      category: p.category?.id || '',
      brand: p.brand?.id || '',
      is_active: p.is_active !== false,
      image: null,
      percentage_off: p.percentage_off ?? 0,
    })
    const rawVariants = Array.isArray(p.variants) ? p.variants : (p.variants?.results ?? [])
    const vList = rawVariants.filter((v) => v != null).map((v) => ({
      id: v.id,
      name: v.name ?? '',
      price: String(v.price ?? ''),
      stock: v.stock ?? 0,
    }))
    setVariants(vList.length ? vList : [{ name: '', price: '', stock: 0 }])
    setError('')
  }

  const addVariantRow = () => setVariants((v) => [...v, { name: '', price: '', stock: 0 }])

  const removeVariantRow = (index) => {
    setVariants((v) => {
      const next = v.filter((_, i) => i !== index)
      return next.length ? next : [{ name: '', price: '', stock: 0 }]
    })
  }

  const updateVariant = (index, field, value) => {
    setVariants((v) => v.map((row, i) => (i === index ? { ...row, [field]: value } : row)))
  }

  const addBrand = () => {
    if (!newBrandName.trim()) return
    products
      .createBrand({ name: newBrandName.trim() })
      .then(({ data }) => {
        setBrands((b) => [...b, data])
        setForm((f) => ({ ...f, brand: data.id }))
        setNewBrandName('')
      })
      .catch(() => setError('Failed to add brand'))
  }

  const addCategory = () => {
    if (!newCategoryName.trim()) return
    products
      .createCategory({ name: newCategoryName.trim() })
      .then(({ data }) => {
        setCategories((c) => [...c, data])
        setForm((f) => ({ ...f, category: data.id }))
        setNewCategoryName('')
      })
      .catch(() => setError('Failed to add category'))
  }

  const buildFormData = () => {
    const fd = new FormData()
    fd.append('name', form.name)
    fd.append('short_description', form.short_description)
    fd.append('description', form.description)
    if (form.category) fd.append('category', form.category)
    if (form.brand) fd.append('brand', form.brand)
    fd.append('is_active', form.is_active ? 'true' : 'false')
    fd.append('percentage_off', String(Number(form.percentage_off) || 0))
    if (form.image && form.image instanceof File) fd.append('image', form.image)
    return fd
  }

  const saveProduct = () => {
    if (!form.name.trim()) {
      setError('Name is required')
      return
    }
    if (!form.category) {
      setError('Category is required')
      return
    }
    const validVariants = variants.filter((v) => v.name && String(v.price).trim() !== '' && Number(v.price) >= 0)
    if (validVariants.length === 0) {
      setError('Add at least one variant with Name and Price so the product appears in Inventory.')
      return
    }
    setSaving(true)
    setError('')
    const isNew = editingId === 'new'
    const promise = isNew
      ? products.adminCreate(buildFormData())
      : products.adminUpdate(editingId, buildFormData())
    promise
      .then(({ data: product }) => {
        setList((prev) => (isNew ? [...prev, product] : prev.map((p) => (p.id === product.id ? { ...p, ...product } : p))))
        const existingIds = validVariants.map((v) => v.id).filter(Boolean)
        const currentIds = (product.variants || []).map((v) => v.id)
        const toDelete = currentIds.filter((id) => !existingIds.includes(id))
        Promise.all([
          ...toDelete.map((id) => products.deleteVariant(id)),
          ...validVariants.map((v) => {
            const payload = {
              product: product.id,
              name: v.name,
              price: Number(v.price),
              stock: Number(v.stock) || 0,
              is_default: validVariants.indexOf(v) === 0,
            }
            if (v.id) return products.updateVariant(v.id, payload).then(() => ({}))
            return products.createVariant(payload).then(() => ({}))
          }),
        ])
          .then(() => load())
          .then(() => {
            setEditingId(null)
            setSaving(false)
          })
          .catch((err) => {
            setError(err.response?.data?.detail || err.response?.data?.name?.[0] || 'Failed to save variants. Try again.')
            setSaving(false)
          })
      })
      .catch((err) => {
        setError(err.response?.data?.detail || err.response?.data || 'Failed to save')
        setSaving(false)
      })
  }

  const deleteProduct = (id) => {
    if (!window.confirm('Delete this product and its variants?')) return
    products
      .adminDelete(id)
      .then(() => load())
      .catch(() => setError('Failed to delete'))
  }

  const getImageUrl = (p) => {
    if (p.image_url) return p.image_url
    if (p.image && typeof p.image === 'string' && p.image.startsWith('http')) return p.image
    return null
  }

  if (loading && list.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-slate-100">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-white">Manage Products</h1>
          <button type="button" onClick={openNew} className="btn-primary py-2 px-4 text-sm">
            Add product
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-900/50 border border-red-700 text-red-200 text-sm">
            {error}
          </div>
        )}

        {editingId && (
          <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-6 mb-8">
            <h2 className="text-lg font-bold text-white mb-4">{editingId === 'new' ? 'New product' : 'Edit product'}</h2>
            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="input w-full"
                  placeholder="Product name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Short description</label>
                <input
                  type="text"
                  value={form.short_description}
                  onChange={(e) => setForm((f) => ({ ...f, short_description: e.target.value }))}
                  className="input w-full"
                  placeholder="Brief tagline"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="input w-full min-h-[100px]"
                  placeholder="Full description"
                />
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="input w-full"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="New category name"
                      className="input flex-1 py-1.5 text-sm"
                    />
                    <button type="button" onClick={addCategory} className="btn-secondary py-1.5 px-3 text-sm">Add</button>
                  </div>
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Brand</label>
                  <select
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    className="input w-full"
                  >
                    <option value="">No brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={newBrandName}
                      onChange={(e) => setNewBrandName(e.target.value)}
                      placeholder="New brand name"
                      className="input flex-1 py-1.5 text-sm"
                    />
                    <button type="button" onClick={addBrand} className="btn-secondary py-1.5 px-3 text-sm">Add</button>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.files?.[0] || null }))}
                  className="input w-full"
                />
                {editingId !== 'new' && list.find((p) => p.id === editingId) && getImageUrl(list.find((p) => p.id === editingId)) && (
                  <p className="text-xs text-slate-500 mt-1">Current image shown on product page. Upload a new file to replace.</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                  className="rounded border-slate-600"
                />
                <label htmlFor="is_active" className="text-sm text-slate-300">Active (visible in shop)</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Percentage off (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.percentage_off}
                  onChange={(e) => setForm((f) => ({ ...f, percentage_off: e.target.value }))}
                  className="input w-24"
                  placeholder="0"
                />
                <p className="text-xs text-slate-500 mt-1">Shows a discount sticker (e.g. 15% OFF) on the product in the store.</p>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-slate-300">Variants (name, price, stock)</label>
                <button type="button" onClick={addVariantRow} className="text-red-500 hover:text-red-400 text-sm">+ Add variant</button>
              </div>
              <div className="space-y-2">
                {variants.map((row, index) => (
                  <div key={index} className="flex flex-wrap gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Name"
                      value={row.name}
                      onChange={(e) => updateVariant(index, 'name', e.target.value)}
                      className="input w-32 py-1.5 text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      value={row.price}
                      onChange={(e) => updateVariant(index, 'price', e.target.value)}
                      className="input w-24 py-1.5 text-sm"
                      min="0"
                      step="0.01"
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={row.stock}
                      onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                      className="input w-20 py-1.5 text-sm"
                      min="0"
                    />
                    <button type="button" onClick={() => removeVariantRow(index)} className="text-slate-400 hover:text-red-500 text-sm">Remove</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button type="button" onClick={saveProduct} disabled={saving} className="btn-primary py-2 px-4">
                {saving ? 'Saving…' : 'Save product'}
              </button>
              <button type="button" onClick={() => setEditingId(null)} className="btn-secondary py-2 px-4">
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-700 bg-slate-900/80 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800/80 text-left">
                <th className="p-3 font-semibold text-slate-300 w-16">Image</th>
                <th className="p-3 font-semibold text-slate-300">Name</th>
                <th className="p-3 font-semibold text-slate-300">Category</th>
                <th className="p-3 font-semibold text-slate-300">Brand</th>
                <th className="p-3 font-semibold text-slate-300">Status</th>
                <th className="p-3 font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-t border-slate-700/80">
                  <td className="p-3">
                    {getImageUrl(p) ? (
                      <img src={getImageUrl(p)} alt="" className="w-12 h-12 object-cover rounded" />
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="p-3 font-medium text-white">{p.name}</td>
                  <td className="p-3 text-slate-300">{p.category?.name || '—'}</td>
                  <td className="p-3 text-slate-300">{p.brand?.name || '—'}</td>
                  <td className="p-3">
                    <span className={p.is_active ? 'text-green-400' : 'text-amber-400'}>{p.is_active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="p-3 flex gap-2">
                    <button type="button" onClick={() => openEdit(p)} className="text-red-400 hover:text-red-300 text-sm">Edit</button>
                    <button type="button" onClick={() => deleteProduct(p.id)} className="text-slate-400 hover:text-red-500 text-sm">Delete</button>
                    <Link to={`/product/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-red-500 text-sm">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <p className="p-8 text-slate-500 text-center">No products yet. Click “Add product” to create one.</p>
          )}
        </div>
      </div>
    </div>
  )
}
