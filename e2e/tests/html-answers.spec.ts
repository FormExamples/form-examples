import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { answerEverything, answers, faults, lostAnswers, nonsense, openAll, spills } from '../lib/answers.js';
import { formSlugs, htmlDir } from '../lib/forms.js';
import { serveDir } from '../lib/server.js';

const slugs = formSlugs();
for (const slug of [
  'united-kingdom-council-tax-discount-application',
  'united-kingdom-lasting-power-of-attorney-for-financial-decisions',
  'urinalysis-test-result',
  'vaccinations-checklist'
]) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const name =
        slug === 'united-kingdom-council-tax-discount-application'
          ? 'Single person, likely eligible'
          : slug === 'united-kingdom-lasting-power-of-attorney-for-financial-decisions'
            ? 'Clean LP1F, submitted for registration'
            : slug === 'urinalysis-test-result'
              ? 'normal-satisfactory-specimen'
              : 'Fully immunised primary-school teacher';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (slug === 'united-kingdom-council-tax-discount-application') {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toContainText(/likely eligible/i);
        await page.fill('#claim-billingAuthority', '');
        await submit.click();
        await expect(result).toContainText(/incomplete/i);
        await page.fill('#claim-billingAuthority', 'Leeds City Council');
        await page.check('input[name="property-mainResidence"][value="no"]');
        await submit.click();
        await expect(result).toContainText(/likely ineligible/i);
      } else if (slug === 'united-kingdom-lasting-power-of-attorney-for-financial-decisions') {
        const risk = report.locator('.risk-value').first();
        await expect(risk).toContainText(/low/i);
        await page.getByLabel('First names').first().fill('');
        await submit.click();
        await expect(risk).toContainText(/high/i);
        await page.getByLabel('First names').first().fill('Eleanor');
        await page.getByLabel('Date of birth').first().fill('2015-01-01');
        await submit.click();
        await expect(risk).toContainText(/critical/i);
      } else if (slug === 'urinalysis-test-result') {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.selectOption('#leucocytes', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await page.selectOption('#leucocytes', 'negative');
        await page.selectOption('#specimenCondition', 'insufficient');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#specimenCondition', 'satisfactory');
        await page.check('#suspectedUrosepsis');
        await submit.click();
        await expect(result).toHaveText('Critical');
      } else {
        const badge = report.locator('.compliance-badge').first();
        await expect(badge).toContainText(/fully/i);
        await page.check('input[name="scheduleCompliance-activeExposureIncident"][value="yes"]');
        await submit.click();
        await expect(report.locator('.risk-badge').first()).toContainText(/critical/i);
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['systematic-coronary-risk-evaluation-2-diabetes', 'tumor-marker-test-result', 'ultrasound-test-request']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const name =
        slug === 'systematic-coronary-risk-evaluation-2-diabetes'
          ? 'low-well-controlled-no-rules-fire'
          : slug === 'tumor-marker-test-result'
            ? 'normal-psa-screening-complete'
            : 'routine-suspected-gallstones-liver-biliary-fasting-flagged-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (slug === 'systematic-coronary-risk-evaluation-2-diabetes') {
        const badge = report.locator('.risk-badge').first();
        await expect(badge).toContainText(/low/i);
        await page.fill('#lipidProfile-totalCholesterol', '');
        await submit.click();
        await expect(badge).toContainText(/incomplete/i);
        await page.fill('#lipidProfile-totalCholesterol', '4.6');
        await page.check('input[name="cardiovascularHistory-previousMi"][value="yes"]');
        await submit.click();
        await expect(badge).toContainText(/very high/i);
      } else if (slug === 'tumor-marker-test-result') {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.fill('#psa', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await page.fill('#psa', '0.9');
        await page.selectOption('#specimenCondition', 'insufficient');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#specimenCondition', 'satisfactory');
        await page.fill('#alphaFetoproteinAfp', '4000');
        await submit.click();
        await expect(result).toHaveText('Critical');
      } else {
        await expect(report.locator('.rec-accept')).toBeVisible();
        await page.fill('#patient-nhsNumber', '');
        await submit.click();
        await expect(report.locator('.rec-query-referrer')).toBeVisible();
        await page.fill('#patient-nhsNumber', '943 476 5922');
        await page.fill('#patient-bodyMassIndex', '38');
        await submit.click();
        await expect(report.locator('.rec-redirect')).toBeVisible();
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['predicting-risk-of-cardiovascular-disease-events', 'prescription-request', 'return-to-work']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const name =
        slug === 'predicting-risk-of-cardiovascular-disease-events'
          ? 'low-risk'
          : slug === 'prescription-request'
            ? 'Routine statin refill'
            : 'fit-routine';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      if (slug === 'predicting-risk-of-cardiovascular-disease-events') {
        state.patientInformation.fullName = 'Test Patient';
        state.patientInformation.dateOfBirth = '1974-05-01';
      }
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (slug === 'predicting-risk-of-cardiovascular-disease-events') {
        const badge = report.locator('.risk-badge').first();
        await expect(badge).toContainText(/low/i);
        await page.fill('#cholesterolLipids-totalCholesterol', '');
        await submit.click();
        await expect(badge).toContainText(/incomplete/i);
        await page.fill('#cholesterolLipids-totalCholesterol', '260');
        await page.fill('#bloodPressure-systolicBp', '185');
        await submit.click();
        await expect(report).toContainText(/urgent evaluation needed|180/i);
      } else if (slug === 'prescription-request') {
        const badge = report.locator('.priority-badge').first();
        await expect(badge).toContainText(/routine/i);
        await page.check('input[name="substitutionOptions-allowBrandSubstitution"][value="no"]');
        await submit.click();
        await expect(badge).toContainText(/urgent/i);
        await page.check('input[name="requestType-isEmergency"][value="yes"]');
        await submit.click();
        await expect(badge).toContainText(/emergency/i);
      } else {
        const badge = report.locator('.band-badge').first();
        await expect(badge).toContainText(/routine/i);
        await page.check('input[name="phasedReturn-applicable"][value="yes"]');
        await submit.click();
        await expect(badge).toContainText(/standard/i);
        await page.check('input[name="phasedReturn-applicable"][value="no"]');
        await page.selectOption('#fitness-outcome', 'may-be-fit');
        await submit.click();
        await expect(badge).toContainText(/incomplete/i);
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['plastic-surgery-assessment', 'pre-anaesthesia-assessment', 'pre-operative-assessment-by-clinician']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const plastic = slug === 'plastic-surgery-assessment';
      const name = plastic ? 'elective-minor-low' : 'asa-1-low';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      if (!plastic) {
        state.clinician.clinicianName = 'Dr Test';
        state.patient.givenName = 'Test';
        state.patient.familyName = 'Patient';
      }
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (plastic) {
        const badge = report.locator('.risk-badge').first();
        await expect(badge).toContainText('Low');
        await page.selectOption('#anaestheticRisk-asaClass', '');
        await submit.click();
        await expect(badge).toContainText('Incomplete');
        await page.selectOption('#anaestheticRisk-asaClass', '4');
        await submit.click();
        await expect(badge).toContainText('Critical');
      } else {
        const risk = report.locator('.risk-pill').first();
        await expect(risk).toContainText(/low/i);
        await page.fill('#vitals-systolicBp', '');
        await submit.click();
        await expect(risk).toContainText(/incomplete/i);
        await page.fill('#vitals-systolicBp', '195');
        await submit.click();
        await expect(risk).toContainText(/high/i);
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['pediatric-assessment', 'perioperative-optimization', 'pet-scan-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const name =
        slug === 'pediatric-assessment'
          ? 'Healthy 3-year-old - routine development review, nothing fires'
          : slug === 'perioperative-optimization'
            ? 'Fit 52-year-old for elective hernia repair - every domain optimized, 12 weeks to go'
            : 'normal-fdg-pet-ct-complete-response-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      if (slug === 'perioperative-optimization') {
        state.assessment.role = 'anaesthetist';
      }
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (slug === 'pediatric-assessment') {
        await expect(report).toContainText('Normal');
        await page.fill('#growthNutrition-weightPercentile', '');
        await submit.click();
        await expect(report).toContainText('Incomplete');
        await page.fill('#growthNutrition-weightPercentile', '2');
        await submit.click();
        await expect(report).toContainText('Developmental Concern');
      } else if (slug === 'perioperative-optimization') {
        const badge = report.locator('.band-badge').first();
        await expect(badge).toContainText('Ready');
        await page.fill('#anaemia-haemoglobinGPerL', '');
        await submit.click();
        await expect(badge).toContainText('Incomplete');
        await page.fill('#anaemia-haemoglobinGPerL', '75');
        await page.selectOption('#signoff-gateDecision', 'defer-and-optimize');
        await submit.click();
        await expect(badge).toContainText('Defer');
      } else {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.fill('#findingsNarrative', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('findings narrative');
        await page.fill('#findingsNarrative', 'No uptake.');
        await page.selectOption('#examinationAdequacy', 'non-diagnostic');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#examinationAdequacy', 'adequate');
        await page.check('#distantMetastasis');
        await submit.click();
        await expect(result).toHaveText('Critical');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['neurodiversity-adjustment-review', 'obstetrics-assessment']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const nd = slug === 'neurodiversity-adjustment-review';
      const name = nd ? 'effective-maintain' : 'low-midwifery-led';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      if (!nd) {
        Object.assign(state.maternalDemographics, {
          givenName: 'Test',
          familyName: 'Patient',
          dateOfBirth: '1998-04-10',
          height: 165,
          weight: 62
        });
      }
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (nd) {
        await expect(report).toContainText('Maintain the current adjustments');
        await page.selectOption('#experience-wellbeingChange', '');
        await submit.click();
        await expect(report).toContainText('Incomplete');
        await expect(report).toContainText('wellbeing change');
        await page.selectOption('#experience-wellbeingChange', 'worse');
        await submit.click();
        await expect(report).toContainText('Adjust the adjustments');
      } else {
        const badge = report.locator('.risk-badge').first();
        await expect(badge).toHaveText('LOW');
        await page.fill('#maternalDemographics-weight', '');
        await submit.click();
        await expect(badge).toHaveText('INCOMPLETE');
        await page.fill('#maternalDemographics-weight', '110');
        await submit.click();
        await expect(badge).toHaveText('HIGH');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['microbiology-culture-test-result', 'model-for-end-stage-liver-disease-score']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const micro = slug === 'microbiology-culture-test-result';
      const name = micro ? 'normal-urine-no-growth-complete' : 'minimum-score-floor';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (!micro) {
        await page.selectOption('#identification-ageBand', '40-59');
      }
      await submit.click();
      if (micro) {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.fill('#findingsNarrative', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('findings narrative');
        await page.fill('#findingsNarrative', 'No growth.');
        await page.selectOption('#specimenCondition', 'insufficient');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#specimenCondition', 'satisfactory');
        await page.selectOption('#specimenType', 'blood-culture');
        await page.selectOption('#cultureResult', 'positive');
        await submit.click();
        await expect(result).toHaveText('Critical');
      } else {
        await expect(report).toContainText('low band');
        await page.fill('#renal-dialysisSessionsPastWeek', '');
        await submit.click();
        await expect(report).toContainText('Not computed');
        await expect(report).toContainText('dialysis sessions');
        await page.fill('#renal-dialysisSessionsPastWeek', '3');
        await submit.click();
        await expect(report).toContainText('Dialysis rule applied');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['medical-information-form-for-air-travel', 'medical-operation-note']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const air = slug === 'medical-information-form-for-air-travel';
      const name = air ? 'Fit to fly - no findings' : 'routine-lap-chole';
      const key = slug + '.front-end-form-with-html.v1';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.addInitScript(
        ([k, data]) => { localStorage.setItem(k as string, JSON.stringify(data)); },
        [key, state] as const
      );
      await page.goto(server.url + '/index.html');
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (air) {
        const badge = report.locator('.band-badge').first();
        await expect(badge).toContainText('Fit to fly');
        await page.fill('#restingSpo2Percent', '');
        await submit.click();
        await expect(badge).toContainText('Incomplete');
        await expect(report).toContainText('resting SpO2');
        await page.fill('#restingSpo2Percent', '80');
        await submit.click();
        await expect(badge).toContainText('Unfit to fly');
      } else {
        await expect(report).toContainText('Routine');
        await page.fill('#safety-estimatedBloodLossMl', '');
        await submit.click();
        await expect(report).toContainText('Incomplete');
        await expect(report).toContainText('estimated blood loss');
        await page.fill('#safety-estimatedBloodLossMl', '3500');
        await submit.click();
        await expect(report).toContainText('Critical');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['medical-error-report', 'medical-human-leukocyte-and-disease-association-request']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const err = slug === 'medical-error-report';
      const name = err ? 'near-miss-wrong-patient' : 'b27-suspected-spondyloarthritis-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (err) {
        await page.selectOption('#demographics-reporterRole', { index: 1 });
      }
      await submit.click();
      if (err) {
        const badge = report.locator('.risk-badge').first();
        await expect(badge).toContainText('Low');
        await page.selectOption('#errorClassification-preventability', '');
        await submit.click();
        await expect(badge).toContainText('Incomplete');
        await expect(report).toContainText('preventability');
        await page.selectOption('#errorClassification-preventability', 'clearly-preventable');
        await submit.click();
        await expect(badge).toContainText('Moderate');
      } else {
        const rec = report.locator('.band-badge').first();
        await expect(rec).toContainText('Accept');
        await page.fill('#referrer-reportEmail', '');
        await submit.click();
        await expect(rec).toContainText('Query the referrer');
        await page.fill('#sample-identifiersOnSampleCount', '2');
        await submit.click();
        await expect(rec).toContainText('Reject');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['lumbar-puncture-test-request', 'lumbar-puncture-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const req = slug === 'lumbar-puncture-test-request';
      const name = req ? 'routine-suspected-ms-cleared-complete' : 'normal-clear-csf-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (req) {
        const rec = report.locator('.band-badge').first();
        await expect(rec).toContainText('Accept');
        await page.uncheck('#bleeding-screenComplete');
        await submit.click();
        await expect(rec).toContainText('Query the referrer');
        await expect(report).toContainText('safety questions');
        await page.check('#bleeding-localSkinInfection');
        await submit.click();
        await expect(rec).toContainText('Reject');
      } else {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.fill('#csfWhiteCellCount', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('CSF white cell count');
        await page.fill('#csfWhiteCellCount', '2');
        await page.selectOption('#csfAppearance', 'blood-stained');
        await page.fill('#csfRedCellCount', '150000');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.check('#bacterialMeningitisPattern');
        await submit.click();
        await expect(result).toHaveText('Critical');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['holter-monitor-test-result', 'inpatient-clinical-note']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const holter = slug === 'holter-monitor-test-result';
      const name = holter ? 'normal-24-hour-holter-complete' : 'stable-complete-progress-note';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (!holter) {
        await page.selectOption('#header-authorGrade', { label: 'Specialty registrar 4 (ST4)' });
      }
      await submit.click();
      if (holter) {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.fill('#analysedPercent', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('percentage of recording analysed');
        await page.fill('#analysedPercent', '35');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.check('#ventricularTachycardia');
        await submit.click();
        await expect(result).toHaveText('Critical');
      } else {
        const acuity = report.locator('.risk-banner-value').nth(1);
        await expect(acuity).toHaveText('Stable');
        await page.selectOption('#observations-news2Trend', '');
        await submit.click();
        await expect(acuity).toHaveText('Incomplete');
        await expect(report).toContainText('NEWS2 trend');
        await page.selectOption('#assessment-sepsisScreen', 'positive');
        await submit.click();
        await expect(acuity).toContainText('Escalate');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['hematology-assessment', 'histopathology-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const hema = slug === 'hematology-assessment';
      const name = hema
        ? 'Normal complete blood count and coagulation panel'
        : 'normal-benign-melanocytic-naevus-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (hema) {
        const badge = report.locator('.act-score-badge');
        await expect(badge).toContainText('Normal');
        await page.fill('#bloodCountAnalysis-hemoglobin', '');
        await submit.click();
        await expect(badge).toContainText('Incomplete');
        await expect(report).toContainText('hemoglobin');
        await page.fill('#bloodCountAnalysis-hemoglobin', '6.5');
        await submit.click();
        await expect(badge).toContainText('Critical');
      } else {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.selectOption('#specimenAdequacy', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('specimen adequacy');
        await page.selectOption('#specimenAdequacy', 'inadequate');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#resectionMargins', 'involved');
        await submit.click();
        await expect(result).toHaveText('Critical');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['genetics-assessment', 'hearing-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const genetics = slug === 'genetics-assessment';
      const name = genetics
        ? 'Low - reassurance referral, single late-onset relative'
        : 'normal-pure-tone-audiometry-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      if (genetics) {
        await page.evaluate((data) => {
          localStorage.setItem('genetics-assessment.front-end-form-with-html.v1', JSON.stringify(data));
        }, state);
        await page.reload();
      } else {
        await page.evaluate((data) => {
          (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
        }, state);
      }
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (genetics) {
        const badge = report.locator('.risk-level-badge');
        await expect(badge).toContainText('Low');
        await page.check('input[name="targetedRiskScoring-bethesda-crcUnder50"][value="yes"]');
        await submit.click();
        await expect(badge).toContainText('Moderate');
        await expect(report).toContainText('Bethesda');
      } else {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.selectOption('#testReliability', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('test reliability');
        await page.selectOption('#testReliability', 'poor');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.check('#suddenSensorineuralLoss');
        await submit.click();
        await expect(result).toHaveText('Critical');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['genetic-assessment', 'genetic-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const assess = slug === 'genetic-assessment';
      const name = assess ? 'low-risk-isolated-birth-defect' : 'negative-result-normal';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (assess) {
        const badge = report.locator('.risk-level-badge');
        await expect(badge).toContainText('Low');
        await page.check('input[name="cardiovascularGenetics-suddenCardiacDeath"][value="yes"]');
        await submit.click();
        await expect(badge).toContainText('Moderate');
        await expect(report).toContainText('Sudden cardiac death');
      } else {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.selectOption('#sampleType', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('sample type');
        await page.selectOption('#variantClassification', 'pathogenic');
        await submit.click();
        await expect(result).toHaveText('Critical');
        await expect(report).toContainText('Pathogenic');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['first-responder-assessment', 'fluid-balance-chart']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const responder = slug === 'first-responder-assessment';
      const name = responder ? 'fit-for-duty-expert' : 'balanced';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (!responder) {
        await page.fill('#context-clinicianName', 'Sr Priya Patel');
        await page.selectOption('#context-clinicianRole', 'nurse');
        await page.fill('#context-patientIdentifier', 'PT-1042');
      }
      await submit.click();
      if (responder) {
        const fitness = report.locator('.badge-lg').nth(1);
        await expect(fitness).toContainText('Fit for Duty');
        await page.selectOption('#occupationalHealth-visionTest', '');
        await submit.click();
        await expect(fitness).toContainText('Incomplete');
        await expect(report).toContainText('vision test');
        await page.selectOption('#occupationalHealth-visionTest', 'fail');
        await submit.click();
        await expect(fitness).toContainText('Unfit');
        await expect(report).toContainText('Failed vision test');
      } else {
        const status = report.locator('.risk-banner-value').first();
        await expect(status).toHaveText('Balanced');
        await page.fill('#patient-weightKg', '');
        await submit.click();
        await expect(status).toHaveText('Incomplete');
        await expect(report).toContainText('weight is missing');
        await page.fill('#patient-weightKg', '70');
        await submit.click();
        await expect(status).toHaveText('Balanced');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['eye-vision-test-result', 'fall-risk-assessment']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const eye = slug === 'eye-vision-test-result';
      const name = eye ? 'normal-fundus-examination-complete' : 'low-risk';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (!eye) {
        await page.fill('#demographics-givenName', 'Arthur');
        await page.fill('#demographics-familyName', 'Pendleton');
        await page.fill('#demographics-dateOfBirth', '1945-05-10');
      }
      await submit.click();
      if (eye) {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.uncheck('#normalExamination');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('normal examination');
        await page.selectOption('#retinopathyGrade', 'pre-proliferative');
        await submit.click();
        await expect(result).toHaveText('Abnormal');
        await expect(report).toContainText('Referable diabetic retinopathy');
      } else {
        const severity = report.locator('.severity-label');
        await expect(severity).toContainText('Low');
        await page.check('input[name="medicationReview-anticoagulants"][value="yes"]');
        await submit.click();
        await expect(severity).toContainText('Critical');
        await expect(report).toContainText('Anticoagulated patient');
        await page.check('input[name="medicationReview-anticoagulants"][value="no"]');
        await page.check('input[name="fallHistory-hasFallenInPastYear"][value="yes"]');
        await submit.click();
        await expect(severity).toContainText('Incomplete');
        await expect(report).toContainText('Most recent fall injurious');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['expense-reimbursement', 'eye-prescription']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const expense = slug === 'expense-reimbursement';
      const name = expense
        ? 'compliant-train-fare-approve'
        : 'Simple - low myopia, stable, 2-year expiry';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      if (expense) {
        await page.evaluate((data) => {
          (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
        }, state);
      } else {
        await page.evaluate((data) => {
          localStorage.setItem('eye-prescription.front-end-form-with-html.v1', JSON.stringify(data));
        }, state);
        await page.reload();
      }
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (expense) {
        await expect(report.locator('.rec-approve')).toBeVisible();
        await page.selectOption('#repayment-method', '');
        await submit.click();
        await expect(report.locator('.rec-request-more-information')).toBeVisible();
        await expect(report).toContainText('Repayment method');
        await page.selectOption('#repayment-method', 'payroll');
        await submit.click();
        await expect(report.locator('.rec-approve')).toBeVisible();
      } else {
        const pill = report.locator('.complex-pill');
        await expect(pill).toHaveText('simple');
        await page.fill('#r-axis', '');
        await submit.click();
        await expect(pill).toHaveText('Incomplete');
        await expect(report).toContainText('right axis');
        await page.fill('#r-axis', '180');
        await submit.click();
        await expect(pill).toHaveText('simple');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['endometriosis-assessment', 'endoscopy-test-request']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const endo = slug === 'endometriosis-assessment';
      const name = endo ? 'minimal-mild' : 'routine-dyspepsia-ogd-low-risk-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (endo) {
        const severity = report.locator('.severity-badge').last();
        await expect(severity).toHaveText('Mild');
        await page.selectOption('#menstrualHistory-cycleRegularity', '');
        await submit.click();
        await expect(severity).toHaveText('Incomplete');
        await expect(report).toContainText('cycle regularity');
        await page.check('input[name="menstrualHistory-dysmenorrhoeaSeverity"][value="severe"]');
        await submit.click();
        await expect(severity).toContainText('Severe');
      } else {
        await expect(report.locator('.rec-accept')).toBeVisible();
        await expect(report.locator('.tier-routine').first()).toBeVisible();
        await page.selectOption('#comorbidities-asaGrade', '');
        await submit.click();
        await expect(report.locator('.rec-query-referrer')).toBeVisible();
        await expect(report).toContainText('ASA grade');
        await page.selectOption('#comorbidities-asaGrade', 'IV');
        await submit.click();
        await expect(report.locator('.rec-accept')).toBeVisible();
        await expect(report).toContainText('ASA physical-status grade IV');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['employee-onboarding-checklist', 'endocrinology-assessment']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const onboarding = slug === 'employee-onboarding-checklist';
      const name = onboarding ? 'complete-low-risk' : 'all-axes-normal';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (!onboarding) {
        await page.fill('#demographics-dateOfBirth', '1980-04-12');
      }
      await submit.click();
      if (onboarding) {
        const risk = report.locator('.risk-badge').first();
        await expect(risk).toHaveText('Low Risk');
        await page.selectOption('#preEmploymentChecks-dbsCheckStatus', '');
        await submit.click();
        await expect(risk).toHaveText('Incomplete');
        await expect(report).toContainText('DBS check status');
        await page.selectOption('#preEmploymentChecks-dbsCheckStatus', 'not-started');
        await submit.click();
        await expect(risk).toHaveText('Critical Risk');
      } else {
        const status = report.locator('.overall-summary .status-badge');
        await expect(status).toHaveText('Normal');
        await page.fill('#adrenalAxis-morningCortisol', '');
        await submit.click();
        await expect(status).toHaveText('Incomplete');
        await expect(report).toContainText('Adrenal');
        await page.fill('#adrenalAxis-morningCortisol', '60');
        await submit.click();
        await expect(status).toHaveText('Severe');
        await expect(report).toContainText('adrenal insufficiency');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['dexa-bone-density-test-request', 'echocardiogram-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const dexa = slug === 'dexa-bone-density-test-request';
      const name = dexa ? 'routine-early-menopause-hip-and-spine-complete' : 'normal-complete-study';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (dexa) {
        await expect(report.locator('.rec-accept')).toBeVisible();
        await page.selectOption('#patient-pregnancyStatus', '');
        await submit.click();
        await expect(report.locator('.rec-query-referrer')).toBeVisible();
        await expect(report).toContainText('Review: pregnancy status');
        await page.selectOption('#patient-pregnancyStatus', 'pregnant');
        await submit.click();
        await expect(report.locator('.rec-redirect')).toBeVisible();
        await expect(report.locator('.dose-high')).toBeVisible();
      } else {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.uncheck('#normalStudy');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('normal study or an abnormal finding');
        await page.check('#normalStudy');
        await page.selectOption('#studyQuality', 'poor');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#aorticStenosis', 'moderate');
        await submit.click();
        await expect(result).toHaveText('Abnormal');
        await expect(report).toContainText('Study quality is poor');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['colonoscopy-test-result', 'cytology-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const colo = slug === 'colonoscopy-test-result';
      const name = colo ? 'normal-screening-colonoscopy-to-caecum-complete' : 'normal-routine-cervical-screening-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      const result = report.locator('.risk-banner-value').first();
      await submit.click();
      await expect(result).toHaveText('Normal');
      if (colo) {
        await page.uncheck('#normalExamination');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('normal examination or a structured finding');
        await page.check('#normalExamination');
        await page.selectOption('#complication', 'bleeding');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#complication', 'perforation');
        await submit.click();
        await expect(result).toHaveText('Critical');
        await expect(report).toContainText('Critical alert');
      } else {
        await page.selectOption('#hpvResult', 'not-tested');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await expect(report).toContainText('HPV result for a cervical sample');
        await page.selectOption('#hpvResult', 'negative');
        await page.selectOption('#specimenAdequacy', 'unsatisfactory');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.check('#dysplasiaPresent');
        await submit.click();
        await expect(result).toHaveText('Abnormal');
        await expect(report).toContainText('Specimen adequacy is unsatisfactory');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['coagulation-test-result', 'colonoscopy-test-request']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const coagulation = slug === 'coagulation-test-result';
      const name = coagulation ? 'normal-pre-operative-screen-complete' : 'routine-polyp-surveillance-colonoscopy-low-risk-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (coagulation) {
        const result = report.locator('.risk-banner-value').first();
        await expect(result).toHaveText('Normal');
        await page.selectOption('#specimenCondition', 'clotted');
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.selectOption('#specimenCondition', 'satisfactory');
        await page.fill('#findingsNarrative', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await page.fill('#fibrinogenGL', '1.2');
        await page.fill('#dDimer', '500');
        await page.fill('#prothrombinTimeSeconds', '15');
        await expect(page.locator('[data-conditional-alert="critical-value-alert"]')).toBeVisible();
        await submit.click();
        await expect(result).toHaveText('Critical');
        await expect(report).toContainText('R-SEV-MAJOR-02');
      } else {
        await expect(report.locator('.rec-accept')).toBeVisible();
        await page.selectOption('#fitness-asaGrade', '');
        await submit.click();
        await expect(report.locator('.rec-query-referrer')).toBeVisible();
        await expect(report).toContainText('Review: ASA grade');
        await expect(report.locator('.risk-low')).toHaveCount(0);
        await page.fill('#redFlags-fitResultUgG', '10');
        await submit.click();
        await expect(report).toContainText('2WW eligible');
        await expect(report.locator('.rec-query-referrer')).toBeVisible();
        await page.selectOption('#fitness-asaGrade', 'IV');
        await submit.click();
        await expect(report.locator('.rec-redirect')).toBeVisible();
        await expect(report.locator('.risk-high')).toBeVisible();
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['cardiology-response', 'cervical-screening']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const cardiac = slug === 'cardiology-response';
      const name = cardiac ? 'final-no-abnormality' : 'hpv-negative-routine-recall';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      if (!cardiac) {
        state.context.sampleTakerName = 'Test clinician';
        state.identification.patientIdentifier = 'TEST-1';
      }
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      if (cardiac) {
        await expect(report.locator('.rec-no-action')).toBeVisible();
        await page.fill('#management-managementPlan', '');
        await submit.click();
        await expect(report.locator('.classification-no-abnormality')).toBeVisible();
        await expect(report.locator('.recommended-action')).toContainText('Incomplete');
        await page.selectOption('#diagnosis-primaryDiagnosisCategory', 'other');
        await submit.click();
        await expect(report.locator('.classification-inconclusive')).toBeVisible();
        await expect(report.locator('.rec-further-investigation')).toBeVisible();
      } else {
        const action = report.locator('.readout-value').first();
        await expect(action).toHaveText('Routine recall');
        await page.check('#symptoms-symptomatic-yes');
        await submit.click();
        await expect(report).toContainText('separate assessment of symptoms');
        await expect(report).not.toContainText('Routine recall');
        await page.check('#symptoms-symptomatic-no');
        await page.selectOption('#hpv-hpvResult', 'positive');
        const cytology = page.locator('#cytology-cytologyGrade');
        await cytology.selectOption('high-grade');
        await submit.click();
        await expect(report).toContainText('Urgent colposcopy referral');
        await page.selectOption('#hpv-hpvResult', 'negative');
        await expect(cytology).toBeVisible();
        await submit.click();
        await expect(report).toContainText('Conflicting screening record');
        await expect(report).not.toContainText('Routine recall');
        await cytology.selectOption('not-performed');
        await submit.click();
        await expect(action).toHaveText('Routine recall');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['cardiac-stress-test-result', 'cardiology-assessment']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' updates the interpretation after importing and editing a saved assessment', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const stress = slug === 'cardiac-stress-test-result';
      const name = stress ? 'normal-negative-treadmill-low-risk-duke' : 'low-stable-angina';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      if (!stress) {
        Object.assign(state.demographics, { givenName: 'Test', familyName: 'Patient', height: 165, weight: 62, bmi: 42 });
        state.socialFunctional.estimatedMETs = 1;
      }
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      if (stress) {
        const result = report.locator('.risk-banner-value').first();
        await submit.click();
        await expect(result).toHaveText('Normal');
        await page.fill('#percentPredictedHeartRate', '84');
        await expect(page.locator('[data-conditional-alert="submaximal-alert"]')).toBeVisible();
        await submit.click();
        await expect(result).toHaveText('Inconclusive');
        await page.fill('#percentPredictedHeartRate', '85');
        await page.fill('#protocol', '');
        await submit.click();
        await expect(result).toHaveText('Incomplete');
        await page.check('#testPositive');
        await page.check('#ischaemicStChanges');
        await submit.click();
        await expect(result).toHaveText('Critical');
        await expect(report).toContainText('Conflicting test outcomes');
        await expect(report).toContainText('Critical alert');
      } else {
        const risk = report.locator('.risk-badge');
        await expect(page.locator('#bmi-readout')).toContainText('22.8');
        await expect(page.locator('#mets-readout')).toContainText('7 METs');
        await submit.click();
        await expect(risk).toHaveText('Low Risk');
        await page.selectOption('#socialFunctional-exerciseTolerance', '');
        await submit.click();
        await expect(risk).toHaveText('Incomplete');
        await expect(report).toContainText('exercise tolerance');
        await page.selectOption('#socialFunctional-exerciseTolerance', 'unable');
        await submit.click();
        await expect(risk).toHaveText('High Risk');
        await expect(report).toContainText('Poor functional capacity');
      }
    } finally {
      await server.stop();
    }
  });
}

for (const slug of ['blood-test-result', 'bronchoscopy-test-result']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' revises normal results after a missing answer or complication', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const blood = slug === 'blood-test-result';
      const name = blood ? 'normal-annual-health-check-complete' : 'normal-diagnostic-bronchoscopy-complete';
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === name);
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      const classification = report.getByRole('row', { name: /Axis A/ }).locator('td');
      await submit.click();
      await expect(classification).toHaveText('Normal');
      if (blood) await page.selectOption('#specimenType', '');
      else await page.uncheck('#normalExamination');
      await submit.click();
      await expect(classification).toHaveText('Incomplete');
      await expect(report).toContainText(blood ? 'specimen type' : 'normal examination or a structured finding');
      if (blood) {
        await page.selectOption('#specimenType', 'serum');
        await page.selectOption('#specimenCondition', 'lipaemic');
      } else {
        await page.check('#normalExamination');
        await page.selectOption('#complication', 'hypoxia');
      }
      await submit.click();
      await expect(classification).toHaveText('Inconclusive');
      await expect(report.getByRole('row', { name: /Axis B/ })).toContainText('Incomplete indeterminate');
      if (blood) await page.check('#criticalValuePresent');
      else await page.selectOption('#complication', 'bleeding');
      await submit.click();
      await expect(classification).toHaveText('Critical');
      await expect(report.getByRole('row', { name: /^Axis D — Follow-up urgency/ })).toContainText('Critical alert');
      await expect(report).not.toContainText('No specific follow-up required');
    } finally {
      await server.stop();
    }
  });
}

const birthControl = 'birth-control-assessment';
if (slugs.includes(birthControl)) {
  test('birth control recalculates BMI on import before any edits', async ({ page }) => {
    const server = await serveDir(htmlDir(birthControl));
    try {
      await page.goto(server.url + '/index.html');
      const { personas } = JSON.parse(readFileSync(htmlDir(birthControl) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'no-restriction-low');
      for (const weight of [null, 62]) {
        state.demographics.weight = weight;
        state.demographics.bmi = 40;
        await page.evaluate((data) => {
          (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
        }, state);
        await expect(page.locator('#bmi-readout')).toContainText(weight === null ? 'Auto-calculated' : '22.2');
        await page.click('#submit-btn');
        await expect(page.locator('#report')).toContainText(weight === null ? 'Incomplete' : 'No restriction');
      }
    } finally {
      await server.stop();
    }
  });
}

const crossmatch = 'blood-cross-match-test-result';
if (slugs.includes(crossmatch)) {
  test('cross-match report updates when counts are cleared or the reporter escalates', async ({ page }) => {
    const server = await serveDir(htmlDir(crossmatch));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(crossmatch) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'normal-compatible-group-o-negative-complete');
      await page.addInitScript((data) => {
        localStorage.setItem('blood-cross-match-test-result.front-end-with-html.v1', JSON.stringify(data));
      }, state);
      await page.goto(server.url + '/index.html');
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      const classification = report.getByRole('row', { name: /Axis A/ }).locator('td');
      const urgency = report.getByRole('row', { name: /Axis D/ }).locator('td');
      await submit.click();
      await expect(classification).toHaveText('Normal');
      await page.fill('#unitsCrossmatched', '');
      await submit.click();
      await expect(classification).toHaveText('Incomplete');
      await expect(report).not.toContainText('Issue compatible units');
      await page.fill('#unitsCrossmatched', '2');
      await page.fill('#unitsAvailable', '0');
      await submit.click();
      await expect(classification).toHaveText('Abnormal');
      await expect(report).toContainText('insufficient-units');
      await page.fill('#unitsAvailable', '2');
      await page.selectOption('#overallResultStatus', 'critical');
      await submit.click();
      await expect(classification).toHaveText('Critical');
      await expect(urgency).toContainText('Critical alert');
      await expect(report).not.toContainText('Issue compatible units');
    } finally {
      await server.stop();
    }
  });
}

const biopsy = 'biopsy-test-result';
if (slugs.includes(biopsy)) {
  test('biopsy report distinguishes missing, inapplicable and involved margins on a saved draft', async ({ page }) => {
    const server = await serveDir(htmlDir(biopsy));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(biopsy) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'benign-complete-normal');
      delete state.malignancyPresent;
      await page.addInitScript((data) => {
        localStorage.setItem('biopsy-test-result.front-end-with-html.v1', JSON.stringify(data));
      }, state);
      await page.goto(server.url + '/index.html');
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      const classification = report.getByRole('row', { name: /Axis A/ }).locator('td');
      const severity = report.getByRole('row', { name: /Axis B/ }).locator('td');
      const margins = page.locator('#resectionMargins');
      await submit.click();
      await expect(classification).toHaveText('Incomplete');
      await expect(report).toContainText('malignancy status');
      await page.check('#malignancyPresent');
      await page.uncheck('#malignancyPresent');
      await margins.selectOption('');
      await submit.click();
      await expect(classification).toHaveText('Incomplete');
      await expect(severity).toHaveText('Incomplete');
      await margins.selectOption('not-applicable');
      await submit.click();
      await expect(classification).toHaveText('Normal');
      await page.selectOption('#specimenAdequacy', 'inadequate');
      await submit.click();
      await expect(classification).toHaveText('Inconclusive');
      await expect(severity).toHaveText('Incomplete (indeterminate)');
      await margins.selectOption('involved');
      await submit.click();
      await expect(classification).toHaveText('Critical');
      await expect(severity).not.toContainText('benign');
      await expect(report).toContainText('Urgent MDT referral');
    } finally {
      await server.stop();
    }
  });
}

const ambulatory = 'ambulatory-blood-pressure-test-result';
if (slugs.includes(ambulatory)) {
  test('ambulatory recording percentage takes precedence over a checked box and impression', async ({ page }) => {
    const server = await serveDir(htmlDir(ambulatory));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(ambulatory) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'normal-adequate-study');
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const report = page.locator('#report');
      const submit = page.locator('#submit-btn');
      const percentage = page.locator('#validReadingsPercent');
      await percentage.fill('69.9');
      await expect(page.locator('#inadequate-alert')).toBeVisible();
      await submit.click();
      await expect(report).toContainText('Inconclusive');
      await expect(report).toContainText('Repeat monitoring');
      await percentage.fill('70');
      await expect(page.locator('#inadequate-alert')).toBeHidden();
      await submit.click();
      await expect(report).toContainText('Normal');
      await expect(report).not.toContainText('Repeat monitoring');
      await page.locator('#daytimeAverageSystolic').fill('150');
      await percentage.fill('45');
      await submit.click();
      await expect(report).toContainText('Critical alert');
      await expect(report).not.toContainText('equivalent to clinic');
    } finally {
      await server.stop();
    }
  });
}

for (const [slug, persona, section, key, missing, answer, raised] of [
  ['bowel-cancer-screening-with-faecal-immunochemical-test', 'negative-routine-recall',
    'kit', 'sampleAdequacy', 'sample adequacy', '#symptoms-redFlagSymptoms-yes', 'Urgent suspected-cancer referral'],
  ['paediatric-early-warning-score', 'routine-well-child-young-child-normal',
    'concern', 'parentConcern', 'parent / carer concern', '#concern-nurseConcern-yes', 'At least medium escalation'],
  ['substance-abuse-assessment', 'low-risk-social-drinker-no-drug-use',
    'mentalHealthComorbidities', 'suicidalIdeationCurrent', 'current suicidal ideation',
    '#mentalHealthComorbidities-suicidalIdeationCurrent-yes', 'Critical Risk'],
]) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' withholds reassurance and retains raised findings', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(slug) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === persona);
      if (section === 'kit') {
        state.context.clinicianName = 'Example';
        state.identification.participantIdentifier = 'Example';
      }
      state[section][key] = '';
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      await expect(report).toContainText('Incomplete');
      await expect(report).toContainText(missing);
      await expect(report).not.toContainText(/routine two-yearly recall|routine observations at the scheduled/i);
      await page.check(answer);
      await submit.click();
      await expect(report).toContainText(raised);
      if (section === 'kit') {
        await page.selectOption('#kit-sampleAdequacy', 'adequate');
        await submit.click();
        await expect(report).toContainText(raised);
        await expect(report).not.toContainText(/routine two-yearly recall/i);
      }
    } finally {
      await server.stop();
    }
  });
}

const screening = 'diabetes-eye-screening';
if (slugs.includes(screening)) {
  test('eye screening needs an explicit ungradable marker before routine recall', async ({ page }) => {
    const server = await serveDir(htmlDir(screening));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(screening) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'low-risk-24-month');
      Object.assign(state.context, { graderName: 'Example', gradedAt: '2026-01-15' });
      state.identification.patientIdentifier = 'Example';
      state.note.clinicalContext = 'Example';
      state.rightEye.ungradable = '';
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      const marker = report.getByRole('row', { name: /Any eye ungradable/ }).locator('td');
      await expect(page.locator('#progress-text')).toContainText('12 of 13');
      await submit.click();
      await expect(marker).toHaveText('Incomplete');
      await expect(report).not.toContainText('24-month');
      await page.check('#rightEye-ungradable-no');
      await expect(page.locator('#progress-text')).toContainText('100%');
      await submit.click();
      await expect(marker).toHaveText('No');
      await expect(report).toContainText('extended 24-monthly low-risk recall');
      await page.selectOption('#rightEye-maculopathy', '');
      await expect(page.locator('#progress-text')).toContainText('12 of 13');
      await expect(marker).toHaveCount(0);
      await page.check('#rightEye-ungradable-yes');
      await expect(page.locator('#progress-text')).toContainText('100%');
      await submit.click();
      await expect(marker).toHaveText('Yes');
      await expect(report).toContainText('slit-lamp');
    } finally {
      await server.stop();
    }
  });
}

const organDonation = 'organ-donation-assessment';
if (slugs.includes(organDonation)) {
  test('organ matching requires a complete result and preserves provisional advice', async ({ page }) => {
    const server = await serveDir(htmlDir(organDonation));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(organDonation) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'suitable-low-risk');
      Object.assign(state.demographics, { givenName: 'Example', familyName: 'Donor' });
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      const badges = report.locator('.summary-badge');
      await submit.click();
      await expect(badges).toHaveText(['Suitable', 'Low Risk']);
      await page.selectOption('#immunologicalAssessment-aboCompatibility', '');
      await expect(badges).toHaveCount(0);
      await submit.click();
      await expect(badges).toHaveText(['Incomplete', 'Incomplete']);
      await expect(report).toContainText('Not yet answered: ABO compatibility');
      await page.fill('#organFunction-egfr', '59');
      await page.selectOption('#eligibilityAllocation-eligibilityDecision', 'suitable');
      await submit.click();
      await expect(badges).toHaveText(['Suitable', 'At least High Risk']);
      await expect(report).toContainText('Engine-suggested eligibility: At best Conditionally Suitable');
    } finally {
      await server.stop();
    }
  });
}

const newborn = 'newborn-and-infant-physical-examination';
if (slugs.includes(newborn)) {
  test('newborn screening clears the old outcome before resubmission even if storage fails', async ({ page }) => {
    const server = await serveDir(htmlDir(newborn));
    try {
      const { personas } = JSON.parse(readFileSync(htmlDir(newborn) + '/../examples/personas.json', 'utf8'));
      const { state } = personas.find((p: { name: string }) => p.name === 'satisfactory-complete');
      state.context.practitionerName = 'Example';
      state.identification.babyIdentifier = 'Example';
      await page.goto(server.url + '/index.html');
      await page.evaluate((data) => {
        (window as unknown as { __FORM_STATE__: { setState(v: unknown): void } }).__FORM_STATE__.setState(data);
        Storage.prototype.setItem = () => { throw new Error('storage unavailable'); };
      }, state);
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      await expect(report.locator('.risk-banner-value')).toHaveText('Satisfactory');
      await page.selectOption('#hips-barlowTest', '');
      await expect(report).toHaveText('Submit the form to see the report.');
      await submit.click();
      await expect(report.locator('.risk-banner-value')).toHaveText('Incomplete');
      await expect(report).toContainText('Completeness 67%');
      await expect(report).toContainText('Missing observations for hips');
      await page.selectOption('#hips-barlowTest', 'positive');
      await expect(report).toHaveText('Submit the form to see the report.');
      await submit.click();
      await expect(report.locator('.risk-banner-value')).toHaveText('Refer');
    } finally {
      await server.stop();
    }
  });
}

if (slugs.includes('apgar-score')) {
  test('Apgar edits invalidate the submitted report and flags', async ({ page }) => {
    const server = await serveDir(htmlDir('apgar-score'));
    try {
      const { state } = JSON.parse(readFileSync('../forms/apgar-score/examples/personas.json', 'utf8')).personas[0];
      state.context.clinicianName = 'Example';
      state.identification.newbornIdentifier = 'Test';
      await page.addInitScript((data) => {
        localStorage.setItem('apgar-score.front-end-with-html.v1', JSON.stringify(data));
      }, state);
      await page.goto(server.url + '/index.html');
      const submit = page.locator('#submit-btn');
      const report = page.locator('#report');
      await submit.click();
      await expect(report.locator('.risk-banner-value')).toHaveText('8 of 10');
      for (const field of ['appearance', 'pulse', 'grimace', 'activity', 'respiration']) {
        await page.selectOption('#tp-0-' + field, '0');
      }
      await expect(page.locator('#apgar-summary-readout')).toContainText('1 min: 0 of 10');
      const cleared = () => expect(report).toHaveText('Submit the form to see the report.');
      await cleared();
      await submit.click();
      await expect(report.locator('.risk-banner-value')).toHaveText('0 of 10');
      await page.click('#add-timepoint-btn');
      await cleared();
      await submit.click();
      await expect(report.locator('.report-card')).toBeVisible();
      await page.getByRole('button', { name: 'Remove timepoint 3' }).click();
      await cleared();
      await submit.click();
      await expect(report.locator('.report-card')).toBeVisible();
      await page.fill('#identification-newbornIdentifier', '');
      await cleared();
      await submit.click();
      await expect(page.locator('#error-summary')).toBeVisible();
      await cleared();
    } finally {
      await server.stop();
    }
  });
}

/**
 * Answer every question of every HTML front end, and check that the form keeps the answers:
 * they show, come back after a reload, and reach the report; and
 * none of it raises an error, prints "NaN", or leaves a page with a serious accessibility fault.
 * tests/svelte-answers.spec.ts does the same for the Svelte front ends.
 */
/** Forms that rightly refuse the answers this test gives. */
const REFUSED: Record<string, RegExp> = {
  // The last answer to each question here is "No".
  'medical-records-release-permission': /acknowledgement requires "Yes"/,
};

for (const slug of slugs) {
  test(`${slug} HTML keeps every answer`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('dialog', (dialog) => dialog.accept());

    const server = await serveDir(htmlDir(slug));
    try {
      await page.goto(`${server.url}/index.html`, { waitUntil: 'networkidle' });
      const refused = await answerEverything(page);
      expect(errors, 'errors while answering').toEqual([]);
      expect.soft(refused, 'questions that did not keep their answer').toEqual([]);
      expect.soft(await nonsense(page), 'nonsense on the form').toEqual([]);
      expect.soft(await spills(page), 'labels and buttons whose words do not fit').toEqual([]);
      expect.soft(await faults(page), 'accessibility faults on the form').toEqual([]);

      await page.waitForTimeout(700);
      const before = await answers(page);
      await page.reload({ waitUntil: 'networkidle' });
      await openAll(page);
      expect.soft(lostAnswers(before, await answers(page)), 'answers lost on reload').toEqual([]);

      const submit = page.locator('#submit-btn, main button[type="submit"], main button[data-variant="primary"]').filter({ hasNotText: /export/i }).last();
      // The scorecard has no submit button: its result is always on the page.
      if (await submit.count()) {
        const blank = await page.locator('main').innerText();
        const prompt = page.locator('#report > .empty-message:only-child').filter({ hasText: /^\s*Submit / });
        const inline = (await prompt.count()) === 1;
        await submit.click();
        await expect
          .poll(async () => (await page.locator('main').innerText()) !== blank, { message: 'submitting shows something' })
          .toBe(true);
        const problems = await page.locator('.error-summary:visible').allInnerTexts();
        const expected = REFUSED[slug];
        if (expected) expect(problems.join()).toMatch(expected);
        else expect.soft(problems, 'submitting is refused').toEqual([]);
        expect(errors, 'errors in the report').toEqual([]);
        expect.soft(await nonsense(page), 'nonsense in the report').toEqual([]);
        expect.soft(await faults(page), 'accessibility faults in the report').toEqual([]);
        if (slug === 'medical-records-release-permission') {
          for (const field of [
            'patientRights-acknowledgedRightToRevoke',
            'patientRights-acknowledgedDataProtection',
            'signatureConsent-patientSignatureConfirmed',
          ]) {
            await page.check('#' + field + '-yes');
          }
          await submit.click();
          await expect(page.locator('.error-summary:visible')).toHaveCount(0);
          await expect(prompt).toHaveCount(0);
          await page.check('#patientRights-acknowledgedDataProtection-no');
          await expect(prompt).toBeVisible();
          await submit.click();
          await expect(page.locator('.error-summary:visible')).toContainText('Data protection acknowledgement');
          await expect(prompt).toBeVisible();
        } else if (inline) {
          await expect(prompt).toHaveCount(0);
          // Change one answer without blurring a text field. A stale report
          // must disappear immediately, including its print and export buttons.
          const edited = await page.locator('#form-sections').evaluate((root) => {
            const controls = root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
              'input:enabled:not([readonly]), textarea:enabled:not([readonly]), select:enabled',
            );
            for (const el of controls) {
              if (!el.getClientRects().length) continue;
              if (el instanceof HTMLSelectElement) {
                const other = [...el.options].find((o) => !o.disabled && o.value !== el.value);
                if (!other) continue;
                el.value = other.value;
                el.dispatchEvent(new Event('change', { bubbles: true }));
              } else if (el instanceof HTMLInputElement && ['checkbox', 'radio'].includes(el.type)) {
                if (el.type === 'radio' && el.checked) continue;
                el.click();
              } else {
                if (!el.value || ['file', 'button', 'submit', 'reset', 'range', 'color'].includes(el.type)) continue;
                el.value = '';
                el.dispatchEvent(new Event('input', { bubbles: true }));
              }
              return true;
            }
            return false;
          });
          expect(edited, 'found a submitted answer to change').toBe(true);
          await expect(prompt).toBeVisible();
        }
      }
      expect(errors).toEqual([]);
    } finally {
      await server.stop();
    }
  });
}

// These three reports use custom containers instead of the submission prompt.
for (const slug of ['meeting', 'issue-tracker', 'objectives-and-key-results-tracker']) {
  if (!slugs.includes(slug)) continue;
  test(slug + ' clears its preview on edit', async ({ page }) => {
    const server = await serveDir(htmlDir(slug));
    try {
      await page.route('https://cdn.jsdelivr.net/**', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
      await page.goto(server.url + '/index.html');
      if (slug === 'objectives-and-key-results-tracker') {
        // Capture the payloads locally without downloading a PDF or changing the clipboard.
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'clipboard', { value: {
            writeText: (text: string) => { document.body.dataset.clipboard = text; },
          } });
          Object.assign(window, { pdfMake: {
            createPdf: (doc: unknown) => ({ download: () => { document.body.dataset.pdf = JSON.stringify(doc); } }),
          } });
        });
        await page.click('#btn-compute');
        await expect(page.locator('#result .rag-badge')).toHaveText('AMBER');
        await page.fill('#s-progress', '1');
        await expect(page.locator('#result .empty-message')).toBeVisible();
        await page.click('#btn-pdf');
        await page.click('#btn-copy-triage');
        await expect(page.locator('body')).toHaveAttribute('data-pdf', /RAG: red/);
        await expect(page.locator('body')).toHaveAttribute('data-clipboard', /RAG: RED/);
        await page.click('#btn-compute');
        await expect(page.locator('#result .rag-badge')).toHaveText('RED');
        await page.click('#kr-add');
        await expect(page.locator('#result .empty-message')).toBeVisible();
      } else {
        const submit = page.locator(slug === 'meeting' ? '#validate-button' : '#grade-button');
        const report = page.locator('#report');
        await submit.click();
        await expect(report).toBeVisible();
        await page.fill(slug === 'meeting' ? '#summary' : '#reporterName', 'Example');
        await expect(report).toBeHidden();
        await expect(page.locator('#report-body')).toBeEmpty();
        if (slug === 'meeting') {
          for (const selector of ['[data-target="agenda-table"]', '#agenda-table .remove']) {
            await submit.click();
            await expect(report).toBeVisible();
            await page.locator(selector).last().click();
            await expect(report).toBeHidden();
          }
        }
      }
    } finally {
      await server.stop();
    }
  });
}
