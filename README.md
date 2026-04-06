# Expense Tracker

A modern expense tracking application built with Next.js, TypeScript, PostgreSQL, and NextAuth.

## Features

- 🔐 Secure authentication with NextAuth.js
- 💰 Track income and expenses with provenance
- 📊 Interactive charts and visualizations
- 🎯 Monthly budget planning
- 📝 Budget items with planned vs actual spending
- 💳 Beautiful credit card display
- 📱 Responsive bento grid layout
- 🎨 Modern UI with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Set up your environment variables:

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/expense_tracker"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

Generate a secret key:
```bash
openssl rand -base64 32
```

4. Set up the database:

```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Schema

The application uses the following models:

- **User**: Authentication and user data
- **Budget**: Monthly budget totals
- **BudgetItem**: Individual items with planned/actual spending
- **MoneyEntry**: Income and expense transactions with provenance

## Usage

1. **Sign Up/Login**: Create an account or sign in
2. **Set Monthly Budget**: Enter your total budget for the month
3. **Add Money**: Track income sources with provenance
4. **Add Budget Items**: Plan purchases with categories and amounts
5. **Track Spending**: Update actual spending vs planned amounts
6. **View Analytics**: Monitor spending with interactive charts

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   ├── dashboard/        # Dashboard page
│   ├── login/            # Login page
│   └── layout.tsx        # Root layout
├── components/           # React components
├── lib/                  # Utility functions
├── prisma/              # Database schema
└── types/               # TypeScript types
```

## License

MIT
