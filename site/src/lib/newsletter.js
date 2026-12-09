// "Better Plans": the monthly email with new guides, sent through Buttondown.
// Set this to the Buttondown username (Settings > Basics in Buttondown) to
// switch the sign-up boxes on. While it's empty, no sign-up box or footer link
// is rendered, so the site can ship before the account exists.
export const BUTTONDOWN_USERNAME = '';

export const NEWSLETTER_NAME = 'Better Plans';

export const newsletterEnabled = BUTTONDOWN_USERNAME.trim() !== '';

export const subscribeAction = `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(BUTTONDOWN_USERNAME.trim())}`;
