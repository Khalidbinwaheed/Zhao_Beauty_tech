# Admin Setup Guide

This guide will help you create your first admin user for the Zhao Beauty Tech e-commerce platform.

## Creating an Admin User

### Option 1: Using the Application

1. Open the application in your browser
2. Click "Sign In" in the navigation bar
3. Click "Don't have an account? Sign Up"
4. Register with your admin email and password
5. After registration, you'll need to manually set the admin flag in the database

### Option 2: Directly in Supabase

1. Go to your Supabase Dashboard
2. Navigate to the SQL Editor
3. Run the following SQL query after a user has registered:

```sql
-- Replace 'admin@zhaobeauty.com' with your admin email
UPDATE profiles
SET is_admin = true
WHERE email = 'admin@zhaobeauty.com';
```

### Option 3: During Registration (Database Trigger)

If you want to automatically make specific email addresses admin, you can create a database function:

```sql
-- Create a function to auto-assign admin role
CREATE OR REPLACE FUNCTION auto_assign_admin()
RETURNS TRIGGER AS $$
BEGIN
  -- Add your admin email addresses here
  IF NEW.email IN ('admin@zhaobeauty.com', 'owner@zhaobeauty.com') THEN
    NEW.is_admin = true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS auto_assign_admin_trigger ON profiles;
CREATE TRIGGER auto_assign_admin_trigger
  BEFORE INSERT ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_assign_admin();
```

## Verifying Admin Access

1. Sign in to the application with your admin account
2. Click on your profile icon in the navigation bar
3. You should see "Admin" badge and "Admin Dashboard" option
4. Click "Admin Dashboard" to access the admin panel

## Admin Capabilities

Once you have admin access, you can:

- **Dashboard**: View sales analytics and order statistics
- **Products**: Add, edit, and delete products
- **Orders**: View and manage all customer orders
- **Inventory**: Track and update stock quantities
- **Categories**: Manage product categories (via direct database access)

## Security Best Practices

1. Use a strong password for admin accounts
2. Keep the admin email addresses confidential
3. Regularly review order and product activities
4. Enable two-factor authentication (if available)
5. Limit the number of admin users

## Troubleshooting

### "Access denied. Admin privileges required."

This means your user account doesn't have the admin flag set. Follow the steps above to set `is_admin = true` in your profile.

### Can't see Admin Dashboard option

Make sure you're signed in and your profile has `is_admin = true`. Try signing out and signing back in to refresh your session.

### Changes not reflecting

Clear your browser cache and refresh the page. Also ensure you're using the latest version of the application.

## Default Admin Credentials

For testing purposes, you can create a test admin:

```sql
-- First, register a user through the application
-- Then run this SQL:
UPDATE profiles
SET is_admin = true
WHERE email = 'test@zhaobeauty.com';
```

Remember to change these credentials in production!
