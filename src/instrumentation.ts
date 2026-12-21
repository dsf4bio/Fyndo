import * as Sentry from "@sentry/nextjs";

export function register() {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    enabled: Boolean(process.env.SENTRY_DSN),
    // Search text travels in the page URL: keep it out of error reports.
    beforeSend(event) {
      if (event.request) {
        delete event.request.query_string;
        delete event.request.data;
        delete event.request.headers;
        delete event.request.cookies;
        event.request.url = event.request.url?.split("?")[0];
      }
      return event;
    },
  });
}

export const onRequestError = Sentry.captureRequestError;
