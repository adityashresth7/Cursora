# Setup Guide - Collaborative Document Editor

## Quick Start

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Start Development Server
```bash
# Terminal 1: Start Next.js dev server
pnpm dev
```

The application will be available at `http://localhost:3000`

### 3. (Optional) Start WebSocket Server for Real-Time Sync
For full real-time collaboration features:

```bash
# Terminal 2: Start WebSocket server
pnpm dev:server
```

The WebSocket server will run on `http://localhost:3001`

## Project Dependencies

### Frontend Dependencies
- **next** (^16.2.0) - React framework
- **react** (^19) - UI library
- **@tiptap/react** (^2.4.0) - Rich text editor
- **@tiptap/starter-kit** (^2.4.0) - TipTap extensions
- **@tiptap/extension-collaboration** (^2.4.0) - Collaborative editing
- **@tiptap/extension-collaboration-cursor** (^2.4.0) - Live cursors
- **yjs** (^13.6.8) - CRDT library
- **y-websocket** (^1.5.3) - WebSocket sync provider
- **tailwindcss** (^4.2.0) - Styling
- **@radix-ui/** - UI component primitives
- **lucide-react** - Icons

### Backend Dependencies
- **express** (^4.18.2) - HTTP server
- **ws** (^8.14.2) - WebSocket library
- **cors** (^2.8.5) - CORS middleware
- **y-protocols** (^1.0.6) - Yjs protocol
- **lib0** (^0.2.94) - Utility library

## Architecture Overview

### Frontend
- **Page**: `/app/page.tsx` - Main interface with document list and editor
- **Editor Component**: `CollaborativeEditor.tsx` - Real-time editor with Yjs
- **Toolbar**: `EditorToolbar.tsx` - Text formatting controls
- **Presence Panel**: `PresencePanel.tsx` - Active collaborators display
- **Document List**: `DocumentList.tsx` - Document management UI

### Backend
- **Express Server**: `server.js` - WebSocket server with Yjs sync
- **API Routes**: `/app/api/documents/*` - REST endpoints
- **Document Store**: `/lib/documents.ts` - In-memory document storage

## Configuration

### WebSocket Connection
The editor automatically connects to the WebSocket server at:
- Development: `ws://localhost:3001`
- Production: Configured based on protocol (wss for HTTPS)

To change the server address, modify `CollaborativeEditor.tsx`:
```typescript
const wsProvider = new WebsocketProvider(
  'ws://your-server:port',  // Change here
  `collab-${docId}`,
  ydoc
);
```

### Editor Features
Edit the toolbar in `EditorToolbar.tsx` to customize available formatting options:
- Bold, Italic, Code
- Headings (H1, H2, H3)
- Lists (Bullet, Ordered)
- Blockquotes

## API Endpoints

### Document Management
- `GET /api/documents` - List all documents
- `POST /api/documents` - Create new document
  ```json
  { "name": "Document Name" }
  ```
- `GET /api/documents/:id` - Get document details
- `DELETE /api/documents/:id` - Delete document
- `POST /api/documents/:id/save` - Save document
  ```json
  { "content": "<p>HTML content</p>" }
  ```

## Development Workflow

### Adding a New Feature
1. Create components in `/components`
2. Use API routes in `/app/api`
3. Add hooks in `/hooks` if needed
4. Update global styles in `/app/globals.css`

### Styling
The project uses Tailwind CSS with shadcn/ui components. The design tokens are defined in `/app/globals.css`:
- Colors: primary, secondary, background, foreground, etc.
- Spacing: Uses Tailwind's spacing scale
- Typography: Geist font family

### Adding Rich Text Extensions
To add new TipTap extensions:

1. Install the extension package:
```bash
pnpm add @tiptap/extension-name
```

2. Import and add to editor in `CollaborativeEditor.tsx`:
```typescript
import ExtensionName from '@tiptap/extension-name';

const editor = useEditor({
  extensions: [
    // ... existing extensions
    ExtensionName.configure({
      // options
    }),
  ],
});
```

## Database Integration (Future)

To add persistent storage, you can integrate with:
- **MongoDB** - Document database
- **PostgreSQL** - Relational database
- **Supabase** - PostgreSQL with authentication

Replace the in-memory store in `/lib/documents.ts` with database queries.

## Deployment

### Vercel
1. Push code to GitHub
2. Import in Vercel
3. Set environment variables if needed
4. Deploy!

### Docker
Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install
COPY . .
RUN pnpm build
EXPOSE 3000 3001
CMD ["sh", "-c", "pnpm dev & node server.js"]
```

Build and run:
```bash
docker build -t collab-editor .
docker run -p 3000:3000 -p 3001:3001 collab-editor
```

## Troubleshooting

### WebSocket Connection Issues
- Ensure `pnpm dev:server` is running on port 3001
- Check browser console for connection errors
- Verify firewall allows WebSocket connections

### Styling Not Applied
- Clear `.next` folder: `rm -rf .next`
- Restart dev server: `pnpm dev`

### Dependency Issues
- Clear `node_modules`: `rm -rf node_modules`
- Clear lock file: `rm pnpm-lock.yaml`
- Reinstall: `pnpm install`

## Environment Variables

No environment variables required for basic setup. For production deployment, consider adding:
- `NEXT_PUBLIC_WS_URL` - WebSocket server URL
- `DATABASE_URL` - Database connection string (if using database)

## Performance Optimization

### Frontend
- Code splitting via Next.js dynamic imports
- Image optimization with Next.js Image component
- CSS minification with Tailwind

### Backend
- WebSocket event compression
- Efficient Yjs update batching
- Connection pooling for database (when added)

## Testing

Currently no tests configured. To add tests:

1. Install testing libraries:
```bash
pnpm add -D vitest @testing-library/react
```

2. Create test files in `__tests__` directories

3. Run tests:
```bash
pnpm test
```

## Support

For issues or questions:
1. Check the README.md for feature overview
2. Review the code comments for implementation details
3. Consult TipTap and Yjs documentation for editor-specific questions
