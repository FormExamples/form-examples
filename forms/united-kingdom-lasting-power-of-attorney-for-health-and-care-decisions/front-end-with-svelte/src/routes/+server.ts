import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/united-kingdom-lasting-power-of-attorney-for-health-and-care-decisions/');
};
