PRAGMA foreign_keys=ON;
CREATE TABLE patients(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK(age BETWEEN 0 AND 150),
  gender TEXT NOT NULL CHECK(gender IN('Male','Female','Other')),
  phone TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT ''
);
CREATE TABLE doctors(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  specialization TEXT NOT NULL,
  phone TEXT NOT NULL,
  fee REAL NOT NULL CHECK(fee>=0)
);
CREATE TABLE appointments(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  doctor_id INTEGER NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Scheduled' CHECK(status IN('Scheduled','Completed','Cancelled')),
  FOREIGN KEY(patient_id) REFERENCES patients(id) ON DELETE RESTRICT,
  FOREIGN KEY(doctor_id) REFERENCES doctors(id) ON DELETE RESTRICT
);
CREATE TABLE bills(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount>0),
  bill_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'Unpaid' CHECK(status IN('Paid','Unpaid')),
  FOREIGN KEY(patient_id) REFERENCES patients(id) ON DELETE RESTRICT
);
