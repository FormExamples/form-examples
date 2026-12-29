import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/cha2ds2-vasc-score-for-atrial-fibrillation-stroke-risk/');
};
