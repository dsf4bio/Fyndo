import "server-only";

// Vercel sets the second one by itself, so a first deploy works without configuration.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"));

/** Details of the person or company behind the site. Empty values are shown as missing, never invented. */
export const company = {
  name: process.env.COMPANY_NAME || null,
  address: process.env.COMPANY_ADDRESS || null,
  vat: process.env.COMPANY_VAT || null,
  email: process.env.COMPANY_EMAIL || null,
};
/** The VAT number is optional: a private owner has none. */
export const companyComplete = Boolean(company.name && company.address && company.email);
