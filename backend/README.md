# Helper Backend API

A comprehensive backend API for the Helper service provider platform built with Node.js, Express, MongoDB, and Socket.IO.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Real-time Communication**: Socket.IO for instant messaging and notifications
- **File Upload**: Multer integration for profile photos and documents
- **Email Service**: Nodemailer for transactional emails
- **Payment Integration**: Stripe and Razorpay support
- **Location Services**: Google Maps API integration
- **Push Notifications**: Firebase Cloud Messaging
- **Comprehensive Logging**: Winston logger with file and console output
- **Input Validation**: Express-validator for request validation
- **Security**: Helmet, CORS, rate limiting, and password hashing
- **Database**: MongoDB with Mongoose ODM

## Project Structure

```
backend/
├── src/
│   ├── controllers/          # Route controllers
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   ├── middleware/          # Custom middleware
│   ├── services/            # Business logic services
│   ├── socket/              # Socket.IO handlers
│   ├── utils/               # Utility functions
│   ├── config/              # Configuration files
│   ├── validators/          # Input validation schemas
│   └── types/               # TypeScript type definitions
├── uploads/                 # File upload directory
├── logs/                    # Application logs
├── tests/                   # Test files
└── dist/                    # Compiled JavaScript files
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your configuration

5. Start MongoDB service

6. Run the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register/user` - Register as user
- `POST /api/auth/register/helper` - Register as helper
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/wallet` - Get wallet balance

### Helpers
- `GET /api/helpers/profile` - Get helper profile
- `PUT /api/helpers/profile` - Update helper profile
- `PUT /api/helpers/availability` - Update availability
- `GET /api/helpers/earnings` - Get earnings data

### Services
- `GET /api/services` - Get all services
- `GET /api/services/:id` - Get service by ID
- `POST /api/services` - Create service (admin)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/user` - Get user bookings
- `GET /api/bookings/helper` - Get helper bookings
- `PUT /api/bookings/:id/accept` - Accept booking
- `PUT /api/bookings/:id/status` - Update booking status

### Chat
- `GET /api/chats/:bookingId` - Get chat messages
- `POST /api/chats/:chatId/messages` - Send message

### Payments
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/webhook` - Payment webhook

## Socket.IO Events

### Client to Server
- `join_chat` - Join a chat room
- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator
- `mark_messages_read` - Mark messages as read

### Server to Client
- `new_message` - New message received
- `new_service_request` - New service request notification
- `booking_accepted` - Booking accepted notification
- `booking_status_updated` - Booking status update
- `user_typing` - User typing indicator
- `messages_read` - Messages read confirmation

## Database Models

- **User**: Basic user information and authentication
- **Helper**: Helper-specific profile and availability
- **Service**: Available services catalog
- **Booking**: Service booking requests and status
- **Chat**: Real-time messaging between users and helpers

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation and sanitization
- File upload restrictions

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint
```

## Environment Variables

See `.env.example` for all required environment variables.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License