# Quick Start Guide

## Get Started in 5 Minutes!

### Step 1: Install Dependencies

\`\`\`bash
npm install
\`\`\`

### Step 2: Setup Environment

Copy and configure your environment file:

\`\`\`bash
cp env.example .env
\`\`\`

**Minimum required changes in .env:**
- Set \`MONGO_URI\` to your MongoDB connection string
- Set \`JWT_SECRET\` to a secure random string

### Step 3: Seed the Database

This creates admin user and sample data:

\`\`\`bash
npm run seed
\`\`\`

### Step 4: Start the Server

**Development mode (with auto-reload):**
\`\`\`bash
npm run dev
\`\`\`

**Production mode:**
\`\`\`bash
npm start
\`\`\`

### Step 5: Access the Application

- **Public Website**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
  - Username: \`admin\`
  - Password: \`admin123\`

---

## That's It! 🎉

Your application is now running. Here's what you can do next:

### Explore the Admin Dashboard
1. Login at http://localhost:3000/admin
2. Add your own products
3. Upload gallery images
4. Configure site settings

### Customize Your Site
1. Update site information in Settings
2. Add your social media links
3. Update contact information
4. Upload your logo

### Important Security Steps
⚠️ **Before going to production:**
1. Change the default admin password
2. Use a strong JWT_SECRET
3. Setup HTTPS/SSL
4. Configure proper MongoDB security
5. Set NODE_ENV to 'production'

---

## Need Help?

- Check the full [README.md](README.md) for detailed documentation
- Review the API endpoints in the README
- Check the logs for any errors

## Project Structure Overview

\`\`\`
📁 Key Directories:
├── controllers/  → Business logic
├── models/      → Database schemas
├── routes/      → API endpoints
├── views/       → Frontend templates
│   ├── pages/   → Public pages
│   └── admin/   → Admin dashboard
├── public/      → Static files
│   └── uploads/ → User uploaded images
└── scripts/     → Utility scripts
\`\`\`

## Common Commands

\`\`\`bash
npm start          # Start production server
npm run dev        # Start development server with hot reload
npm run seed       # Seed database with sample data
\`\`\`

## Troubleshooting

**MongoDB connection error?**
- Make sure MongoDB is running: \`sudo systemctl start mongodb\`
- Check your MONGO_URI in .env file

**Port already in use?**
- Change PORT in .env file
- Or kill the process using the port

**Can't upload images?**
- Make sure public/uploads directory exists
- Check file permissions

---

Happy coding! 🚀

