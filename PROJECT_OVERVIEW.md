# Project Overview: EcommerceKam

## 🎯 Project Summary

EcommerceKam is a full-stack e-commerce web application built with Node.js, featuring a public-facing website and a comprehensive admin dashboard for managing products and gallery items.

## 📊 Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Password Hashing**: bcryptjs

### Frontend
- **Template Engine**: EJS (Embedded JavaScript)
- **CSS Framework**: Tailwind CSS (via CDN)
- **Admin Template**: Tabler (via CDN)
- **Icons**: Font Awesome, Tabler Icons

### DevOps
- **Process Manager**: PM2
- **Web Server**: Nginx
- **Development**: Nodemon

## 🏗️ Application Architecture

\`\`\`
┌─────────────────────────────────────────────────────────┐
│                    Client Browser                        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    Nginx (Port 80)                       │
│              Reverse Proxy + Static Files                │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│               Express.js App (Port 3000)                 │
│  ┌─────────────────────────────────────────────────┐   │
│  │  Routes                                          │   │
│  │  ↓                                               │   │
│  │  Middleware (Auth, Upload, Validation)          │   │
│  │  ↓                                               │   │
│  │  Controllers                                     │   │
│  │  ↓                                               │   │
│  │  Models (Mongoose)                              │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    MongoDB Database                      │
│           Collections: users, products,                  │
│              gallery, settings                           │
└─────────────────────────────────────────────────────────┘
\`\`\`

## 📁 File Structure Breakdown

### Core Files
- \`server.js\` - Application entry point, Express server setup
- \`package.json\` - Dependencies and npm scripts
- \`.env\` - Environment configuration (not in git)

### Backend Logic
- \`controllers/\` - Business logic for each resource
  - \`authController.js\` - Login, logout, password management
  - \`productController.js\` - Product CRUD operations
  - \`galleryController.js\` - Gallery CRUD operations
  - \`settingsController.js\` - Site settings management

- \`models/\` - MongoDB schema definitions
  - \`User.js\` - Admin user model with password hashing
  - \`Product.js\` - Product data structure
  - \`Gallery.js\` - Gallery item structure
  - \`Settings.js\` - Site-wide settings

- \`middleware/\` - Request processing
  - \`auth.js\` - JWT authentication and authorization
  - \`upload.js\` - File upload handling with Multer
  - \`errorHandler.js\` - Global error handling

- \`routes/\` - API endpoints and page routes
  - \`authRoutes.js\` - Authentication endpoints
  - \`productRoutes.js\` - Product API
  - \`galleryRoutes.js\` - Gallery API
  - \`adminRoutes.js\` - Admin page routes
  - \`publicRoutes.js\` - Public page routes

### Frontend Views
- \`views/\`
  - \`partials/\` - Reusable components
    - \`header.ejs\` - HTML head section
    - \`navbar.ejs\` - Navigation bar
    - \`footer.ejs\` - Footer section
  
  - \`pages/\` - Public pages
    - \`home.ejs\` - Landing page
    - \`products.ejs\` - Product listing
    - \`product-detail.ejs\` - Single product view
    - \`gallery.ejs\` - Image gallery
    - \`about.ejs\` - About page
    - \`contact.ejs\` - Contact page
    - \`404.ejs\` - Not found page
    - \`error.ejs\` - Error page
  
  - \`admin/\` - Admin dashboard
    - \`login.ejs\` - Admin login
    - \`dashboard.ejs\` - Main dashboard
    - \`products.ejs\` - Product management
    - \`gallery.ejs\` - Gallery management
    - \`settings.ejs\` - Settings management

### Static Assets
- \`public/\`
  - \`css/style.css\` - Custom styles
  - \`js/main.js\` - Client-side JavaScript utilities
  - \`uploads/\` - User-uploaded images

### Scripts & Config
- \`scripts/seed.js\` - Database seeding script
- \`ecosystem.config.js\` - PM2 process configuration
- \`nginx.conf\` - Nginx reverse proxy config
- \`.gitignore\` - Git ignore rules

### Documentation
- \`README.md\` - Comprehensive documentation
- \`QUICKSTART.md\` - Quick start guide
- \`DEPLOYMENT_CHECKLIST.md\` - Deployment steps
- \`PROJECT_OVERVIEW.md\` - This file

## 🔄 Request Flow

### Public Page Request
1. User visits \`/products\`
2. Nginx forwards to Express (port 3000)
3. \`publicRoutes.js\` handles the route
4. Fetches products from MongoDB
5. Renders \`products.ejs\` with data
6. Returns HTML to client

### Admin API Request (Protected)
1. Admin makes API call (e.g., POST \`/api/products\`)
2. Request goes through \`auth.protect\` middleware
3. JWT token verified
4. \`uploadSingle\` middleware handles image upload
5. \`productController.createProduct\` processes request
6. Saves to MongoDB
7. Returns JSON response

## 🗄️ Database Schema

### Users Collection
\`\`\`javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  role: String (enum: admin, moderator),
  isActive: Boolean,
  lastLogin: Date,
  timestamps: true
}
\`\`\`

### Products Collection
\`\`\`javascript
{
  name: String (required),
  description: String (required),
  price: Number (required),
  category: String (enum),
  imageUrl: String (required),
  stock: Number,
  featured: Boolean,
  isActive: Boolean,
  timestamps: true
}
\`\`\`

### Gallery Collection
\`\`\`javascript
{
  title: String (required),
  description: String,
  imageUrl: String (required),
  category: String,
  featured: Boolean,
  isActive: Boolean,
  order: Number,
  timestamps: true
}
\`\`\`

### Settings Collection
\`\`\`javascript
{
  siteName: String,
  siteDescription: String,
  siteKeywords: String,
  email: String,
  phone: String,
  address: String,
  social media links: String,
  businessHours: String,
  feature toggles: Boolean,
  maintenanceMode: Boolean,
  timestamps: true
}
\`\`\`

## 🔐 Authentication Flow

1. User submits login form at \`/admin/login\`
2. POST to \`/api/auth/login\`
3. \`authController.login\` validates credentials
4. Compares hashed password
5. Generates JWT token
6. Sets HTTP-only cookie
7. Returns success response
8. Client redirects to \`/admin/dashboard\`

Protected routes check for valid JWT in cookie or Authorization header.

## 🎨 Design Patterns Used

- **MVC Pattern**: Models, Views, Controllers separation
- **Middleware Pattern**: Request processing pipeline
- **Repository Pattern**: Data access through Mongoose models
- **Factory Pattern**: Model creation and validation
- **Singleton Pattern**: Settings configuration

## 🚀 Performance Features

- **Image Optimization**: File size limits, type validation
- **Pagination**: Products and gallery items
- **Caching**: Nginx static file caching
- **Gzip Compression**: Enabled in Nginx
- **Connection Pooling**: MongoDB connection reuse
- **Lazy Loading**: Images loaded on demand

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with salt rounds
- **HTTP-only Cookies**: XSS protection
- **File Upload Validation**: Type and size restrictions
- **Input Validation**: express-validator
- **CORS**: Configured for specific origins
- **Rate Limiting**: Can be added with express-rate-limit
- **Helmet**: Can be added for security headers

## 📈 Scalability Considerations

- **Horizontal Scaling**: PM2 cluster mode
- **Database Indexing**: Indexes on search fields
- **Static Asset CDN**: Can move to CDN
- **Image Storage**: Can move to S3/Cloud Storage
- **Caching Layer**: Can add Redis
- **Load Balancing**: Nginx upstream configuration

## 🧪 Testing Recommendations

- **Unit Tests**: Jest for controllers and models
- **Integration Tests**: Supertest for API endpoints
- **E2E Tests**: Cypress for UI flows
- **Load Testing**: Artillery or k6

## 📦 Deployment Process

1. **Development**: \`npm run dev\` with nodemon
2. **Testing**: Run tests, check linters
3. **Build**: No build step needed (no transpilation)
4. **Deploy**: Push to server, pull updates
5. **Install**: \`npm install --production\`
6. **Database**: Run migrations/seeds if needed
7. **Start**: \`pm2 restart ecosystem.config.js\`
8. **Verify**: Check logs, test endpoints

## 🔧 Maintenance Tasks

### Daily
- Monitor PM2 logs
- Check error rates
- Verify backups

### Weekly
- Review security logs
- Update content
- Check disk space

### Monthly
- Update dependencies
- Review performance metrics
- Security audit

## 📞 Key Integrations (Future)

- Payment Gateway (Stripe, PayPal)
- Email Service (SendGrid, Mailgun)
- SMS Notifications (Twilio)
- Analytics (Google Analytics)
- Search Engine (Elasticsearch)
- CDN (CloudFlare, AWS CloudFront)

## 🎓 Learning Resources

- Express.js: https://expressjs.com/
- MongoDB: https://docs.mongodb.com/
- Mongoose: https://mongoosejs.com/
- JWT: https://jwt.io/
- Tailwind CSS: https://tailwindcss.com/
- PM2: https://pm2.keymetrics.io/

---

**Version**: 1.0.0  
**Last Updated**: 2025  
**Maintained By**: Development Team

