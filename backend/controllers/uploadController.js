export function uploadProductImages(req, res) {
  const urls = (req.files || []).map((file) =>
    `/uploads/products/${encodeURIComponent(file.filename)}`,
  )
  res.status(201).json({ success: true, data: { urls } })
}
