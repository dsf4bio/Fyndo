import { CompanyDetails } from "@/components/company-details";
import type { PagesCopy } from "./index";

const italianPrevails = <p>This is a translation. If it differs from the Italian version, the Italian version applies.</p>;

export const en: PagesCopy = {
  how: {
    title: "How it works",
    description: "Type a product: FYNDO compares prices and discounts and shows you the best deals.",
    body: (
      <>
        <p className="text-lg">Type what you want to buy. FYNDO does the rest.</p>
        <h2>Search for the product</h2>
        <p>Say what you need, what it is for and which features matter. You can filter the results by price afterwards. An artificial intelligence model turns your sentence into a precise search.</p>
        <h2>We search and compare</h2>
        <p>We read prices, discounts and features from Amazon. What counts first is how well a product matches your request, then its value: discount, price, features, ratings and promotions. Commissions do not affect the order.</p>
        <h2>You choose</h2>
        <p>You get a few products, each with the reason we suggest it. You buy on Amazon. If up-to-date prices are not available, we prepare the same search for you to open on Amazon.</p>
        <h2>The shop is Amazon.it</h2>
        <p>FYNDO currently searches the Italian Amazon shop, so product names and descriptions are in Italian. Check delivery to your country before you order.</p>
        <h2>What “Unusual price” means</h2>
        <p>The product costs far less than similar ones. It may be a bargain or a mistake. The seller can correct the price or cancel the order.</p>
      </>
    ),
  },
  affiliation: {
    title: "Affiliate programme",
    description: "How FYNDO earns money from Amazon links, why your price does not change and why commissions do not affect the results.",
    body: (
      <>
        <p className="text-lg font-medium">As an Amazon Associate I earn from qualifying purchases.</p>
        <h2>How FYNDO earns money</h2>
        <p>Product links lead to Amazon and contain a code that identifies us. If you buy after opening a link, Amazon may pay us a commission. The price you pay does not change.</p>
        <h2>How this affects the results</h2>
        <p>It does not. Commissions are not among the criteria we use to choose and order products.</p>
        <h2>Our relationship with Amazon</h2>
        <p>FYNDO is an independent service. It is not run, sponsored or endorsed by Amazon. Amazon and the Amazon logo are trademarks of Amazon.com, Inc. or its affiliates. Purchase, delivery, returns and warranty are handled by Amazon or the seller.</p>
        <h2>Prices and availability</h2>
        <p>Product prices and availability are accurate as of the date/time indicated and are subject to change. Any price and availability information displayed on Amazon.it at the time of purchase will apply to the purchase.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy Policy",
    description: "What data FYNDO processes when you search for a product, for how long, who receives it and how to use your rights.",
    body: (
      <>
        <p className="text-lg">FYNDO needs no account and does not build visitor profiles.</p>
        {italianPrevails}
        <h2>Data controller</h2>
        <CompanyDetails lang="en" />
        <h2>What data we process</h2>
        <ul>
          <li><strong>Search text.</strong> We need it to find products. We do not link it to your identity and do not store it in an archive. The criteria derived from it stay in the server&apos;s temporary memory for 24 hours at most, so as not to repeat the same analysis. Do not write personal data in a search.</li>
          <li><strong>Your list.</strong> The codes of the products you save with the heart stay in your browser. When you open the list, our server receives them to ask Amazon for current prices. We do not link them to you or keep them as a list.</li>
          <li><strong>IP address.</strong> It is needed to run the site and limit abuse. Our hosting provider derives your country from it, to open the home page in your language. To count requests we keep an irreversibly hashed version in temporary memory, which changes every day.</li>
          <li><strong>Technical error data.</strong> We use it to fix faults. We leave out the search text.</li>
        </ul>
        <h2>Legal basis</h2>
        <p>We process the search text and the codes in your list to provide the service you request (Art. 6(1)(b) GDPR). We process the other data for our legitimate interest in the security and operation of the site (Art. 6(1)(f) GDPR).</p>
        <h2>Who receives the data</h2>
        <ul>
          <li><strong>Anthropic</strong>, the provider of the Claude AI, receives the search text to interpret it on our behalf.</li>
          <li><strong>Amazon</strong> receives the search criteria and the codes of saved products from our server. Product images load from Amazon&apos;s servers, so Amazon receives your IP address. When you open a link, Amazon&apos;s privacy notice applies.</li>
          <li><strong>Vercel</strong>, our hosting provider, processes data on our behalf.</li>
        </ul>
        <p>Some providers may process data outside the European Economic Area, under the safeguards set out in Articles 44 and following of the GDPR.</p>
        <h2>Your rights</h2>
        <p>You can ask for access, rectification, erasure, restriction and portability of your data, or object to processing, by writing to the controller. You can also complain to the Italian data protection authority (Garante) or to the authority of your own country.</p>
      </>
    ),
  },
  cookie: {
    title: "Cookie Policy",
    description: "FYNDO uses no profiling cookies and no tracking tools. How your list works and what happens when you open a link to Amazon.",
    body: (
      <>
        <p className="text-lg">FYNDO uses no profiling cookies and no tracking tools.</p>
        <p>If you pick a language from the menu, a technical cookie called <code>lang</code> remembers it for one year. It holds the language code only.</p>
        <p>That is why you see no consent banner. If we ever introduce non-essential cookies, we will ask for your consent first.</p>
        <h2>Your list</h2>
        <p>When you tap the heart, your browser saves the product code in its local storage. It is used only to show you the list you made. It stays on your device until you remove the products or clear the site data in your browser.</p>
        <h2>When you go to Amazon</h2>
        <p>A product link takes you to Amazon, which uses its own cookies, including those that attribute the purchase to FYNDO. You can manage them in the settings of Amazon and of your browser.</p>
      </>
    ),
  },
  terms: {
    title: "Terms of use",
    description: "The conditions for using FYNDO: what the service does, which prices apply and which uses are not allowed.",
    body: (
      <>
        {italianPrevails}
        <h2>Who provides the service</h2>
        <CompanyDetails lang="en" />
        <h2>What FYNDO does</h2>
        <p>FYNDO is a free service that searches and selects products sold on Amazon. It does not sell products and is not a party to the purchase contract, which you make with Amazon or the seller.</p>
        <h2>Purchases on Amazon</h2>
        <p>FYNDO helps you search in a smart way. When you open a product you move to Amazon: the order, the payment and the sales contract happen there, between you and Amazon or the seller, under their terms.</p>
        <p>FYNDO does not take payments, does not handle orders and does not own or ship the products. To the extent permitted by law, it is therefore not liable for:</p>
        <ul>
          <li>payments, charges and other transactions;</li>
          <li>the quality, conformity, safety and availability of products;</li>
          <li>shipping, delays and missing deliveries;</li>
          <li>returns, withdrawal, refunds and warranty.</li>
        </ul>
        <p>For any problem with an order, contact Amazon customer service or the seller. FYNDO cannot see or change your orders.</p>
        <h2>Product selection</h2>
        <p>The results depend on the data Amazon provides and on your request, which is read by an automatic system that can make mistakes. They help you choose. They do not guarantee that a product is the cheapest or the best for you.</p>
        <h2>Prices and product information</h2>
        <p>The information comes from Amazon and can change at any time. The price, availability and description shown on Amazon when you buy always apply. Before you order, check that the product has the features you need.</p>
        <h2>Unusual prices</h2>
        <p>The label “Unusual price” marks a very low price. It does not guarantee that the seller will honour it or that the order will be fulfilled.</p>
        <h2>Fair use</h2>
        <p>You may not query the service with automated tools, bypass its limits or systematically extract its content.</p>
        <h2>Governing law</h2>
        <p>Italian law applies. These terms do not exclude liability for wilful misconduct or gross negligence, or the rights that the law gives to consumers.</p>
      </>
    ),
  },
};
