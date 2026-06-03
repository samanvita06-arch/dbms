# Grand Horizon Resort — Hotel Booking System

A simple, lightweight full-stack Web Application built using Node.js, Express, MySQL, and Vanilla CSS/JS. Designed as a college DBMS project.

---

## 📂 Project Folder Structure

```text
DBMS2/
├── schema.sql      # Database structure (MySQL tables & sample data)
├── package.json    # Backend project dependencies and start scripts
├── server.js       # Node.js + Express backend & database connection
├── index.html      # Single-page frontend structure (Home, Book, Auth, List)
├── style.css       # Clean, modern Navy & Gold hotel styles
└── app.js          # Frontend logic (forms, local storage, API communication)
```

---

## 🛠️ Step-by-Step Setup Guide

Follow these steps to get the project running locally on your computer:

### Step 1: Install MySQL
1. Download and install **MySQL Server** (or use **XAMPP / WampServer** for a simple local server control panel).
2. Start the MySQL service (via command line or the XAMPP Control Panel).

### Step 2: Set up the Database (run `schema.sql`)
1. Open your terminal or a MySQL command line tool (e.g., MySQL Workbench or phpMyAdmin).
2. Connect to your database server.
3. Open or import `schema.sql` and execute all the queries. This will:
   * Create a database called `hotel_booking`
   * Set up tables: `users`, `rooms`, and `bookings`
   * Pre-load 5 beautiful sample hotel rooms

### Step 3: Configure Database Credentials
1. Open `server.js` in a text editor.
2. Locate the database connection config block near the top:
   ```javascript
   const db = mysql.createConnection({
       host: 'localhost',
       user: 'root',        // Change this if your MySQL username is different
       password: '',        // Type your MySQL password between the quotes
       database: 'hotel_booking'
   });
   ```
3. Save the file.

### Step 4: Install Dependencies
1. Open your terminal and navigate to the project directory:
   ```bash
   cd e:/onedrive/Desktop/DBMS2
   ```
2. Run the command to install the required backend packages (`express`, `mysql2`, `cors`):
   ```bash
   npm install
   ```

### Step 5: Start the Backend Server
1. Start the server by running:
   ```bash
   node server.js
   ```
   *You should see:* `Connected to MySQL database.` and `Hotel Booking Server running on http://localhost:3000`

### Step 6: Open the Frontend
1. Double-click the `index.html` file to open it in any web browser (Chrome, Edge, Firefox, etc.).
2. You can register an account, browse rooms, and book them!

---

## 🔗 API Routes Reference (server.js)

| Method | Route | Description | Expected Request Body |
|:---|:---|:---|:---|
| **POST** | `/api/register` | Creates a new user profile | `{ name, email, password, phone }` |
| **POST** | `/api/login` | Logins and returns user info | `{ email, password }` |
| **GET** | `/api/rooms` | Retrieves all rooms | *(None)* |
| **POST** | `/api/bookings` | Creates a new booking | `{ user_id, room_id, check_in, check_out, guests }` |
| **GET** | `/api/bookings/:userId` | Retrieves bookings made by a user | *(None, uses URL parameter)* |
