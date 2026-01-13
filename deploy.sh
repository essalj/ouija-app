#!/bin/bash

# Spirit Board AI - Easy Deployment Script
# Run this script to deploy your app

echo "================================"
echo "Spirit Board AI - Deployment"
echo "================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed."
    echo "Please install it from: https://nodejs.org"
    echo "Choose the LTS version, then run this script again."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "npm is not installed. Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "Step 1: Installing Vercel CLI..."
npm install -g vercel

echo ""
echo "Step 2: Installing dependencies..."
npm install

echo ""
echo "================================"
echo "BEFORE CONTINUING, YOU NEED:"
echo "================================"
echo "1. An OpenAI API key"
echo "   Get one at: https://platform.openai.com/api-keys"
echo ""
echo "2. A Vercel account"
echo "   Sign up at: https://vercel.com"
echo ""
read -p "Press Enter when you have both ready..."

echo ""
echo "Step 3: Deploying to Vercel..."
echo "Follow the prompts. When asked:"
echo "  - Set up and deploy: Y"
echo "  - Link to existing project: N"
echo "  - Project name: spirit-board-ai"
echo "  - Override settings: N"
echo ""
vercel

echo ""
echo "Step 4: Adding your OpenAI API key..."
echo "Paste your API key when prompted (starts with sk-)"
echo ""
vercel env add OPENAI_API_KEY

echo ""
echo "Step 5: Deploying to production with API key..."
vercel --prod

echo ""
echo "================================"
echo "DEPLOYMENT COMPLETE!"
echo "================================"
echo ""
echo "Your site is live! Check the URL above."
echo ""
echo "NEXT STEPS:"
echo "1. Set up Stripe payments (see DEPLOY.md)"
echo "2. Update script.js with your Stripe link"
echo "3. Update script.js with your YouTube channel"
echo "4. Run 'vercel --prod' again after updates"
echo ""
echo "Read DEPLOY.md for detailed instructions."
