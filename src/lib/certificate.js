import { toPng, toJpeg } from 'html-to-image'

export const CERT_W = 1600
export const CERT_H = 1131

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function newCertId(date = new Date()) {
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  const rand = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('')
  const ymd =
    date.getFullYear() +
    String(date.getMonth() + 1).padStart(2, '0') +
    String(date.getDate()).padStart(2, '0')
  return 'QX-' + ymd + '-' + rand.slice(0, 4) + '-' + rand.slice(4)
}

const ua = navigator.userAgent
const needsWarmup =
  /iphone|ipad|ipod/i.test(ua) || (/safari/i.test(ua) && !/chrome|chromium|android/i.test(ua))

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/* Renders the certificate node at 2x (3200 x 2262). Falls back to 1x if the
   device runs out of canvas memory. */
export async function exportCertificate(node, format, baseName) {
  const jpg = format === 'jpg'
  const render = (pixelRatio) => {
    const opts = {
      width: CERT_W,
      height: CERT_H,
      pixelRatio,
      cacheBust: true,
      skipFonts: true,
      backgroundColor: '#fbf8ef'
    }
    return jpg ? toJpeg(node, { ...opts, quality: 0.95 }) : toPng(node, opts)
  }

  let url
  try {
    if (needsWarmup) await render(1)
    url = await render(2)
  } catch {
    url = await render(1)
  }
  const blob = await (await fetch(url)).blob()
  saveBlob(blob, baseName + (jpg ? '.jpg' : '.png'))
}
