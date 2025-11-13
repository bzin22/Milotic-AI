-- Add restrictive SELECT policy to waitlist table to prevent public access
CREATE POLICY "Waitlist data is not publicly readable"
ON public.waitlist
FOR SELECT
USING (false);