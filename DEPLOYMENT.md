# Crafto AI Platform - Deployment Guide

## Overview
This guide covers deploying the Crafto AI platform to production using:
- **Frontend**: Vercel
- **Backend/Database**: Supabase
- **Payments**: Stripe
- **AI**: OpenAI API

## Prerequisites
- GitHub account
- Vercel account
- Supabase account
- Stripe account
- OpenAI API key

---

## 1. Supabase Setup

### Create Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note down your project URL and anon key from Settings > API

### Database Setup
1. Go to SQL Editor in Supabase Dashboard
2. Run the schema from `supabase/schema.sql`
3. Run the seed data from `supabase/seed.sql`
4. Run the functions from `supabase/functions.sql`

### Storage Buckets
1. Go to Storage in Supabase Dashboard
2. Create buckets:
   - `template-files` (private)
   - `customizations` (private)
   - `assets` (public)

### Authentication
1. Go to Authentication > Settings
2. Configure:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: `https://your-domain.com/auth/callback`
3. Enable Email/Password and OAuth providers (Google, GitHub)

### Row Level Security
All tables have RLS enabled with appropriate policies. Verify in Authentication > Policies.

---

## 2. Stripe Setup

### Create Account
1. Sign up at [stripe.com](https://stripe.com)
2. Get your API keys from Developers > API Keys

### Configure Webhooks
1. Go to Developers > Webhooks
2. Add endpoint: `https://your-domain.com/api/webhooks/stripe`
3. Select events:
   - `checkout.session.completed`
   - `checkout.session.expired`
   - `payment_intent.payment_failed`
4. Copy the webhook signing secret

### Products & Prices
No need to pre-create products - we use dynamic pricing in Checkout Sessions.

---

## 3. OpenAI Setup

1. Get API key from [platform.openai.com](https://platform.openai.com/api-keys)
2. Ensure you have access to GPT-4o model

---

## 4. Vercel Deployment

### Connect Repository
1. Push your code to GitHub
2. Import project in Vercel
3. Configure build settings:
   - Framework: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`

### Environment Variables
Add these in Vercel Project Settings > Environment Variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# OpenAI
OPENAI_API_KEY=sk-...

# App
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_APP_NAME="Crafto AI"
```

### Deploy
1. Click Deploy
2. Wait for build to complete
3. Test the deployment

---

## 5. Custom Domain Setup

### Vercel
1. Go to Project Settings > Domains
2. Add your custom domain
3. Configure DNS records as instructed

### Supabase
1. Update Site URL in Authentication > Settings
2. Add redirect URLs for your custom domain

### Stripe
1. Update webhook endpoint to use custom domain

---

## 6. Post-Deployment Verification

### Checklist
- [ ] Homepage loads correctly
- [ ] User signup/login works
- [ ] Template browsing works
- [ ] Search and filters work
- [ ] Checkout flow completes
- [ ] Stripe webhook receives events
- [ ] Orders appear in dashboard
- [ ] Download links work for purchased templates
- [ ] AI customization works
- [ ] Sitemap.xml accessible
- [ ] Robots.txt accessible
- [ ] SSL certificate valid
- [ ] Security headers present

### Test Commands
```bash
# Check security headers
curl -I https://your-domain.com

# Check sitemap
curl https://your-domain.com/sitemap.xml

# Check robots
curl https://your-domain.com/robots.txt
```

---

## 7. Monitoring & Maintenance

### Supabase
- Monitor Database > Logs for slow queries
- Check Storage usage
- Review Auth logs

### Stripe
- Monitor Webhook delivery in Dashboard
- Check payment success rates
- Review failed payments

### Vercel
- Check Function logs for errors
- Monitor bandwidth usage
- Review Analytics

### OpenAI
- Monitor API usage and costs
- Check for rate limits

---

## 8. Scaling Considerations

### Database
- Enable connection pooling (PgBouncer) in Supabase
- Add read replicas for high traffic
- Consider partitioning for large order tables

### Caching
- Add Redis for session caching
- Use Vercel Edge Cache for static assets
- Implement SWR/React Query for client-side caching

### AI Customization
- Queue AI requests with a job processor (BullMQ, Inngest)
- Implement caching for similar prompts
- Add user quotas to prevent abuse

---

## 9. Backup Strategy

### Supabase
- Daily automated backups (included in Pro plan)
- Point-in-time recovery available
- Export schema/data regularly for off-site backup

### Code
- GitHub repository is the source of truth
- Vercel deployments are immutable

---

## 10. Troubleshooting

### Common Issues

**Build fails on Vercel**
- Check Node.js version compatibility
- Verify all environment variables are set
- Check for TypeScript errors

**Stripe webhook not receiving events**
- Verify webhook URL is accessible
- Check webhook secret matches
- Review Vercel function logs

**Supabase connection issues**
- Verify URL and keys are correct
- Check RLS policies
- Ensure database is not paused

**AI customization fails**
- Check OpenAI API key validity
- Verify model access (GPT-4o)
- Check rate limits

---

## Support

For issues:
1. Check Vercel Function Logs
2. Check Supabase Logs
3. Check Stripe Dashboard
4. Review this guide

---

## Security Checklist (Pre-Launch)

- [ ] All environment variables set in production
- [ ] No secrets in code repository
- [ ] RLS policies tested
- [ ] Stripe webhook signature verification enabled
- [ ] Rate limiting configured
- [ ] Security headers present
- [ ] CSP headers configured
- [ ] HTTPS enforced
- [ ] Input validation on all APIs
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (sanitization)
- [ ] CSRF protection (SameSite cookies)
- [ ] Regular dependency updates scheduled