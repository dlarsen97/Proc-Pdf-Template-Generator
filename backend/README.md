# Backend API Server

Express server for template management and PDF generation.

## Routes

- `GET /api/templates` - List all templates
- `POST /api/templates` - Create/save template
- `GET /api/templates/:id` - Get template details
- `POST /api/generate-pdf` - Generate single PDF
- `POST /api/batch-generate` - Queue batch PDF generation
- `GET /api/downloads/:jobId` - Download generated zip file

## Environment Variables

```
PORT=3000
NODE_ENV=development
DATABASE_URL=sqlite:./pdf_exports.db
# OAuth credentials from your Procore application
PROCORE_CLIENT_ID=your_client_id
PROCORE_CLIENT_SECRET=your_client_secret
PROCORE_REDIRECT_URI=http://localhost:3000/api/auth/callback

# Optional cache/queue
REDIS_URL=redis://localhost:6379
```

## Database Setup

The server uses SQLite directly via the `sqlite3` driver (via the `sqlite` promise wrapper).

- Ensure `DATABASE_URL` in the environment points to a file, e.g. `sqlite:./pdf_exports.db`.
- The database file and tables are created automatically on first run by the application.

No external migration tool is required; schema changes should be handled in `src/services/database.ts`.
