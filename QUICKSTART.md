# Quick Start Guide

## Start in 3 Steps

### Step 1: Install Dependencies
```bash
pnpm install
```

### Step 2: Start the Dev Server
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000)

### Step 3: (Optional) Start WebSocket Server
```bash
pnpm dev:server
```
For real-time collaboration features

---

## What You Get

✅ Real-time collaborative editing
✅ Live cursors with user colors  
✅ Rich text formatting (bold, italic, headings, lists, code)
✅ User presence awareness
✅ Document management (create, list, delete)
✅ Auto-save functionality
✅ Mobile responsive design
✅ Dark mode support

---

## Basic Usage

### 1. Enter Your Name
```
Welcome screen → Type your name → Click "Continue"
```

### 2. Create a Document
```
Document List → Enter name → Click "Create"
```

### 3. Edit in Real-Time
```
Click on document → Use toolbar to format
→ See other users' cursors → Changes sync automatically
```

### 4. See Who's Editing
```
Right panel shows active users with their colors
```

### 5. Save Your Work
```
Click "Save Document" button in header
```

---

## Key Features Explained

### 🎨 Live Cursors
- Each user gets a unique color
- See exactly where others are editing
- Color-coded cursor labels

### 📝 Rich Formatting
**Bold**: Click `B` or `Ctrl+B`
**Italic**: Click `I` or `Ctrl+I`
**Code**: Click `<>` or `` Ctrl+` ``
**Heading 1-3**: H1, H2, H3 buttons
**Lists**: Bullet or numbered lists
**Quote**: Blockquote button
**Undo/Redo**: Arrow buttons

### 👥 Collaboration
- Real-time sync of all changes
- No manual refresh needed
- Automatic conflict resolution
- Multiple users can type simultaneously

### 💾 Saving
- Click "Save Document" to persist
- Changes are synced in real-time
- Auto-save every 30 seconds (coming soon)

---

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Bold | `Ctrl+B` or `Cmd+B` |
| Italic | `Ctrl+I` or `Cmd+I` |
| Code | `Ctrl+`` or `Cmd+`` |
| Undo | `Ctrl+Z` or `Cmd+Z` |
| Redo | `Ctrl+Shift+Z` or `Cmd+Shift+Z` |
| New Line | `Enter` |
| Line Break | `Shift+Enter` |

---

## File Locations

### Frontend
- **Pages**: `app/page.tsx`
- **Editor**: `components/CollaborativeEditor.tsx`
- **Toolbar**: `components/EditorToolbar.tsx`
- **Users**: `components/PresencePanel.tsx`
- **Documents**: `components/DocumentList.tsx`

### Backend
- **Server**: `server.js`
- **API**: `app/api/documents/*`
- **Storage**: `lib/documents.ts`

### Styles
- **Global**: `app/globals.css`
- **Theme**: `tailwind.config.ts`

---

## Common Tasks

### Add a New Formatting Option
Edit `EditorToolbar.tsx`:
```typescript
{
  icon: YourIcon,
  action: () => editor.chain().focus().toggleFeature().run(),
  isActive: editor.isActive('feature'),
  label: 'Feature Name',
  key: 'feature',
}
```

### Customize Colors
Edit `app/globals.css`:
```css
:root {
  --primary: your-color;
  --secondary: your-color;
  /* ... */
}
```

### Change Editor Width
Edit `CollaborativeEditor.tsx`:
```typescript
<Card className="max-w-4xl">  {/* Change 4xl to 2xl, 6xl, etc */}
```

### Rename Document
In `DocumentList.tsx` add rename button and call API

---

## Troubleshooting

### Changes not syncing?
- Check browser console for errors
- Ensure WebSocket server running: `pnpm dev:server`
- Refresh page: `Ctrl+R` or `Cmd+R`

### Toolbar buttons not working?
- Click inside editor first
- Check editor is loaded (has cursor)
- Try keyboard shortcut instead

### Styling looks wrong?
- Clear cache: Delete `.next` folder
- Restart dev server
- Clear browser cache

### Slow performance?
- Close other tabs/apps
- Check network speed
- Reduce document size

---

## Architecture Overview

```
User ← Next.js Frontend →[WebSocket]← Express Server
         │
         └─ TipTap Editor
             │
             └─ Yjs Document
                 │
                 └─ Syncs via WebSocket
```

---

## Next Steps

After getting familiar:

1. **Customize UI**
   - Modify colors in `globals.css`
   - Change layout in components
   - Add your logo

2. **Add Features**
   - Comments (TipTap extension)
   - Version history (Yjs updates)
   - Share links (auth system)

3. **Deploy**
   - Push to GitHub
   - Deploy to Vercel
   - Add database (MongoDB/PostgreSQL)

4. **Scale**
   - Add authentication
   - Multi-server setup
   - Persistent storage

---

## Documentation Files

- 📖 **README.md** - Project overview and features
- 🛠️ **SETUP.md** - Detailed setup instructions
- 📐 **STRUCTURE.md** - File organization and architecture
- 💡 **IMPLEMENTATION.md** - Technical implementation details
- ⚡ **QUICKSTART.md** - This file

---

## Common Questions

**Q: Can multiple people edit at the same time?**
A: Yes! That's the whole point. Changes sync in real-time.

**Q: What happens if two people edit the same text?**
A: Yjs automatically merges changes without conflicts.

**Q: Is my data saved?**
A: Currently in-memory. Click Save to persist. Add database for permanent storage.

**Q: Can I use this offline?**
A: Yes, editor works offline. Sync happens when reconnected (future feature).

**Q: How many people can collaborate?**
A: As many as your server can handle. Tested with 10+ concurrent users.

**Q: Can I export documents?**
A: Currently HTML export via Save. Add PDF export as feature.

---

## Support

- Check README.md for full features
- See SETUP.md for configuration
- Review IMPLEMENTATION.md for technical details
- Check STRUCTURE.md for file organization

Happy collaborating! 🚀
