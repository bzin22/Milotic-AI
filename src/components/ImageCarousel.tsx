import { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ImageCarouselProps {
  images: string[]
  imageAlt: string
  className?: string
  aspectRatio?: string
  showDots?: boolean
  showArrows?: boolean
  onImageChange?: (index: number) => void
}

export function ImageCarousel({
  images,
  imageAlt,
  className = '',
  aspectRatio = 'aspect-[2/3]',
  showDots = true,
  showArrows = true,
  onImageChange,
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (currentIndex >= images.length) {
      setCurrentIndex(Math.max(0, images.length - 1))
    }
  }, [images.length, currentIndex])

  const goToPrevious = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex === 0 ? images.length - 1 : prevIndex - 1
      onImageChange?.(newIndex)
      return newIndex
    })
  }, [images.length, onImageChange])

  const goToNext = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation()
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex === images.length - 1 ? 0 : prevIndex + 1
      onImageChange?.(newIndex)
      return newIndex
    })
  }, [images.length, onImageChange])

  const goToImage = useCallback((index: number, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setCurrentIndex(index)
    onImageChange?.(index)
  }, [onImageChange])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevious()
      } else if (e.key === 'ArrowRight') {
        goToNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToNext, goToPrevious])

  if (!images.length) {
    return (
      <div className={`${aspectRatio} ${className} flex items-center justify-center bg-gradient-to-br from-black/5 to-black/10 rounded-3xl overflow-hidden`}>
        <img
          src="/placeholder.svg"
          alt="No image"
          className="h-full w-full object-cover"
        />
      </div>
    )
  }

  if (images.length === 1) {
    return (
      <div className={`${aspectRatio} ${className} overflow-hidden rounded-3xl bg-gradient-to-br from-black/5 to-black/10`}>
        <img
          src={images[0]}
          alt={imageAlt}
          className="h-full w-full object-cover"
          onError={(e) => {
            const img = e.currentTarget
            if (img.src.endsWith('/placeholder.svg')) return
            img.src = '/placeholder.svg'
          }}
        />
      </div>
    )
  }

  return (
    <div className={`relative ${aspectRatio} ${className} overflow-hidden rounded-3xl bg-gradient-to-br from-black/5 to-black/10`}>
      <img
        src={images[currentIndex]}
        alt={`${imageAlt} - Image ${currentIndex + 1}`}
        className="h-full w-full object-cover transition-opacity duration-300"
        onError={(e) => {
          const img = e.currentTarget
          if (img.src.endsWith('/placeholder.svg')) return
          img.src = '/placeholder.svg'
        }}
      />

      {showArrows && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 z-10"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 z-10"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {showDots && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={(e) => goToImage(index, e)}
              className={`h-1.5 rounded-full transition-all ${
                index === currentIndex
                  ? 'w-6 bg-white'
                  : 'w-1.5 bg-white/50 hover:bg-white/80'
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      )}

      {images.length > 1 && (
        <div className="absolute top-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm z-10">
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  )
}
