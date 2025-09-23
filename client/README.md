# InsightX Frontend

## Overview

InsightX Frontend is a React-based web application that provides an intuitive interface for the InsightX AI-powered document assistant. It allows users to upload documents, view AI-generated summaries, search through content, and manage alerts.

## Features

- **Document Upload**: Drag-and-drop interface for uploading PDF, Word, and image files
- **AI-Powered Analysis**: View OCR results, summaries, and insights
- **Advanced Search**: Search through document content with filters
- **Real-time Alerts**: Get notified about important document insights
- **Role-based Summaries**: View summaries tailored to different user roles
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Technology Stack

- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Query** for data fetching and caching
- **React Hook Form** for form management
- **React Dropzone** for file uploads
- **Axios** for API communication
- **Date-fns** for date formatting

## Getting Started

### Prerequisites

- Node.js 16 or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd insightx-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```bash
REACT_APP_API_URL=http://localhost:8000
```

5. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (not recommended)

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   ├── Modal.tsx
│   └── ...
├── pages/              # Page components
│   ├── Dashboard.tsx
│   ├── Documents.tsx
│   ├── Search.tsx
│   └── ...
├── hooks/              # Custom React hooks
│   ├── useAuth.ts
│   ├── useApi.ts
│   └── ...
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── services/           # API services
│   └── api.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   ├── helpers.ts
│   └── constants.ts
├── config/             # Configuration files
│   └── index.ts
└── App.tsx
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:8000` |
| `REACT_APP_MAX_FILE_SIZE` | Maximum file upload size in bytes | `52428800` (50MB) |
| `REACT_APP_ENABLE_VOICE_SEARCH` | Enable voice search feature | `true` |
| `REACT_APP_ENABLE_REAL_TIME_ALERTS` | Enable real-time alerts | `true` |

## Components

### Core Components

- **Button** - Customizable button with variants and loading states
- **Card** - Container component with header, body, and footer
- **Input** - Form input with validation and error states
- **Modal** - Accessible modal dialog
- **Badge** - Status indicators and labels
- **FileUpload** - Drag-and-drop file upload component

### Pages

- **Dashboard** - Overview and quick actions
- **Documents** - Document upload and management
- **Search** - Advanced document search
- **Alerts** - Alert management and configuration
- **Profile** - User profile and settings
- **Login** - Authentication

## API Integration

The frontend communicates with the InsightX backend API using Axios. API calls are handled through:

- **authService** - Authentication operations
- **documentService** - Document operations
- **searchService** - Search operations
- **alertService** - Alert operations

## State Management

- **React Context** for global state (authentication, user data)
- **React Query** for server state management and caching
- **Local State** with useState for component-specific state
- **Custom Hooks** for shared stateful logic

## Styling

The project uses Tailwind CSS for styling with a custom design system:

- **Colors**: Primary (blue), success (green), warning (yellow), danger (red)
- **Typography**: Inter font family
- **Components**: Custom component classes in `index.css`
- **Responsive**: Mobile-first responsive design

## Features in Detail

### Document Upload
- Drag-and-drop interface
- File type validation
- Size validation
- Progress tracking
- Error handling

### Search
- Full-text search
- Filter by document type, department, language
- Search results with relevance scoring
- Search history

### Alerts
- Real-time notifications
- Priority-based filtering
- Alert acknowledgment and dismissal
- Role-based alert targeting

### Authentication
- JWT-based authentication
- Protected routes
- Automatic token refresh
- Role-based access control

## Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow React best practices
- Use functional components with hooks
- Implement proper error boundaries
- Write meaningful component and function names

### Performance
- Lazy load components where appropriate
- Optimize re-renders with useMemo and useCallback
- Use React Query for efficient data fetching
- Implement proper loading states

### Accessibility
- Use semantic HTML elements
- Implement proper ARIA attributes
- Ensure keyboard navigation
- Maintain good color contrast

## Building for Production

1. Build the application:
```bash
npm run build
```

2. The build files will be in the `build/` directory

3. Deploy to your hosting platform (Vercel, Netlify, AWS S3, etc.)

## Troubleshooting

### Common Issues

1. **API Connection Issues**
   - Check `REACT_APP_API_URL` in `.env`
   - Ensure backend server is running
   - Check CORS configuration

2. **File Upload Issues**
   - Check file size limits
   - Verify file type restrictions
   - Check network connectivity

3. **Build Issues**
   - Clear node_modules and reinstall
   - Check for TypeScript errors
   - Verify environment variables

## Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation as needed
4. Ensure all TypeScript errors are resolved

## License

This project is proprietary software. All rights reserved.