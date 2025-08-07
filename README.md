# Vehicle Registration System

A full-stack web application for managing vehicle registrations with separate dashboards for users and administrators.

## Features

### User Features
- User registration and authentication
- Create vehicle registration requests
- View personal registration history
- Track registration status (pending, approved, rejected, completed)
- Update/delete pending registrations

### Admin Features
- Admin dashboard with statistics and charts
- View all vehicle registrations
- Approve/reject registration requests
- Mark registrations as completed
- Filter registrations by status
- User management

### Registration Details
- Employee Name
- Office
- Email
- Date and Time
- Pickup Location
- Destination
- Purpose
- Details

## Technology Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- Express Validator

### Frontend
- React.js
- React Router DOM
- Axios for API calls
- React Toastify for notifications
- Recharts for data visualization
- CSS3 for styling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vrs-fullstack
```

2. Install dependencies for both client and server:
```bash
npm run install-all
```

3. Set up environment variables:
   - Copy `server/.env.example` to `server/.env`
   - Update the MongoDB URI and JWT secret in `server/.env`

4. Start MongoDB service (if running locally)

5. Run the application:
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend client (port 3000).

## Environment Variables

Create a `.env` file in the `server` directory with the following variables:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vehicle_registration_system
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Vehicle Registrations
- `POST /api/registrations` - Create new registration
- `GET /api/registrations/my-registrations` - Get user's registrations
- `GET /api/registrations/:id` - Get single registration
- `PUT /api/registrations/:id` - Update registration
- `DELETE /api/registrations/:id` - Delete registration

### Admin
- `GET /api/admin/registrations` - Get all registrations (admin only)
- `GET /api/admin/dashboard-stats` - Get dashboard statistics
- `PUT /api/admin/registrations/:id/approve` - Approve registration
- `PUT /api/admin/registrations/:id/reject` - Reject registration
- `PUT /api/admin/registrations/:id/complete` - Mark as completed
- `GET /api/admin/users` - Get all users

## User Roles

### User
- Can create, view, update, and delete their own registrations
- Can only modify pending registrations
- Access to user dashboard

### Admin
- Can view all registrations
- Can approve, reject, or mark registrations as completed
- Access to admin dashboard with statistics
- Can view all users

## Demo Accounts

The system comes with pre-configured demo accounts for testing different roles:

### Admin Account
- **Email**: admin@example.com
- **Password**: admin123
- **Access**: Full system control, user management, all registration operations

### Approver Account
- **Email**: approver@example.com
- **Password**: approver123
- **Access**: Dashboard access, approve/reject vehicle registrations

### Reviewer Account
- **Email**: reviewer@example.com
- **Password**: reviewer123
- **Access**: Dashboard access, mark approved registrations as completed

### User Account
- **Email**: john@example.com
- **Password**: user123
- **Access**: Create and view own vehicle registrations

## Account Approval Process

- **Admin accounts**: Auto-approved upon registration
- **Approver/Reviewer accounts**: Require admin approval before access
- **User accounts**: Require admin approval before access

## Project Structure

```
vrs-fullstack/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context (AuthContext)
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # MongoDB models
│   ├── routes/            # Express routes
│   ├── middleware/        # Custom middleware
│   ├── index.js           # Server entry point
│   └── package.json
├── package.json           # Root package.json
└── README.md
```

## Development

### Running in Development Mode
```bash
npm run dev
```

### Running Server Only
```bash
npm run server
```

### Running Client Only
```bash
npm run client
```

## Production Deployment

1. Build the React app:
```bash
cd client && npm run build
```

2. Set up environment variables for production
3. Deploy to your preferred hosting platform

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team.
