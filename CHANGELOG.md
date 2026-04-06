# Changelog

## [Latest] - Settings & Profile Management

### Added
- **Settings Page** (`/dashboard/settings`)
  - Profile picture upload and management
  - Full name editing
  - Password change functionality with current password verification
  - Notification enable/disable toggle
  - Customizable notification check interval (3s to 5min)
  - Modern, organized UI with separate sections

- **Database Schema Updates**
  - Added `profilePicture` field to User model
  - Added `notificationsEnabled` boolean field (default: true)
  - Added `notificationSyncTime` integer field (default: 5000ms)

- **API Endpoints**
  - `GET /api/settings` - Fetch user settings
  - `PATCH /api/settings` - Update profile and notification settings
  - `POST /api/settings/password` - Change password with validation

- **UI Enhancements**
  - Profile picture displays in sidebar (desktop & mobile)
  - Profile picture shows on credit card
  - Settings link added to navigation menu
  - Password visibility toggles for security
  - Real-time success/error messages

- **Notification System Updates**
  - Respects user's notification enabled/disabled preference
  - Uses user's custom sync interval setting
  - Fetches settings on component mount

### Security
- Password changes require current password verification
- Passwords hashed with bcrypt
- Minimum 6 character password requirement
- Email addresses cannot be changed (security measure)

### User Experience
- Intuitive settings organization
- Clear visual feedback for all actions
- Responsive design for all screen sizes
- Profile pictures enhance personalization
- Flexible notification preferences

### Documentation
- Added SETTINGS_GUIDE.md with comprehensive instructions
- Updated FEATURES.md with settings information
- Added troubleshooting tips

---

## Previous Updates

### Dark Mode Implementation
- Theme toggle in sidebar
- Persistent theme preference
- System preference detection
- All components support dark mode

### Notification System
- Real-time budget alerts
- Low budget warnings (10% remaining)
- Budget depleted notifications
- Over budget alerts
- Dismissible notifications
- Read/unread status tracking

### Modern Design Overhaul
- Clean, professional interface
- Compact stat cards
- Glassmorphism effects
- Premium typography (Inter + Poppins)
- Responsive layouts
- Smooth animations

### Core Features
- Authentication system
- Budget auto-calculation
- Expense tracking
- Date range filtering
- Analytics with charts
- Export functionality
- Mobile-optimized navigation

---

For detailed feature information, see FEATURES.md
For settings help, see SETTINGS_GUIDE.md
