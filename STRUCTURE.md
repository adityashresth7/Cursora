# Project Structure Guide

## Directory Layout

```
collaborative-document-editor/
├── app/                                 # Next.js app directory
│   ├── api/
│   │   └── documents/
│   │       ├── route.ts                # GET all, POST create
│   │       ├── [id]/
│   │       │   ├── route.ts            # GET one, DELETE
│   │       │   └── save/
│   │       │       └── route.ts        # POST save document
│   │       └── README.md               # API documentation
│   ├── page.tsx                        # Home page with list/editor
│   ├── layout.tsx                      # Root layout
│   └── globals.css                     # Global styles + TipTap styles
├── components/
│   ├── CollaborativeEditor.tsx         # Main editor component (141 lines)
│   ├── EditorToolbar.tsx               # Formatting toolbar (130 lines)
│   ├── PresencePanel.tsx               # Active users display (95 lines)
│   └── DocumentList.tsx                # Document management (132 lines)
├── hooks/
│   └── useCollaborativeFeatures.ts     # Collaboration state hook (66 lines)
├── lib/
│   ├── documents.ts                    # Document store (62 lines)
│   └── utils.ts                        # Utility functions (pre-existing)
├── public/                             # Static assets
│   ├── icon.svg
│   ├── icon-dark-32x32.png
│   └── icon-light-32x32.png
├── server.js                           # Express WebSocket server (188 lines)
├── package.json                        # Dependencies
├── tsconfig.json                       # TypeScript config
├── tailwind.config.ts                  # Tailwind CSS config
├── next.config.mjs                     # Next.js config
├── README.md                           # Project overview
├── SETUP.md                            # Setup instructions
├── IMPLEMENTATION.md                   # Technical details
└── STRUCTURE.md                        # This file

Total Files: 20+ core implementation files
Total Lines of Code: ~1500+ (excluding dependencies)
```

## File Purposes

### App Directory (`/app`)

#### `page.tsx` (163 lines)
**Purpose**: Main application interface
**Features**:
- Welcome dialog for user name input
- Document list view
- Document creation form
- Navigation to editor
- State management for documents

**Key Functions**:
- `handleSetName()` - User identification
- `handleCreateDocument()` - Create new doc
- `handleGoBack()` - Navigation
- Renders different views based on state

#### `layout.tsx`
**Purpose**: Root layout wrapper
**Contains**:
- Metadata (title, description, icons)
- Global font setup
- Analytics integration

#### `globals.css` (196 lines)
**Purpose**: Global styles and editor styling
**Sections**:
- Tailwind CSS imports
- Design tokens (colors, spacing)
- Dark mode configuration
- TipTap editor styles (prose styling)
- Collaboration cursor styling

### API Routes (`/app/api`)

#### `documents/route.ts`
**Methods**:
- `GET`: Returns all documents
- `POST`: Creates new document

**Request/Response**:
```json
POST: { "name": "Document Name" }
Response: { "id": "...", "name": "...", "createdAt": "..." }
```

#### `documents/[id]/route.ts`
**Methods**:
- `GET`: Returns specific document
- `DELETE`: Removes document

#### `documents/[id]/save/route.ts`
**Methods**:
- `POST`: Saves document content

**Request**:
```json
{ "content": "<p>HTML content</p>" }
```

### Components (`/components`)

#### `CollaborativeEditor.tsx` (141 lines)
**Purpose**: Main rich text editor with real-time sync
**Props**:
```typescript
interface CollaborativeEditorProps {
  docId: string;
  userName?: string;
}
```

**Features**:
- TipTap editor initialization
- Yjs document management
- WebSocket provider setup
- Presence awareness tracking
- Save functionality
- Toolbar integration

**Key Elements**:
- Header with document title and save button
- Editor content area with prose styling
- Presence panel on right side

#### `EditorToolbar.tsx` (130 lines)
**Purpose**: Text formatting controls
**Features**:
- Bold, Italic, Code formatting
- Heading levels (H1, H2, H3)
- List types (bullet, ordered)
- Blockquotes
- Undo/Redo

**Design**:
- Horizontal button layout
- Visual separators between groups
- Active state highlighting
- Hover effects

#### `PresencePanel.tsx` (95 lines)
**Purpose**: Display active collaborators
**Shows**:
- User names
- User color indicators
- Connection status
- Online count

**Features**:
- Real-time user list updates
- Color-coded user identification
- Duplicate user filtering
- Animated status indicators

#### `DocumentList.tsx` (132 lines)
**Purpose**: Document management interface
**Features**:
- List all documents
- Open document for editing
- Delete document
- Polling for updates
- Empty state display

**Card Design**:
- Document icon
- Name and creation date
- Hover effects
- Delete button (appears on hover)

### Hooks (`/hooks`)

#### `useCollaborativeFeatures.ts` (66 lines)
**Purpose**: State management for collaboration
**Returns**:
```typescript
{
  users: User[];
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  unsavedChanges: boolean;
  updateUsers: (users: any[]) => void;
  setConnectionStatus: (status: string) => void;
  setUnsavedChanges: (unsaved: boolean) => void;
}
```

