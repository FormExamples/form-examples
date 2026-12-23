import { SAMPLE_APPLICATIONS } from './data.js';

/**
 * API client with sample-data fallback.
 * If the backend is unreachable, returns the bundled sample list.
 */

  

  export const fetchApplications = async function () {
    try {
      const res = await fetch("/api/united-kingdom-nhs-england-medical-exemption-certificate/applications", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return { items: json, source: "api" };
    } catch (err) {
      return { items: SAMPLE_APPLICATIONS, source: "sample", error: String(err) };
    }
  };
