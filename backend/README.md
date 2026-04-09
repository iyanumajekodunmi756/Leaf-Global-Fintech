# Leaf Global Fintech - Backend

Node.js backend API for the Leaf Global Fintech refugee wallet system.

## Overview
This backend provides a secure, scalable API for managing user wallets, processing transactions, and integrating with the Stellar blockchain for refugee financial inclusion.

## Features
- **RESTful API**: Clean, documented API endpoints
- **Authentication**: JWT-based authentication system
- **Wallet Management**: Create and manage Stellar wallets
- **Transaction Processing**: Secure transaction handling
- **Currency Exchange**: Built-in conversion services
- **Escrow Services**: Secure fund holding
- **Security**: Multi-layer security implementation
- **Database Integration**: PostgreSQL with proper indexing
- **Rate Limiting**: API protection against abuse
- **Logging**: Comprehensive audit trails

## Technology Stack
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **PostgreSQL**: Primary database
- **Redis**: Caching and sessions
- **Stellar SDK**: Blockchain integration
- **JWT**: Authentication tokens
- **Knex.js**: Query builder
- **Winston**: Logging
- **Joi**: Input validation

## Getting Started

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- Redis 6+
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd leaf-global-fintech/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Setup database
npm run migrate

# Seed database (optional)
npm run seed

# Start development server
npm run dev
```

### Environment Configuration
```bash
# .env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/leaf_fintech
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
STELLAR_NETWORK=testnet
```

## Project Structure
```
src/
  controllers/        # Request handlers
  middleware/         # Express middleware
  models/            # Database models
  routes/            # API routes
  services/          # Business logic
  config/            # Configuration files
  utils/             # Utility functions
  scripts/           # Database scripts
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh token

### Wallet Operations
- `POST /api/wallet/create` - Create new wallet
- `GET /api/wallet/balance` - Get wallet balance
- `GET /api/wallet/transactions` - Get transaction history
- `POST /api/wallet/send` - Send funds
- `POST /api/wallet/receive` - Generate payment link

### Currency Exchange
- `POST /api/wallet/exchange` - Exchange currency
- `GET /api/wallet/exchange-rates` - Get exchange rates

### Escrow Services
- `POST /api/escrow/create` - Create escrow
- `GET /api/escrow/status` - Get escrow status
- `POST /api/escrow/release` - Release funds

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/stats` - Get user statistics

## Database Schema

### Users Table
```sql
- id (UUID, Primary Key)
- email (VARCHAR, Unique)
- phone (VARCHAR, Unique)
- password_hash (VARCHAR)
- name (VARCHAR)
- kyc_status (ENUM)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Wallets Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- public_key (VARCHAR, Unique)
- secret_key (TEXT, Encrypted)
- currency (VARCHAR)
- created_at (TIMESTAMP)
```

### Transactions Table
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- type (ENUM: send, receive, exchange)
- amount (DECIMAL)
- currency (VARCHAR)
- recipient_address (VARCHAR)
- transaction_hash (VARCHAR)
- status (ENUM: pending, completed, failed)
- created_at (TIMESTAMP)
```

## Security Implementation

### Authentication
- JWT tokens with expiration
- Refresh token rotation
- Session management
- Rate limiting on auth endpoints

### Data Protection
- Encrypted sensitive data
- Input validation and sanitization
- SQL injection prevention
- XSS protection

### API Security
- Rate limiting (100 requests/15min)
- CORS configuration
- Helmet.js security headers
- Request size limits

## Stellar Integration

### Wallet Operations
- Account creation and funding
- Multi-currency support
- Trustline management
- Transaction signing

### Asset Management
- LEAF token issuance
- Stablecoin integration
- Balance tracking
- Transaction monitoring

## Testing

### Unit Tests
```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/services/walletService.test.js
```

### Integration Tests
```bash
# Run integration tests
npm run test:integration

# Run API tests
npm run test:api
```

## Database Management

### Migrations
```bash
# Create new migration
knex migrate:make create_new_table

# Run migrations
npm run migrate

# Rollback migration
npm run migrate:rollback
```

### Seeds
```bash
# Run seeds
npm run seed

# Create new seed
knex seed:make seed_name
```

## Performance Optimization

### Database
- Indexed queries
- Connection pooling
- Query optimization
- Caching strategies

### API
- Response compression
- Request caching
- Pagination
- Background jobs

### Monitoring
- Response time tracking
- Error rate monitoring
- Database performance
- Memory usage

## Deployment

### Production Setup
```bash
# Build application
npm run build

# Start production server
npm start

# Run with PM2
pm2 start ecosystem.config.js
```

### Environment Variables
```bash
# Production
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=production-secret
STELLAR_NETWORK=public
```

## Logging

### Log Levels
- **Error**: Critical errors
- **Warn**: Warning messages
- **Info**: General information
- **Debug**: Debug information

### Log Files
- `logs/error.log` - Error logs
- `logs/combined.log` - All logs
- `logs/access.log` - Access logs

## API Documentation

### Swagger/OpenAPI
API documentation available at `/api-docs` in development.

### Examples
```bash
# Create wallet
curl -X POST http://localhost:3001/api/wallet/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"currency": "USD", "initialAmount": "100"}'

# Get balance
curl -X GET http://localhost:3001/api/wallet/balance \
  -H "Authorization: Bearer <token>"
```

## Error Handling

### Response Format
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": "Additional information"
}
```

### Common Error Codes
- `INVALID_REQUEST` - Bad request
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Input validation failed

## Monitoring & Alerting

### Health Checks
- `/health` - Application health
- `/health/db` - Database connectivity
- `/health/redis` - Redis connectivity

### Metrics
- Request count and duration
- Error rates
- Database performance
- Memory usage

## Troubleshooting

### Common Issues
- **Database connection failed**: Check DATABASE_URL
- **Stellar network error**: Verify network configuration
- **JWT token expired**: Implement refresh mechanism
- **Rate limit exceeded**: Implement backoff strategy

### Debug Mode
Enable debug logging:
```bash
DEBUG=leaf:* npm run dev
```

## Contributing
1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Ensure all tests pass
5. Submit a pull request

## License
MIT License - see LICENSE file for details
