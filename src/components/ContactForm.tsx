import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from './ui/button'
import { supabase } from '../integrations/supabase/client'

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')

    const formData = new FormData(event.currentTarget)
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      company: formData.get('company') as string,
      message: formData.get('message') as string,
    }

    try {
      const { error } = await supabase.functions.invoke('send-contact-email', {
        body: data,
      })

      if (error) throw error

      setSubmitStatus('success')
      ;(event.target as HTMLFormElement).reset()
      
      // Reset success message after 5 seconds
      setTimeout(() => setSubmitStatus('idle'), 5000)
    } catch (error) {
      console.error('Error sending message:', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.28em] text-black/45">
            Name
          </span>
          <input
            type="text"
            name="name"
            placeholder="Alex Rivera"
            required
            className="rounded-2xl border border-black/20 bg-white px-4 py-3 text-sm text-charcoal shadow-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-xs uppercase tracking-[0.28em] text-black/45">
            Work email
          </span>
          <input
            type="email"
            name="email"
            placeholder="alex@brand.com"
            required
            className="rounded-2xl border border-black/20 bg-white px-4 py-3 text-sm text-charcoal shadow-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          />
        </label>
      </div>
      <label className="flex flex-col gap-2">
        <span className="text-xs uppercase tracking-[0.28em] text-black/45">
          Company
        </span>
        <input
          type="text"
          name="company"
          placeholder="Ember Coffee Roasters"
          className="rounded-2xl border border-black/20 bg-white px-4 py-3 text-sm text-charcoal shadow-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        />
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-xs uppercase tracking-[0.28em] text-black/45">
          What can we help with?
        </span>
        <textarea
          name="message"
          placeholder="Share location details, desired launch window, or other questions."
          rows={5}
          className="resize-none rounded-2xl border border-black/20 bg-white px-4 py-3 text-sm text-charcoal shadow-sm transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        />
      </label>
      <div className="flex flex-col gap-3">
        <Button 
          type="submit" 
          className="rounded-full px-8"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Sending...' : 'Send message'}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
        {submitStatus === 'success' && (
          <p className="text-sm text-green-600 font-medium">
            Message sent successfully! We'll get back to you within 24 hours.
          </p>
        )}
        {submitStatus === 'error' && (
          <p className="text-sm text-red-600 font-medium">
            Failed to send message. Please try again or email us directly.
          </p>
        )}
      </div>
    </form>
  )
}
