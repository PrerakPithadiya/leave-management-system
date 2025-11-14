# Noble University - LeaveLogic

Welcome to **LeaveLogic**, the comprehensive faculty leave management system for Noble University. This modern web application is designed to streamline the entire leave application and approval process, from the initial request by a faculty member to the final decision by the principal. It provides distinct dashboards and functionalities for four key roles: **Student**, **Faculty**, **Head of Department (HOD)**, and **Principal**.

![image](https://storage.googleapis.com/project-idx-prod.appspot.com/b585579f-09e8-4654-a698-f2b1d3d623b0/files/home-ss.png)

## ✨ Key Features

- **Role-Based Dashboards**: Tailored interfaces for Students, Faculty, HODs, and Principals, ensuring each user has access to the tools and information they need.
- **Multi-Step Approval Workflow**: A clear and logical leave approval process: Faculty ➔ HOD ➔ Principal.
- **AI-Powered Assistance**:
  - **AI Summaries**: Quickly get the gist of any leave request with an AI-generated summary.
  - **AI Remark Suggestions**: HODs and Principals can generate professional approval or rejection remarks with a single click.
  - **AI Course Advisor**: Students can get personalized elective course suggestions based on their interests.
- **Data Analytics & Visualization**: The HOD and Principal dashboards feature a rich analytics view with charts displaying leave trends by type, status, and month.
- **Interactive Leave Calendar**: A visual calendar view to see all pending and approved leaves across the department at a glance.
- **Dynamic Profile Management**:
  - **Custom Avatar Generator**: Users can create their own unique profile picture by choosing colors and font weights for their initials.
  - Secure password changing functionality.
- **Student Academic Portal**:
  - **Detailed Grade Viewer**: Students can view their complete academic history, with semester-by-semester breakdowns of subjects and grades.
  - **Attendance Tracker**: A simple tracker to monitor semester-wise attendance percentage.
  - **Departmental Announcements**: Students stay updated with the latest news from their department.

## 🛠️ Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS & shadcn/ui
- **Generative AI**: Google Gemini Pro via Genkit
- **Database**: MongoDB
- **UI/UX**: React Server Components (RSC), Lucide Icons for iconography, and Recharts for analytics.

---

## 🚀 Getting Started

Follow these steps to get the project up and running on your local machine.

### 1. Prerequisites

- Node.js (v18 or later)
- npm or yarn
- A MongoDB database (local or cloud-hosted, e.g., MongoDB Atlas)

### 2. Clone the Repository

```bash
git clone https://github.com/PrerakPithadiya/leave-management-system.git
cd leave-management-system
```

### 3. Install Dependencies

Install all the required packages using npm:

```bash
npm install
```

### 4. Set Up Environment Variables

Create a `.env` file in the root of the project by copying the example file:

```bash
cp .env.example .env
```

Now, open the `.env` file and fill in the required environment variables:

- `DATABASE_URL`: Your MongoDB connection string.
- `DB_NAME`: The name of your database.
- `GEMINI_API_KEY`: Your API key for the Google Gemini AI model.
- `SERPER_API_KEY`: Your API key for Serper (for the AI course advisor search tool).

### 5. Seed the Database

To populate your database with initial data (users, courses, leave requests, etc.), run the seed script:

```bash
npm run seed
```

### 6. Run the Development Server

Start the Next.js development server:

```bash
npm run dev
```

The application will be available at `http://localhost:9002`.

---

## 🚀 Quick Start: Pushing to GitHub

To get your project on GitHub, please follow these simple steps in your terminal. These commands are designed to work whether your default branch is named `main` or `master`.

1.  **Initialize a Git repository (if you haven't already):**
    ```bash
    git init
    ```

2.  **Check your current branch name:**
    ```bash
    git branch
    ```
    (Look for the line with a `*`. The name on that line is your current branch name, likely `main` or `master`).

3.  **Add all the files to staging:**
    ```bash
    git add .
    ```

4.  **Commit the files:**
    ```bash
    git commit -m "Initial commit: Add project files"
    ```

5.  **Add your GitHub repository as a remote:**
    ```bash
    git remote add origin https://github.com/PrerakPithadiya/leave-management-system.git
    ```

6.  **Push your code to GitHub (use YOUR branch name from step 2):**
    *If your branch is `main`*:
    ```bash
    git push -u origin main
    ```
    *If your branch is `master`*:
    ```bash
    git push -u origin master
    ```

After running these commands, your project will be successfully uploaded to your GitHub repository.

---

## 🔐 Logging In

The application uses a mock authentication system with predefined credentials for each role. You can find all user credentials in the `src/data/users` directory.

- **Student**: Use credentials from `students.json` (e.g., username `CSE101`, password `CSESTD101`).
- **Faculty**: Use credentials from `faculty.json` (e.g., username `CSE001`, password `CSEPASS001`).
- **HOD**: Use credentials from `hods.json` (e.g., username `CSE000`, password `CSEHOD000`).
- **Principal**: Use credentials from `principals.json` (e.g., username `CSE111`, password `CSEPRL111`).

Select a role, then a department, and enter the corresponding credentials to log in.

---

This project was developed with the assistance of an AI coding partner in Firebase Studio, leveraging modern tools to build a feature-rich and robust application.
