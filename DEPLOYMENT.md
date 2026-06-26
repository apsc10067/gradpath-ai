# Cloud Deployment Guide

This guide details the step-by-step procedure to deploy the full-stack AI-Powered Placement Analytics Dashboard onto cloud services.

## Services Architecture
* **Database**: MySQL on [Railway](https://railway.app/)
* **Backend API**: Flask on [Render](https://render.com/)
* **Frontend Application**: React + Vite on [Vercel](https://vercel.com/)

---

## 1. Database Provisioning: MySQL on Railway

1. Sign up or log into [Railway.app](https://railway.app/).
2. Click **New Project** -> **Provision MySQL**.
3. Once the database is created, navigate to the **Variables** tab of the MySQL service and copy the **Connection URL** (looks like `mysql://root:...`).
4. Go to the **Query** tab or connect to the database using a GUI client (like DBeaver or MySQL Workbench) and execute the SQL commands in `backend/schema.sql` to initialize the database tables. (Note: Flask SQLAlchemy `db.create_all()` will also attempt to auto-generate tables if they do not exist when the backend launches).

---

## 2. Backend Deployment: Flask on Render

1. Sign up or log into [Render.com](https://render.com/).
2. Push your project files to a GitHub repository.
3. On the Render Dashboard, click **New +** and select **Web Service**.
4. Connect your GitHub repository containing the project.
5. Configure the Web Service settings:
   * **Name**: `placement-analytics-api`
   * **Root Directory**: `backend` (Select this to deploy from the backend folder)
   * **Environment**: `Python 3`
   * **Build Command**: 
     ```bash
     pip install -r requirements.txt && python ml/train.py
     ```
     *(This ensures the Scikit-Learn Random Forest model is trained and cached on compilation).*
   * **Start Command**:
     ```bash
     gunicorn "app:create_app()"
     ```
     *(Make sure to add `gunicorn` to the backend dependencies or run `python app.py` for testing).*
6. Under the **Advanced** section, add the following **Environment Variables**:
   * `DATABASE_URL`: *Paste the MySQL Connection URL from Railway (Ensure the prefix is `mysql+mysqlconnector://` instead of `mysql://` for SQLAlchemy compatibility).*
   * `USE_SQLITE`: `False`
   * `SECRET_KEY`: *Provide a random secure string.*
   * `PYTHON_VERSION`: `3.10.0` or higher.
7. Click **Deploy Web Service** and copy the public URL (e.g., `https://placement-analytics-api.onrender.com`).

---

## 3. Frontend Deployment: React on Vercel

1. Sign up or log into [Vercel.com](https://vercel.com/).
2. Click **Add New** -> **Project**.
3. Connect your GitHub repository.
4. Configure Vercel settings:
   * **Framework Preset**: `Vite`
   * **Root Directory**: `frontend`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
5. In the **Environment Variables** section, add:
   * `VITE_API_URL`: *Paste the Render public URL with the `/api` prefix* (e.g., `https://placement-analytics-api.onrender.com/api`).
6. Click **Deploy**.
7. Once deployment is complete, access your production frontend URL (e.g., `https://placement-analytics.vercel.app`).
