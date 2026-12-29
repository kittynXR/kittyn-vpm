# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a VPM (VRChat Package Manager) Package Listing Template - a starter template for creating and maintaining VRChat package repositories compatible with VRChat Creator Companion (VCC).

## Key Commands

### Testing and Deployment
- **Deploy changes**: Push to `main` branch - GitHub Actions automatically builds and deploys
- **Manual build**: Go to Actions tab → "Build Repo Listing" → "Run workflow"
- **Check build status**: Visit the Actions tab to monitor deployment progress

### Local Development
No local build commands are required. All changes are tested through GitHub Actions after pushing to the repository.

## Architecture and Structure

### Core Configuration
- **source.json**: Main configuration file containing:
  - Listing metadata (name, id, author, description)
  - Package sources (GitHub repos and direct ZIP URLs)
  - **CRITICAL**: The `url` field is set to: `https://vpm.kittyn.cat/index.json` (custom domain)

### Directory Structure
- **/Website/**: Landing page assets (index.html, app.js, styles.css)
  - Content is auto-populated from source.json
  - Plain HTML, CSS and one small script; index.html and app.js are Scriban templates (package-list-action renders them), so never write two opening braces in app.js
  - `pinned` at the top of index.html names the package that is always first, in its own card: KAT (cat.kittyn.avatar-builder). The rest come in the action's order (highest version number first)
  - A package with the keyword `early-access` gets the "Early access" tag; Unity versions are read from index.json in the browser
- **/.github/workflows/**: Contains build-listing.yml for automated CI/CD

### Build Pipeline
1. GitHub Actions triggers on:
   - Push to main branch (if source.json modified)
   - Manual workflow dispatch
2. Uses vrchat-community/package-list-action for building
3. Deploys to GitHub Pages automatically

## Important Development Notes

### Adding Packages
- **GitHub packages**: Add to `githubRepos` array as "owner/repo"
- **External packages**: Add to `packages` array with name and release URLs

### GitHub Pages Setup
Must be enabled with "GitHub Actions" as the source (not "Deploy from a branch")

### Generated Output
- Creates index.json at the configured URL
- Generates a landing page with package listing UI
- Both are accessible via GitHub Pages after deployment

## Common Tasks

### Release KAT
KAT (cat.kittyn.avatar-builder) has no repository of its own: its releases live here, tagged `kat-v<version>`, with the .zip and the .unitypackage named `cat.kittyn.avatar-builder-<version>`. Create the release first, then add the .zip's address as the first of its releases in source.json and push.

### Update Package Listing
1. Edit source.json to add/remove packages
2. Commit and push to main branch
3. GitHub Actions handles build and deployment

### Customize Landing Page
Edit files in /Website/ directory:
- index.html for structure
- styles.css for styling
- app.js for functionality