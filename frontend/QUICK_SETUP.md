# Quick Setup Guide

## Fix the 403 Error

The error you're seeing is because you need a Reown Project ID. Here's how to fix it:

### Step 1: Get Your Project ID

1. Go to: **https://cloud.reown.com**
2. Sign up or log in (it's free)
3. Click "Create Project"
4. Give it a name (e.g., "Ticketing Platform")
5. Copy your Project ID (it's a long string like `a1b2c3d4e5f6...`)

### Step 2: Create .env.local File

In the `frontend` directory, create a file named `.env.local`:

**Windows PowerShell:**
```powershell
cd frontend
echo "NEXT_PUBLIC_PROJECT_ID=your_actual_project_id_here" > .env.local
```

**Or manually create the file** with this content:
```
NEXT_PUBLIC_PROJECT_ID=your_actual_project_id_here
```

Replace `your_actual_project_id_here` with the Project ID you copied from Reown.

### Step 3: Restart Dev Server

```bash
npm run dev
```

The 403 error should be gone!

## What This Does

- Reown (formerly WalletConnect) needs a Project ID to work
- The Project ID is free and safe to use in frontend code
- It enables wallet connections (MetaMask, WalletConnect, etc.)

## Troubleshooting

- **Still seeing 403?** Make sure `.env.local` is in the `frontend` directory
- **Can't find Project ID?** Check your Reown dashboard at https://cloud.reown.com
- **File not working?** Restart the dev server after creating `.env.local`

