# Flowency Studio

Flowency Studio is a premium language immersion platform focused on authentic regional accents. Learn English, Portuguese, Spanish, and French with specific regional accents through authentic content and gamification.

## Deployment on Netlify

This project is configured for deployment on Netlify.

### Environment Variables

Before deploying, make sure to set the following environment variables in your Netlify deployment settings:

```
NEXT_PUBLIC_SUPABASE_URL=https://lghalntjybdchlfuaxjp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxnaGFsbnRqeWJkY2hsZnVheGpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjczNzc3MzgsImV4cCI6MjA4Mjk1MzczOH0.yM6UjF3qRkUeSTbnW3jm5XzCGtuy6qFsAvNFj-A8rGA
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxnaGFsbnRqeWJkY2hsZnVheGpwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzM3NzczOCwiZXhwIjoyMDgyOTUzNzM4fQ.Q8GYEbuwaXWi3MNezNcErfiol2Hx-DYs_m5OcPvodOQ
NEXT_PUBLIC_SITE_URL=https://flowencystudio.netlify.app
STRIPE_SECRET_KEY=sk_test_51SlCW5IVapWaxJCPT6YXS9RcK22bwRSshL528sGYMeTiuPK9ZHqrVamqFpEcctip1J7MXLQVRYQvspqL1adLvuMK00LHb9RP6z
STRIPE_WEBHOOK_SECRET=whsec_ShJd4oKmpKXsfjGUHQnApt75PQ04QzDO
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51SlCW5IVapWaxJCPVpcagxbuY2lrMbJf4vMOn4ai5QNtlEeUJQb9t2o8vcADwiYgvSxvjUdhEwUSEuJqjouEQQKr00P33PyfRG
```

### Deployment Steps

1. Connect your GitHub repository to Netlify
2. Netlify will automatically detect this as a Next.js project
3. The build command will be `pnpm build`
4. The publish directory will be `.next`
5. Add the required environment variables in Netlify's build settings
6. Deploy!

### Stripe Webhook Setup

After deployment, you need to configure the Stripe webhook:
1. Go to Stripe Dashboard > Developers > Webhooks
2. Click "Add endpoint"
3. Set the URL to: `https://flowencystudio.netlify.app/api/webhooks/stripe`
4. Select events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
5. Click "Add endpoint" and copy the "Signing secret" (starts with "whsec_")
6. Add this secret to your Netlify environment variables as `STRIPE_WEBHOOK_SECRET`

Note: When you purchase your custom domain (flowency.studio.com), you'll need to update this webhook URL.

### Custom Domain

Once you have your custom domain (flowency.studio.com), you can add it in Netlify's domain settings.

## Development

To run the project locally:

```bash
pnpm install
pnpm dev
```

## Tech Stack

- Next.js 16
- Supabase (PostgreSQL, Auth, RLS)
- Stripe (Payments)
- Tailwind CSS
- Radix UI
- TypeScript