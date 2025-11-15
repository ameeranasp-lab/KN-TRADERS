# Admin Panel Setup Instructions

## How to Create Your First Admin User

Since your app now has authentication and an admin panel, you'll need to set up your first admin user. Follow these steps:

### Step 1: Sign Up for an Account
1. Visit the `/auth` page in your app
2. Click on the "Sign Up" tab
3. Enter your email and password
4. Create your account

### Step 2: Make Yourself an Admin

You have two options to make your account an admin:

#### Option A: Using the Backend Dashboard (Recommended)
1. Click on "Cloud" tab in the Lovable interface
2. Navigate to "Database" → "Tables"
3. Select the `user_roles` table
4. Click "Insert Row"
5. Fill in the following:
   - `user_id`: Your user ID (you can find this in the `auth.users` table)
   - `role`: Select "admin"
6. Click "Save"

#### Option B: Using SQL (Advanced)
1. Open the Backend dashboard
2. Go to SQL Editor
3. Run this query (replace `YOUR_EMAIL_HERE` with your actual email):

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'YOUR_EMAIL_HERE';
```

### Step 3: Access the Admin Panel
1. Log in to your account at `/auth`
2. Navigate to `/admin` to access the admin dashboard
3. You should now see all bookings and have full admin access

## What Can Admins Do?

- **View All Bookings**: See all customer pickup requests in real-time
- **Update Booking Status**: Change status from pending → confirmed → completed
- **View Detailed Information**: Access customer contact info, scrap items, pricing details
- **Monitor Statistics**: Track total bookings, pending requests, today's pickups, and revenue
- **Search & Filter**: Find bookings by customer name, phone, or address
- **Real-time Updates**: Dashboard updates automatically when new bookings arrive

## Security Notes

- Only users with the 'admin' role in the `user_roles` table can access the admin panel
- All admin checks are done server-side using Row Level Security (RLS)
- Customer bookings are public (no login required) but only admins can view them
- Bookings are protected by RLS policies - only authenticated admins can access them

## Troubleshooting

**Can't access admin panel after signing up?**
- Make sure you added the admin role in the `user_roles` table
- Try logging out and logging back in
- Check that your user_id matches the one in the database

**Don't see the backend dashboard?**
- Make sure Lovable Cloud is enabled for your project
- Look for the "Cloud" tab in the Lovable interface

**Need to add more admins?**
- Have them sign up through `/auth`
- Add their user_id to the `user_roles` table with role 'admin'
