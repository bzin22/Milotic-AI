import html2canvas from 'html2canvas'

interface AdData {
  imageUrl: string
  headline: string
  bodyText: string
  backgroundColor: string
  fontColor: string
}

function buildOverlayGradient(color: string) {
  return `linear-gradient(to top, ${color}e6 0%, ${color}cc 60%, ${color}00 100%)`
}

async function createFullSizeAdElement(data: AdData): Promise<HTMLElement> {
  const width = 1200
  const height = 1800
  
  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.left = '-9999px'
  container.style.top = '0'
  container.style.width = `${width}px`
  container.style.height = `${height}px`
  container.style.overflow = 'hidden'
  
  const img = document.createElement('img')
  img.src = data.imageUrl
  img.crossOrigin = 'anonymous'
  img.style.position = 'absolute'
  img.style.top = '0'
  img.style.left = '0'
  img.style.width = '100%'
  img.style.height = '100%'
  img.style.objectFit = 'cover'
  
  const overlay = document.createElement('div')
  overlay.style.position = 'absolute'
  overlay.style.bottom = '0'
  overlay.style.left = '0'
  overlay.style.right = '0'
  overlay.style.padding = '60px 48px'
  overlay.style.background = buildOverlayGradient(data.backgroundColor)
  
  const headline = document.createElement('p')
  headline.textContent = data.headline
  headline.style.fontFamily = '"Fraunces", ui-serif, Georgia, Cambria, "Times New Roman", Times, serif'
  headline.style.fontSize = '56px'
  headline.style.fontWeight = '600'
  headline.style.lineHeight = '1.2'
  headline.style.color = data.fontColor
  headline.style.margin = '0'
  headline.style.marginBottom = '12px'
  
  const bodyText = document.createElement('p')
  bodyText.textContent = data.bodyText
  bodyText.style.fontFamily = 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'
  bodyText.style.fontSize = '24px'
  bodyText.style.lineHeight = '1.3'
  bodyText.style.color = data.fontColor
  bodyText.style.opacity = '0.9'
  bodyText.style.margin = '0'
  
  overlay.appendChild(headline)
  overlay.appendChild(bodyText)
  container.appendChild(img)
  container.appendChild(overlay)
  
  document.body.appendChild(container)
  
  await new Promise(resolve => setTimeout(resolve, 100))
  await document.fonts.ready
  
  await new Promise<void>((resolve, reject) => {
    if (img.complete) {
      resolve()
    } else {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('Failed to load image'))
      setTimeout(() => reject(new Error('Image load timeout')), 10000)
    }
  })
  
  return container
}

export async function downloadAdPreview(target: HTMLElement | null, filename = 'ad-preview.png') {
  if (!target) throw new Error('Preview is not ready yet')

  const img = target.querySelector('img') as HTMLImageElement
  if (!img) throw new Error('No image found in preview')

  const overlayDiv = target.querySelector('[style*="background"]') as HTMLElement
  if (!overlayDiv) throw new Error('No overlay found in preview')

  const headlineEl = overlayDiv.querySelector('p:first-child, h1, [class*="font-display"]') as HTMLElement
  const bodyTextEl = overlayDiv.querySelector('p:last-child, p:nth-child(2)') as HTMLElement

  if (!headlineEl || !bodyTextEl) throw new Error('Could not find text elements')

  const backgroundStyle = overlayDiv.style.background
  const backgroundMatch = backgroundStyle.match(/#[0-9a-fA-F]{6}/)
  const backgroundColor = backgroundMatch ? backgroundMatch[0] : '#000000'

  const adData: AdData = {
    imageUrl: img.src,
    headline: headlineEl.textContent || '',
    bodyText: bodyTextEl.textContent || '',
    backgroundColor,
    fontColor: headlineEl.style.color || '#FFFFFF',
  }

  const fullSizeElement = await createFullSizeAdElement(adData)

  try {
    const canvas = await html2canvas(fullSizeElement, {
      backgroundColor: null,
      useCORS: true,
      allowTaint: false,
      scale: 1,
      width: 1200,
      height: 1800,
      logging: false,
      imageTimeout: 0,
    })

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png', 1.0)
    )

    if (!blob) throw new Error('Failed to create preview image')

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename.endsWith('.png') ? filename : `${filename}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } finally {
    document.body.removeChild(fullSizeElement)
  }
}
