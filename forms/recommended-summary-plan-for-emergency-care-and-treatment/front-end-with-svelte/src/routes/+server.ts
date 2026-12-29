import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/recommended-summary-plan-for-emergency-care-and-treatment/');
};
