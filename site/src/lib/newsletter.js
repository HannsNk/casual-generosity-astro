// "Better Plans": the monthly email with new guides, sent through Buttondown.
// BUTTONDOWN_USERNAME is the Buttondown account the sign-up form posts to.
// Set it to '' to switch every sign-up box and the footer link off.
export const BUTTONDOWN_USERNAME = 'casuallygenerous';

export const NEWSLETTER_NAME = 'Better Plans';

export const newsletterEnabled = BUTTONDOWN_USERNAME.trim() !== '';

export const subscribeAction = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(BUTTONDOWN_USERNAME.trim())}`;
