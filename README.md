# Pastebin-Lite

A simple Pastebin-like application built with Next.js and Vercel KV.

## Features

- Create text pastes with optional time-to-live (TTL) and view count limits
- Shareable URLs for viewing pastes
- Automatic expiration based on constraints
- Safe HTML rendering to prevent script execution

## Persistence Layer

This application uses **Vercel KV** (Redis-compatible) for data persistence. Vercel KV provides a serverless Redis solution that survives across requests in serverless environments.

## How to Run Locally

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Create a `.env.local` file in the root directory
   - Add your Vercel KV connection string (for local development, you can use a local Redis instance or Vercel's KV)
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment

This app is designed to be deployed on Vercel:

1. Push your code to a Git repository
2. Connect the repository to Vercel
3. Add Vercel KV to your project in the Vercel dashboard
4. Deploy

## API Endpoints

- `GET /api/healthz` - Health check
- `POST /api/pastes` - Create a new paste
- `GET /api/pastes/:id` - Fetch a paste (API)
- `GET /p/:id` - View a paste (HTML)

## Testing

For deterministic expiry testing, set the environment variable `TEST_MODE=1` and include the `x-test-now-ms` header with the desired timestamp in milliseconds.
