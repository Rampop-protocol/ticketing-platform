# Fix 403 Error - Project ID Already Set

I can see you've already added your Project ID to `.env.local`. The 403 error is likely because:

## Solution: Full Server Restart

The dev server needs a **complete restart** (not just a reload) to pick up the new environment variable.

### Steps:

1. **Stop the current dev server** (Ctrl+C in the terminal)

2. **Start it again**:
   ```bash
   npm run dev
   ```

3. **Clear browser cache** (optional but recommended):
   - Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - Or open in incognito/private window

## Verify It's Working

After restarting, you should:
- ✅ No more 403 errors in console
- ✅ Wallet connect button works
- ✅ Can connect to Celo Sepolia network

## If Still Getting 403

1. **Verify Project ID is correct**:
   - Check your Reown dashboard: https://cloud.reown.com
   - Make sure the Project ID matches exactly

2. **Check .env.local location**:
   - Must be in the `frontend` directory (same level as `package.json`)
   - Not in the root directory

3. **Verify file format**:
   ```
   NEXT_PUBLIC_PROJECT_ID=your_project_id_here
   ```
   - No quotes around the value
   - No spaces around the `=`
   - No trailing spaces

4. **Try a different Project ID**:
   - Create a new project in Reown
   - Use the new Project ID

## Current Status

Your `.env.local` shows:
```
NEXT_PUBLIC_PROJECT_ID=80ad617c75ff0a3e14ee2636f4bbfe56
```

This looks like a valid Project ID format. Just restart the server completely!

