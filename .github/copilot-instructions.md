# Creative Hub - AI Coding Agent Instructions

## Project Overview
**Creative Hub** is an African creative community platform built with a traditional LAMP stack (XAMPP). It enables African creatives to showcase portfolios, collaborate on projects, share learning resources, and network with peers across 50+ countries.

### Architecture
- **Frontend**: Single-page HTML with vanilla JavaScript (`index.html`, `script.js`, `styles.css`)
- **Backend**: PHP with PDO/MySQL (`php/` directory, ~26 endpoints)
- **Database**: MySQL on XAMPP with PDO connection pooling
- **Route Pattern**: Frontend routes via modals, backend uses direct PHP file endpoints (`/Creative-hub/php/*.php`)

## Critical Data Flows & Session Management

### User Session & ID Management
- **Session State**: `$_SESSION['user_id']` and `$_SESSION['user_name']` set at login (`php/login.php`)
- **Frontend Session ID**: `currentUserId` global variable must match backend session ID (compare as strings)
- **Critical Bug Pattern**: Type mismatch issues (`String(json.user_id)` in `script.js` line 71 fixes `parseInt` problems)
- **Session Persistence**: `localStorage` also stores `userId`, `userName`, `userLoggedIn` for UI state

### Auth Flow Architecture
1. User submits form → `POST /Creative-hub/php/login.php` with FormData
2. PHP validates password with `password_verify()` and sets `$_SESSION['user_id']`
3. Response JSON includes `user_id`, `name`, `success` flag
4. Frontend stores ID in `currentUserId` **as string** and localStorage
5. **Every protected endpoint checks**: `session_start()` + `if (!isset($_SESSION['user_id'])) exit;`

## Content Management Patterns

### Portfolio System
- **Upload Path**: `POST /Creative-hub/php/upload_portfolio.php` with multipart FormData
- **File Handling**: Stores both `file_path` and `file_type` ('image' or 'video')
- **UI Pattern**: Before upload, shows modal requiring `title`, `description`, `category`, `tags`
- **Retrieval**: `GET /Creative-hub/php/get_portfolio.php` → JSON with items array
- **Delete Pattern**: `POST /Creative-hub/php/delete_portfolio.php` with JSON body `{id}`

### Projects & Resources
- **Project Creation**: Title, description, category (Design/Animation/Film/Music/Writing/Photography/Other), skills_needed (comma-delimited), team_size
- **Resource Categories**: Tutorial, Article, Video, Course, Template
- **Skill Levels**: Beginner, Intermediate, Advanced
- **Retrieval Limit**: Projects/resources default to 6 items (see `php/get_projects.php`)

### Content Rating & Bookmarking
- **Resource Rating**: User submits rating + comment → `rate_resource.php`
- **Bookmarks**: `POST /Creative-hub/php/bookmark_resource.php` toggles user's bookmark
- **Frontend Pattern**: Check `isLoggedIn()` before allowing actions, redirect to login if needed

## Messaging & Real-Time Communication

### Conversation Management
- **Conversation Model**: Many-to-many between users via `conversation_participants` table
- **Creation**: `POST /Creative-hub/php/start_conversation.php` checks for existing conv before creating
- **Anti-Pattern Guard**: Prevents self-conversations with check `if ($userId === $_SESSION['user_id'])`
- **Retrieval**: `GET /Creative-hub/php/get_conversations.php` → list with `last_message` and `other_name`

