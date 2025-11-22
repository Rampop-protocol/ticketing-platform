# Setting Up Reown (WalletConnect) Project ID

The error you're seeing is because the app is using a placeholder Project ID. You need to get a real Project ID from Reown.

## Steps to Get Your Project ID

1. **Visit Reown Cloud**: https://cloud.reown.com

2. **Sign up or Log in**:
   - Create a free account if you don't have one
   - Or log in with your existing account

3. **Create a New Project**:
   - Click "Create Project" or "New Project"
   - Give it a name (e.g., "Ticketing Platform")
   - Select your use case

4. **Copy Your Project ID**:
   - After creating the project, you'll see your Project ID
   - It looks like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

5. **Set Up Environment Variable**:
   
   Create a `.env.local` file in the `frontend` directory:
   
   ```bash
   cd frontend
   ```
   
   Create the file:
   ```bash
   # Windows PowerShell
   echo "NEXT_PUBLIC_PROJECT_ID=your_actual_project_id_here" > .env.local
   
   # Or manually create .env.local with:
   NEXT_PUBLIC_PROJECT_ID=your_actual_project_id_here
   ```
   
   Replace `your_actual_project_id_here` with your actual Project ID from Reown.

6. **Restart the Dev Server**:
   ```bash
   npm run dev
   ```

## Alternative: Use Without Project ID (Limited)

If you want to test without setting up Reown, you can modify the code to skip the remote config fetch, but this is not recommended for production.

## Troubleshooting

- **403 Forbidden**: Make sure you're using a valid Project ID (not "YOUR_PROJECT_ID")
- **Still seeing errors**: Make sure `.env.local` is in the `frontend` directory (not the root)
- **Changes not taking effect**: Restart the dev server after creating/updating `.env.local`

## Important Notes

- Never commit `.env.local` to version control (it's already in `.gitignore`)
- The Project ID is public and safe to use in frontend code
- Free tier includes generous limits for development

