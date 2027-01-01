# QuickBite Frontend

This is the React/Vite version of the Khan’s AK restaurant redesign supplied for the QuickBite project. The visual direction and Indian menu are adapted to QuickBite; the original vanilla JavaScript demo was not copied because it would bypass the real backend.

## What is included

- Responsive restaurant home page with hero, menu categories, story, and calls to action.
- Menu loaded from the Express API, with category filters, text search, veg/non-veg indicators, and INR prices.
- Cart, login, registration, checkout, order history, and admin pages remain part of the full-stack application.
- Food, users, and orders are read from or saved to MySQL through the backend.

## Run the frontend

From this directory:

```powershell
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`. Configure the backend URL with `VITE_API_URL` in a local `.env.local` file if the API is not at `http://localhost:5000/api`.

The menu requires the backend and MySQL database to be running. Setup instructions, including the SQL scripts and local environment configuration, are in the project’s top-level `README.md`.
