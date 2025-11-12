export function mapRowsToProducts(headers, rows) {
  const hdr = (headers || []).map(h => (h || '').toString().trim())

  return (rows || []).map((row, idx) => {
    const mapped = hdr.reduce((acc, key, i) => {
      acc[key] = row[i] ?? ''
      return acc
    }, {})

    const id = mapped.product_id || mapped.productId || mapped.id || `sheet-${idx}`
    const name = mapped.name || mapped.title || ''
    const price = Number(mapped.price || 0)
    const images = mapped.image_url ? [mapped.image_url] : (mapped.image ? [mapped.image] : [])
    const category = mapped.category || mapped.ageGroup || ''
    const sizes = mapped.sizes ? String(mapped.sizes).split(',').map(s => s.trim()) : []
    const description = mapped.description || ''
    const stock = Number(mapped.stock ?? 100)
    const discountPercent = Number((mapped.discountPercent ?? mapped.discount) || 0)

    return {
      id,
      name,
      price,
      images,
      category,
      sizes,
      description,
      stock,
      discountPercent
    }
  })
}
