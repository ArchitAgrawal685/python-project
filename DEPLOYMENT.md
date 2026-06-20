# Deployment Guide

This document explains how to deploy the different components of the Expense Tracker to production cloud environments.

## 1. Hosting the Frontend (GitHub Pages / Vercel)
Since the frontend is entirely static HTML, CSS, and JS, it can be hosted globally for free.

### Using GitHub Pages (Easiest for Students)
1. Ensure your `frontend/` folder is pushed to your GitHub repository.
2. Go to your repository settings on GitHub -> **Pages**.
3. Under "Build and deployment", set the source to deploy from a branch (e.g., `main`), and set the folder to `/frontend` (if you structured it as a submodule) or use GitHub Actions to deploy just the frontend folder.
4. Update `CONFIG.backendUrl` in `api.js` to point to your live backend URL (e.g., `https://my-django-app.onrender.com/api`).

### Using Vercel
1. Create a free account on Vercel.com.
2. Click "Add New Project" and import your GitHub repository.
3. Set the "Root Directory" to `frontend`.
4. Click **Deploy**. Vercel will instantly host your app on a global CDN.

---

## 2. Hosting the Backend (Render)
Render is an excellent free-tier platform for hosting Python web services and PostgreSQL databases.

### Step 1: Deploy PostgreSQL
1. On Render, create a new **PostgreSQL** instance.
2. Note the "Internal Database URL".

### Step 2: Deploy Django/Flask
1. On Render, create a new **Web Service**.
2. Connect your GitHub repository.
3. If deploying Django, set the "Root Directory" to `django_backend`.
4. Set the Start Command: `gunicorn config.wsgi:application`
5. Set Environment Variables:
   - `DATABASE_URL` = (Your Internal Database URL from Step 1)
   - `SECRET_KEY` = (A random secure string)
   - `DEBUG` = `False`
6. Click **Deploy**.

---

## 3. Hosting the Backend (Railway)
Railway automatically detects Python applications and is incredibly simple.

1. Go to Railway.app and create a new project.
2. Add a **PostgreSQL Plugin**.
3. Connect your GitHub Repo.
4. Define a custom start command under the deployment settings:
   - For Flask: `gunicorn run:app`
   - For Django: `gunicorn config.wsgi`
5. Railway will automatically inject the `DATABASE_URL` environment variable to connect your Python app to the database.
