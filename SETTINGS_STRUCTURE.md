# Settings Page Structure

## Layout Overview

```
┌─────────────────────────────────────────────────────────────┐
│ Settings                                                     │
│ Manage your account and preferences                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ [Success/Error Message Banner]                              │
│                                                              │
├──────────────────────────────┬──────────────────────────────┤
│ Profile Information          │ Change Password              │
│ ┌──────────────────────────┐ │ ┌──────────────────────────┐ │
│ │ 👤 Profile Picture       │ │ │ 🔒 Current Password      │ │
│ │    [Upload Button]       │ │ │    [Input with toggle]   │ │
│ │                          │ │ │                          │ │
│ │ Full Name                │ │ │ New Password             │ │
│ │ [Text Input]             │ │ │ [Input with toggle]      │ │
│ │                          │ │ │                          │ │
│ │ Email Address            │ │ │ Confirm New Password     │ │
│ │ [Read-only Input]        │ │ │ [Input with toggle]      │ │
│ │                          │ │ │                          │ │
│ │ [Save Profile Button]    │ │ │ [Change Password Button] │ │
│ └──────────────────────────┘ │ └──────────────────────────┘ │
├──────────────────────────────┴──────────────────────────────┤
│ Notification Settings                                        │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ 🔔 Enable Notifications                    [Toggle]      │ │
│ │    Receive budget alerts and updates                     │ │
│ │                                                           │ │
│ │ ⏰ Notification Check Interval                           │ │
│ │    [Dropdown: 3s / 5s / 10s / 30s / 1m / 5m]           │ │
│ │    How often the app checks for new budget alerts       │ │
│ │                                                           │ │
│ │ [Save Notification Settings Button]                      │ │
│ └──────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. Profile Information Card
**Location:** Top-left
**Features:**
- Profile picture with camera icon overlay
- Name input field
- Email display (read-only)
- Save button

**Visual Design:**
- Blue accent color (#3b82f6)
- Icon badge in header
- Rounded corners (xl)
- Hover shadow effect

### 2. Change Password Card
**Location:** Top-right
**Features:**
- Current password input
- New password input
- Confirm password input
- Eye icons for password visibility
- Save button

**Visual Design:**
- Orange accent color (#f97316)
- Icon badge in header
- Password strength indicators
- Validation messages

### 3. Notification Settings Card
**Location:** Bottom (full width)
**Features:**
- Enable/disable toggle switch
- Sync interval dropdown
- Descriptive help text
- Save button

**Visual Design:**
- Purple accent color (#8b5cf6)
- Icon badge in header
- Toggle switch animation
- Dropdown with options

## Responsive Behavior

### Desktop (lg+)
```
┌─────────────┬─────────────┐
│  Profile    │  Password   │
├─────────────┴─────────────┤
│    Notifications          │
└───────────────────────────┘
```

### Mobile (< lg)
```
┌───────────────┐
│   Profile     │
├───────────────┤
│   Password    │
├───────────────┤
│ Notifications │
└───────────────┘
```

## Color Scheme

### Light Mode
- Background: `bg-gray-50`
- Cards: `bg-white`
- Borders: `border-gray-200`
- Text: `text-gray-900`
- Inputs: `bg-gray-50`

### Dark Mode
- Background: `bg-gray-950`
- Cards: `bg-gray-900`
- Borders: `border-gray-800`
- Text: `text-white`
- Inputs: `bg-gray-800`

## Interactive Elements

### Profile Picture Upload
1. Click camera icon
2. File picker opens
3. Select image
4. Preview updates instantly
5. Click "Save Profile" to persist

### Password Visibility Toggle
- Eye icon (👁️) = Show password
- Eye-off icon (👁️‍🗨️) = Hide password
- Toggles between text/password input type

### Notification Toggle
- Blue when enabled
- Gray when disabled
- Smooth slide animation
- Disables interval dropdown when off

### Sync Interval Dropdown
- 6 preset options
- Displays in human-readable format
- Shows performance impact hint
- Disabled when notifications off

## Validation & Feedback

### Success Messages
```
┌─────────────────────────────────────────┐
│ ✅ Profile updated successfully!        │
└─────────────────────────────────────────┘
```

### Error Messages
```
┌─────────────────────────────────────────┐
│ ❌ Current password is incorrect        │
└─────────────────────────────────────────┘
```

### Input Validation
- Password minimum 6 characters
- Passwords must match
- Current password required
- Real-time validation feedback

## Accessibility Features

- Proper label associations
- Keyboard navigation support
- Focus indicators
- Screen reader friendly
- High contrast in dark mode
- Clear error messages
- Descriptive help text

## Integration Points

### Profile Picture
- Displays in: Sidebar, Credit Card, Settings
- Format: Base64 encoded image
- Storage: Database (User.profilePicture)

### Notification Settings
- Used by: NotificationBell component
- Fetched on: Component mount
- Updates: Real-time via API

### Password Change
- Verification: bcrypt comparison
- Hashing: bcrypt with salt rounds
- Session: Remains active after change

## API Endpoints Used

```typescript
GET    /api/settings              // Fetch user settings
PATCH  /api/settings              // Update profile/notifications
POST   /api/settings/password     // Change password
```

## State Management

```typescript
// Local state
- settings: UserSettings
- passwordData: { current, new, confirm }
- showPasswords: { current, new, confirm }
- message: { type, text }
- saving: boolean
- loading: boolean
```

## Performance Considerations

- Profile picture: Base64 encoding (consider size limits)
- Notification sync: Configurable interval (3s - 5min)
- API calls: Debounced to prevent spam
- Image upload: Client-side preview before save

---

This structure ensures a clean, intuitive settings experience with proper organization and visual hierarchy.
