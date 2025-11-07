# 🌐 Deployment Guide

Complete guide to deploy your Library Management System backend to production.

## 📋 Pre-Deployment Checklist

- [ ] Code tested locally
- [ ] All features working
- [ ] Environment variables documented
- [ ] MongoDB Atlas account created
- [ ] Cloudinary account setup
- [ ] Git repository created
- [ ] .gitignore configured
- [ ] README.md updated

## 🚀 Deployment Options

### Option 1: Render (Recommended - Free Tier)

**Why Render?**
- Free tier available
- Easy deployment
- Auto-deploys from Git
- Built-in SSL
- Good performance

**Steps:**

1. **Prepare Your Code**
   ```bash
   # Make sure package.json has start script
   "scripts": {
     "start": "node server.js"
   }
   ```

2. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_REPO_URL
   git push -u origin main
   ```

3. **Deploy on Render**
   - Go to [render.com](https://render.com)
   - Sign up/Login
   - Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Configure:
     - Name: `library-management-api`
     - Environment: `Node`
     - Build Command: `npm install`
     - Start Command: `npm start`
     - Plan: Free

4. **Set Environment Variables**
   In Render Dashboard → Environment:
   ```
   NODE_ENV=production
   MONGODB_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_production_secret
   JWT_EXPIRE=7d
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_secret
   ADMIN_EMAIL=admin@library.com
   ADMIN_PASSWORD=your_secure_password
   CORS_ORIGIN=*
   ```

5. **Deploy!**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Your API will be live at: `https://your-app.onrender.com`

---

### Option 2: Railway

**Steps:**

1. **Install Railway CLI**
   ```bash
   npm i -g @railway/cli
   ```

2. **Login**
   ```bash
   railway login
   ```

3. **Initialize Project**
   ```bash
   railway init
   ```

4. **Add MongoDB Plugin**
   ```bash
   railway add mongodb
   ```

5. **Set Environment Variables**
   ```bash
   railway variables set NODE_ENV=production
   railway variables set JWT_SECRET=your_secret
   # ... add all other variables
   ```

6. **Deploy**
   ```bash
   railway up
   ```

7. **Get URL**
   ```bash
   railway domain
   ```

---

### Option 3: Heroku

**Steps:**

