// Smaller guide photos and poster proofs. Keep print artwork untouched.
import sharp from 'sharp'
import parks from '../data/sources.json' with { type: 'json' }
const root = 'public/img/'
for (const { id, pics } of parks) {
  await sharp(root + id + '.webp')
    .resize(295)
    .webp({ quality: 78 })
    .toFile(root + id + '-proof.webp')
  for (const { key } of pics)
    await sharp(root + key + '-1920.webp')
      .resize(1152, null, { withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(root + key + '-1152.webp')
}
