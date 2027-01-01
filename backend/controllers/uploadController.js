export function uploadProductImages(req, res) {
  const urls = (req.files || []).map((file) =>
    `/uploads/products/${encodeURIComponent(file.filename)}`,
  )
  res.status(201).json({ success: true, data: { urls } })
}

export function uploadCategoryImage(req, res) {
  if (!req.file) return res.status(400).json({ success: false, message: 'Category image is required' })
  res.status(201).json({
    success: true,
    data: { url: `/uploads/categories/${encodeURIComponent(req.file.filename)}` },
  })
}
