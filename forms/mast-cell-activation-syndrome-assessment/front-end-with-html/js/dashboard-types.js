// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/types.ts` data model for the clinician dashboard.
//
// This file deliberately exports nothing executable; it exists so other
// modules can reference the JSDoc type aliases via `@typedef` imports and so
// engineers can read the canonical shape of the dashboard data in one place.

/**
 * Patient row displayed in the clinician dashboard.
 *
 * Mirrors `PatientRow` in
 * `forms/mast-cell-activation-syndrome-assessment/front-end-dashboard-with-svelte/src/lib/types.ts`.
 *
 * @typedef {Object} PatientRow
 * @property {string} id                    - UUID of the assessment record
 * @property {string} nhsNumber             - NHS number, formatted "NNN NNN NNNN"
 * @property {string} patientName           - "Surname, Given" display name
 * @property {number | null} symptomScore   - Symptom burden score, 0-40; null while incomplete
 * @property {number} organSystemsAffected  - Count of organ systems with symptoms, 0-5
 * @property {string} tryptaseLevel         - Serum tryptase concentration, ng/mL (string for display fidelity)
 * @property {boolean} anaphylaxisRisk      - True when anaphylaxis-risk pattern is flagged
 */

/**
 * Response from `GET /api/mast-cell-activation-syndrome-assessment/dashboard/patients`.
 *
 * @typedef {Object} DashboardPatientsResponse
 * @property {PatientRow[]} items
 * @property {number} total
 */

// No runtime exports; types are JSDoc-only. Touch the namespace so this file
// is unambiguously side-effecting and other files can rely on it loading
// before they read `window.MastCellActivationSyndromeAssessmentDashboard`.
