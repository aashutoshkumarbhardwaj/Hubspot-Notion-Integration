# 🔗 Pipeline AI Integration Manager

A modern integration manager for connecting to multiple services (HubSpot, Notion, Airtable) with a clean, minimal UI and OAuth 2.0 authentication.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [File Modifications](#file-modifications)

---

## ✨ Features

### HubSpot Integration
- ✅ OAuth 2.0 authorization with state management
- ✅ Fetch contacts, deals, and companies
- ✅ Secure token storage with Redis
- ✅ Automatic token refresh capability
- ✅ Beautiful formatted console output

### Notion Integration
- ✅ OAuth 2.0 authentication
- ✅ Data retrieval and management
- ✅ Secure credential storage

### Airtable Integration
- ✅ OAuth 2.0 authentication
- ✅ Data retrieval and management
- ✅ Secure credential storage

### Frontend Features
- 🎨 Minimal, professional UI design
- 📊 Card-based data display
- ⚡ Real-time loading states
- 🎯 Clean, intuitive UX
- 📱 Responsive design

---

## 🛠️ Tech Stack

### Backend
- **Framework:** FastAPI
- **Language:** Python 3.11+
- **Authentication:** OAuth 2.0
- **Session Storage:** Redis
- **HTTP Client:** httpx (async)

### Frontend
- **Framework:** React 18
- **HTTP Client:** Axios
- **Styling:** Custom CSS (minimal design)
- **Build Tool:** Create React App

### DevOps
- **Process Manager:** Uvicorn (FastAPI)
- **Cache:** Redis

---

## 📁 Project Structure

```
Pipeline AI Assignment/
├── backend/
│   ├── main.py                          # FastAPI app & routes
│   ├── redis_client.py                  # Redis connection utility
│   ├── requirements.txt                 # Python dependencies
│   └── integrations/
│       ├── hubspot.py                   # HubSpot OAuth & API
│       ├── notion.py                    # Notion OAuth & API
│       ├── airtable.py                  # Airtable OAuth & API
│       └── integration_item.py           # Data model
│
├── frontend/
│   ├── package.json                     # NPM dependencies
│   ├── public/                          # Static assets
│   └── src/
│       ├── App.js                       # Main app component
│       ├── App.css                      # App styling
│       ├── integration-form.js          # Integration setup form
│       ├── integration-form.css         # Form styling
│       ├── data-form.js                 # Data display component
│       ├── data-form.css                # Data display styling
│       ├── index.js                     # React entry point
│       ├── index.css                    # Global styles
│       └── integrations/
│           ├── hubspot.js               # HubSpot component
│           ├── notion.js                # Notion component
│           ├── airtable.js              # Airtable component
│           └── integration-common.css   # Shared component styles
│
├── .gitignore                           # Git ignore rules
├── CHANGES_SUMMARY.md                   # Detailed change log
└── README.md                            # This file
```

---

## 📦 Prerequisites

- **Python:** 3.11 or higher
- **Node.js:** 14 or higher
- **npm:** 6 or higher
- **Redis:** 6 or higher
- **Git:** For version control

### Required Environment Variables

```bash
# HubSpot OAuth Credentials
HUBSPOT_CLIENT_ID=your_client_id
HUBSPOT_CLIENT_SECRET=your_client_secret
HUBSPOT_REDIRECT_URI=http://localhost:8000/oauth2callback/hubspot

# Optional: Notion, Airtable credentials follow similar pattern
```

---

## 🚀 Installation

### 1. Clone/Navigate to Project

```bash
cd "/Users/aashutoshkumarbhardwaj/Downloads/Pipeline AI Assignment"
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

### 4. Redis Setup

```bash
# macOS (using Homebrew)
brew install redis
brew services start redis

# Or run directly
redis-server
```

---

## ⚙️ Configuration

### 1. Set Environment Variables

```bash
# In terminal, set HubSpot credentials
export HUBSPOT_CLIENT_ID="your_client_id"
export HUBSPOT_CLIENT_SECRET="your_client_secret"
export HUBSPOT_REDIRECT_URI="http://localhost:8000/oauth2callback/hubspot"

# Verify
echo $HUBSPOT_CLIENT_ID
```

### 2. Create `.env` File (Optional)

```bash
# backend/.env
HUBSPOT_CLIENT_ID=your_client_id
HUBSPOT_CLIENT_SECRET=your_client_secret
HUBSPOT_REDIRECT_URI=http://localhost:8000/oauth2callback/hubspot
```

### 3. Verify Redis Connection

```bash
redis-cli ping
# Expected output: PONG
```

---

## 🎯 Usage

### Start Services (Terminal 1: Backend)

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload
```

Backend runs on: `http://localhost:8000`

### Start Services (Terminal 2: Frontend)

```bash
cd frontend
npm start
```

Frontend runs on: `http://localhost:3000`

### Start Redis (Terminal 3)

```bash
redis-server
```

Redis runs on: `localhost:6379`

---

## 📖 How to Use HubSpot Integration

1. **Open Frontend** → `http://localhost:3000`
2. **Enter User ID** → `TestUser` (or any ID)
3. **Enter Organization ID** → `TestOrg` (or any ID)
4. **Select Integration** → Choose "HubSpot"
5. **Click Connect Button** → Opens OAuth window
6. **Authorize** → Approve HubSpot access in popup
7. **Load Data** → Click "Load Data" button
8. **View Results** → Data displays in cards + console output

### Console Output

Open **Chrome DevTools Console** (F12) to see:

```
================================================================================
🚀 HUBSPOT INTEGRATION - FINAL DATA LIST
================================================================================

📊 Total Items Loaded: 3

👤 CONTACTS (2):
  1. Brian Halligan (Sample Contact) (ID: 464787651317)
  2. Maria Johnson (Sample Contact) (ID: 464821464767)

🏢 COMPANIES (1):
  1. Unknown (ID: 316282107589)

================================================================================
```

---

## 🔌 API Endpoints

### HubSpot Endpoints

#### Authorization
```
POST /integrations/hubspot/authorize
GET  /integrations/hubspot/authorize
```

Query Parameters:
- `user_id` - User identifier
- `org_id` - Organization identifier

#### OAuth Callback
```
GET /integrations/hubspot/oauth2callback
GET /oauth2callback/hubspot (Alternative)
```

Query Parameters:
- `code` - Authorization code from HubSpot
- `state` - State parameter for security validation

#### Credentials
```
POST /integrations/hubspot/credentials
```

Form Data:
- `user_id` - User identifier
- `org_id` - Organization identifier

Returns:
```json
{
  "access_token": "...",
  "refresh_token": "...",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

#### Load Data
```
POST /integrations/hubspot/load
```

Form Data:
- `credentials` - JSON stringified credentials object

Returns:
```json
[
  {
    "id": "464787651317",
    "name": "Brian Halligan",
    "type": "contact",
    "creation_time": "2026-04-01T15:05:26.804Z",
    "last_modified_time": "2026-04-01T15:11:30.045Z",
    "url": "https://app.hubspot.com/"
  },
  ...
]
```

---

## 📝 File Modifications

### Backend Files Modified

1. **`main.py`** (88 lines)
   - Added HubSpot OAuth endpoints
   - Added alternative callback routing
   - Standardized endpoint naming

2. **`integrations/hubspot.py`** (275 lines)
   - OAuth 2.0 implementation
   - Multi-endpoint data fetching
   - Console output formatting
   - Credential management

### Frontend Files Modified

1. **`App.js`** - Minimal header design
2. **`App.css`** - Clean aesthetic styling
3. **`integration-form.js`** - Removed Material-UI, plain HTML
4. **`integration-form.css`** - Minimal form styling
5. **`data-form.js`** - Data display with console logging
6. **`data-form.css`** - Card-based grid layout
7. **`integrations/hubspot.js`** - OAuth component
8. **`integrations/notion.js`** - Notion component
9. **`integrations/airtable.js`** - Airtable component
10. **`integrations/integration-common.css`** (NEW) - Shared component styles
11. **`index.css`** - Global minimal styles

### Configuration Files

1. **`.gitignore`** (NEW) - Git ignore rules
2. **`CHANGES_SUMMARY.md`** (NEW) - Detailed change documentation

---

## 🧪 Testing

### Test HubSpot Authorization Flow

```bash
# 1. Start all services
# 2. Open http://localhost:3000
# 3. Fill in User ID and Org ID
# 4. Select HubSpot
# 5. Click Connect button
# 6. Check backend console for OAuth URL redirect
# 7. Authorize in popup
# 8. Check Chrome DevTools for console output
```

### Test Data Loading

```bash
# 1. After successful authorization
# 2. Click "Load Data" button
# 3. Wait for loading indicator
# 4. View formatted card data
# 5. Open Chrome DevTools (F12)
# 6. Go to Console tab
# 7. See formatted output with emoji indicators
```

### Check Backend Console

```bash
# Terminal 1 should show:
# 🚀 HUBSPOT INTEGRATION - FINAL DATA LIST
# 📊 Total Items Loaded: 3
# 👤 CONTACTS (2):
# ... formatted output ...
```

---

## 🐛 Troubleshooting

### Issue: "No 'Access-Control-Allow-Origin' header"

**Solution:** Backend CORS is configured. Ensure:
- Backend running on `http://localhost:8000`
- Frontend running on `http://localhost:3000`
- CORS middleware is active in `main.py`

### Issue: Redis Connection Error

**Solution:** Ensure Redis is running
```bash
redis-server
# or check if already running
redis-cli ping
```

### Issue: OAuth Callback 404

**Solution:** Verify `HUBSPOT_REDIRECT_URI`
```bash
export HUBSPOT_REDIRECT_URI="http://localhost:8000/oauth2callback/hubspot"
```

### Issue: No Data Displayed

**Solution:** Check:
1. HubSpot credentials are valid
2. Authorization was successful
3. Open Chrome DevTools → Console for error messages
4. Check backend terminal for API errors

---

## 📚 Documentation

For detailed information about all changes made, see: `CHANGES_SUMMARY.md`

---

## 📄 License

This project is part of the Pipeline AI Integration Assessment.

---

## 👤 Author

Created for Pipeline AI Technical Assessment

---

## 🔗 Related Documentation

- [HubSpot API Documentation](https://developers.hubspot.com/)
- [Notion API Documentation](https://developers.notion.com/)
- [Airtable API Documentation](https://airtable.com/api)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)

---

**Last Updated:** April 2, 2026
