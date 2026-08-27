# ☁️ Cloud-Based Health Tracker

## 📌 Project Overview

Cloud-Based Health Tracker is a web-based healthcare management application designed to help patients manage their health information digitally.

The system provides features for managing health records, medical reports, appointments, and reminders through a centralized platform.

> **Project Status:** 🚧 In Progress

## 🎯 Objectives

* Provide a centralized platform for managing patient health information.
* Allow users to maintain and access their health records.
* Support secure medical report management.
* Enable appointment booking and management.
* Provide reminders for appointments and healthcare activities.
* Store healthcare data using cloud-based database services.
* Provide a user-friendly web interface for patients and healthcare users.

## 🛠️ Technologies Used

### Frontend

* React.js
* Vite
* HTML
* CSS
* JavaScript

### Backend

* Java
* Spring Boot
* Spring Data JPA
* Gradle
* REST APIs

### Database & Cloud

* PostgreSQL
* Supabase

### Development Tools

* Visual Studio Code
* Postman
* Git
* GitHub

## ✨ Key Features

### 👤 User Management

* User registration
* User login
* User authentication
* User-specific health information

### 🏥 Health Records

* Create health records
* View health records
* Manage patient health information

### 📄 Medical Reports

* Upload medical reports
* Store report details
* Associate reports with users
* Access medical report information

### 📅 Appointment Management

* Book appointments
* Manage appointment information
* Support doctor-related appointment workflows

### 🔔 Reminders

* Appointment reminders
* Scheduled reminder processing
* Notification management

### ☁️ Cloud Database

* PostgreSQL database hosted using Supabase
* Cloud-based data storage
* User-specific data management

## 📂 Project Structure

```text
Cloud-Based-Health-Tracker/
│
├── Frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── Backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── build.gradle
│   └── ...
│
├── .gitignore
└── README.md
```

## ⚙️ Backend Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Dhyuthi-9-Dhara/Cloud-Based-Health-Tracker.git
```

### 2. Navigate to the Backend

```bash
cd Cloud-Based-Health-Tracker/Backend
```

### 3. Configure Environment Variables

Configure the required database and application settings before running the backend.

**Important:** Do not upload passwords, API keys, database credentials, or other secrets to GitHub.

### 4. Run the Backend

On Windows:

```bash
.\gradlew.bat bootRun
```

The backend will start on the configured local port.

## 💻 Frontend Setup

### 1. Navigate to the Frontend

```bash
cd Cloud-Based-Health-Tracker/Frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

The frontend will be available at the local development URL shown in the terminal.

## 🔐 Security

The application is designed with security considerations including:

* User authentication
* Password encryption
* User-specific data access
* Secure handling of sensitive configuration
* Environment-based configuration for secrets

Sensitive configuration files such as database credentials are excluded from the Git repository using `.gitignore`.

## 🚧 Current Development Status

The project is currently under development.

### Completed / Implemented

* React frontend setup
* Spring Boot backend setup
* PostgreSQL database integration
* Supabase cloud database integration
* User management
* Health record management
* Medical report functionality
* Appointment-related functionality
* Reminder scheduling
* REST API development

### 🔮 Future Enhancements

* Complete JWT-based authentication
* Improve doctor and patient workflows
* Enhance notification system
* Add advanced health analytics
* Improve dashboard visualizations
* Add additional healthcare management features
* Deploy the complete application to the cloud

## 🤝 Contribution

This project is currently being developed as an academic/software development project.

Future contributions and improvements can be incorporated as the project evolves.

## 👩‍💻 Author

**Vakati Dhyuthi Dhara Saie**

Computer Science Student
R.M.D. Engineering College
