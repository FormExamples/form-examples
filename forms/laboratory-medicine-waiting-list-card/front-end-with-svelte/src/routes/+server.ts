import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/laboratory-medicine-waiting-list-card/');
};
