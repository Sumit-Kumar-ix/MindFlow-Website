# MindFlow To-Do List Application

## Overview

MindFlow is a modern, responsive to-do list web application built with React, TypeScript, and Express. The application features a clean, loving design with a soft UI that helps users organize their tasks effectively. It includes task management functionality with categories, priorities, and a celebration system with confetti animations and sound effects when tasks are completed.

## User Preferences

Preferred communication style: Simple, everyday language.
User language preference: Hindi/Hinglish - comfortable with mixed Hindi-English communication.
Interest: Wants to learn web development - Pinterest-like website development with full stack functionality.

## System Architecture

### Frontend Architecture
The client-side application is built using React 18 with TypeScript and follows a component-based architecture:

- **UI Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: Local state with React hooks and localStorage for persistence
- **Routing**: Wouter for lightweight client-side routing
- **Data Fetching**: TanStack Query for server state management
- **Theme System**: Custom theme provider supporting light/dark modes with CSS variables

The application uses a monorepo structure with shared TypeScript definitions between client and server, enabling type safety across the full stack.

### Backend Architecture
The server follows a minimal Express.js architecture:

- **Runtime**: Node.js with ESM modules
- **Framework**: Express.js for HTTP server and API routing
- **Development**: tsx for TypeScript execution in development
- **Build**: esbuild for production bundling
- **Storage Interface**: Abstracted storage layer with in-memory implementation for development

The backend is designed to be stateless and can easily scale horizontally. The storage layer uses an interface pattern allowing for easy swapping between different storage implementations.

### Data Storage Solutions
The application implements a flexible storage architecture:

- **Development**: In-memory storage using Map data structures
- **Production Ready**: Drizzle ORM configured for PostgreSQL with Neon Database
- **Client Storage**: localStorage for task persistence and user preferences
- **Session Management**: connect-pg-simple for PostgreSQL session storage

The schema defines a basic user system with extensibility for task management features.

### Authentication and Authorization
Currently implements a basic user system foundation:

- **User Schema**: Username/password authentication ready
- **Session Management**: Express sessions with PostgreSQL store
- **Security**: Prepared for secure authentication implementation

### Task Management System
The core functionality includes:

- **Local Storage**: Tasks persist in browser localStorage with JSON serialization
- **Task Properties**: Title, date, priority levels, categories, completion status
- **Categories**: Personal, work, health, shopping, and other classifications
- **Priority System**: Low, medium, high priority levels
- **Epic Celebration System**: Multi-stage confetti explosions, rainbow gradient text effects, gentle audio feedback with wind chimes-like sounds
- **Settings Panel**: About Us section with app information, Privacy Policy with data handling details, sound toggle, dark mode, and reset functionality

### EMI Calculator System
Added comprehensive loan EMI calculation functionality:

- **EMI Calculation**: Full EMI computation using standard formula P[r(1+r)^n]/[(1+r)^n-1]
- **Input Fields**: Loan amount, interest rate (per annum), loan tenure (years)
- **Results Display**: Monthly EMI, total payment amount, total interest payable
- **Visual Analytics**: Principal vs interest breakdown with progress bar visualization
- **User Interface**: Clean input forms with validation and responsive design
- **Navigation Integration**: Replaced "Add" tab with "EMI Calculator" in bottom navigation

### Audio and Visual Effects
Custom implementations for user engagement:

- **Audio**: Web Audio API for completion sound generation without external files
- **Animations**: Canvas-based confetti system with customizable particle effects
- **Responsive Design**: Mobile-first approach with touch-friendly interactions

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router
- **express**: Node.js web framework
- **drizzle-orm**: Type-safe ORM for PostgreSQL

### UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management
- **lucide-react**: Modern icon library

### Database and Storage
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **connect-pg-simple**: PostgreSQL session store
- **drizzle-zod**: Zod integration for schema validation

### Development Tools
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production

### Form Handling and Validation
- **react-hook-form**: Performant forms with easy validation
- **@hookform/resolvers**: Validation resolvers
- **zod**: TypeScript-first schema validation

The application is designed to be easily deployable on platforms like Replit, Vercel, or any Node.js hosting environment with PostgreSQL database support.