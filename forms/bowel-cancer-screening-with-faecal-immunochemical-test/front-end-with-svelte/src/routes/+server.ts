import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/bowel-cancer-screening-with-faecal-immunochemical-test/');
};
