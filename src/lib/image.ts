const AVATAR_SIZE = 256

export async function resizeImage(file: File, size = AVATAR_SIZE): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.max(size / bitmap.width, size / bitmap.height)
  const width = bitmap.width * scale
  const height = bitmap.height * scale

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas indisponível')

  context.drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height)
  bitmap.close()

  return canvas.toDataURL('image/webp', 0.85)
}
