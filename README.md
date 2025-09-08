# Restaurant Order Trends Dashboard

A full-stack analytics dashboard for restaurant order management.

## Features

- Restaurant listing with search and filter
- Order analytics with daily metrics
- Interactive data visualizations
- Advanced filtering options

## Tech Stack

- Frontend: React.js with Tailwind CSS, React Router DOM, Axios
- Backend: Core PHP
- Charts & Visualizations: Recharts
- Database: MySQL (via XAMPP)
- Includes mock data (restaurants.json, orders.json) for analytics

## Setup Instructions

### Backend Setup
1. Place the PHP files in your web server directory (e.g., htdocs)
2. Ensure PHP is configured properly
3. Place the JSON data files in the same directory

### Frontend Setup
1. Clone the repository
2. Run `npm install` to install dependencies
3. Run `npm start` to start the development server
4. Open http://localhost:3000 to view the application

## API Endpoints

- `/restaurants.php` - Get restaurant data
- `/orders.php` - Get order data
