# Leaf Global Fintech - Frontend

React.js frontend application for the Leaf Global Fintech refugee wallet system.

## Overview
This is a mobile-first, responsive web application built with React.js that provides refugees with a secure virtual wallet for managing their digital assets on the Stellar blockchain.

## Features
- **Multi-language Support**: English, French, Arabic, Spanish
- **Mobile-First Design**: Optimized for basic mobile phones
- **Real-Time Updates**: Live balance and transaction updates
- **QR Code Support**: Easy send/receive with QR codes
- **Offline Mode**: Basic functionality without internet
- **Secure Authentication**: JWT-based authentication
- **Transaction History**: Detailed transaction tracking
- **Currency Exchange**: Built-in currency conversion
- **Escrow Services**: Secure fund holding
- **Dark Mode**: Eye-friendly interface option

## Technology Stack
- **React 18**: Modern React with hooks
- **React Router**: Client-side routing
- **Redux Toolkit**: State management
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Animations
- **React i18next**: Internationalization
- **Stellar SDK**: Blockchain integration
- **Axios**: HTTP client

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Modern web browser

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd leaf-global-fintech/frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm start
```

### Environment Configuration
```bash
# .env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_STELLAR_NETWORK=testnet
REACT_APP_APP_NAME=Leaf Global Fintech
REACT_APP_VERSION=1.0.0
```

## Project Structure
```
src/
  components/          # Reusable UI components
    UI/               # Basic UI elements
    Wallet/           # Wallet-specific components
    Transactions/     # Transaction components
    Dashboard/        # Dashboard components
  pages/              # Page components
  hooks/              # Custom React hooks
  store/              # Redux store configuration
    slices/           # Redux slices
  services/           # API services
  contexts/           # React contexts
  utils/              # Utility functions
  i18n/              # Internationalization
```

## Key Components

### Wallet Components
- **BalanceCard**: Display wallet balance and assets
- **TransactionList**: Show transaction history
- **QRCodeDisplay**: Generate QR codes for payments
- **WalletActions**: Quick action buttons

### Dashboard Components
- **StatsCard**: Display statistics
- **QuickActions**: Fast access to common actions
- **RecentActivity**: Recent transactions overview

### UI Components
- **Button**: Reusable button component
- **Card**: Container component
- **Modal**: Modal dialogs
- **Form**: Form components with validation

## State Management
Using Redux Toolkit for global state management:
- **authSlice**: User authentication state
- **walletSlice**: Wallet and transaction state
- **uiSlice**: UI state (modals, loading, etc.)

## API Integration
Services layer handles all API communication:
- **authService**: Authentication endpoints
- **walletService**: Wallet operations
- **transactionService**: Transaction management
- **currencyService**: Exchange rates

## Internationalization
Multi-language support with react-i18next:
- English (default)
- French
- Arabic
- Spanish

Add new languages in `src/i18n/locales/`

## Styling
Tailwind CSS with custom theme:
- Mobile-first responsive design
- Dark mode support
- Accessibility features
- Consistent design system

## Testing
```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run E2E tests
npm run test:e2e
```

## Build & Deployment
```bash
# Build for production
npm run build

# Preview build
npm run preview

# Deploy to production
npm run deploy
```

## Performance Optimization
- Code splitting with React.lazy
- Image optimization
- Bundle size optimization
- Service worker for offline support
- Caching strategies

## Security Features
- Input validation and sanitization
- XSS protection
- CSRF protection
- Secure storage for sensitive data
- Rate limiting on API calls

## Accessibility
- WCAG 2.1 AA compliance
- Screen reader support
- Keyboard navigation
- High contrast mode
- Focus management

## Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Android Chrome)

## Development Guidelines
- Use TypeScript for type safety
- Follow React best practices
- Component-driven development
- Write tests for all components
- Use semantic HTML
- Optimize for performance

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## Troubleshooting

### Common Issues
- **Stellar connection failed**: Check network configuration
- **Balance not updating**: Refresh the page or check API connection
- **QR code not scanning**: Ensure proper lighting and focus
- **Translation missing**: Add missing keys to language files

### Debug Mode
Enable debug mode in `.env`:
```bash
REACT_APP_DEBUG=true
```

## Support
For technical support:
- Check the documentation
- Review common issues
- Contact the development team

## License
MIT License - see LICENSE file for details
