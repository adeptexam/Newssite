# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/a80e1985-4a99-4cf2-b0f1-7cbf12e675fd

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/a80e1985-4a99-4cf2-b0f1-7cbf12e675fd) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

You need Node.js & npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)), Python 3, and espeak-ng (`sudo apt-get install -y espeak-ng`). The site reads a local SQLite database through `python3 -m pyapp.server` on port 8000. Article audio is synthesized offline in Python.

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the SQLite API (Python standard library, no extra packages), then the site.
python3 -m pyapp.server
npm run dev
```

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

Simply open [Lovable](https://lovable.dev/projects/a80e1985-4a99-4cf2-b0f1-7cbf12e675fd) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Security notice

- **Rotate previously hardcoded credentials.** An earlier version of `supabase/functions/seed-admin` contained a hardcoded admin email and password. That function has been removed, but the old values remain in git history. Change that account's password immediately (or delete the account) — treat the old password as public.
- No server secrets live in this repository. Only the publishable (browser-safe) backend key is exposed via `VITE_` variables; service keys and AI keys are server-side secrets.
- See `.env.example` for the required variables.
