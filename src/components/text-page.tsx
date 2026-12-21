import { company, companyComplete } from "@/config/site";
import { container } from "./chrome";

export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={`${container} pt-10`}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <div className="prose mt-6">{children}</div>
    </div>
  );
}

/** Who answers for the site. Says openly when the details have not been set. */
export function CompanyDetails() {
  if (!companyComplete) {
    return <p className="rounded-xl bg-sun/35 p-4 font-medium">I dati del titolare del servizio non sono ancora stati inseriti.</p>;
  }
  return (
    <p>
      {company.name}, {company.address}, P. IVA {company.vat}. Email:{" "}
      <a className="link" href={`mailto:${company.email}`}>{company.email}</a>
    </p>
  );
}
