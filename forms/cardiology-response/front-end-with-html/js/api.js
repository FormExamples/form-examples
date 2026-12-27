// The dashboard route joins each grade to its parent response. The raw
// response collection has no classification, completeness or urgency.
const API_BASE = 'http://localhost:5150';
const DASHBOARD_PATH = '/api/cardiology-response/dashboard';

export async function fetchResponses() {
  const res = await fetch(API_BASE + DASHBOARD_PATH);
  if (!res.ok) throw new Error('Dashboard HTTP ' + res.status);
  const data = await res.json();
  const items = Array.isArray(data) ? data : data.items;
  if (!Array.isArray(items)) throw new Error('Invalid dashboard response');
  return items.map(({ response, grade }) => {
    if (!grade?.cardiologyResponseId || (response && response.id !== grade.cardiologyResponseId)) {
      throw new Error('Invalid graded response');
    }
    return {
      id: grade.cardiologyResponseId,
      patientName: response?.patientId ?? '—',
      consultationType: response?.consultationType ?? '',
      responseStatus: response?.responseStatus ?? '',
      respondedDate: response?.respondedDate ?? '',
      responseClassification: grade.responseClassification,
      severity: grade.severity,
      followUpUrgency: grade.followUpUrgency,
      completenessPercent: grade.completenessPercent,
      flagCount: null
    };
  });
}
