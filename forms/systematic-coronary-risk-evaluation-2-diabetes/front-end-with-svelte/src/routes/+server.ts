import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/systematic-coronary-risk-evaluation-2-diabetes/');
};
