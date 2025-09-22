# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Sanity Studio project called "Panel Demos" - a content management system built with Sanity CMS for creating and managing structured content. The project is currently in bootstrap state with an empty schema.

## Development Commands

**Development server:**
```bash
npm run dev
# or
pnpm dev
```

**Production build:**
```bash
npm run build
# or 
pnpm build
```

**Deployment:**
```bash
npm run deploy          # Deploy Studio
npm run deploy-graphql  # Deploy GraphQL API
```

**Code quality:**
```bash
npx eslint .            # Lint code
npx tsc --noEmit        # Type check
```

**Sanity CLI commands:**
```bash
npx sanity docs search "<query>"    # Search Sanity documentation
npx sanity --help                   # View all CLI commands
npx sanity dataset import <file>    # Import content from .ndjson file
```

## Project Architecture

### Configuration
- **sanity.config.ts**: Main Sanity Studio configuration
  - Project ID: `rkxqwaf7`
  - Dataset: `production`
  - Plugins: Structure Tool, Vision Tool
  - Imports schema from `./src/schemaTypes`
- **src/schemaTypes/index.ts**: Schema registry (currently empty)
- **tsconfig.json**: TypeScript configuration for React/JSX with ES2017 target

### Content Schema Development
The project follows Sanity's best practices defined in `.claude/instructions.md`:

**Schema Type Guidelines:**
- Use `defineType`, `defineField`, and `defineArrayMember` helpers
- Write each schema type in its own file with named export matching filename
- Model content by what things ARE, not what they LOOK like
- Use validation rules with custom error messages
- Include icons, previews, and groups for better UX

**Validation Testing:**
After schema changes, always run:
1. `npm run typecheck` - Ensure TypeScript compilation
2. `npm run typegen` - Validate schema export (requires script addition)
3. `npm run build` - Ensure Studio builds successfully

### Content Management
- Import content using `.ndjson` files with `npx sanity dataset import`
- Use GROQ queries with `defineQuery` and proper TypeScript types
- External assets: use `_sanityAsset` field with full URLs

### Code Style
- ESLint: Uses `@sanity/eslint-config-studio`
- Prettier: Semi-false, 100 char width, single quotes, no bracket spacing
- TypeScript: Strict mode enabled

## Project Structure
```
.
├── sanity.config.ts       # Studio configuration
├── src/                   # All Studio-specific files
│   └── schemaTypes/       # Content schema definitions
│       └── index.ts       # Schema registry
├── static/                # Static assets
├── .claude/               # Claude-specific instructions
└── package.json           # Dependencies and scripts
```

### Studio Architecture
Following Sanity best practices, all Studio-specific files are organized under `src/`:
- **src/schemaTypes/**: Document and object type definitions
- **src/structure/**: Custom structure configurations (when needed)
- **Root level**: Only project-impacting configuration files

This organization makes the Studio more portable between projects.

## Sanity-Specific Development Notes

- This project uses Sanity v4 with React 19
- Schema types should be registered in `src/schemaTypes/index.ts`
- Custom input components should be colocated with schema types
- The Studio runs on development mode with hot reloading
- Vision Tool is included for GROQ query testing