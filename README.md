# april_4

## Project Overview

This is a Node.js + Express + Sequelize TypeScript project for user registration, login, and account activation. It includes:

- User signup and login APIs
- Validation for user input
- JWT authentication for protected routes
- Cron-based account activation after 15 minutes
- Email notification when a user account is activated
- Jest tests for API and cron logic

## Prerequisites

- Node.js (>= 22.20.0)
- npm
- PostgreSQL database

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root with values similar to:

```env
NODE_ENV='local'
PORT=7000
HOST='0.0.0.0'
DBUSERNAME='postgres'
PASSWORD='root'
DATABASE='seepossible'
DBHOST='localhost'
DIALECT='postgres'
JWT_SECRET='your_jwt_secret'
EMAIL_FROM='noreply@yourapp.com'
EMAIL_USER='your-email@gmail.com'
EMAIL_PASS='your-email-app-password'
```

3. Ensure your database is running and configured correctly.

# Run DB command

npx sequelize-cli db:create
npx sequelize-cli db:migrate
## Run the application

```bash
npm start
```

The app listens on the configured `PORT` and exposes the API under `/api/v1`.

## API Endpoints

### Register

`POST /api/v1/users/register`

Body:

```json
{
  "fullname": "Test User",
  "email": "test@example.com",
  "password": "secret123",
  "confirmPassword": "secret123",
  "gender": "male",
  "mobile": "1234567890"
}
```

### Login

`POST /api/v1/users/login`

Body:

```json
{
  "email": "test@example.com",
  "password": "secret123"
}
```

## Cron Job

A cron job runs every minute to activate users who registered 15 minutes earlier. When activation occurs, the system sends an email using the configured email template.

## Testing

This project uses Jest for testing.

Run tests with:

```bash
npm test
```

Available test scripts:

- `npm test` - runs Jest once
- `npm run test:watch` - runs Jest in watch mode

## Notes

- `NODE_ENV='test'` disables the automatic Sequelize connection check during test runs.
- Emails are sent via `nodemailer` and use the `EMAIL_USER` / `EMAIL_PASS` configuration.
- The current email template is stored in `templates/user-activation.ejs`.

## Project Structure

- `app.ts` - Express application setup
- `routes/` - API route definitions
- `controllers/` - request handlers
- `services/` - business logic and cron service
- `helpers/` - shared utilities, validation, authentication, email sending
- `models/` - Sequelize models
- `__tests__/` - Jest test files
