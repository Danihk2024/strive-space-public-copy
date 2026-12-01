import LogRocket from 'logrocket';
import * as Sentry from '@sentry/react';

let initialized = false;
let identified = false;
export function initLogRocket(userId?: string) {
  if (initialized) return;
  if(import.meta.env.VITE_LOGROCKET_SWITCH_ENABLED === "false") return;
  if(!initialized){
    initialized = true;

    LogRocket.init('et3kqc/strive-space', {
      dom: { inputSanitizer: true },
      network: {
        requestSanitizer: (request) => {
          if (request.headers['Authorization']) request.headers['Authorization'] = '';
          return request;
        },
        responseSanitizer: (response) => {
          response.body = '';
          return response;
        },
      },
    });
  }
  if(userId && !identified) {
    identified = true;
    LogRocket.identify(userId);
  }
  // Attach the LogRocket session URL to every Sentry error
  LogRocket.getSessionURL((sessionURL) => {
    Sentry.getCurrentScope().setExtra("sessionURL", sessionURL);
  });
}