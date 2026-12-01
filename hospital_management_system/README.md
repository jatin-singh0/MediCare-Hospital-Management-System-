# 🏥 MediCare – Hospital Management System

**MediCare** is a simple web-based Hospital Management System developed as an Advanced Database Management Systems (Advanced DBMS) academic project. It provides a single-page dashboard for managing patients, doctors, appointments, and medical bills.

The application uses Python Flask for the backend, SQLite for database management, and HTML, CSS, and JavaScript for the frontend.

## ✨ Features

### 👤 Patient Management
- Add new patient records.
- View patient information.
- Update existing patient details.
- Delete patient records.
- Store patient name, age, gender, phone number, and address.

### 👨‍⚕️ Doctor Management
- Add and manage doctor records.
- Store doctors' names, specializations, phone numbers, and consultation fees.
- Update and delete doctor information.

### 📅 Appointment Management
- Schedule appointments between patients and doctors.
- Select appointment date and time.
- Add appointment reasons.
- Manage appointment status (Scheduled, Completed, or Cancelled).
- Prevent scheduling the same doctor for overlapping appointments at the same date and time.

### 💳 Medical Billing
- Generate medical bills for patients.
- Store bill descriptions, amounts, dates, and payment statuses.
- Track paid and unpaid bills.
- Update unpaid bills to paid.

### 📊 Dashboard
- Manage hospital records through a single-page interface.
- Access patients, doctors, appointments, and billing sections.
- Simple and user-friendly interface with a black and red theme.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework and API handling |
| SQLite | Relational database |
| HTML5 | Webpage structure |
| CSS3 | Styling and user interface |
| JavaScript | Frontend interactions and API communication |

## 🗄️ Database Design

The application uses SQLite and contains four main relational tables:

- **Patients** – Stores patient information.
- **Doctors** – Stores doctor information and consultation fees.
- **Appointments** – Stores appointment details and references patients and doctors.
- **Bills** – Stores medical billing details and references patients.

The database uses primary keys, foreign keys, constraints, and relational data integrity rules.

## 📁 Project Structure

```text
MediCare/
│
├── app.py
├── database.py
├── requirements.txt
├── run.bat
├── README.md
│
├── database/
│   ├── hospital.db
│   ├── schema.sql
│   └── sample_data.sql
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
│
└── templates/
    └── index.html
```

## 🚀 Installation and Setup

### Windows – Quick Start

1. Download or clone this repository.
2. Extract the project folder if downloaded as a ZIP.
3. Make sure Python 3.9 or later is installed.
4. Double-click the `run.bat` file.
5. The application will install the required dependencies and start automatically.
6. Open the application in your browser.

### Manual Setup

Clone the repository:

```bash
git clone https://github.com/jatin-singh0/MediCare-Hospital-Management-System.git
```

Navigate to the project directory:

```bash
cd MediCare-Hospital-Management-System
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Run the application:

```bash
python app.py
```

Open the application in your browser:

```text
http://127.0.0.1:5000
```

## 🧪 Sample Data

The project includes sample data for demonstration and testing purposes.

Sample records are loaded from:

```text
database/sample_data.sql
```

To start with an empty database, remove the sample data file and delete the existing database file before running the application again.

## 🔄 Database Reset

To reset the database:

1. Stop the application.
2. Delete `database/hospital.db`.
3. Run the application again.

The database will be initialized again when the application starts.

## 🎓 Academic Information

**Project Title:** MediCare – Hospital Management System  
**Subject:** Advanced Database Management Systems (Advanced DBMS)  
**Project Type:** Academic Web Application

This project demonstrates CRUD operations, relational database design, database connectivity, data validation, foreign-key constraints, and web application development.

## 👨‍💻 Author

**Jatin Singh Kushwaha**

GitHub: [jatin-singh0](https://github.com/jatin-singh0)

## 📄 License

This project is licensed under the MIT License.

---

⭐ If you find this project useful for learning, feel free to explore it and use it as a reference for educational purposes.
