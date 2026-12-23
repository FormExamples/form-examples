// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/types.ts` data model for the clinician dashboard.
//
// This file deliberately exports nothing executable; it exists so other
// modules can reference the JSDoc type aliases via `@typedef` imports and so
// engineers can read the canonical shape of the dashboard data in one place.

/**
 * GAF risk-level labels. Used both as filter
 * values and as the badge label. `'imminent'` indicates active suicidal
 * ideation with plan or intent and triggers row-level visual emphasis.
 *
 * @typedef {'none' | 'low' | 'moderate' | 'high' | 'imminent'} RiskLevel
 */

/**
 * Mental Health Act / safeguarding admission status.
 *
 * @typedef {'voluntary' | 'involuntary'} LegalStatus
 */

/**
 * Patient row displayed in the clinician dashboard.
 *
 * Mirrors `PatientRow` in
 * `forms/psychiatry-assessment/front-end-dashboard-with-svelte/src/lib/types.ts`.
 *
 * @typedef {Object} PatientRow
 * @property {string} id                  - UUID of the assessment record
 * @property {string} nhsNumber           - NHS number, formatted "NNN NNN NNNN"
 * @property {string} patientName         - "Surname, Given" display name
 * @property {number | null} gafScore     - GAF as rated by the clinician, 1-100; null when not rated
 * @property {RiskLevel} riskLevel        - Suicidal/violence risk band
 * @property {LegalStatus} legalStatus    - Admission status
 * @property {string} primaryDiagnosis    - ICD-style primary diagnosis
 */

/**
 * Response from `GET /api/psychiatry-assessment/dashboard/patients`.
 *
 * @typedef {Object} DashboardPatientsResponse
 * @property {PatientRow[]} items
 * @property {number} total
 */

// No runtime exports; types are JSDoc-only. Touch the namespace so this file
// is unambiguously side-effecting and other files can rely on it loading
// before they read `window.PsychiatryAssessmentDashboard`.
