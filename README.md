# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/946ecfed-65f5-4d9a-8ff3-477d3d4e1785

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/946ecfed-65f5-4d9a-8ff3-477d3d4e1785) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Configure environment variables (see Environment Setup section below).
cp .env.example .env.local
# Edit .env.local with your actual credentials

# Step 5: Start the development server with auto-reloading and an instant preview.
npm run dev
```

## Environment Setup

This project requires environment variables to connect to external services. **Never commit sensitive credentials to version control.**

### Required Environment Variables

1. **Supabase Configuration**
   - `VITE_SUPABASE_URL`: Your Supabase project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase publishable (anon) key

2. **N8N Webhook Configuration**
   - `VITE_N8N_WEBHOOK_URL`: Your N8N workflow webhook URL

### Setup Instructions

1. **Copy the example environment file:**
   ```sh
   cp .env.example .env.local
   ```

2. **Get your Supabase credentials:**
   - Go to your [Supabase Dashboard](https://supabase.com/dashboard)
   - Select your project
   - Navigate to **Settings > API**
   - Copy the **Project URL** and **anon/public** key
   - Paste them into `.env.local`

3. **Get your N8N webhook URL:**
   - Open your N8N workflow
   - Add or locate your webhook node
   - Copy the webhook URL
   - Paste it into `.env.local`

4. **Update Supabase config (if using Supabase CLI):**
   - Edit `supabase/config.toml`
   - Replace `your-supabase-project-id` with your actual project ID

### Example .env.local file:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-public-key-here

# N8N Webhook Configuration
VITE_N8N_WEBHOOK_URL=https://your-n8n-instance.app.n8n.cloud/webhook/your-webhook-id
```

### Security Best Practices

- **Never commit `.env.local`** or any file containing real credentials
- The `.env.example` file should only contain placeholder values
- Rotate your API keys immediately if they are ever exposed
- Use different credentials for development, staging, and production
- Review `.gitignore` to ensure environment files are excluded

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

### Deploy via Lovable

Simply open [Lovable](https://lovable.dev/projects/946ecfed-65f5-4d9a-8ff3-477d3d4e1785) and click on Share -> Publish.

**Important:** Before deploying, ensure you configure your environment variables in the Lovable deployment settings:

1. Go to your Lovable project settings
2. Navigate to the deployment/environment variables section
3. Add all required variables from `.env.example`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_N8N_WEBHOOK_URL`

### Deploy to Other Platforms

If deploying to platforms like Vercel, Netlify, or similar:

1. **Set environment variables** in your platform's dashboard
2. All variables must be prefixed with `VITE_` to be accessible in the browser
3. Never commit production credentials to your repository
4. Use your platform's secrets management for sensitive values

**Platform-specific guides:**

- **Vercel:** Project Settings > Environment Variables
- **Netlify:** Site Settings > Build & Deploy > Environment
- **GitHub Pages:** Not recommended for projects with backend APIs

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Project Structure

```
loveable-ai-mentor/
├── src/
│   ├── components/        # React components
│   ├── hooks/            # Custom React hooks (including AI chat)
│   ├── integrations/     # Third-party integrations (Supabase)
│   ├── services/         # Business logic and services
│   ├── utils/            # Utility functions
│   └── ...
├── supabase/             # Supabase configuration and migrations
├── .env.example          # Environment variable template
├── .env.local            # Your local environment variables (not in git)
└── ...
```

## Troubleshooting

### Build Errors

**Issue:** `import.meta.env.VITE_* is undefined`

**Solution:** Ensure you have created `.env.local` and added all required variables. Restart the dev server after creating/modifying environment files.

```sh
npm run dev
```

### Supabase Connection Issues

**Issue:** Cannot connect to Supabase or getting authentication errors

**Solutions:**
1. Verify your `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are correct
2. Check that your Supabase project is active in the dashboard
3. Ensure the anon/public key has the correct permissions
4. Try regenerating the API key if it was previously exposed

### N8N Webhook Not Responding

**Issue:** AI chat not working or webhook returning errors

**Solutions:**
1. Verify the `VITE_N8N_WEBHOOK_URL` is correct
2. Check that your N8N workflow is active
3. Test the webhook directly using a tool like Postman
4. Review N8N workflow logs for errors
5. Ensure CORS is properly configured in your N8N workflow

### Environment Variables Not Loading

**Issue:** Changes to `.env.local` are not reflected

**Solutions:**
1. Restart the development server (Vite doesn't hot-reload env changes)
2. Clear your browser cache
3. Ensure variable names start with `VITE_`
4. Check for typos in variable names

## Security Notes

This project has been configured to keep sensitive credentials secure:

- All API keys and secrets are stored in `.env.local` (gitignored)
- The `.env.example` file contains only placeholders
- Production credentials should be managed through your deployment platform
- **Never commit real credentials to version control**

If you suspect your credentials have been exposed:
1. Immediately rotate all API keys and secrets
2. Review your git history for exposed credentials
3. Consider using tools like `git-filter-repo` to remove them from history
4. Update all deployment environments with new credentials