### Library (`/lib`)

#### `documents.ts` (62 lines)
**Purpose**: Document data management
**Functions**:
- `createDocument(name)` - Create new
- `getDocument(id)` - Retrieve one
- `updateDocument(id, content)` - Update content
- `deleteDocument(id)` - Remove
- `getAllDocuments()` - List all
- `updateDocumentName(id, name)` - Rename

**Storage**: In-memory Map (easily replaceable with DB)

### Server (`server.js`) (188 lines)

**Purpose**: WebSocket server for real-time sync
**Components**:
1. **Express Setup**
   - CORS middleware
   - JSON parsing

2. **WebSocket Server**
   - Yjs document management
   - Sync protocol handling
   - Awareness protocol implementation
   - Update broadcasting

3. **REST API**
   - Document CRUD endpoints
   - Document retrieval
   - Content persistence

**Protocol Handlers**:
- `messageYjsSync` - Synchronization
- `messageYjsUpdate` - Content changes
- `messageAwareness` - Presence tracking

## Data Flow Diagrams

### Creation Flow
```
User Input (page.tsx)
    ↓
handleCreateDocument()
    ↓
POST /api/documents
    ↓
createDocument() [lib/documents.ts]
    ↓
Store in documentsStore Map
    ↓
Return to UI
    ↓
setCurrentDocId() → Open editor
```

### Editing Flow
```
User Types in Editor
    ↓
TipTap onChange event
    ↓
Yjs content update
    ↓
WebSocket message to server
    ↓
Server broadcasts to all clients
    ↓
Other clients receive update
    ↓
Yjs applies change
    ↓
TipTap re-renders
    ↓
UI updates for all users
```

### Presence Flow
```
User joins editor (CollaborativeEditor.tsx)
    ↓
awareness.setLocalState({ user, color })
    ↓
WebSocket sends awareness update
    ↓
Server broadcasts to all
    ↓
PresencePanel receives update
    ↓
renderUsers with color indicators
```

## Import Dependencies

### Frontend Dependencies Tree
```
app/page.tsx
├── components/CollaborativeEditor
│   ├── @tiptap/react
│   ├── yjs
│   ├── y-websocket
│   ├── components/EditorToolbar
│   ├── components/PresencePanel
│   └── ui/card
├── components/DocumentList
│   ├── date-fns
│   ├── lucide-react
│   └── ui/button
└── ui/input, button

CollaborativeEditor.tsx
├── @tiptap/react
├── @tiptap/starter-kit
├── @tiptap/extension-collaboration
├── @tiptap/extension-collaboration-cursor
├── yjs
├── y-websocket
├── EditorToolbar
├── PresencePanel
└── ui/card

EditorToolbar.tsx
├── @tiptap/react
├── lucide-react (icons)
└── ui/button

PresencePanel.tsx
├── lucide-react
└── ui/scroll-area

DocumentList.tsx
├── lucide-react
├── date-fns
├── ui/card
├── ui/button
└── lib/documents
```

### Backend Dependencies
```
server.js
├── express
├── http
├── ws (WebSocket)
├── yjs
├── y-protocols
│   ├── sync.js
│   └── awareness.js
└── lib0 (utilities)
```

## Configuration Files

### `package.json`
- **scripts**: dev, build, start, dev:server, lint
- **dependencies**: 60+ packages
- **devDependencies**: TypeScript, Tailwind, ESLint

### `tsconfig.json`
- **target**: ES2020
- **jsx**: react-jsx
- **paths**: @ alias for imports

### `tailwind.config.ts`
- **theme**: Extended with custom colors
- **plugins**: Shadcn/ui plugins
- **darkMode**: Class-based

### `next.config.mjs`
- **experimental**: React Compiler (optional)
- **webpack**: Custom configurations

## Best Practices Used

1. **Component Organization**
   - Separate concerns (Editor, Toolbar, Presence, List)
   - Reusable components
   - Props-based configuration

2. **Type Safety**
   - TypeScript for all components
   - Interface definitions
   - Generic types where applicable

3. **Styling**
   - Tailwind utility classes
   - shadcn/ui component library
   - Design tokens via CSS variables
   - Responsive design patterns

4. **State Management**
   - React hooks (useState, useEffect, useRef, useCallback)
   - Yjs for document state
   - Server as source of truth

5. **Performance**
   - Code splitting (dynamic imports)
   - Image optimization
   - Efficient re-rendering

## Adding New Features

### Adding a New Formatting Option
1. Add button in `EditorToolbar.tsx`
2. Implement toggle in toolbarItems array
3. Add corresponding TipTap extension

### Adding a New API Endpoint
1. Create file in `app/api/`
2. Implement GET/POST/DELETE/PATCH
3. Update document store if needed
4. Add error handling

### Adding Database Support
1. Replace Map in `lib/documents.ts`
2. Implement async CRUD functions
3. Update API routes to use async/await
4. Add connection pooling

### Adding Authentication
1. Implement auth middleware
2. Add user identification to awareness
3. Implement document permissions
4. Secure API endpoints with auth checks
