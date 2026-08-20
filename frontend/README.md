# BRCSA Monorepo

The BRCSA Web Application will be developed using a modular monorepo architecture to promote scalability, maintainability, security, and ease of collaboration. The project is organized into clearly defined top-level directories that separate responsibilities across the public website, administrative portal, backend services, and database layer.

## Top-level folders
- frontend/: public-facing React application for church members and visitors
- admin/: separate React application for administrators and authorized church leaders
- backend/: Spring Boot application implementing business logic and GraphQL API
- database/: database schemas, migrations, seed data, backups, and diagrams
- shared/: reusable TypeScript types, GraphQL fragments, utilities, constants, and assets
- docs/: technical and business documentation
- deployment/: deployment and infrastructure configuration
- assets/: shared logos, icons, fonts, images, videos, and church documents
- scripts/: automation scripts for setup, build, testing, deployment, and backup

## Frontend structure
The frontend application contains:
- public/ for static files
- src/assets/ for images and icons
- src/components/ for reusable UI components
- src/pages/ for application pages
- src/routes/ for routing configuration
- src/services/ for API communication
- src/graphql/ for GraphQL queries and mutations
- src/context/ for state management
- src/hooks/ for custom React hooks
- src/utils/ for helper functions
- src/types/ for TypeScript interfaces
- src/constants/ for application constants
- src/styles/ for global styling
- App.tsx and main.tsx as entry files

## Admin structure
The admin application mirrors the frontend architecture and includes modules for:
- Dashboard
- Users
- Roles
- Events
- Announcements
- Ministries
- Gallery
- Finance
- Reports
- Settings
- Authentication

## Backend structure
The backend service follows a feature-based Spring Boot layout with packages such as:
- config/, security/, graphql/, exception/
- authentication/, users/, roles/, events/, ministries/, announcements/, gallery/, finance/, notifications/, reports/, common/

## Database structure
The database folder contains:
- schema/ for table creation scripts and constraints
- migrations/ for version-controlled schema changes
- seed/ for default and sample data
- backups/ for database snapshots
- diagrams/ for ERDs and documentation

## Development guidance
- Run the frontend app from the frontend folder.
- Keep shared code in the shared folder.
- Keep backend and database concerns separate from the web app.
- Use the docs and deployment folders to keep implementation and operations organized.
