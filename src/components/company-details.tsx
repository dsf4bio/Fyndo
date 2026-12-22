import { company, companyComplete } from "@/config/site";
import { ui } from "@/i18n";
import type { Lang } from "@/i18n/config";

/** Who answers for the site. Says openly when the details have not been set. */
export function CompanyDetails({ lang }: { lang: Lang }) {
  if (!companyComplete) return <p className="rounded-xl bg-sun/35 p-4 font-medium">{ui[lang].companyMissing}</p>;
  return (
    <p>
      {company.name}, {company.address}{company.vat && `, ${ui[lang].footer.vat} ${company.vat}`}. Email:{" "}
      <a className="link" href={`mailto:${company.email}`}>{company.email}</a>
    </p>
  );
}
