import { FORM_COUNT } from '#lib/site.js';

const SITE_URL = 'https://formexamples.com';
const REPO_URL = 'https://github.com/FormExamples/form-examples';

export function siteEntityJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'FormExamples',
        url: SITE_URL,
        sameAs: [REPO_URL],
        founder: {
          '@type': 'Person',
          name: 'Joel Parker Henderson',
          url: 'https://joelparkerhenderson.com',
          sameAs: ['https://orcid.org/0009-0000-4681-282X']
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'FormExamples',
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${SITE_URL}/#repository`,
        name: 'FormExamples Medical Forms Monorepo',
        codeRepository: REPO_URL,
        license: [
          'https://creativecommons.org/licenses/by-sa/4.0/',
          'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/'
        ],
        programmingLanguage: ['SQL', 'Rust', 'TypeScript', 'Svelte', 'HTML', 'CSS'],
        runtimePlatform: ['PostgreSQL 19', 'Node.js 26', 'Axum', 'SvelteKit'],
        description: `${FORM_COUNT} open-source medical, clinical, and administrative form reference implementations with PostgreSQL schemas, XML+DTD, HL7 FHIR R5, Protocol Buffers, OpenAPI 3.1, HTML and SvelteKit front-ends, and Rust Axum JSON APIs.`
      }
    ]
  };
}

export function homeFaqJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is FormExamples and how many forms does it include?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `FormExamples is an open-source monorepo of ${FORM_COUNT} medical, clinical, and administrative form reference implementations. Each form includes a PostgreSQL 19 schema (source of truth), generated XML+DTD, HL7 FHIR R5, Protocol Buffers, and OpenAPI 3.1 representations, HTML and SvelteKit front-ends on the Lily Design System, and a Rust Axum JSON API.`
        }
      },
      {
        '@type': 'Question',
        name: 'Are the forms clinically validated or certified medical devices?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. The forms are educational and engineering reference examples with deterministic scoring and grading engines. No clinical validation, certification, or medical-device approval is claimed; adopters must perform their own clinical validation and regulatory classification before using any form with real patients.'
        }
      },
      {
        '@type': 'Question',
        name: 'Does FormExamples use runtime AI or contain real patient data?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. No form calls an AI or LLM model at runtime — every scoring and grading calculation is deterministic arithmetic. All example fixtures and persona scenarios are 100% synthetic and contain zero patient or personally identifiable health data.'
        }
      },
      {
        '@type': 'Question',
        name: 'What license covers FormExamples?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'FormExamples is dual-licensed under Creative Commons Attribution-ShareAlike 4.0 International (CC-BY-SA-4.0) or the UK Open Government Licence v3.0 (OGL-UK-3.0). Commercial use is permitted under either license. Underlying published clinical instruments remain subject to their respective authors’ terms.'
        }
      },
      {
        '@type': 'Question',
        name: 'What database and transport security standards do the back-ends target?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The Axum back-end crates target PostgreSQL 19, enforce #![forbid(unsafe_code)], return RFC 9457 Problem Details, and configure TLS 1.3 to PostgreSQL via rustls and aws-lc-rs with hybrid post-quantum key exchange (X25519MLKEM768) offered first.'
        }
      }
    ]
  };
}

/** Serialize JSON-LD safely for embedding inside a <script type="application/ld+json"> tag. */
export function jsonLdString(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
