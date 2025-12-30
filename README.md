# IYF Devotee Manager

A comprehensive spiritual guidance management system built for International Youth Fellowship to manage students (devotees), track attendance across different programs, and assign caretakers for personalized spiritual guidance.

## 🎯 Features

### Core Modules
- **Authentication** - Role-based access control (super_admin, admin)
- **Student Management** - CRUD operations with status tracking
- **Attendance System** - Bulk marking for 100+ students
- **Caretaker Assignments** - Follow-up tracking with outcomes
- **Dashboard** - Live statistics and recent activity
- **Export** - CSV export for all modules

### Key Capabilities
- 🚀 **Bulk Operations** - Mark attendance for entire programs
- 📊 **Live Statistics** - Real-time counts from database
- 🎯 **Follow-up Tracking** - Record spiritual guidance interactions
- 📥 **Data Export** - CSV downloads with filters
- 🔒 **Secure** - NextAuth.js with role-based permissions
- 📱 **Responsive** - Mobile-friendly interface

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (TypeScript, App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: MongoDB via Mongoose
- **Authentication**: NextAuth.js v5
- **Forms**: React Hook Form + Zod
- **UI Components**: Radix UI primitives

## 📋 Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Git

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd iyf-devotee-manager
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env.local` file in the root directory:

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# NextAuth
NEXTAUTH_SECRET=your_long_random_secret  # Generate: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# First Super Admin (for seed script)
ADMIN_NAME="Your Name"
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-secure-password
```

### 4. Seed the database
```bash
npx tsx scripts/seed.ts
```

This creates your first super admin account.

### 5. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Login
Use the credentials from your `.env.local` file to login.

## 📚 Documentation

- **[WALKTHROUGH.md](./WALKTHROUGH.md)** - Complete feature walkthrough
- **[TASKS.md](./TASKS.md)** - Development checklist
- **[.env.example](./.env.example)** - Environment variable template

## 🗂️ Project Structure

```
iyf-devotee-manager/
├── src/
│   ├── app/
│   │   ├── (auth)/              # Authentication pages
│   │   ├── (dashboard)/         # Dashboard pages
│   │   ├── api/                 # API routes
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   ├── forms/               # Form components
│   │   ├── layout/              # Layout components
│   │   ├── attendance/          # Attendance components
│   │   └── caretakers/          # Caretaker components
│   ├── lib/
│   │   ├── auth.ts              # NextAuth configuration
│   │   ├── db.ts                # MongoDB connection
│   │   └── validations/         # Zod schemas
│   ├── models/                  # Mongoose models
│   └── types/                   # TypeScript types
├── scripts/
│   └── seed.ts                  # Database seeding
├── public/                      # Static assets
└── .env.example                 # Environment template
```

## 📊 API Routes

### Authentication
- `POST /api/auth/[...nextauth]` - Authentication handler

### Students
- `GET /api/students` - List students (paginated, filtered)
- `POST /api/students` - Create student
- `GET /api/students/[id]` - Get student
- `PATCH /api/students/[id]` - Update student
- `DELETE /api/students/[id]` - Delete student
- `GET /api/export/students` - Export to CSV

### Attendance
- `GET /api/attendance` - List attendance records
- `POST /api/attendance` - Mark individual attendance
- `POST /api/attendance/bulk` - Bulk mark attendance
- `PATCH /api/attendance/[id]` - Update record
- `DELETE /api/attendance/[id]` - Delete record
- `GET /api/export/attendance` - Export to CSV

### Caretakers
- `GET /api/caretakers` - List assignments
- `POST /api/caretakers` - Create assignment
- `POST /api/caretakers/[id]/follow-ups` - Add follow-up
- `PATCH /api/caretakers/[id]` - Update assignment
- `DELETE /api/caretakers/[id]` - Delete assignment
- `GET /api/export/caretakers` - Export to CSV

### Admins
- `GET /api/admins` - List admins (super_admin only)
- `POST /api/admins` - Create admin (super_admin only)
- `PATCH /api/admins/[id]` - Update admin
- `DELETE /api/admins/[id]` - Delete admin

## 🔐 Security

- **Authentication**: NextAuth.js with secure credentials
- **Authorization**: Role-based access control
- **Passwords**: Bcrypt hashing
- **Middleware**: Route protection
- **Validation**: Zod schemas on all inputs
- **MongoDB**: Connection pooling and security

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project to Vercel
3. Add environment variables
4. Deploy

### MongoDB Atlas
1. Create cluster
2. Add database user
3. Whitelist IP addresses
4. Copy connection string

## 📝 Usage Examples

### Mark Attendance
1. Navigate to **Attendance** page
2. Click **Mark Attendance**
3. Select date and program type
4. Toggle student statuses (defaults to Present)
5. Submit

### Assign Caretaker
1. Navigate to **Caretakers** page
2. Click **Assign Student**
3. Select student and caretaker
4. Add optional notes
5. Submit

### Export Data
Navigate to:
- `/api/export/students?status=active`
- `/api/export/attendance?startDate=2024-01-01&endDate=2024-01-31`
- `/api/export/caretakers?status=active`

## 🤝 Contributing

This is a private project for IYF. For feature requests or bug reports, please contact the admin.

## 📄 License

Proprietary - All rights reserved

## 🙏 Acknowledgments

Built with love for the International Youth Fellowship community to help nurture spiritual growth through dedicated care and systematic tracking.

**Hare Krishna!** 🙏
