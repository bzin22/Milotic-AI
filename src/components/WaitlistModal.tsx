import { useState } from 'react';
import { X, Mail, Building, User } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WaitlistModal({ isOpen, onClose }: WaitlistModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error: insertError } = await supabase
        .from('waitlist')
        .insert([{ email, name: name || null, company: company || null }]);

      if (insertError) {
        if (insertError.code === '23505') {
          toast.error('Already on waitlist', {
            description: 'This email is already registered.',
          });
        } else {
          throw insertError;
        }
        return;
      }

      await supabase.functions.invoke('notify-waitlist-signup', {
        body: { email, name, company },
      });

      toast.success('Welcome to the waitlist!', {
        description: "We'll be in touch soon.",
      });

      setName('');
      setEmail('');
      setCompany('');
      onClose();
    } catch (error) {
      console.error('Waitlist signup error:', error);
      toast.error('Something went wrong', {
        description: 'Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-[32px] border border-black/10 bg-white p-8 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-6 top-6 rounded-full p-2 hover:bg-black/5 transition"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <h2 className="font-display text-3xl font-semibold text-charcoal">
            Join the Waitlist
          </h2>
          <p className="mt-2 text-sm text-black/60">
            Be the first to know when Reframe by Milotic launches. We'll keep you updated on our progress.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-charcoal">
              <User className="h-4 w-4" />
              Name (optional)
            </Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-charcoal">
              <Mail className="h-4 w-4" />
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="company" className="flex items-center gap-2 text-sm font-medium text-charcoal">
              <Building className="h-4 w-4" />
              Company (optional)
            </Label>
            <Input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Your company"
              className="mt-2"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full rounded-full py-6 text-base"
          >
            {loading ? 'Joining...' : 'Join Waitlist'}
          </Button>
        </form>
      </div>
    </div>
  );
}
