# PDF Template Builder for Procore

A full-stack application for taking an existing PDF (with form/Acro fields) and mapping those fields to data from Procore (RFIs, Correspondence, Inspections). The frontend lets you upload a PDF, inspect its field names, and choose which Procore property should be filled into each field, with a live preview of the populated document.

## Architecture

- **Frontend**: React + TypeScript with Vite, Dnd Kit for drag-and-drop, live preview
- **Backend**: Express + TypeScript, Puppeteer for PDF generation, SQLite for template storage
- **Key Feature**: Visual template designer with live preview matching final PDF output

## Project Structure

```
pdf_exports/
├── backend/          # Express API server
├── frontend/         # React template designer
├── .github/          # GitHub-specific files
└── README.md         # This file
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
npm install
```

### Development

Start both frontend and backend in development mode:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Features (MVP)

- [x] Project structure
- [x] PDF field mapping UI (upload PDF with AcroFields and map to Procore data)
- [x] Express API routes
- [x] Procore OAuth login + sqlite storage
- [x] SQLite access using sqlite3 driver (replaced Prisma)
- [ ] Puppeteer PDF renderer
- [ ] Single PDF generation
- [ ] Batch PDF generation with zip download

## Next Steps

See individual [backend](./backend/README.md) and [frontend](./frontend/README.md) READMEs for implementation details.
