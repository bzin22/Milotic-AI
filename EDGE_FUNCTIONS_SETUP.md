# Edge Functions Setup Guide

This guide explains how to set up and deploy Supabase Edge Functions for AI-powered ad generation in Reframe.

## Overview

Reframe uses Supabase Edge Functions to securely run AI generation in the cloud:
- **generate-variants**: OpenAI-powered ad variant generation
- **generate-image**: Gemini-powered image generation

By default, all AI generation runs through these Edge Functions, keeping API keys secure on the server side.

## Prerequisites

- Supabase CLI installed: `npm install -g supabase`
- Supabase project linked: `supabase link --project-ref your-project-ref`
- OpenAI API key
- Google Gemini API key

## Setting Up API Keys as Supabase Secrets

API keys must be stored as Supabase secrets to be accessible by Edge Functions:

```bash
# Set OpenAI API key
supabase secrets set OPENAI_API_KEY=sk-...

# Set Gemini API key
supabase secrets set GEMINI_API_KEY=...
```

### Verify Secrets

```bash
supabase secrets list
```

You should see both `OPENAI_API_KEY` and `GEMINI_API_KEY` listed.

## Deploying Edge Functions

Deploy all Edge Functions:

```bash
supabase functions deploy
```

Or deploy individually:

```bash
# Deploy variant generation function
supabase functions deploy generate-variants

# Deploy image generation function
supabase functions deploy generate-image
```

## Testing Edge Functions Locally

You can test Edge Functions locally before deploying:

1. Start the local Supabase environment:
```bash
supabase start
```

2. Set environment variables in `.env.local`:
```bash
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=...
```

3. Serve the function locally:
```bash
supabase functions serve generate-variants --env-file .env.local
supabase functions serve generate-image --env-file .env.local
```

## Edge Function Architecture

### generate-variants

**Endpoint:** `https://your-project-ref.supabase.co/functions/v1/generate-variants`

**Request Body:**
```typescript
{
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
  };
  count?: number; // 1-5, default 3
  customPrompt?: string;
  selectedContexts?: string[];
  themeDescription?: string;
}
```

**Response:**
```typescript
{
  success: true;
  variants: VariantOption[];
}
```

### generate-image

**Endpoint:** `https://your-project-ref.supabase.co/functions/v1/generate-image`

**Request Body:**
```typescript
{
  imageDescription: string;
  aspectRatio?: '16:9' | '9:16' | '1:1' | '2:3' | '3:4'; // default '2:3'
  referenceImageUrl?: string;
  styleReferenceImageUrl?: string;
}
```

**Response:**
```typescript
{
  success: true;
  imageData: string; // base64 data URL
}
```

## Client-Side AI (Super-Admin Only)

For development purposes, super-admins can enable client-side AI generation:

1. Log in as a user with `role = 'super-admin'`
2. Go to Settings → Developer Settings
3. Enable "Use Client-Side AI" toggle
4. Configure API keys in the API Configuration section (now visible)

**Security Note:** Client-side mode exposes API keys in the browser and should only be used for development/testing.

## Monitoring and Logs

View Edge Function logs:

```bash
# View logs for a specific function
supabase functions logs generate-variants

# Follow logs in real-time
supabase functions logs generate-variants --follow
```

## Troubleshooting

### "OPENAI_API_KEY not configured" Error

- Verify the secret is set: `supabase secrets list`
- Redeploy the function: `supabase functions deploy generate-variants`
- Check that the secret name matches exactly (case-sensitive)

### "GEMINI_API_KEY not configured" Error

- Verify the secret is set: `supabase secrets list`
- Redeploy the function: `supabase functions deploy generate-image`
- Ensure your Gemini API key has access to the `gemini-2.5-flash-image` model

### Authentication Errors

Edge Functions require authentication. Ensure:
- User is logged in
- Authorization header is being sent with requests
- RLS policies allow the operation

### Rate Limiting

If you encounter rate limits:
- OpenAI: Check your OpenAI account usage and limits
- Gemini: Check your Google AI Studio quota
- Consider implementing application-level rate limiting in the Edge Functions

## Updating Secrets

To update a secret:

```bash
supabase secrets set OPENAI_API_KEY=sk-new-key
```

Then redeploy the affected function:

```bash
supabase functions deploy generate-variants
```

## Cost Considerations

Edge Functions and AI API calls incur costs:

- **Supabase Edge Functions:** Billed based on execution time and requests
- **OpenAI API:** Charges per token (input + output)
- **Gemini API:** Charges per image generation

Monitor usage in:
- Supabase Dashboard → Edge Functions
- OpenAI Dashboard → Usage
- Google AI Studio → Usage

## Security Best Practices

1. **Never commit API keys** to version control
2. **Use secrets** for all sensitive credentials
3. **Enable RLS** to restrict access to Edge Functions
4. **Disable client-side AI** in production
5. **Monitor usage** to detect abuse
6. **Rotate keys** periodically

## Migration from Client-Side to Edge Functions

The migration is automatic! The unified `aiService` routes all calls through Edge Functions by default. No code changes needed in components.

Components that previously imported from `openaiService` or `geminiService` now import from `aiService`, which handles routing transparently.

## Further Reading

- [Supabase Edge Functions Documentation](https://supabase.com/docs/guides/functions)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Google Gemini API Documentation](https://ai.google.dev/docs)

