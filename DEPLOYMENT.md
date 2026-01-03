# Deployment Guide for Flowency Studio

## Pre-deployment Setup

### 1. Supabase Setup
1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Set up the database by running the SQL migration scripts in the `scripts/` directory in order:
   - `001_create_tables.sql`
   - `002_create_triggers.sql`
   - `003_seed_data.sql`
   - `004_fix_rls_policies.sql`
   - `005_add_gamification_features.sql`
   - `006_seed_quests.sql`
   - `007_create_admin_accounts.sql`
   - `009_fix_subscription_tiers.sql`
   - `011_complete_migration.sql`
   - `012_social_features.sql`
   - `013_add_mutual_follows_function.sql`

### 2. Stripe Setup
1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys (publishable and secret)
3. Generate your webhook signing secret:
   - Go to the Stripe Dashboard > Developers > Webhooks
   - Click "Add endpoint"
   - Set the URL to: `https://flowencystudio.netlify.app/api/webhooks/stripe`
   - Select events to listen to: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Click "Add endpoint" and copy the "Signing secret" for the environment variable
   - The webhook secret starts with "whsec_"
   - Note: Update this URL when you migrate to your custom domain

### 3. Environment Variables
Set these environment variables in your Netlify deployment:

#### Required Variables:
```
NEXT_PUBLIC_SUPABASE_URL=https://lghalntjybdchlfuaxjp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxnaGFsbnRqeWJkY2hsZnVheGpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjczNzc3MzgsImV4cCI6MjA4Mjk1MzczOH0.yM6UjF3qRkUeSTbnW3jm5XzCGtuy6qFsAvNFj-A8rGA
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxnaGFsbnRqeWJkY2hsZnVheGpwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NzM3NzczOCwiZXhwIjoyMDgyOTUzNzM4fQ.Q8GYEbuwaXWi3MNezNcErfiol2Hx-DYs_m5OcPvodOQ
NEXT_PUBLIC_SITE_URL=https://flowencystudio.netlify.app
STRIPE_SECRET_KEY=sk_test_51SlCW5IVapWaxJCPT6YXS9RcK22bwRSshL528sGYMeTiuPK9ZHqrVamqFpEcctip1J7MXLQVRYQvspqL1adLvuMK00LHb9RP6z
STRIPE_WEBHOOK_SECRET=whsec_ShJd4oKmpKXsfjGUHQnApt75PQ04QzDO
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51SlCW5IVapWaxJCPVpcagxbuY2lrMbJf4vMOn4ai5QNtlEeUJQb9t2o8vcADwiYgvSxvjUdhEwUSEuJqjouEQQKr00P33PyfRG
```

#### Optional Variables:
```
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=https://flowencystudio.netlify.app/auth/callback
```

## Deployment Process

### Option 1: Netlify Dashboard (Recommended)
1. Go to [netlify.com](https://netlify.com) and create an account
2. Click "New site from Git"
3. Connect your GitHub repository
4. Select your Flowency Studio repository
5. Netlify will automatically detect the build settings:
   - Build command: `pnpm build`
   - Publish directory: `.next`
6. Add the environment variables in "Build & Deploy" > "Environment"
7. Click "Deploy site"

### Option 2: Netlify CLI
1. Install Netlify CLI: `npm install -g netlify-cli`
2. Run `netlify init` in your project directory
3. Follow the prompts to connect to your Netlify account
4. Run `netlify deploy` to deploy

## Post-deployment Setup

### 1. Configure Custom Domain
1. In Netlify dashboard, go to "Domain settings"
2. Add your domain `flowencystudio.netlify.app` (temporary) or your custom domain
3. Update DNS settings as instructed

### 2. Supabase Configuration
1. In your Supabase dashboard, go to "Authentication" > "URL Configuration"
2. Set "Site URL" to your deployed URL (e.g., `https://flowencystudio.netlify.app`)
3. Add redirect URLs for auth: `https://flowencystudio.netlify.app/auth/callback`

### 3. Database Seeding
After the first deployment, you may need to seed your database with initial content:
- Accents
- Content
- Badges
- Quests

## Troubleshooting

### Common Issues:
1. **Build errors**: Ensure all environment variables are set
2. **Auth not working**: Check redirect URLs in Supabase auth settings
3. **Payment issues**: Verify Stripe webhook is properly configured
4. **Database errors**: Confirm all migration scripts have been run

### Debugging:
- Check browser console for client-side errors
- Check Netlify build logs for build-time errors
- Check Supabase logs for database issues
- Verify environment variables are properly set

## Maintenance

### Regular Maintenance Tasks:
1. Monitor Stripe webhook deliveries
2. Review user feedback and reports
3. Update content and accents as needed
4. Monitor performance and optimize as necessary

### Updating the Application:
1. Push changes to your GitHub repository
2. Netlify will automatically deploy the changes (if build hooks are enabled)
3. Verify the deployment in the Netlify dashboard