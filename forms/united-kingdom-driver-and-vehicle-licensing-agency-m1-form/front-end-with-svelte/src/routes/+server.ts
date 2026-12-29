import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/united-kingdom-driver-and-vehicle-licensing-agency-m1-form/');
};
