import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
  redirect(307, '/medical-haematopoietic-stem-cell-transplant-patients-donors-hla-typing-request/');
};
