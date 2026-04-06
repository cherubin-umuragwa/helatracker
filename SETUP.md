# Setup Instructions

Follow these steps to get your expense tracker up and running:

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up PostgreSQL Database

Make sure you have PostgreSQL installed and running. Create a new database:

```bash
# Using psql
createdb expense_tracker

# Or using SQL
CREATE DATABASE expense_tracker;
```

## Step 3: Configure Environment Variables

Copy the example environment file and update it with your values:

```bash
# On Windows (cmd)
copy .env.example .env

# On Windows (PowerShell)
Copy-Item .env.example .env
```

Edit `.env` and update:

```env
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/expense_tracker"
NEXTAUTH_SECRET="generate-this-with-openssl"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a secure secret:

```bash
# On Windows with Git Bash or WSL
openssl rand -base64 32

# Or use an online generator
# https://generate-secret.vercel.app/32
```

## Step 4: Initialize Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push
```

## Step 5: Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to see your app!

## Step 6: Create Your First Account

1. Click "Sign up" on the login page
2. Enter your name, email, and password
3. You'll be automatically logged in and redirected to the dashboard

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. Verify PostgreSQL is running
2. Check your DATABASE_URL in `.env`
3. Ensure the database exists
4. Verify your username and password

### Prisma Issues

If Prisma commands fail:

```bash
# Clear Prisma cache
npx prisma generate --force

# Reset database (WARNING: deletes all data)
npx prisma db push --force-reset
```

### Port Already in Use

If port 3000 is already in use:

```bash
# Run on a different port
npm run dev -- -p 3001
```

## Optional: View Database with Prisma Studio

```bash
npx prisma studio
```

This opens a visual database browser at [http://localhost:5555](http://localhost:5555)

## Production Deployment

For production deployment (Vercel, Railway, etc.):

1. Set environment variables in your hosting platform
2. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```
3. Build the application:
   ```bash
   npm run build
   ```

Enjoy tracking your expenses! 🎉
