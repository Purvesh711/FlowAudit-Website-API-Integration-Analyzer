import * as cheerio from 'cheerio';

/**
 * Analyzes the given HTML and returns counts and recommendations.
 * @param {string} html - The raw HTML of the page.
 * @param {string} url - The URL of the page.
 * @returns {object} Analysis result containing counts and recommendations.
 */
export function analyzeHtml(html, url) {
  const $ = cheerio.load(html);

  // Detect basic counts
  const formsCount = $('form').length;
  const inputsCount = $('input').length;
  const buttonsCount = $('button').length;
  const linksCount = $('a').length;

  const recommendations = [];

  // Rule 1: Contact Form -> Email API
  if (formsCount > 0 && inputsCount > 2) {
    recommendations.push({
      element: 'forms',
      suggestion: 'Contact Form → Email API (Mailgun/SendGrid)',
      reason: 'Detected multiple input fields within forms, indicating potential data collection that could be routed via an email API.'
    });
  }

  // Rule 2: Login System -> Authentication API
  let hasPasswordInput = false;
  $('input').each((i, el) => {
    const type = $(el).attr('type');
    if (type && type.toLowerCase() === 'password') {
      hasPasswordInput = true;
    }
  });

  if (hasPasswordInput) {
    recommendations.push({
      element: 'inputs',
      suggestion: 'Login System → Authentication API (Auth0 / Firebase Auth)',
      reason: 'Detected a password input field, indicating a user authentication flow.'
    });
  }

  // Rule 3: Payment System -> Stripe API
  let hasPaymentButton = false;
  $('button, a.button, input[type="button"], input[type="submit"]').each((i, el) => {
    // Check text of button or value
    const text = $(el).text().toLowerCase() || $(el).val()?.toLowerCase() || '';
    if (text.includes('pay') || text.includes('checkout') || text.includes('buy')) {
      hasPaymentButton = true;
    }
  });

  if (hasPaymentButton) {
    recommendations.push({
      element: 'buttons',
      suggestion: 'Payment System → Stripe API',
      reason: 'Detected buttons indicating payment or checkout processes.'
    });
  }

  // Rule 4: Navigation-heavy site -> Consider CMS
  if (linksCount > 10) {
    recommendations.push({
      element: 'links',
      suggestion: 'Navigation-heavy site → Consider CMS or routing API',
      reason: 'Detected a high volume of links, suggesting complex navigation or content structure.'
    });
  }

  return {
    url,
    forms: formsCount,
    inputs: inputsCount,
    buttons: buttonsCount,
    links: linksCount,
    recommendations
  };
}
