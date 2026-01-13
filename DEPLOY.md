# Spirit Board AI - Deployment Guide

Follow these steps to deploy your Spirit Board AI app. Total time: ~20 minutes.

## Prerequisites

- A computer with internet access
- A credit/debit card (for adding OpenAI credits)

---

## Step 1: Create OpenAI Account & Get API Key (5 min)

1. Go to https://platform.openai.com/signup
2. Create an account (or log in if you have one)
3. Go to https://platform.openai.com/account/billing/overview
4. Click "Add payment method" and add your card
5. Add $10 of credits (this will last ~1000+ questions)
6. Go to https://platform.openai.com/api-keys
7. Click "Create new secret key"
8. Name it "Spirit Board"
9. **COPY THE KEY AND SAVE IT** - you won't see it again!

The key looks like: `sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

---

## Step 2: Create Vercel Account (3 min)

1. Go to https://vercel.com
2. Click "Sign Up"
3. Choose "Continue with GitHub" (easiest) or email
4. If using GitHub, you'll need to authorize Vercel

---

## Step 3: Deploy to Vercel (5 min)

### Option A: Using Vercel CLI (Recommended)

1. Open Terminal on your Mac
2. Install Vercel CLI:
   ```
   npm install -g vercel
   ```
3. Navigate to the project folder:
   ```
   cd ~/ouija-app
   ```
4. Run:
   ```
   vercel
   ```
5. Follow the prompts:
   - Log in when asked
   - Set up and deploy: **Y**
   - Which scope: Select your account
   - Link to existing project: **N**
   - Project name: **spirit-board-ai** (or whatever you want)
   - Directory: **.** (current directory)
   - Override settings: **N**

6. After deployment, add your OpenAI API key:
   ```
   vercel env add OPENAI_API_KEY
   ```
   - Choose "Production, Preview, Development"
   - Paste your API key when prompted

7. Redeploy with the environment variable:
   ```
   vercel --prod
   ```

### Option B: Using Vercel Dashboard

1. Create a GitHub repository and push this code
2. Go to https://vercel.com/new
3. Import your GitHub repository
4. Before deploying, go to "Environment Variables"
5. Add: `OPENAI_API_KEY` = your OpenAI key
6. Click "Deploy"

---

## Step 4: Set Up Stripe for Payments (5 min)

1. Go to https://stripe.com and create an account
2. Once in dashboard, go to "Products" in sidebar
3. Click "Add product"
4. Fill in:
   - Name: **Spirit Board Premium**
   - Description: **Unlimited sessions with the spirits**
   - Price: **$3.00** / month (recurring)
5. Click "Save product"
6. Go to "Payment Links" in sidebar
7. Click "Create payment link"
8. Select your "Spirit Board Premium" product
9. Under "After payment" select "Don't show confirmation page"
   - Add redirect URL: `https://YOUR-VERCEL-URL.vercel.app/success.html`
   - Replace YOUR-VERCEL-URL with your actual Vercel URL
10. Click "Create link"
11. Copy the payment link (looks like `https://buy.stripe.com/xxxxx`)

---

## Step 5: Update Your App with Payment Link (2 min)

1. Open `script.js` in a text editor
2. Find this line (around line 180):
   ```
   window.location.href = 'YOUR_STRIPE_PAYMENT_LINK_HERE';
   ```
3. Replace `YOUR_STRIPE_PAYMENT_LINK_HERE` with your Stripe payment link
4. Also update your YouTube channel link (around line 50):
   ```
   youtubeLink.href = 'https://youtube.com/@YOUR_CHANNEL_HERE';
   ```
5. Save the file
6. Redeploy:
   ```
   cd ~/ouija-app
   vercel --prod
   ```

---

## Step 6: Get a Custom Domain (Optional, ~$12/year)

1. Go to https://namecheap.com or https://porkbun.com
2. Search for a domain like `spiritboardai.com`
3. Purchase it (~$10-15/year)
4. In Vercel dashboard:
   - Go to your project → Settings → Domains
   - Add your domain
   - Follow instructions to update DNS

---

## Step 7: Promote on Your YouTube Channel

Create a video or mention in your existing videos:
- "I built a virtual ouija board powered by AI"
- "Try talking to spirits at [your-url]"
- Add link in video description
- Pin a comment with the link

### Video Ideas:
1. "I Asked an AI Ouija Board About [Creepy Topic]"
2. "Testing a Virtual Ouija Board at 3AM"
3. "The AI Said Something Terrifying..."
4. "My Viewers' Scariest Spirit Board Sessions"

---

## Costs Breakdown

| Item | Cost |
|------|------|
| Vercel hosting | FREE |
| OpenAI API (~1000 questions) | ~$10 |
| Domain (optional) | ~$12/year |
| Stripe | 2.9% + 30¢ per transaction |

**Monthly costs:** ~$0-5 (just OpenAI usage)

---

## Revenue Potential

With 1,500 YouTube subscribers:
- If 5% try the free version: 75 users
- If 10% of those upgrade to premium: 7-8 subscribers
- 8 × $3/month = **$24/month** minimum

As your channel grows and more people share their sessions:
- 10,000 monthly visitors
- 500 sign up, 50 go premium
- 50 × $3 = **$150/month**

The key is the viral share feature - when users share creepy transcripts on social media, it drives organic traffic.

---

## Troubleshooting

### "Spirit connection failed" error
- Check your OpenAI API key is correct in Vercel
- Make sure you have credits in your OpenAI account

### Payment not working
- Make sure you updated the Stripe link in script.js
- Verify your Stripe account is activated

### Site not updating after changes
- Run `vercel --prod` again
- Clear your browser cache

---

## Support

If you get stuck, common resources:
- Vercel docs: https://vercel.com/docs
- OpenAI docs: https://platform.openai.com/docs
- Stripe docs: https://stripe.com/docs

---

You're all set! 👻
