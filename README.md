# TrackPro Enterprise Expense Manager

![TrackPro](https://img.shields.io/badge/TrackPro-Enterprise_Expense_Manager-6366f1?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.11+-blue.svg?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![Flask](https://img.shields.io/badge/flask-%23000.svg?style=for-the-badge&logo=flask&logoColor=white)

A massive, dual-backend enterprise expense tracking system designed for modern companies. Built with a stunning Glassmorphism SPA (Single Page Application) frontend and supported by symmetric implementations in both **Django REST Framework** and **Flask**.

## 📖 Project Overview
This project was built to demonstrate full-stack architecture, API symmetry, and enterprise-grade UI design. It allows users to track income and expenses, attach receipts, manage approval workflows, and export financial data, all while providing a flawless local-first capability.

## Demo Login Credentials
To access the application, use the following demo account:

**Username:** demo

**Password:** password

These credentials are provided for demonstration and evaluation purposes only.


## ✨ Features
- **Symmetric Architecture:** Choose to run the backend on Django or Flask without changing a single line of frontend code.
- **Enterprise UI:** Custom glassmorphism design, smooth micro-animations, and Dark/Light mode support.
- **Offline First (Local Mode):** The frontend can run entirely via `localStorage` without spinning up any Python servers.
- **Corporate Workflows:** Built-in `Pending`, `Approved`, and `Rejected` statuses for corporate reimbursement tracking.
- **Analytics:** Real-time Chart.js bar trends for Income vs. Expense analysis.
- **Data Export:** Generate and download complete transaction history as `.csv` files dynamically.
- **Security:** JWT (JSON Web Tokens) based secure stateless authentication.

---

## Screenshots

### Dashboard

![Dashboard](<img width="1907" height="1033" alt="Screenshot 2026-06-20 082236" src="https://github.com/user-attachments/assets/d9e15aa1-d2c2-4909-a6de-00a2bbb494dd" />


### Transactions

![Transactions](<img width="1902" height="1030" alt="Screenshot 2026-06-20 082256" src="https://github.com/user-attachments/assets/91c4c0f7-e258-475c-b55b-bea9d16762d6" />



### Login

![Login](<img width="1890" height="990" alt="Screenshot 2026-06-20 082715" src="https://github.com/user-attachments/assets/34d68acc-a305-4bf7-8c44-7fba92ea77ac" />




## 🛠️ Technologies Used

### Frontend
- **HTML5/CSS3:** Semantic markup and deeply customized CSS properties for Glassmorphism.
- **Vanilla JavaScript:** Zero-dependency Single Page Application router and fetch API handlers.
- **Bootstrap 5 & Icons:** Grid layout and scalable vector iconography.
- **Chart.js:** Data visualization.

### Backends
- **Django Implementation:** Django 5, Django REST Framework, SimpleJWT, SQLite/PostgreSQL.
- **Flask Implementation:** Flask 3, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended.

### DevSecOps
- **Docker:** Provided `docker-compose.yml` for instant PostgreSQL provisioning.
- **PyTest:** Automated unit tests covering both API environments.

---

## 🏗️ Architecture Diagram

```mermaid
graph TD;
    A[Frontend SPA \n HTML/JS/CSS] -->|REST / JWT| B(Django Backend \n Port 8000)
    A -->|REST / JWT| C(Flask Backend \n Port 5000)
    A -->|Offline Mode| L[(LocalStorage)]
    B --> D[(PostgreSQL/SQLite)]
    C --> D
```

---

## 🚀 Installation & Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/expense-tracker.git
cd expense-tracker
```

### 2. Running the Django Backend
```bash
cd django_backend
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python generate_sample_data.py # Optional: Seeds the DB
python manage.py runserver 8000
```

### 3. Running the Flask Backend (Alternative)
```bash
cd flask_backend
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
pip install -r requirements.txt
flask db upgrade
flask run -p 5000
```

### 4. Running the Frontend
Because the frontend is a pure HTML/JS Single Page Application, you can simply open it in your browser:
1. Navigate to the `frontend/` folder.
2. Double-click `index.html`.
*(Alternatively, you can run `python -m http.server 3000` inside the frontend directory).*

---

## 🔌 API Endpoints
Both backends adhere strictly to the following REST API signature:

| Endpoint | Method | Auth Required | Description |
|---|---|---|---|
| `/api/auth/register/` | POST | No | Register a new user |
| `/api/auth/login/` | POST | No | Authenticate and retrieve JWT pairs |
| `/api/dashboard/` | GET | Yes | Retrieve total balance, income, and expenses |
| `/api/transactions/` | GET/POST | Yes | List or create a new transaction record |
| `/api/export/csv/` | GET | Yes | Download transaction history as a CSV file |

---

## 🐋 Docker Setup
If you prefer running a robust PostgreSQL database instead of SQLite:
```bash
docker-compose up -d
```
Then update your `.env` file in the backend folders to use the `DATABASE_URL=postgres://user:password@localhost:5432/expense_db`.

## 📄 License
This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
