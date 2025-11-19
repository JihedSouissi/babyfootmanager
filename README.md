# BabyFoot Manager

A real-time web application for managing foosball (babyfoot) games, built with Node.js, Express, PostgreSQL, and WebSockets.

![BabyFoot Manager Screenshot](Screenshots/Capture%20d'%C3%A9cran%202025-11-19%20220416.png)

## Prerequisites

- Node.js (v14 or later)
- PostgreSQL

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd babyfoot-manager
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create the database:**
    -   Connect to your PostgreSQL server.
    -   Create a new database named `babymanager`.

4.  **Initialize the database schema:**
    -   Run the following command to create the `games` table:
    ```bash
    npm run init-db
    ```
    *Note: You may need to configure your `psql` command or environment variables for this to work correctly.*

5.  **Configure environment variables:**
    -   Create a `.env` file in the root of the project.
    -   Add your PostgreSQL connection string to the `.env` file:
    ```
    DATABASE_URL=postgresql://postgres:12345@localhost:5432/babymanager
    ```
    *Replace with your actual database credentials.*

## Running the Application

-   To start the server, run the following command:
    ```bash
    npm start
    ```
-   Open your web browser and navigate to `http://localhost:3001`.
