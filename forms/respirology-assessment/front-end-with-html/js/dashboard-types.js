// Plain-JavaScript / JSDoc type definitions mirroring the SvelteKit
// `src/lib/types.ts` data model for the clinician dashboard.
//
// This file deliberately exports nothing executable; it exists so other
// modules can reference the JSDoc type aliases via `@typedef` imports and so
// engineers can read the canonical shape of the dashboard data in one place.

/**
 * MRC Dyspnoea Scale grade emitted by the scoring engine.
 *
 * @typedef {1 | 2 | 3 | 4 | 5 | null} MrcGrade
 */

/**
 * Patient row displayed in the clinician dashboard.
 *
 * Mirrors `PatientRow` in
 * `forms/respirology-assessment/front-end-dashboard-with-svelte/src/lib/types.ts`.
 *
 * @typedef {Object} PatientRow
 * @property {string} id                - UUID of the assessment record
 * @property {string} nhsNumber         - NHS number, formatted "NNN NNN NNNN"
 * @property {string} patientName       - "Surname, Given" display name
 * @property {MrcGrade} mrcGrade        - MRC Dyspnoea Scale grade, 1-5; null when not recorded
 * @property {string} primaryCondition  - Primary respiratory condition label
 * @property {string} oxygenStatus      - Oxygen status (e.g. "Room air", "LTOT 2L/min")
 */

/**
 * Response from `GET /api/respirology-assessment/dashboard/patients`.
 *
 * @typedef {Object} DashboardPatientsResponse
 * @property {PatientRow[]} items
 * @property {number} total
 */

// No runtime exports; types are JSDoc-only. Touch the namespace so this file
// is unambiguously side-effecting and other files can rely on it loading
// before they read `window.RespirologyAssessmentDashboard`.
