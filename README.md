# Medicine Expiry and Reminder System

## Project Overview

The Medicine Expiry and Reminder System helps users manage medicine records and monitor stock and expiry dates. The React frontend communicates with a Python Flask REST API, while MySQL stores the medicine information.

The application provides a dashboard and medicine table with expiry status, search, filtering, low-stock alerts, and browser notifications for medicines that are expired or near expiry.

## Technologies Used

- React.js
- Python Flask
- MySQL
- CSS
- Axios

## Features

- Add, view, edit, and delete medicines.
- Search medicines by name.
- Filter medicines by Valid, Near Expiry, Expired, or All status.
- Track expired and near-expiry medicines.
- Show low-stock medicines with a quantity of 10 or less.
- Enable browser notifications for medicines that are expired or near expiry.

Near-expiry medicines are defined as medicines that expire within 30 days.

## Project Folder Structure

```text
medicine-expiry-system/
├── backend/
│   ├── app.py
│   ├── database.py
│   ├── requirements.txt
│   ├── test_db.py
│   └── venv/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── README.md
└── README.md
```

## Database Configuration

The backend uses MySQL and expects a database named `medicine_db`.

1. Start MySQL.
2. Create the database:

```sql
CREATE DATABASE medicine_db;
USE medicine_db;
```

3. Create the `medicines` table:

```sql
CREATE TABLE medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    quantity INT NOT NULL,
    expiry_date DATE NOT NULL,
    batch_number VARCHAR(100)
);
```

The MySQL connection settings are in `backend/database.py`. Update the host, port, username, password, and database name if they differ from your local MySQL setup.

To test the database connection:

```powershell
cd backend
venv\Scripts\python test_db.py
```

## Backend Setup Instructions

Requirements:

- Python 3
- MySQL Server

Open a terminal in the project root and run:

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Configure `backend/database.py` before starting the API.

## Frontend Setup Instructions

Requirements:

- Node.js
- npm

Open another terminal in the project root and run:

```powershell
cd frontend
npm install
```

The frontend uses the Flask API at `http://127.0.0.1:5000`.

## How to Run the Project

### 1. Start MySQL

Make sure MySQL is running and the `medicine_db` database and `medicines` table are available.

### 2. Start the Backend

```powershell
cd backend
venv\Scripts\activate
python app.py
```

The backend will run at `http://127.0.0.1:5000`.

### 3. Start the Frontend

Open a new terminal:

```powershell
cd frontend
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

Allow browser notifications when prompted by the application if you want expiry notifications.
