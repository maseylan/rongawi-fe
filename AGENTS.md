<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Developer Commands
- Development: `npm run dev`
- Build: `npm run build`
- Start: `npm run start`
- Lint: `npm run lint`
- Typecheck: `npx tsc`

## Tech Stack
- **Framework**: Next.js 16 (Warning: Breaking changes from earlier versions)
- **UI**: React 19, Tailwind CSS 4
- **State**: Zustand

## Project Structure
- `src/app`: App Router pages and layouts
- `src/components`: Shared UI components
- `src/store`: Zustand state management
- `src/services`: API and external service logic
- `src/lib`: Utilities and shared helpers
