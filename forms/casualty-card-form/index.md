# Casualty Card Form

A clinical document used in Emergency Departments (ED) and Minor Injury Units (MIU). Captures patient information from arrival through triage, assessment, treatment, and disposition.

## Components

- 14-step questionnaire wizard
- NEWS2 auto-calculation (National Early Warning Score 2)
- Safety flag detection (13 clinical alerts and an incomplete-NEWS2 notice)
- Report generation

## Directory Structure

```
casualty-card-form/
├── front-end-with-svelte/            # SvelteKit form
├── front-end-with-svelte/       # Dashboard
├── front-end-with-html/              # HTML form (scaffold)
├── back-end-with-axum/   # Rust backend
├── db/                                    # SQL migrations
└── doc/                                   # Documentation
```
