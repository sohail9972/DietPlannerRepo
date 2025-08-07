# Overview

This is a modern nutrition tracking and meal planning application called NutriPlan. The application allows users to track their daily food intake, set nutritional goals, plan meals, and monitor their progress. It features a comprehensive food database, meal planning interface, nutrition analytics, and goal management. The app supports daily and weekly meal planning with detailed nutritional breakdowns and visual progress indicators.

**Recent Update (August 2025)**: Added multi-user authentication system using Replit Auth, allowing secure login/logout functionality and user-specific data isolation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React and TypeScript using Vite as the build tool. The application follows a component-based architecture with:

- **UI Framework**: React with TypeScript for type safety
- **Styling**: TailwindCSS with shadcn/ui components for consistent design
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

The client-side structure separates concerns into:
- `components/` - Reusable UI components including meals, nutrition, and planning modules
- `pages/` - Route-level components for each major view
- `lib/` - Utility functions for date handling, nutrition calculations, and API requests
- `hooks/` - Custom React hooks for shared logic

## Backend Architecture

The backend is built with Express.js and follows a REST API pattern:

- **Framework**: Express.js with TypeScript for type safety
- **Authentication**: Replit OpenID Connect integration with session management
- **API Design**: RESTful endpoints for CRUD operations on foods, meal plans, and user data
- **Validation**: Zod schemas shared between frontend and backend for consistent validation
- **Error Handling**: Centralized error handling middleware with structured error responses

The server structure includes:
- `routes.ts` - API endpoint definitions and request handling
- `storage.ts` - Data access layer interface and in-memory storage implementation
- `replitAuth.ts` - Authentication middleware and session management
- `vite.ts` - Development server integration with Vite for hot reloading

## Data Storage

The application uses a PostgreSQL database with Drizzle ORM:

- **Database**: PostgreSQL for production data storage
- **ORM**: Drizzle ORM for type-safe database queries and schema management
- **Schema**: Shared schema definitions between frontend and backend using Drizzle-Zod
- **Migrations**: Database schema versioning with Drizzle Kit

Key data models include:
- Foods with nutritional information per unit
- Meal plans associated with specific dates
- Meal items linking foods to meal plans with quantities
- User goals for nutritional targets
- Water tracking for hydration monitoring
- Meal templates for quick meal creation

## External Dependencies

- **Neon Database**: Serverless PostgreSQL database provider (`@neondatabase/serverless`)
- **UI Components**: Radix UI primitives for accessible component foundations
- **Validation**: Zod for runtime type validation and schema generation
- **Date Handling**: date-fns for date manipulation and formatting
- **Icons**: Font Awesome icons for visual elements
- **Development**: Replit-specific plugins for development environment integration

The application is designed to be easily deployable on Replit with built-in development tools and can be extended with additional database providers or UI frameworks as needed.