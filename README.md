# Smart Campus Assistant

An AI-powered Smart Campus Complaint Management System that helps students submit campus-related complaints and allows administrators to manage, track, and resolve them efficiently.

## Project Overview

Smart Campus Assistant is a cloud-based complaint management platform designed to improve communication between students and college administration.

Students can submit complaints related to Wi-Fi, classroom equipment, hostel facilities, cleanliness, and other campus services. The system uses AWS cloud services to store and manage complaint information securely.

## Key Features

### Student Module
- Submit complaints using Student ID.
- Select complaint categories.
- Describe campus-related issues.
- Upload complaint photos (JPG, PNG, WEBP).
- Receive complaint submission confirmation.
- Get AI-assisted complaint analysis and responses.

### Admin Module
- Secure admin token authentication.
- View submitted complaints.
- Monitor complaint details.
- Update complaint status.
- Manage Pending, In Progress, and Resolved complaints.

### Cloud Storage and Backend
- AWS Lambda for serverless backend processing.
- Amazon API Gateway for REST API endpoints.
- Amazon DynamoDB for complaint storage.
- Amazon S3 for complaint photo storage.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Frontend structure |
| CSS | User interface styling |
| JavaScript | Frontend functionality |
| Python 3.12 | Backend development |
| AWS Lambda | Serverless computing |
| Amazon API Gateway | API management |
| Amazon DynamoDB | Database |
| Amazon S3 | Image storage |
| AI / Rule-Based Analysis | Complaint analysis and response |

## Project Structure

```text
Smart-Campus-Assistant/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── lambda/
│   ├── app.py
│   └── requirements.txt
│
├── docs/
│   └── Screenshots/
│
├── .gitignore
└── README.md
```

## Application Workflow

1. Student opens the Smart Campus Assistant website.
2. Student enters their Student ID.
3. Student selects a complaint category.
4. Student describes the issue and optionally attaches a photo.
5. The frontend sends the complaint to AWS API Gateway.
6. AWS Lambda processes the complaint.
7. Complaint details are stored in Amazon DynamoDB.
8. Optional complaint photos are uploaded to Amazon S3.
9. Administrators access the dashboard to view and manage complaints.
10. Administrators update complaint statuses.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/complaints` | Submit a new complaint |
| GET | `/complaints` | Retrieve complaints |
| GET | `/admin/complaints` | View admin complaints |
| PATCH | `/admin/complaints` | Update complaint status |
| POST | `/complaints/photo` | Upload complaint photo |

## Installation and Setup

### Prerequisites

- Python 3
- Visual Studio Code
- Web browser
- AWS account
- Configured AWS Lambda and API Gateway

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Open the Project

```bash
cd Smart-Campus-Assistant
```

### Step 3: Run the Frontend

Navigate to the frontend directory:

```bash
cd frontend
```

Start the local development server:

```bash
python -m http.server 8000
```

Open the following address in your browser:

```text
http://localhost:8000
```

### Step 4: Configure AWS Backend

Deploy the Python backend through AWS Lambda and configure API Gateway routes.

Ensure the following AWS resources are configured:

- Lambda function: `SmartCampusAssistant`
- DynamoDB table: `SmartCampusComplaints`
- S3 bucket for complaint photo storage
- API Gateway routes
- Required Lambda environment variables and IAM permissions

Configure the frontend API URL to point to your deployed API Gateway endpoint.

**Security:** Configure the admin token securely through AWS Lambda environment variables. Never commit actual tokens, passwords, or AWS credentials to GitHub.

## AWS Architecture

```text
Student / Admin
       |
       v
Frontend (HTML, CSS, JavaScript)
       |
       v
Amazon API Gateway
       |
       v
AWS Lambda (Python)
       |
       +------> Amazon DynamoDB
       |
       +------> Amazon S3
```

## Project Screenshots

Screenshots of the application, admin dashboard, and AWS services are available in:

`docs/Screenshots/`

## Future Enhancements

- Email and push notifications.
- Complaint tracking for students.
- Advanced AI-based complaint classification.
- Analytics and reporting dashboard.
- Role-based authentication.
- Mobile application integration.

## Conclusion

Smart Campus Assistant provides a centralized and cloud-based solution for managing campus complaints. By integrating AWS serverless technologies with a simple web interface, the system aims to improve complaint handling, transparency, and administrative efficiency.

---

**Project:** Smart Campus Assistant  
**Category:** Cloud Computing / AI-Based Web Application  
**Backend:** Python and AWS Serverless Services  
**Frontend:** HTML, CSS and JavaScript