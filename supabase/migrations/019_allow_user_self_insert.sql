-- Allow users to insert their own profile if it doesn't exist
-- This is a fallback in case the trigger doesn't work
CREATE POLICY "Users can insert own profile"
  ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

