# Personal Work Management

## Project Description
The **Personal Work Management** system is a comprehensive web application designed to help users 
intelligently and efficiently organize, track, and manage their daily tasks.

The application provides an intuitive Dashboard interface, allowing users to customize Categories, 
assign Priorities, track task Progress via charts, and supports multiple 
viewing modes (List View, Kanban, Calendar View). 

In addition, the core of the project is the **fluent application of Software Design Patterns** in 
a real-world development environment (Backend & Frontend) to optimize architecture, making the code 
readable, maintainable, and easily extensible.


## Technologies Used
The system is designed with a Client-Server architecture (RESTful API), utilizing modern technologies:

- **Frontend (User Interface):**
  - **React 19:** Core JavaScript library for building component-based UIs.
  - **Vite:** Blazing fast frontend build tool.
  - **Tailwind CSS v4:** A utility-first CSS framework for rapid UI/UX design.
  
- **Backend (Server & API):**
  - **Java 17 & Spring Boot (4.+):** Powerful framework for handling system logic and REST APIs.
  - **Spring Security:** Ensures system security and authorization.

- **Database:**
  - **MongoDB:** Flexible NoSQL database suitable for storing diverse dynamic Task structures.

- **Build & Management Tools:**
  - Package managers: `npm` (Frontend) and `Maven` (Backend).

## Notable Libraries Used
**During development, the project utilized the following helpful libraries:**
- **Backend:**
  - `jjwt-api`, `jjwt-impl` (JSON Web Token): Library for user authentication and session management via tokens.
  - `spring-boot-starter-data-mongodb`: Connects and interacts with MongoDB via Spring Data.
  - `commons-csv` and `poi-ooxml`: Handles importing and exporting task data to CSV and Excel files.
  - `lombok`: Automatically generates getters/setters/constructors, reducing Java boilerplate code.
- **Frontend:**
  - `react-router-dom`: Supports Single-Page Application routing (smooth navigation between Landing Page, Login, and Workspace).
  - `lucide-react`: An open-source set of beautiful, consistent vector icons.
  - `react-hot-toast`: Displays lightweight and highly customizable toast notifications.

## How to Run the Project

### Prerequisites
Make sure you have installed:
- [Java 17](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html)
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB & MongoDB Compass](https://www.mongodb.com/try/download/compass)

### Database Initialization
Before running the application, you need to set up the initial data in MongoDB:

1.  **Open MongoDB Compass**: Connect to your local server at `mongodb://localhost:27017`.
    *   You need to create a new database named `PersonalWorkManagement` and a collection named `users`.

2.  **Select Database**: Open the **_mongosh_** terminal by pressing the button **Open MongoDB Shell** on the top right toolbar.

3.  **Run Script**:
    *   Type `use PersonalWorkManagement` if you not using the correct database and press Enter.
    *   Open the file [init_database.txt](file:///c:/Others/Personal/School/DesignPattern/Final/ttk-personalworkmanagement/init_database.txt) in the root directory.
    *   Copy **all** content from that file and paste it directly into the **_mongosh_** terminal.
    *   Press **Enter** to execute. You should see a success message: `"Database initialized successfully."`


### Option 1: Run all using PowerShell Script (Windows)
In the root directory of the project, open PowerShell and run the automation script: 
```powershell

.\run-all.ps1

```
*(This script will automatically start both the Spring Boot Backend and the Vite Frontend in parallel).*

### Option 2: Run manually

**1. Start the Backend:**
Open a terminal, navigate to the `final_backend` folder, and run:

```bash
cd final_backend

./mvnw spring-boot:run
```
*(The server will typically start on `http://localhost:8080`)*

**2. Start the Frontend:**
Open another terminal, navigate to the `final_dp` folder, install dependencies, and run:

```bash
cd final_dp

npm install

npm run dev
```

*(The frontend will typically start on `http://localhost:5173`)*

### Test Accounts
You can use the following accounts to test the application:

| Name             | Email               | Password      |
|------------------|---------------------|---------------|
| Alice Kingsleigh | `alice@example.com` | `Alice12345@` |
| Bob Slavic       | `bob@example.com`   | `Bob12345@`   |

## Authors
- 523H0039 - Pham Nguyen Duy Khang
- 523h0094 - Nguyen Quoc Thang 
- 523H0097 - Nguyen Cong Thinh