1. **Install Heroku CLI**
   - Download from [heroku.com](https://devcenter.heroku.com/articles/heroku-cli)

2. **Login**
   ```bash
   heroku login
   ```

3. **Create App**
   ```bash
   heroku create library-management-api
   ```

4. **Add MongoDB**
   ```bash
   heroku addons:create mongolab:sandbox
   ```

5. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your_secret
   # ... add all other variables
   ```

6. **Deploy**
   ```bash
   git push heroku main
   ```

7. **Open App**
   ```bash
   heroku open
   ```

---

### Option 4: AWS EC2 (Advanced)

**Steps:**

1. **Launch EC2 Instance**
   - Ubuntu Server 20.04
   - t2.micro (free tier)
   - Configure security group (ports 22, 80, 443, 5000)

2. **Connect via SSH**
   ```bash
   ssh -i your-key.pem ubuntu@your-ec2-ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Install MongoDB**
   ```bash
   wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

5. **Clone Repository**
   ```bash
   git clone YOUR_REPO_URL
   cd backend
   npm install
   ```

6. **Setup Environment**
   ```bash
   nano .env
   # Add all environment variables
   ```

7. **Install PM2**
   ```bash
   sudo npm install -g pm2
   ```

8. **Start Application**
   ```bash
   pm2 start server.js --name library-api
   pm2 startup
   pm2 save
   ```

9. **Setup Nginx (Optional)**
   ```bash
   sudo apt-get install nginx
   ```

---

## 🗄️ MongoDB Atlas Setup

1. **Create Account**
   - Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up (free)

2. **Create Cluster**
   - Choose M0 Free tier
   - Select region (closest to your users)
   - Click "Create Cluster"

3. **Create Database User**
   - Database Access → Add New User
   - Username: `library_admin`
   - Password: Generate secure password
   - Roles: Read and Write to any database

4. **Configure Network Access**
   - Network Access → Add IP Address
   - For development: Allow from anywhere (0.0.0.0/0)
   - For production: Add your server IP

5. **Get Connection String**
   - Clusters → Connect → Connect your application
   - Copy connection string
   - Replace `<password>` with your password
   - Replace `<dbname>` with `library-management`

   Example:
   ```
   mongodb+srv://library_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/library-management?retryWrites=true&w=majority
   ```

---

## ☁️ Cloudinary Setup

Already covered in QUICKSTART.md, but here's the quick version:

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Get credentials from Dashboard
3. Add to environment variables

---

## 🔐 Security Checklist

### Before Production:

- [ ] Change default admin password
- [ ] Use strong JWT_SECRET (at least 32 characters)
- [ ] Enable HTTPS (SSL certificate)
- [ ] Configure CORS properly
- [ ] Hide error details in production
- [ ] Use environment variables for all secrets
- [ ] Never commit .env to git
- [ ] Enable MongoDB authentication
- [ ] Use rate limiting (optional)
- [ ] Enable request logging
- [ ] Setup monitoring

### Generate Strong JWT Secret:
```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or online:
# https://randomkeygen.com/
```

---

## 📊 Monitoring & Logging

### Render
- Built-in logs in dashboard
- Metrics tab shows CPU/Memory usage

### PM2 (if self-hosting)
```bash
# View logs
pm2 logs library-api

# Monitor
pm2 monit

# Restart
pm2 restart library-api
```

### Application Monitoring (Optional)
- [New Relic](https://newrelic.com/)
- [Datadog](https://www.datadoghq.com/)
- [Sentry](https://sentry.io/) for error tracking

---

## 🔄 CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Render

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Run tests
        run: npm test
      
      - name: Deploy to Render
        run: |
          curl https://api.render.com/deploy/srv-xxxxx?key=${{ secrets.RENDER_DEPLOY_KEY }}
```

---

## 🧪 Testing Production

After deployment:

1. **Health Check**
   ```bash
   curl https://your-app.onrender.com/api/health
   ```

2. **Login Test**
   ```bash
   curl -X POST https://your-app.onrender.com/api/auth/librarian/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@library.com","password":"your_password"}'
   ```

3. **Load Test** (optional)
   ```bash
   npm install -g loadtest
   loadtest -c 10 -t 60 https://your-app.onrender.com/api/health
   ```

---

## 📱 Update Mobile App

After deployment, update mobile app's API URL:

```javascript
// config.js or .env in mobile app
const API_URL = 'https://your-app.onrender.com/api';
```

---

## 🆘 Troubleshooting Production

### Issue: Application Not Starting

**Check:**
```bash
# View logs
# Render: Check logs in dashboard
# Railway: railway logs
# Heroku: heroku logs --tail
```

### Issue: Database Connection Failed

**Solution:**
- Verify MongoDB Atlas IP whitelist
- Check connection string
- Ensure user has correct permissions

### Issue: 502 Bad Gateway

**Solution:**
- Check if application is running
- Verify PORT binding (use process.env.PORT)
- Check server logs

### Issue: CORS Errors

**Solution:**
```javascript
// Update CORS_ORIGIN in .env
CORS_ORIGIN=https://your-mobile-app.com

// Or allow all (less secure)
CORS_ORIGIN=*
```

---

## 🔧 Performance Optimization

### 1. Enable Compression
```bash
npm install compression
```

```javascript
// server.js
const compression = require('compression');
app.use(compression());
```

### 2. Enable Caching
```javascript
// Cache static responses
app.use(express.static('public', { maxAge: '1d' }));
```

### 3. Database Indexing
```javascript
// Add indexes to models for faster queries
studentSchema.index({ email: 1 });
attendanceSchema.index({ student: 1, date: -1 });
```

### 4. Use Connection Pooling
Already configured in MongoDB connection.

---

## 📈 Scaling

When you need more power:

### Render
- Upgrade to paid plan
- More CPU/RAM
- Faster builds

### MongoDB Atlas
- Upgrade to M10+ cluster
- Better performance
- Automated backups

### Load Balancing
- Use multiple server instances
- Nginx or cloud load balancer
- Redis for session management

---

## 💾 Backup Strategy

### Database Backups

**MongoDB Atlas:**
- Automatic backups (M10+)
- Point-in-time recovery
- Download snapshots

**Manual Backup:**
```bash
# Export database
mongodump --uri="YOUR_MONGODB_URI" --out=backup

# Import database
mongorestore --uri="YOUR_MONGODB_URI" backup/
```

### Code Backups
- Keep code in Git
- Multiple branches
- Regular commits

---

## 📋 Post-Deployment Checklist

- [ ] Application running
- [ ] Database connected
- [ ] Health endpoint responding
- [ ] Admin login working
- [ ] File uploads working (Cloudinary)
- [ ] QR code generation working
- [ ] Mobile app connected
- [ ] HTTPS enabled
- [ ] CORS configured
- [ ] Monitoring setup
- [ ] Backups configured
- [ ] Documentation updated
- [ ] Team notified

---

## 🎉 Success!

Your Library Management System is now live in production!

**Next Steps:**
1. Monitor application performance
2. Gather user feedback
3. Plan new features
4. Regular backups
5. Security updates

---

## 📞 Support Resources

- **Render Docs**: [render.com/docs](https://render.com/docs)
- **MongoDB Atlas**: [docs.atlas.mongodb.com](https://docs.atlas.mongodb.com)
- **Cloudinary**: [cloudinary.com/documentation](https://cloudinary.com/documentation)
- **Node.js**: [nodejs.org/docs](https://nodejs.org/docs)

---

**Happy Deploying! 🚀**
