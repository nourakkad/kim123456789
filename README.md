# EcommerceKam - Full-Stack E-Commerce Platform

A complete Node.js e-commerce web application with admin dashboard, built using Express.js, MongoDB, EJS, and Tailwind CSS.

## 🚀 Features

### Public Features
- **Responsive Design**: Mobile-first design using Tailwind CSS
- **Product Catalog**: Browse products with categories, search, and pagination
- **Product Details**: Detailed product pages with related products
- **Image Gallery**: Beautiful gallery with lightbox view
- **About & Contact Pages**: Company information and contact form
- **Modern UI**: Clean, professional interface with smooth animations

### Admin Features
- **Secure Authentication**: JWT-based admin login system
- **Admin Dashboard**: Overview of products, gallery items, and statistics
- **Product Management**: Full CRUD operations for products
- **Gallery Management**: Full CRUD operations for gallery items
- **Settings Management**: Configure site information, contact details, social media links
- **Image Upload**: Built-in image upload functionality
- **Responsive Admin Panel**: Beautiful admin interface using Tabler template

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🛠️ Installation

### 1. Clone the repository

\`\`\`bash
git clone <repository-url>
cd ecommercekam
\`\`\`

### 2. Install dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Configure environment variables

Copy the example environment file and update it with your settings:

\`\`\`bash
cp env.example .env
\`\`\`

Edit \`.env\` file:

\`\`\`env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/islamicdb

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d

# Admin Configuration (for seed script)
ADMIN_USER=admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASS=admin123

# Upload Configuration
MAX_FILE_SIZE=5242880
\`\`\`

### 4. Seed the database

This will create an admin user and sample data:

\`\`\`bash
npm run seed
\`\`\`

**Default Admin Credentials:**
- Username: \`admin\`
- Password: \`admin123\`

**⚠️ IMPORTANT**: Change the default admin password immediately after first login!

### 5. Start the application

**Development mode:**
\`\`\`bash
npm run dev
\`\`\`

**Production mode:**
\`\`\`bash
npm start
\`\`\`

The application will be available at:
- **Public Site**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin

## 📁 Project Structure

\`\`\`
ecommercekam/
├── controllers/          # Route controllers
│   ├── authController.js
│   ├── productController.js
│   ├── galleryController.js
│   └── settingsController.js
├── middleware/          # Custom middleware
│   ├── auth.js         # JWT authentication
│   ├── upload.js       # File upload handling
│   └── errorHandler.js # Error handling
├── models/             # Mongoose models
│   ├── User.js
│   ├── Product.js
│   ├── Gallery.js
│   └── Settings.js
├── routes/             # Express routes
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── galleryRoutes.js
│   ├── adminRoutes.js
│   └── publicRoutes.js
├── views/              # EJS templates
│   ├── admin/         # Admin dashboard pages
│   ├── pages/         # Public pages
│   └── partials/      # Reusable components
├── public/            # Static files
│   ├── css/
│   ├── js/
│   └── uploads/       # Uploaded images
├── scripts/           # Utility scripts
│   └── seed.js       # Database seeding
├── .env.example       # Environment variables template
├── .gitignore
├── ecosystem.config.js # PM2 configuration
├── nginx.conf         # Nginx configuration
├── package.json
├── README.md
└── server.js          # Application entry point
\`\`\`

## 🔌 API Endpoints

### Authentication
- \`POST /api/auth/login\` - Admin login
- \`POST /api/auth/logout\` - Admin logout
- \`GET /api/auth/me\` - Get current user
- \`PUT /api/auth/updatepassword\` - Update password

### Products
- \`GET /api/products\` - Get all products
- \`GET /api/products/:id\` - Get single product
- \`POST /api/products\` - Create product (Protected)
- \`PUT /api/products/:id\` - Update product (Protected)
- \`DELETE /api/products/:id\` - Delete product (Protected)
- \`GET /api/products/categories/list\` - Get all categories

### Gallery
- \`GET /api/gallery\` - Get all gallery items
- \`GET /api/gallery/:id\` - Get single gallery item
- \`POST /api/gallery\` - Create gallery item (Protected)
- \`PUT /api/gallery/:id\` - Update gallery item (Protected)
- \`DELETE /api/gallery/:id\` - Delete gallery item (Protected)
- \`GET /api/gallery/categories/list\` - Get all categories

### Settings
- \`GET /api/settings\` - Get site settings
- \`PUT /api/settings\` - Update site settings (Protected)

## 🚀 Deployment

### Deploy to Ubuntu VPS

#### 1. Install Node.js and MongoDB

\`\`\`bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
sudo apt-get install -y mongodb

# Start MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb
\`\`\`

#### 2. Install PM2

\`\`\`bash
sudo npm install -g pm2
\`\`\`

#### 3. Clone and setup application

\`\`\`bash
cd /var/www
git clone <repository-url> ecommercekam
cd ecommercekam
npm install --production
\`\`\`

#### 4. Configure environment

\`\`\`bash
cp env.example .env
nano .env  # Edit with production values
\`\`\`

#### 5. Seed database

\`\`\`bash
npm run seed
\`\`\`

#### 6. Start with PM2

\`\`\`bash
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
\`\`\`

#### 7. Install and configure Nginx

\`\`\`bash
sudo apt-get install -y nginx

# Copy nginx configuration
sudo cp nginx.conf /etc/nginx/sites-available/ecommercekam

# Update domain name in the file
sudo nano /etc/nginx/sites-available/ecommercekam

# Create symbolic link
sudo ln -s /etc/nginx/sites-available/ecommercekam /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
\`\`\`

#### 8. Setup SSL with Let's Encrypt (Optional but recommended)

\`\`\`bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
\`\`\`

#### 9. Configure Firewall

\`\`\`bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
\`\`\`

### PM2 Commands

\`\`\`bash
pm2 status              # Check application status
pm2 logs ecommercekam   # View logs
pm2 restart ecommercekam # Restart application
pm2 stop ecommercekam   # Stop application
pm2 delete ecommercekam # Remove from PM2
\`\`\`

## 🔐 Security Best Practices

1. **Change Default Credentials**: Immediately change the default admin password
2. **Use Strong JWT Secret**: Generate a strong, random JWT secret
3. **Enable HTTPS**: Use SSL certificates in production
4. **Keep Dependencies Updated**: Regularly update npm packages
5. **Environment Variables**: Never commit \`.env\` file to version control
6. **File Upload Validation**: Validate file types and sizes
7. **Rate Limiting**: Consider adding rate limiting for API endpoints
8. **CORS Configuration**: Configure CORS properly for your domain

## 🛠️ Development

### Running in Development Mode

\`\`\`bash
npm run dev
\`\`\`

This uses nodemon for automatic server restart on file changes.

### Database Management

**Clear all data:**
\`\`\`bash
npm run seed  # This will clear existing data and reseed
\`\`\`

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| \`PORT\` | Server port | 3000 |
| \`NODE_ENV\` | Environment | development |
| \`MONGO_URI\` | MongoDB connection string | mongodb://localhost:27017/islamicdb |
| \`JWT_SECRET\` | JWT secret key | (required) |
| \`JWT_EXPIRE\` | JWT expiration time | 7d |
| \`ADMIN_USER\` | Default admin username | admin |
| \`ADMIN_EMAIL\` | Default admin email | admin@example.com |
| \`ADMIN_PASS\` | Default admin password | admin123 |
| \`MAX_FILE_SIZE\` | Max upload file size | 5242880 (5MB) |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Support

For support, email support@ecommercekam.com or create an issue in the repository.

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [EJS](https://ejs.co/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Tabler](https://tabler.io/)
- [Font Awesome](https://fontawesome.com/)

---

Made with ❤️ by Your Team

