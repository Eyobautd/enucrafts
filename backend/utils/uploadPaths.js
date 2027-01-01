import path from 'path'

const uploadRoot = process.env.UPLOAD_ROOT
  ? path.resolve(process.env.UPLOAD_ROOT)
  : path.resolve('uploads')

export function getUploadDirectory(type) {
  return path.join(uploadRoot, type)
}
