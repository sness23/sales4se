# Plan: Add Header, Theme, and Authentication to www-app

## Overview
Add the header, theme, and authentication from docs-app to www-app for a consistent user experience across applications.

## Phase 1: Setup & Dependencies ✓

### 1.1 Install Dependencies
- [x] Install `@supabase/supabase-js` for authentication
- [x] Verify Tailwind CSS is properly configured
- [x] Check environment variables setup

### 1.2 Environment Configuration
- [x] Copy `.env.example` if needed
- [x] Add VITE_SUPABASE_URL to www-app/.env
- [x] Add VITE_SUPABASE_ANON_KEY to www-app/.env

## Phase 2: Theme & Styling ✓

### 2.1 Copy Theme Files
- [x] Copy color scheme from docs-app to www-app
- [x] Update Tailwind config if needed
- [x] Copy global CSS styles from docs-app

### 2.2 Apply Theme
- [x] Update background colors to match docs-app
- [x] Update text colors and gradients
- [x] Ensure consistent spacing and borders

## Phase 3: Header Component ✓

### 3.1 Copy Header Component
- [x] Copy Header component from docs-app/src/components/
- [x] Copy UserMenu component from docs-app/src/components/
- [x] Copy any shared assets (logo, icons)

### 3.2 Adapt Header for www-app
- [x] Update header title from "Docs" to "Videos" or "WWW"
- [x] Remove docs-specific navigation if any
- [x] Keep user menu and settings

## Phase 4: Authentication ✓

### 4.1 Copy Auth Context
- [x] Copy AuthContext from docs-app/src/contexts/
- [x] Copy Login component from docs-app/src/components/
- [x] Ensure Supabase client is properly initialized

### 4.2 Integrate Auth
- [x] Wrap App with AuthProvider
- [x] Add login redirect logic
- [x] Protect video routes with auth check
- [x] Add logout functionality

## Phase 5: User Settings ✓

### 5.1 Copy Settings Components
- [x] Copy SettingsModal from docs-app
- [x] Copy any settings-related utilities
- [x] Adapt settings for www-app specific needs

### 5.2 Integrate Settings
- [x] Add settings state management
- [x] Wire up settings modal to UserMenu
- [x] Test settings persistence

## Phase 6: Integration & Testing (IN PROGRESS)

### 6.1 App Integration
- [x] Update main App.tsx to include Header
- [x] Update layout to accommodate header
- [x] Ensure player and list views work with header

### 6.2 Testing
- [ ] Test login flow
- [ ] Test logout flow
- [ ] Test settings modal
- [ ] Test video playback with header
- [ ] Test list view with header
- [ ] Test responsive design

## Phase 7: Cleanup

### 7.1 Code Cleanup
- [ ] Remove unused imports
- [ ] Remove debug console.logs if desired
- [ ] Ensure consistent code style

### 7.2 Documentation
- [ ] Update www-app README if needed
- [ ] Document new environment variables
- [ ] Document authentication flow

## Implementation Order

1. Install dependencies (Phase 1.1)
2. Setup environment (Phase 1.2)
3. Copy and apply theme (Phase 2)
4. Copy header components (Phase 3.1)
5. Copy auth components (Phase 4.1)
6. Integrate auth (Phase 4.2)
7. Adapt header (Phase 3.2)
8. Copy settings (Phase 5.1)
9. Integrate everything (Phase 6)
10. Cleanup (Phase 7)

## Notes

- Keep video player keyboard shortcuts working
- Ensure ESC key still toggles list view
- Header should auto-hide in player mode (with HUD)
- Maintain existing video functionality
- Use same Supabase instance as other apps
