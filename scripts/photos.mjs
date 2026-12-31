import sharp from 'sharp'
import parks from '../data/sources.json' with { type: 'json' }
for (const { pics } of parks)
  for (const { key } of pics) {
    const photo = sharp(process.argv[2] + '/' + key).rotate()
    for (const size of [640, 1920])
      await photo
        .clone()
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality: size === 640 ? 78 : 85 })
        .toFile('public/img/' + key + '-' + size + '.webp')
  }
