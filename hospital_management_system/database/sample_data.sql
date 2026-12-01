INSERT INTO patients(name,age,gender,phone,address) VALUES
('Rahul Sharma',34,'Male','9876500011','Sector 15, Faridabad'),
('Anita Verma',28,'Female','9876500012','Ballabgarh, Haryana'),
('Suresh Gupta',57,'Male','9876500013','NIT, Faridabad'),
('Pooja Singh',9,'Female','9876500014','Delhi');
INSERT INTO doctors(name,specialization,phone,fee) VALUES
('Dr. Amit Khanna','Cardiologist','9811000001',800),
('Dr. Neha Kapoor','Pediatrician','9811000002',600),
('Dr. Rajesh Malhotra','General Physician','9811000003',400);
INSERT INTO appointments(patient_id,doctor_id,date,time,reason,status) VALUES
(3,1,'2026-11-24','10:30','Chest pain follow-up','Scheduled'),
(4,2,'2026-11-24','11:15','Fever and cough','Scheduled'),
(1,3,'2026-11-22','09:45','Routine check-up','Completed'),
(2,3,'2026-11-25','12:00','Headache','Scheduled');
INSERT INTO bills(patient_id,description,amount,bill_date,status) VALUES
(1,'Consultation + blood tests',1450,'2026-11-22','Paid'),
(3,'ECG + consultation',1800,'2026-11-24','Unpaid'),
(4,'Consultation',600,'2026-11-24','Unpaid'),
(2,'Advance consultation fee',400,'2026-11-23','Paid');
