# IMS Pro - Internet Management System

A professional web-based Internet Management System with Supabase integration, featuring role-based access control for Admin and User roles.

## 🚀 Features

### 🔐 Authentication & Security
- **Supabase Auth** with secure role-based access control
- **Numeric CAPTCHA** for enhanced security
- **Session persistence** until logout
- **Admin-only user creation** for controlled access

### 👑 Admin Module (Full Access)
- **User Management**: Create, edit, deactivate, and delete users
- **Internet Plan Management**: Manage service plans with speed, price, and data limits
- **Area Management**: Define and manage service areas for customer grouping
- **Provider Management**: Manage internet service providers and their coverage areas
- **Reports & Analytics**: Comprehensive charts and exportable reports

### 👤 User Module (Limited Access)
- **Customer Management**: View, edit, and manage customer data
- **Bulk Actions**: Activate/deactivate customers, assign plans
- **Search & Filter**: Advanced customer search and filtering
- **Reports**: View-only access to analytics and reports

### 📊 Analytics & Reporting
- **Real-time Charts**: Customer distribution, plan adoption, revenue analysis
- **Export Options**: CSV, Excel, and PDF export functionality
- **Role-based Views**: Different insights for Admin vs User roles

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Styling**: TailwindCSS with custom design system
- **UI Components**: ShadCN/UI + Radix UI primitives
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **State Management**: Zustand
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account and project

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ims-pro-new
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
The Supabase configuration is already included in the code, but you can customize it by:

1. Creating a `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

2. Or updating the configuration in `src/lib/supabase.ts`

### 4. Database Setup
The application expects the following Supabase tables:

#### Users Table
```sql
CREATE TABLE users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT CHECK (role IN ('admin', 'user')) NOT NULL DEFAULT 'user',
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Customers Table
```sql
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  area_id UUID REFERENCES areas(id),
  provider_id UUID REFERENCES providers(id),
  plan_id UUID REFERENCES plans(id),
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Plans Table
```sql
CREATE TABLE plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  speed TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  data_limit TEXT NOT NULL,
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Areas Table
```sql
CREATE TABLE areas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Providers Table
```sql
CREATE TABLE providers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  contact_info TEXT NOT NULL,
  areas TEXT[] NOT NULL DEFAULT '{}',
  status TEXT CHECK (status IN ('active', 'inactive')) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 Initial Setup

### Creating the First Admin User

1. **Sign up through Supabase Auth** (you can use the Supabase dashboard)
2. **Insert admin user record**:
```sql
INSERT INTO users (id, name, email, role, status)
VALUES (
  'your-user-id-from-auth',
  'Admin User',
  'admin@example.com',
  'admin',
  'active'
);
```

### Default Login Credentials
- **Email**: Use the email you signed up with
- **Password**: Use the password you set during signup
- **CAPTCHA**: Solve the simple math problem

## 📱 Usage

### Admin Dashboard
- **Full access** to all system modules
- **User management** with role assignment
- **System configuration** for plans, areas, and providers
- **Comprehensive analytics** and reporting

### User Dashboard
- **Customer management** with full CRUD operations
- **Bulk actions** for efficient customer handling
- **Search and filtering** capabilities
- **View-only reports** and analytics

## 🎨 Customization

### Styling
- Modify `src/app/globals.css` for global styles
- Update Tailwind configuration in `tailwind.config.ts`
- Customize component styles in individual component files

### Components
- All UI components are in `src/components/ui/`
- Dashboard components are in `src/components/dashboard/`
- Follow the existing component patterns for consistency

### Database
- Modify table schemas in Supabase
- Update TypeScript interfaces in `src/lib/supabase.ts`
- Adjust queries in component files as needed

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Netlify
1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `.next`

### Other Platforms
- Build the project: `npm run build`
- Start production server: `npm start`
- Deploy the `.next` folder to your hosting platform

## 🔒 Security Features

- **Row Level Security (RLS)** policies in Supabase
- **Role-based access control** at the application level
- **Secure authentication** with Supabase Auth
- **CAPTCHA protection** against automated attacks
- **Input validation** and sanitization

## 📊 Performance

- **Server-side rendering** with Next.js
- **Optimized database queries** with proper indexing
- **Lazy loading** of dashboard components
- **Responsive design** for all device sizes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the Supabase documentation
- Review Next.js and TailwindCSS documentation

## 🔄 Updates

To update the project:
```bash
git pull origin main
npm install
npm run dev
```

---

**Built with ❤️ using Next.js, Supabase, and TailwindCSS**
