import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAtomValue } from 'jotai'
import { adVariantsAtom } from '../store/atoms'

// Generate a deterministic UUID-like string from variant ID (same as in AiSuggestedAdPreviewModal)
function generateCtaId(variantId: string): string {
  let hash1 = 0;
  let hash2 = 0;
  
  for (let i = 0; i < variantId.length; i++) {
    const char = variantId.charCodeAt(i);
    hash1 = ((hash1 << 5) - hash1) + char;
    hash1 = hash1 & hash1;
    hash2 = ((hash2 << 3) - hash2) + char * 3;
    hash2 = hash2 & hash2;
  }
  
  const hex1 = Math.abs(hash1).toString(16).padStart(16, '0').slice(0, 16);
  const hex2 = Math.abs(hash2).toString(16).padStart(16, '0').slice(0, 16);
  
  return `${hex1.slice(0, 8)}-${hex1.slice(8, 12)}-4${hex1.slice(12, 15)}-${hex2.slice(0, 4)}-${hex2.slice(4, 16)}`;
}

/**
 * CTA Handler - Redirects QR code scans to the appropriate destination
 * 
 * This page handles QR code scans from ads. When a user scans a QR code,
 * they are directed to /cta/<cta-uuid>, which then:
 * 1. Maps the UUID back to the variant
 * 2. Tracks the scan event
 * 3. Redirects to the appropriate destination (product page, order page, etc.)
 */
export function CtaHandler() {
  const { variantId: ctaId } = useParams<{ variantId: string }>()
  const navigate = useNavigate()
  const adVariants = useAtomValue(adVariantsAtom)

  useEffect(() => {
    if (!ctaId) {
      navigate('/')
      return
    }

    // Find the ad variant by matching the generated CTA ID
    const variant = adVariants.find(v => generateCtaId(v.id) === ctaId)

    if (!variant) {
      // Variant not found, redirect to home
      console.warn(`Ad variant with CTA ID ${ctaId} not found`)
      navigate('/')
      return
    }

    // Track the scan event
    console.log(`QR code scanned for variant: ${variant.id}`, {
      headline: variant.headline,
      cta: variant.cta,
      productId: variant.productId,
    })

    // In a real implementation, you would:
    // 1. Send analytics event to track the scan
    // 2. Increment the scan count for this variant
    // 3. Redirect to the actual CTA link (e.g., order page, product page)
    
    // For now, redirect to the main app with a success message
    // In production, this would redirect to the actual order/product page
    setTimeout(() => {
      navigate('/', { 
        state: { 
          message: `Redirecting for: ${variant.headline}`,
          cta: variant.cta 
        } 
      })
    }, 1500)
  }, [ctaId, adVariants, navigate])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f9fb]">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-amber border-t-transparent"></div>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold text-charcoal mb-2">
            Processing your request...
          </h2>
          <p className="text-black/60">
            Redirecting you to complete your order
          </p>
        </div>
      </div>
    </div>
  )
}

