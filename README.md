# Creative Hub - African Creative Community Platform

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PHP Version](https://img.shields.io/badge/php-%3E%3D7.2-8892BF.svg)](https://php.net/)
[![MySQL Version](https://img.shields.io/badge/mysql-%3E%3D5.7-4479A1.svg)](https://www.mysql.com/)

## Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
  - [Step 1: Install XAMPP](#step-1-install-xampp)
  - [Step 2: Clone or Download Project](#step-2-clone-or-download-project)
  - [Step 3: Database Setup](#step-3-database-setup)
  - [Step 4: Configure Application](#step-4-configure-application)
  - [Step 5: Start Services](#step-5-start-services)
- [Project Structure](#project-structure)
- [User Guide](#user-guide)
- [Admin Panel](#admin-panel)
- [API Endpoints](#api-endpoints)
- [Troubleshooting](#troubleshooting)
- [Security Considerations](#security-considerations)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**Creative Hub** is a comprehensive web platform designed to empower African creatives by providing a centralized space for:
- **Portfolio Management**: Showcase creative work with images and videos
- **Project Collaboration**: Create and join collaborative creative projects
- **Learning Resources**: Access and share tutorials, courses, and educational content
- **Networking**: Connect with other creatives across 50+ African countries
- **Messaging**: Real-time communication between platform members
- **Community Building**: Rate resources, bookmark content, and engage with peers

This platform is built using the traditional LAMP (Linux/Apache/MySQL/PHP) stack, optimized for XAMPP environments, making it accessible for local development and deployment on shared hosting.

---

## Features

### User Features
- **User Registration & Authentication**
  - Secure password hashing using `password_hash()`
  - Email verification system (optional)
  - Session-based authentication
  
- **Portfolio System**
  - Upload images (JPG, PNG, GIF, WebP) and videos (MP4, WebM, MOV, AVI)
  - Organize work by categories and tags
  - Public portfolio viewing
  - Edit and delete portfolio items

- **Project Collaboration**
  - Create projects with descriptions, categories, and skill requirements
  - Join existing projects
  - Project messaging and file sharing
  - Track team size and project status

- **Learning Resources**
  - Browse tutorials, articles, videos, courses, and templates
  - Filter by category and skill level (Beginner/Intermediate/Advanced)
  - Rate and review resources
  - Bookmark favorite content

- **Messaging System**
  - Direct messaging between users
  - Real-time conversation updates (3-second polling)
  - Message read status tracking
  - Conversation history

- **User Discovery**
  - Search for other creatives
  - Follow/unfollow users
  - View public profiles

- **Notifications**
  - Real-time notification system
  - Unread message badges
  - Activity notifications

### Admin Features
- **Dashboard Overview**
  - User statistics
  - Project analytics
  - Resource tracking
  - Portfolio item counts

- **Content Moderation**
  - Review flagged content
  - Approve or remove projects, resources, and portfolio items
  - Content filtering by type

- **User Management**
  - View all registered users
  - Suspend/restore user accounts
  - Search and filter users

---

## Technology Stack

### Frontend
- **HTML5**: Semantic markup for structure
- **CSS3**: Custom styles with CSS variables for theming
- **Vanilla JavaScript (ES6+)**: No frameworks, pure JavaScript for all interactions
- **Font Awesome 6.0**: Icon library
- **Google Fonts (Poppins)**: Typography

### Backend
- **PHP 7.2+**: Server-side scripting
- **PDO (PHP Data Objects)**: Database abstraction layer
- **Session Management**: PHP sessions for authentication

### Database
- **MySQL 5.7+ / MariaDB 10.4+**: Relational database
- **InnoDB Engine**: ACID-compliant storage

### Server Environment
- **XAMPP**: Cross-platform Apache/MySQL/PHP distribution
- **Apache 2.4+**: Web server
- **mod_rewrite**: URL routing (if needed)

---

## Prerequisites

Before setting up Creative Hub, ensure you have:

1. **Operating System**: Windows, macOS, or Linux
2. **XAMPP**: Version 7.2 or higher (includes PHP, MySQL, and Apache)
3. **Web Browser**: Modern browser (Chrome, Firefox, Safari, Edge)
4. **Text Editor**: VS Code, Sublime Text, or any code editor (for configuration)
5. **Minimum 500MB free disk space**
6. **Basic knowledge of**: PHP, MySQL, and command line/terminal operations

---

## Installation & Setup

### Step 1: Install XAMPP

#### Windows
1. **Download XAMPP**:
   - Visit [https://www.apachefriends.org/](https://www.apachefriends.org/)
   - Download XAMPP for Windows (PHP 7.2 or higher)
   - File size: ~150MB

2. **Install XAMPP**:
   - Run the installer (e.g., `xampp-windows-x64-7.4.33-0-VC15-installer.exe`)
   - Choose installation directory (default: `C:\xampp`)
   - Select components: Apache, MySQL, PHP, phpMyAdmin (all selected by default)
   - Complete the installation wizard

3. **Launch XAMPP Control Panel**:
   - Open `C:\xampp\xampp-control.exe`
   - Pin it to taskbar for easy access

#### macOS
1. **Download XAMPP**:
   - Visit [https://www.apachefriends.org/](https://www.apachefriends.org/)
   - Download XAMPP for OS X
   - File format: `.dmg`

2. **Install XAMPP**:
   - Open the `.dmg` file
   - Drag XAMPP to Applications folder
   - Open XAMPP from Applications

3. **Launch XAMPP Manager**:
   - Navigate to `/Applications/XAMPP/`
   - Run `manager-osx`

#### Linux
1. **Download XAMPP**:
   ```bash
   wget https://www.apachefriends.org/xampp-files/7.4.33/xampp-linux-x64-7.4.33-0-installer.run
   ```

2. **Make installer executable**:
   ```bash
   chmod +x xampp-linux-x64-7.4.33-0-installer.run
   ```

3. **Run installer**:
   ```bash
   sudo ./xampp-linux-x64-7.4.33-0-installer.run
   ```

4. **Start XAMPP**:
   ```bash
   sudo /opt/lampp/lampp start
   ```

---

### Step 2: Clone or Download Project

#### Option A: Using Git
```bash
cd C:\xampp\htdocs  # Windows
# OR
cd /Applications/XAMPP/htdocs  # macOS
# OR
cd /opt/lampp/htdocs  # Linux

git clone https://github.com/mutabazi-bruno/creative-hub.git
```

#### Option B: Manual Download
1. Download the project ZIP file
2. Extract to XAMPP's `htdocs` directory:
   - **Windows**: `C:\xampp\htdocs\creative-hub`
   - **macOS**: `/Applications/XAMPP/htdocs/creative-hub`
   - **Linux**: `/opt/lampp/htdocs/creative-hub`

**Important**: Ensure the folder name is `creative-hub` (lowercase, with hyphen) as the application uses this path in API calls.

---

### Step 3: Database Setup

#### Start MySQL Service
1. **Open XAMPP Control Panel**
2. **Start Apache** (click "Start" button next to Apache)
3. **Start MySQL** (click "Start" button next to MySQL)
4. Wait for both services to show green "Running" status

#### Create Database Using phpMyAdmin

1. **Access phpMyAdmin**:
   - Open your browser
   - Navigate to: `http://localhost/phpmyadmin`
   - Default credentials: Username `root`, no password (leave blank)

2. **Create Database**:
   - Click on "New" in the left sidebar
   - Database name: `creative_hub`
   - Collation: `utf8mb4_general_ci`
   - Click "Create"

3. **Import Database Schema**:
   - Select `creative_hub` database from left sidebar
   - Click "Import" tab at the top
   - Click "Choose File"
   - Navigate to `creative-hub/Database/creative_hub.sql`
   - Click "Go" at the bottom of the page
   - Wait for success message: "Import has been successfully finished"

#### Verify Database Import

After import, you should see these tables:
- `admins`
- `bookmarks`
- `contact_messages`
- `conversations`
- `conversation_participants`
- `flags`
- `followers`
- `learning_resources`
- `messages`
- `notifications`
- `portfolio_items`
- `project_files`
- `project_messages`
- `project_participants`
- `projects`
- `ratings`
- `users`

**Default Admin Account** (created during import):
- Username: `admin`
- Password: `admin123`
- Email: `admin@example.com`

---

### Step 4: Configure Application

#### Database Configuration

1. **Open configuration file**:
   ```
   creative-hub/php/config.php
   ```

2. **Verify default settings**:
   ```php
   <?php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'creative_hub');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   ```

3. **Modify if needed**:
   - If you set a MySQL root password during XAMPP setup, update `DB_PASS`
   - If using a different database name, update `DB_NAME`
   - If using a different MySQL user, update `DB_USER`

#### File Upload Permissions

Ensure these directories are writable:

**Windows**:
- Right-click folders → Properties → Security → Edit → Add write permissions

**macOS/Linux**:
```bash
cd /path/to/creative-hub
chmod -R 755 assets/
chmod -R 755 assets/portfolio/
chmod -R 755 assets/avatars/
chmod -R 755 assets/resources/
```

---

### Step 5: Start Services

#### Using XAMPP Control Panel

1. **Windows**:
   - Open `C:\xampp\xampp-control.exe`
   - Click "Start" for Apache
   - Click "Start" for MySQL
   - Both should show green "Running" status

2. **macOS**:
   - Open XAMPP Manager from Applications
   - Click "Start All" or start Apache and MySQL individually

3. **Linux**:
   ```bash
   sudo /opt/lampp/lampp start
   ```

#### Verify Installation

1. **Test Apache**:
   - Open browser
   - Go to: `http://localhost`
   - You should see XAMPP dashboard

2. **Test Database Connection**:
   - Go to: `http://localhost/creative-hub/php/test_db.php`
   - Expected output: `✅ Database connected successfully!`

3. **Access Creative Hub**:
   - Go to: `http://localhost/creative-hub/`
   - You should see the Creative Hub homepage

#### First-Time Setup Checklist

- [ ] XAMPP Apache and MySQL services running
- [ ] Database `creative_hub` created
- [ ] All tables imported (17 tables total)
- [ ] File permissions set for upload directories
- [ ] Application loads at `http://localhost/creative-hub/`
- [ ] Admin panel accessible (login with admin/admin123)

---

## Project Structure

```
creative-hub/
│
├── index.html              # Main application page (single-page architecture)
├── script.js               # Frontend JavaScript (1984 lines)
├── styles.css              # Application styles (1599 lines)
├── admin.html              # Admin panel HTML (if separate)
├── README.md               # This file
│
├── assets/                 # Static assets and uploads
│   ├── portfolio/          # User portfolio uploads (images/videos)
│   ├── avatars/            # User profile pictures
│   ├── resources/          # Learning resource files
│   └── *.jpg, *.png        # Static images (logos, banners)
│
├── php/                    # Backend PHP scripts (26 files)
│   ├── config.php          # Database configuration
│   ├── auth.php            # Authentication check
│   ├── login.php           # User login endpoint
│   ├── register.php        # User registration endpoint
│   ├── logout.php          # Session destruction
│   │
│   ├── get_profile.php     # Fetch user profile data
│   ├── save_profile.php    # Update user profile
│   │
│   ├── get_portfolio.php   # Fetch portfolio items
│   ├── upload_portfolio.php # Upload portfolio file
│   ├── delete_portfolio.php # Delete portfolio item
│   ├── update_portfolio.php # Edit portfolio item
│   ├── get_public_portfolio.php # Public portfolio view
│   │
│   ├── get_projects.php    # Fetch all projects
│   ├── create_project.php  # Create new project
│   ├── join_project.php    # Join existing project
│   ├── get_project_details.php # Project information
│   ├── get_project_files.php   # Project file attachments
│   ├── upload_project_file.php # Upload project files
│   ├── get_project_messages.php # Project-specific messages
│   ├── send_project_message.php # Send project message
│   │
│   ├── get_resources.php   # Fetch learning resources
│   ├── upload_resource.php # Create new resource
│   ├── rate_resource.php   # Rate and review resource
│   ├── bookmark_resource.php # Toggle bookmark
│   │
│   ├── get_conversations.php # User's conversation list
│   ├── get_messages.php    # Messages in conversation
│   ├── send_message.php    # Send direct message
│   ├── start_conversation.php # Create new conversation
│   │
│   ├── search_users.php    # Search platform users
│   ├── follow_user.php     # Follow/unfollow user
│   │
│   ├── get_notifications.php # User notifications
│   ├── mark_notification_read.php # Mark as read
│   ├── get_unread_count.php # Unread message count
│   │
│   ├── check_admin.php     # Verify admin status
│   ├── admin_stats.php     # Admin dashboard statistics
│   ├── admin_users.php     # User management data
│   ├── admin_user_action.php # Suspend/restore users
│   ├── flagged_content.php # Flagged items
│   ├── moderate_item.php   # Approve/remove content
│   │
│   ├── contact.php         # Contact form handler
│   ├── forgot_password.php # Password reset request
│   ├── reset_password.php  # Password reset execution
│   ├── verify_email.php    # Email verification
│   ├── deactivate_account.php # Account deactivation
│   ├── delete_account.php  # Permanent account deletion
│   └── test_db.php         # Database connection test
│
└── Database/
    └── creative_hub.sql    # Database schema and seed data (672 lines)
```

---

## User Guide

### Registration & Login

#### Creating an Account
1. Click "Sign Up" button in navigation
2. Fill in required fields:
   - Username (unique)
   - Full Name
   - Email (unique)
   - Phone Number
   - Country (select from dropdown)
   - Password (minimum 6 characters)
3. Click "Create Account"
4. Note the verification token in console (for testing without email)
5. Login with your credentials

#### Login Process
1. Click "Login" button
2. Enter email/username and password
3. Click "Sign In"
4. On success, you'll be redirected to homepage with user menu visible

### Portfolio Management

#### Uploading Portfolio Items
1. Login to your account
2. Navigate to "Portfolio" section
3. Click "Upload Portfolio" or similar button
4. Fill in the upload form:
   - **File**: Select image (JPG, PNG, GIF, WebP) or video (MP4, WebM, MOV, AVI)
   - **Title**: Name of your work
   - **Description**: Detailed description
   - **Category**: Design, Animation, Film, Music, Writing, Photography, Other
   - **Tags**: Comma-separated keywords
5. Click "Upload"
6. Item appears in your portfolio immediately

#### Managing Portfolio
- **View**: All items displayed in grid layout
- **Edit**: Click edit icon to modify title, description, category, tags
- **Delete**: Click delete icon and confirm
- **Visibility**: Currently all items are public (future: private option)

### Project Collaboration

#### Creating a Project
1. Navigate to "Projects" section
2. Click "Create New Project"
3. Fill in project details:
   - **Title**: Project name
   - **Description**: What the project is about
   - **Category**: Type of creative work
   - **Skills Needed**: Comma-separated skills (e.g., "Video Editing, 3D Animation")
   - **Team Size**: Number of collaborators needed
   - **Privacy**: Public or private project
4. Click "Create Project"

#### Joining a Project
1. Browse available projects
2. Click "Join Project" on any project card
3. Confirmation message appears
4. You're now a project participant

#### Project Communication
- Access project-specific messaging
- Upload project files
- View team members
- Track project progress

### Learning Resources

#### Browsing Resources
1. Navigate to "Learning" section
2. Use filters:
   - **Category**: Tutorial, Article, Video, Course, Template
   - **Skill Level**: Beginner, Intermediate, Advanced
3. Click on resource to view details

#### Rating Resources
1. Click on a resource
2. Select star rating (1-5 stars)
3. Write optional comment
4. Submit rating

#### Bookmarking
- Click bookmark icon on any resource
- Access bookmarked content from your profile
- Toggle to remove bookmark

### Messaging

#### Starting a Conversation
1. Find a user through search or discovery
2. Click "Message" button on their profile
3. Type your message
4. Press "Send"

#### Managing Conversations
- View all conversations in Messages section
- Unread count badge shows new messages
- Click conversation to open message thread
- Messages update automatically every 3 seconds
- Send text messages instantly

### User Discovery

#### Search for Creatives
1. Click search icon or "Discover" button
2. Enter username, name, or keywords
3. Browse search results
4. View public profiles
5. Follow interesting users

#### Following
- Click "Follow" button on user profile
- See follower/following counts
- Unfollow by clicking "Unfollow"

---

## Admin Panel

### Accessing Admin Panel

1. **Login as Admin**:
   - Username: `admin`
   - Password: `admin123` (change immediately after first login)

2. **Admin Button**:
   - After login, a floating admin button appears (shield icon)
   - Click to open admin dashboard

### Admin Features

#### Overview Tab
- **Total Users**: Registered user count
- **Total Projects**: Platform project count
- **Total Resources**: Learning resources count
- **Portfolio Items**: Total portfolio uploads

#### Flagged Content Tab
- View all flagged items (reported by users)
- Filter by type: Projects, Resources, Portfolio
- Actions:
  - **Approve**: Keep content on platform
  - **Remove**: Delete content permanently
- Search functionality

#### User Management Tab
- View all registered users
- Filter by status: Active, Suspended, All
- Search by username/name/email
- Actions:
  - **Suspend**: Temporarily disable user account
  - **Restore**: Reactivate suspended account
  - **View Profile**: See user details

#### Content Management Tab
- View all projects, resources, and portfolio items
- Filter by content type
- Search by title/keywords
- Moderate content directly

---

## API Endpoints

### Authentication
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/register.php` | POST | Create new user account | No |
| `/php/login.php` | POST | User login | No |
| `/php/logout.php` | GET | End user session | Yes |
| `/php/auth.php` | GET | Check auth status | Yes |
| `/php/check_admin.php` | GET | Verify admin status | Yes |

### User Profile
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/get_profile.php` | GET | Fetch user profile | Yes |
| `/php/save_profile.php` | POST | Update profile | Yes |
| `/php/get_public_portfolio.php` | GET | Public portfolio view | No |

### Portfolio
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/get_portfolio.php` | GET | User's portfolio items | Yes |
| `/php/upload_portfolio.php` | POST | Upload new item | Yes |
| `/php/update_portfolio.php` | POST | Edit portfolio item | Yes |
| `/php/delete_portfolio.php` | POST | Delete item | Yes |

### Projects
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/get_projects.php` | GET | All projects | No |
| `/php/create_project.php` | POST | Create project | Yes |
| `/php/join_project.php` | POST | Join project | Yes |
| `/php/get_project_details.php` | GET | Project info | Yes |
| `/php/get_project_files.php` | GET | Project attachments | Yes |
| `/php/upload_project_file.php` | POST | Upload file to project | Yes |
| `/php/get_project_messages.php` | GET | Project chat messages | Yes |
| `/php/send_project_message.php` | POST | Send project message | Yes |

### Learning Resources
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/get_resources.php` | GET | All resources | No |
| `/php/upload_resource.php` | POST | Create resource | Yes |
| `/php/rate_resource.php` | POST | Rate and review | Yes |
| `/php/bookmark_resource.php` | POST | Toggle bookmark | Yes |

### Messaging
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/get_conversations.php` | GET | User's conversations | Yes |
| `/php/get_messages.php` | GET | Conversation messages | Yes |
| `/php/send_message.php` | POST | Send message | Yes |
| `/php/start_conversation.php` | POST | New conversation | Yes |

### User Discovery
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/search_users.php` | GET | Search users | Yes |
| `/php/follow_user.php` | POST | Follow/unfollow | Yes |

### Notifications
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/get_notifications.php` | GET | User notifications | Yes |
| `/php/mark_notification_read.php` | POST | Mark as read | Yes |
| `/php/get_unread_count.php` | GET | Unread message count | Yes |

### Admin
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/admin_stats.php` | GET | Dashboard statistics | Admin |
| `/php/admin_users.php` | GET | All users | Admin |
| `/php/admin_user_action.php` | POST | Suspend/restore user | Admin |
| `/php/flagged_content.php` | GET | Flagged items | Admin |
| `/php/moderate_item.php` | POST | Approve/remove content | Admin |

### Utility
| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/php/contact.php` | POST | Contact form | No |
| `/php/forgot_password.php` | POST | Password reset request | No |
| `/php/reset_password.php` | POST | Reset password | No |
| `/php/verify_email.php` | GET | Email verification | No |
| `/php/test_db.php` | GET | Test DB connection | No |

---

## Troubleshooting

### XAMPP Issues

#### Apache Won't Start
**Problem**: Port 80 or 443 already in use

**Solution**:
1. Check for conflicting applications (Skype, IIS, other web servers)
2. Change Apache port:
   - Open XAMPP Control Panel
   - Click "Config" next to Apache
   - Select "httpd.conf"
   - Find `Listen 80` and change to `Listen 8080`
   - Find `ServerName localhost:80` and change to `ServerName localhost:8080`
   - Save and restart Apache
   - Access site at `http://localhost:8080/creative-hub/`

#### MySQL Won't Start
**Problem**: Port 3306 already in use

**Solution**:
1. Check Task Manager for existing MySQL processes
2. Stop conflicting services
3. Change MySQL port:
   - XAMPP Control Panel → Config (MySQL) → my.ini
   - Find `port=3306` and change to `port=3307`
   - Update `php/config.php`: `define('DB_HOST', 'localhost:3307');`
   - Restart MySQL

### Database Issues

#### Connection Failed Error
**Symptoms**: "Database connection failed" message

**Solutions**:
1. Verify MySQL is running in XAMPP Control Panel
2. Check credentials in `php/config.php`
3. Test connection: `http://localhost/creative-hub/php/test_db.php`
4. Verify database exists in phpMyAdmin
5. Check MySQL error logs: `xampp/mysql/data/mysql_error.log`

#### Tables Not Found
**Symptoms**: SQL errors mentioning missing tables

**Solutions**:
1. Re-import database:
   - phpMyAdmin → creative_hub → Import
   - Select `Database/creative_hub.sql`
2. Verify all 17 tables exist
3. Check for import errors in phpMyAdmin

#### Unknown Column Errors
**Symptoms**: `Unknown column 'column_name'` in SQL

**Solutions**:
1. Database schema may be outdated
2. Check for migration scripts
3. Manually add missing columns (check table structure in SQL file)

### File Upload Issues

#### Upload Fails
**Symptoms**: "Failed to save file" or permission errors

**Solutions**:

**Windows**:
1. Right-click `creative-hub/assets/` folder
2. Properties → Security → Edit
3. Add "Users" group with Modify permissions
4. Apply to all subfolders

**macOS/Linux**:
```bash
cd /path/to/creative-hub
sudo chmod -R 755 assets/
sudo chown -R _www:_www assets/  # macOS
# OR
sudo chown -R www-data:www-data assets/  # Linux
```

#### File Size Limit
**Symptoms**: Large files fail to upload

**Solutions**:
1. Edit `php.ini` (XAMPP Control Panel → Config → PHP):
   ```ini
   upload_max_filesize = 50M
   post_max_size = 50M
   max_execution_time = 300
   ```
2. Restart Apache
3. Verify changes: `http://localhost/creative-hub/php/test.php`
   ```php
   <?php phpinfo(); ?>
   ```

### Session Issues

#### Logged Out Unexpectedly
**Symptoms**: Random logouts, session loss

**Solutions**:
1. Check PHP session settings in `php.ini`:
   ```ini
   session.gc_maxlifetime = 1440
   session.cookie_lifetime = 0
   ```
2. Verify `session_start()` is called in PHP files
3. Check browser cookies (not blocked)
4. Clear browser cache and cookies

#### Session Variables Not Persisting
**Solutions**:
1. Check session save path exists and is writable:
   ```php
   <?php
   echo session_save_path();
   ?>
   ```
2. Verify `php/config.php` is included before `session_start()`

### JavaScript Errors

#### Modals Not Opening
**Symptoms**: Clicking buttons doesn't open modals

**Solutions**:
1. Check browser console for errors (F12)
2. Verify `script.js` is loaded: View Page Source → Check `<script src="script.js">`
3. Clear browser cache (Ctrl+Shift+Delete)
4. Check for JavaScript errors blocking execution

#### AJAX Calls Failing
**Symptoms**: "Failed to fetch" errors

**Solutions**:
1. Verify correct API path: `/Creative-hub/php/` (case-sensitive)
2. Check network tab in DevTools
3. Ensure Apache is running
4. Check PHP error logs: `xampp/apache/logs/error.log`

### Common Error Messages

#### "Not logged in"
- Session expired or not set
- Clear cookies and login again
- Check `php/auth.php` for session validation

#### "Invalid credentials"
- Wrong username/password
- Check database for user existence
- Verify password is hashed (not plain text)

#### "Database error"
- SQL syntax error or missing table
- Check PHP error logs
- Verify database structure matches SQL file

#### "Invalid JSON"
- Malformed JSON in POST request
- Check Content-Type header
- Verify FormData vs JSON.stringify usage

### Performance Issues

#### Slow Page Load
**Solutions**:
1. Optimize images (compress before upload)
2. Enable gzip compression in `.htaccess`:
   ```apache
   <IfModule mod_deflate.c>
     AddOutputFilterByType DEFLATE text/html text/css application/javascript
   </IfModule>
   ```
3. Check MySQL slow query log
4. Add database indexes (see SQL file)

#### Messages Lag
- Reduce polling interval in `script.js` (currently 3 seconds)
- Implement WebSockets for real-time (advanced)
- Check network latency

---

## Security Considerations

### Current Security Features
- ✅ Password hashing with `password_hash()` (bcrypt)
- ✅ Prepared statements (PDO) for SQL injection prevention
- ✅ Session-based authentication
- ✅ Input sanitization for emails (`filter_input`)
- ✅ File type validation for uploads
- ✅ CSRF protection via session validation
- ✅ XSS prevention with `escapeHTML()` function

### Recommended Production Security

#### Before Going Live

1. **Change Default Admin Password**:
   ```sql
   UPDATE admins SET password = '$2y$10$newhashedpassword' WHERE username = 'admin';
   ```

2. **Enable HTTPS**:
   - Obtain SSL certificate (Let's Encrypt, Cloudflare)
   - Configure Apache for SSL
   - Force HTTPS redirects

3. **Database Security**:
   - Create dedicated MySQL user (not root)
   - Set strong password
   - Grant only necessary privileges:
     ```sql
     CREATE USER 'creative_user'@'localhost' IDENTIFIED BY 'strong_password';
     GRANT SELECT, INSERT, UPDATE, DELETE ON creative_hub.* TO 'creative_user'@'localhost';
     FLUSH PRIVILEGES;
     ```

4. **Disable Error Display**:
   ```php
   // In config.php
   ini_set('display_errors', 0);
   ini_set('log_errors', 1);
   error_reporting(E_ALL);
   ```

5. **Implement Rate Limiting**:
   - Limit login attempts
   - Throttle API calls
   - Use CAPTCHA for registration

6. **File Upload Security**:
   - Verify MIME types server-side
   - Rename uploaded files
   - Store outside web root if possible
   - Scan for malware

7. **Content Security Policy**:
   Add to `index.html`:
   ```html
   <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com;">
   ```

8. **Backup Strategy**:
   - Regular database backups (daily)
   - Backup user uploads
   - Test restore procedures

---

## Contributing

We welcome contributions! Here's how you can help:

### Reporting Bugs
1. Check existing issues on GitHub
2. Create detailed bug report with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, PHP version, browser)

### Feature Requests
- Open an issue with `[FEATURE]` prefix
- Describe use case and benefits
- Provide mockups if UI-related

### Code Contributions
1. Fork the repository
2. Create feature branch: `git checkout -b feature/your-feature`
3. Follow existing code style
4. Test thoroughly
5. Commit with clear messages
6. Push and create Pull Request

### Development Guidelines
- Use consistent indentation (2 spaces for JS/HTML, 4 for PHP)
- Comment complex logic
- Sanitize all user inputs
- Use prepared statements for SQL
- Test on multiple browsers
- Keep functions small and focused

---

## License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2025 Creative Hub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR DEALINGS IN THE
SOFTWARE.
```

---

## Contact & Support

- **Email**: b.mutabazi@alustudent.com
- **Website**: https://mutabazi.wuaze.com
- **Github**:https://github.com/mutabazi-bruno/creative-hub
- **GitHub Issues**: Report bugs and request features
- **Community Forum**: [Coming Soonn]

---

## Acknowledgments

- **Font Awesome**: Icon library
- **Google Fonts**: Poppins typography
- **XAMPP**: Local development environment
- **African Creative Community**: Inspiration and feedback

---

## Changelog

### Version 1.0.0 (Current)
- Initial release
- User registration and authentication
- Portfolio management system
- Project collaboration features
- Learning resources platform
- Direct messaging system
- Admin panel with moderation tools
- User discovery and following
- Notifications system

### Upcoming Features
- [ ] Email notifications (SMTP integration)
- [ ] Advanced search filters
- [ ] Export portfolio as PDF
- [ ] Video call integration
- [ ] Payment gateway for premium features
- [ ] Mobile app (React Native)
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Analytics dashboard
- [ ] API documentation (Swagger)

---

**Built with ❤️ for African Creatives**

*Last Updated: November 27, 2025*
