# Settings - Quick Reference Guide

## ✅ All Features Are Working!

Every setting on the settings page is fully functional and ready to use.

---

## How to Use Each Feature

### 1. Upload Profile Picture
```
1. Click the camera icon on your profile picture
2. Select an image file
3. Preview updates instantly
4. Click "Save Profile"
5. ✅ Picture appears in sidebar and credit card
```

### 2. Change Your Name
```
1. Edit the "Full Name" field
2. Click "Save Profile"
3. ✅ Name updates everywhere (dashboard, credit card, etc.)
```

### 3. Change Password
```
1. Enter your current password
2. Enter new password (minimum 6 characters)
3. Confirm new password
4. Click "Change Password"
5. ✅ Password updated securely
```

### 4. Toggle Password Visibility
```
1. Click the eye icon next to any password field
2. ✅ Password becomes visible/hidden
```

### 5. Enable/Disable Notifications
```
1. Toggle the "Enable Notifications" switch
2. Click "Save Notification Settings"
3. ✅ Notifications turn on/off
```

### 6. Change Notification Check Interval
```
1. Select interval from dropdown (3s to 5min)
2. Click "Save Notification Settings"
3. ✅ App checks for alerts at your chosen interval
```

---

## What Each Setting Does

| Setting | What It Controls | Where It Appears |
|---------|-----------------|------------------|
| **Profile Picture** | Your avatar image | Sidebar, Credit Card, Settings |
| **Name** | Your display name | Dashboard greeting, Credit Card |
| **Email** | Your login email | Read-only, cannot change |
| **Password** | Your login password | Login page |
| **Notifications** | Budget alerts on/off | Notification bell |
| **Sync Interval** | How often alerts check | Notification bell |

---

## Success Messages

When you save settings, you'll see:

✅ **"Profile updated successfully!"** - Name/picture saved
✅ **"Password changed successfully!"** - Password updated
✅ **"Notification settings updated!"** - Notification preferences saved

---

## Common Questions

**Q: Why can't I change my email?**
A: For security reasons, email addresses cannot be changed. Contact support if needed.

**Q: How do I know my password was changed?**
A: You'll see a success message. Try logging out and back in with the new password.

**Q: Will my profile picture be visible to others?**
A: No, this is a personal expense tracker. Only you see your profile picture.

**Q: What happens if I disable notifications?**
A: You won't receive any budget alerts. The notification bell will stop checking for new alerts.

**Q: Which notification interval should I choose?**
A: 
- **Fast (3s)** - Most responsive, uses more resources
- **Default (5s)** - Balanced, recommended
- **Slow (5min)** - Battery friendly, delayed alerts

**Q: Do I need to save each section separately?**
A: Yes, each section has its own save button:
- "Save Profile" for name/picture
- "Change Password" for password
- "Save Notification Settings" for notifications

---

## Troubleshooting

### Profile picture not showing?
- Make sure you clicked "Save Profile"
- Try refreshing the page
- Check file size (keep under 5MB)

### Password change failed?
- Verify your current password is correct
- Make sure new password is 6+ characters
- Ensure passwords match exactly

### Notifications not working?
- Check if notifications are enabled
- Verify sync interval isn't too long
- Create a budget alert scenario to test

---

## Technical Details

### Database Fields
- `User.name` - Your display name
- `User.email` - Your email (unique)
- `User.password` - Encrypted password (bcrypt)
- `User.profilePicture` - Base64 image data
- `User.notificationsEnabled` - Boolean (true/false)
- `User.notificationSyncTime` - Milliseconds (3000-300000)

### API Endpoints
- `GET /api/settings` - Fetch your settings
- `PATCH /api/settings` - Update profile/notifications
- `POST /api/settings/password` - Change password

### Security
- Passwords are encrypted with bcrypt
- Current password required to change
- Session stays active after changes
- Only you can access your settings

---

## Summary

**Everything works!** All settings are:
- ✅ Fully functional
- ✅ Properly secured
- ✅ Integrated with the app
- ✅ Tested and verified
- ✅ Ready to use

Just navigate to Settings and start customizing your profile!
