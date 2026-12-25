# Mini Morning Brief

A full-stack stock market briefing application that tracks a watchlist of fictional stocks and generates factual daily summaries using historical trading data.

## Features

- View available stock instruments.
- Add and remove stocks from a personal watchlist.
- Select a date to view daily stock briefs.
- Calculate daily price change percentage.
- Calculate volume against the previous 20 trading days.
- Track previous 20-day closing highs and lows.
- Generate flags for large moves, notable moves, volume spikes, and new highs/lows.
- Sort stock cards by flag severity and daily percentage change.
- Display loading, empty, and error states.

## Tech Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- Axios

**Backend**
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Vitest

## Project Structure

```text
Mini-Morning-Brief/
├── backend/
│   ├── data/
│   ├── migrations/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── services/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## Prerequisites

- Node.js
- npm
- PostgreSQL

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`.

Configure your PostgreSQL connection:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/mini_morning_brief
```

Create the database:

```sql
CREATE DATABASE mini_morning_brief;
```

Run database migrations:

```bash
npm run migrate
```

Import the stock CSV data:

```bash
npm run import-data
```

Start the backend:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

## Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `.env` using `.env.example`.

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/instruments` | Get available instruments |
| GET | `/api/watchlist` | Get watchlist |
| POST | `/api/watchlist` | Add a stock |
| DELETE | `/api/watchlist/:symbol` | Remove a stock |
| GET | `/api/brief?date=YYYY-MM-DD` | Get daily stock briefs |

## Stock Brief Calculations

- **Daily Change %:** Percentage change from the previous trading day's closing price.
- **Volume Ratio:** Current trading volume divided by the average volume of the previous 20 trading days.
- **20-Day High:** Highest closing price among the previous 20 trading days.
- **20-Day Low:** Lowest closing price among the previous 20 trading days.

The selected brief date is excluded from the previous 20 trading days.

## Flag Rules

| Flag | Condition | Severity |
|---|---|---|
| Large Move | Absolute daily change >= 5% | Critical |
| Notable Move | Absolute daily change >= 2% and < 5% | Caution |
| Volume Spike | Volume ratio >= 2 | Caution |
| New 20-Day High | Current close exceeds previous 20-day high | Info |
| New 20-Day Low | Current close falls below previous 20-day low | Info |

When insufficient historical data is available, the application displays "Not enough history".

## Testing

Run backend unit tests:

```bash
cd backend
npm test
```

Build backend:

```bash
npm run build
```

Build frontend:

```bash
cd frontend
npm run build
```

## Important Notes

- All stocks and trading data in this project are fictional.
- The application provides factual market summaries only.
- It does not provide investment recommendations, predictions, or buy/sell signals.
- CSV imports are designed to be repeatable, with invalid rows logged for review.
