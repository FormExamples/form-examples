import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/physical-medicine-and-rehabilitation-waiting-list-card/');
};
