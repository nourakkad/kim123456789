# Production Deployment Checklist

Use this checklist when deploying to production to ensure everything is configured correctly.

## Pre-Deployment

### Security
- [ ] Changed default admin username and password
- [ ] Generated strong JWT_SECRET (minimum 32 characters)
- [ ] Set NODE_ENV to 'production'
- [ ] Reviewed and updated CORS settings
- [ ] Enabled rate limiting (if implemented)
- [ ] Configured proper MongoDB authentication
- [ ] Reviewed file upload restrictions

### Configuration
- [ ] Updated .env file with production values
- [ ] Set correct MONGO_URI for production database
- [ ] Configured proper email settings (if applicable)
- [ ] Updated site settings (name, description, contact info)
- [ ] Set appropriate PORT (usually 3000 behind nginx)
- [ ] Configured MAX_FILE_SIZE appropriately

### Database
- [ ] Created production MongoDB database
- [ ] Ran seed script: \`npm run seed\`
- [ ] Verified database connection
- [ ] Setup database backups
- [ ] Configured MongoDB user with appropriate permissions

## Server Setup (Ubuntu/Debian)

### System Requirements
- [ ] Node.js (v14+) installed
- [ ] MongoDB (v4.4+) installed and running
- [ ] PM2 installed globally: \`sudo npm install -g pm2\`
- [ ] Nginx installed: \`sudo apt-get install nginx\`
- [ ] Git installed (for version control)

### Application Setup
- [ ] Cloned repository to /var/www/ or appropriate directory
- [ ] Installed dependencies: \`npm install --production\`
- [ ] Created .env file with production settings
- [ ] Set correct file permissions
- [ ] Created uploads directory: \`mkdir -p public/uploads\`
- [ ] Created logs directory: \`mkdir -p logs\`

### PM2 Configuration
- [ ] Started application: \`pm2 start ecosystem.config.js --env production\`
- [ ] Saved PM2 process list: \`pm2 save\`
- [ ] Setup PM2 startup script: \`pm2 startup\`
- [ ] Verified application is running: \`pm2 status\`
- [ ] Checked logs: \`pm2 logs ecommercekam\`

### Nginx Configuration
- [ ] Copied nginx.conf to /etc/nginx/sites-available/
- [ ] Updated domain name in nginx config
- [ ] Created symbolic link to sites-enabled
- [ ] Tested nginx config: \`sudo nginx -t\`
- [ ] Restarted nginx: \`sudo systemctl restart nginx\`
- [ ] Verified nginx is running: \`sudo systemctl status nginx\`

### SSL/HTTPS (Recommended)
- [ ] Installed certbot: \`sudo apt-get install certbot python3-certbot-nginx\`
- [ ] Obtained SSL certificate: \`sudo certbot --nginx -d yourdomain.com\`
- [ ] Verified SSL certificate is working
- [ ] Setup automatic renewal
- [ ] Updated nginx config for SSL
- [ ] Tested HTTPS access

### Firewall
- [ ] Configured UFW: \`sudo ufw allow 'Nginx Full'\`
- [ ] Allowed SSH: \`sudo ufw allow OpenSSH\`
- [ ] Enabled firewall: \`sudo ufw enable\`
- [ ] Verified firewall status: \`sudo ufw status\`

## Post-Deployment

### Testing
- [ ] Accessed public website successfully
- [ ] Tested admin login
- [ ] Created a test product
- [ ] Uploaded test images
- [ ] Updated gallery
- [ ] Modified site settings
- [ ] Tested all public pages (Home, Products, Gallery, About, Contact)
- [ ] Tested on mobile devices
- [ ] Verified image uploads work
- [ ] Tested search functionality
- [ ] Checked pagination

### Performance
- [ ] Enabled gzip compression in nginx
- [ ] Configured browser caching
- [ ] Optimized images before upload
- [ ] Tested page load speeds
- [ ] Verified no memory leaks: \`pm2 monit\`

### Monitoring
- [ ] Setup log rotation
- [ ] Configured PM2 monitoring
- [ ] Setup uptime monitoring (optional)
- [ ] Setup error alerting (optional)
- [ ] Documented admin procedures

### Backup
- [ ] Setup automated database backups
- [ ] Setup file upload backups
- [ ] Documented backup restoration procedure
- [ ] Tested backup restoration

### Documentation
- [ ] Documented server IP and domain
- [ ] Documented admin credentials (secure location)
- [ ] Documented database credentials (secure location)
- [ ] Created runbook for common operations
- [ ] Shared access with team members

## Maintenance

### Regular Tasks
- [ ] Monitor application logs: \`pm2 logs\`
- [ ] Check disk space: \`df -h\`
- [ ] Review error logs
- [ ] Update dependencies: \`npm update\`
- [ ] Renew SSL certificates (certbot auto-renewal)
- [ ] Backup database regularly
- [ ] Monitor server resources

### Security Updates
- [ ] Keep Node.js updated
- [ ] Keep MongoDB updated
- [ ] Keep nginx updated
- [ ] Update npm packages regularly
- [ ] Review and rotate API keys/secrets
- [ ] Monitor security advisories

## Rollback Plan

If something goes wrong:

1. **Stop current deployment:**
   \`\`\`bash
   pm2 stop ecommercekam
   \`\`\`

2. **Restore previous version:**
   \`\`\`bash
   git checkout <previous-version>
   npm install
   \`\`\`

3. **Restore database backup:**
   \`\`\`bash
   mongorestore --db islamicdb /path/to/backup
   \`\`\`

4. **Restart application:**
   \`\`\`bash
   pm2 restart ecommercekam
   \`\`\`

## Support Contacts

- **Server Admin**: _________________
- **Database Admin**: _________________
- **Developer**: _________________
- **Emergency Contact**: _________________

## Notes

Add any deployment-specific notes here:

---

Last Updated: _______________
Deployed By: _______________

