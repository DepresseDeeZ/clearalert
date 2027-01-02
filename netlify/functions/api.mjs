import serverless from 'serverless-http';
import { createApp } from '../../server/app.mjs';

const app = createApp();
const baseHandler = serverless(app);

export const handler = async (event, context) => {
  // Normalize /.netlify/functions/api/* back to /api/* so Express routes match cleanly
  if (event.path && event.path.startsWith('/.netlify/functions/api')) {
    const rest = event.path.slice('/.netlify/functions/api'.length) || '/';
    event = { ...event, path: `/api${rest.startsWith('/') ? rest : `/${rest}`}` };
  }
  return baseHandler(event, context);
};