### Message Flow (Critical Implementation)
- **Polling Interval**: JavaScript polls `GET /Creative-hub/php/get_messages.php?conversation_id=X` every 3 seconds
- **Deduplication**: Frontend removes duplicates by tracking seen message IDs in Sets
- **Silent Updates**: `loadMessages(id, true)` only appends new messages, `false` clears and rebuilds
- **Message Append Logic**: Compare `String(m.sender_id) === String(currentUserId)` to determine styling (right-align for user's own messages)
- **Scroll Management**: Always `box.scrollTop = box.scrollHeight` after appending

## Form Submission Patterns

### Standard Data Flow
1. Form submit event handler calls `e.preventDefault()` and `e.stopPropagation()`
2. Create `FormData(e.target)` for multipart or `JSON.stringify({...})` for JSON APIs
3. Set `Content-Type: 'application/json'` header only for JSON bodies (not FormData)
4. Response always JSON: `{success: boolean, message: string, ...data}`
5. On success: close modal, reset form, reload affected data (e.g., `loadProjects()`)

### File Handling Pattern
- Use `FormData` for file uploads, append fields: `formData.append('portfolio_file', file)`
- Files stored in `assets/portfolio/` or `assets/avatars/`
- Response includes full `item` object with `file_path` for immediate UI insertion

## UI/UX State Patterns

### Modal System
- All modals follow pattern: `<div id="[name]Modal" class="modal">` with `.show` class to display
- Opening: `openModal(modal)` sets `display='flex'`, prevents body scroll
- Closing: `closeModal(modal)` removes `.show` class, restores scroll
- Backdrop click anywhere closes modal (`window.onclick` listener)

### Toast Notifications
- Pattern: `toast(success: boolean, message: string)`
- Auto-disappears after 4 seconds
- Success messages use green checkmark, error messages use orange warning icon

### Component Initialization
- **Lazy Button Creation**: Admin button created dynamically after `checkAdmin()` returns `is_admin: true`
- **Discovery Button**: Same pattern—created dynamically when user logs in via `initDiscoveryButton()`
- **Event Delegation**: Use direct onclick handlers in HTML strings for dynamically created content (e.g., `onclick="joinProject(${p.id})"`)

## Admin & Moderation

### Admin Panel Access
- Only users with `is_admin = 1` in users table see admin button
- Panel loads from multiple endpoints: `admin_stats.php`, `flagged_content.php`, `admin_users.php`
- **Moderation Actions**: `POST /Creative-hub/php/moderate_item.php` with `{id, action: 'approve'|'remove'}`
- **User Management**: `POST /Creative-hub/php/admin_user_action.php` for suspend/restore actions

## Common Pitfalls & Best Practices

### Type Coercion Bugs
- **Always compare IDs as strings**: `String(m.sender_id) === String(currentUserId)` (see line 669)
- PHP returns integers; JavaScript may parse as strings from JSON—force consistent types

### Session Expiry Handling
- If user's session expires mid-action, PHP returns `{success: false}` but no error code
- Frontend should interpret `success: false` as potential session timeout, suggest re-login
- No automatic session refresh implemented—user must login again

### Cross-Modal State Issues
- If user opens Project modal, creates project, closes, then opens Messages modal—state may be stale
- Pattern: After successful POST, reload related data (`loadProjects()`, `loadLearningResources()`)
- Use `refreshConversations()` explicitly when switching to Messages context

### Error Handling
- All fetch calls wrapped in `try/catch`; always show user-facing toast on error
- `console.error()` is used for debugging (check browser console)
- Silent failures log but don't show toast: `loadMessages(id, true)` with `if (!silent)` guards

## File Structure Reference

### Frontend Entry Points
- `index.html` — Full page with all modals (12KB minified)
- `script.js` — 1001 lines; core module organization by feature (Auth, Portfolio, Projects, Resources, Messaging, Admin)
- `styles.css` — 1599 lines; CSS variables for branding (`--primary-color: #ff6b35`)

### PHP Endpoints (organized by domain)
- **Auth**: `login.php`, `register.php`, `logout.php`, `auth.php`, `check_admin.php`
- **Profile**: `get_profile.php`, `save_profile.php`
- **Portfolio**: `get_portfolio.php`, `upload_portfolio.php`, `delete_portfolio.php`
- **Projects**: `get_projects.php`, `create_project.php`, `join_project.php`
- **Resources**: `get_resources.php`, `upload_resource.php`, `rate_resource.php`, `bookmark_resource.php`
- **Messaging**: `get_conversations.php`, `get_messages.php`, `send_message.php`, `start_conversation.php`
- **User Discovery**: `search_users.php`, `follow_user.php`
- **Admin**: `admin_stats.php`, `admin_users.php`, `admin_user_action.php`, `flagged_content.php`, `moderate_item.php`
- **Utility**: `config.php`, `contact.php`, `test_db.php`

### Key Implementation Files to Reference
- `php/config.php` — PDO connection setup; defines `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`
- `script.js:18-40` — Utility functions: `toast()`, `openModal()`, `closeModal()`, `isLoggedIn()`
- `script.js:128-160` — User data loading and profile form submission
- `script.js:450-700` — Messaging system (critical: message deduplication, type coercion)
- `script.js:850-950` — Admin system and user moderation

## Development Workflow

### Local Testing
- XAMPP running with MySQL started
- Database `creative_hub` pre-populated with schema and seed data
- Access via `http://localhost/Creative-hub/` (path case-sensitive)
- All API calls use `/Creative-hub/php/` path prefix

### Debugging Tips
- Check browser DevTools Console for `console.error()` and `console.log()` statements (currentUserId tracking)
- Check Network tab to inspect fetch request/response bodies
- Check localStorage for session persistence state
- Verify `$_SESSION` values set by echoing in PHP (not ideal but works in development)

---

**Last Updated**: 2025-11-26  
**Platform**: African creative community for portfolios, projects, resources, and networking  
**Tech Stack**: PHP 7.2+, MySQL 5.7+, Vanilla JS ES6+, CSS3
