# Promise4u website and admin

The project uses the Next.js App Router. Public layouts and pages are under `src/app/(public)` and the existing admin is under `src/app/manage`.

With the Promise4u API running, start the frontend from this directory.

```sh
npm ci
npm run dev
```

Open the public site at `http://localhost:4001` and the admin at `http://localhost:4001/manage/sign-in`. The local API defaults to `http://localhost:4002/api/v1/`. See `.env.example` for the browser API and NextAuth settings. On deployment, configure both URLs and add the frontend origin to the API's `CORS_ORIGIN`.

Use the admin to manage pages, services, care areas, public navigation, FAQs, reviews and enquiries. Add the confirmed Promise4u contact details in Site Settings to display them on the public site.

## Editing the Careold site

Open **CMS → Pages → Home → Edit** to update the hero slides, feature cards, section headings, care options, process, care roles and site-wide template labels. Use separate lines in a hero heading to control its line breaks. The homepage service cards use the first three active services marked **Show on Home**. Family feedback uses published testimonials, with FAQs filling that carousel before reviews are available.

Edit each inner page’s title, heading, banner and body in **CMS → Pages**. Edit **Care Plans** and **Care Guides** there too. To feature a new guide, publish it as a CMS page and add its slug to the **Published guides** list on the **Care Guides** page. Edit service details, reviews, FAQs and care areas in their respective modules. Logos, contact details, social links and menus remain in **Settings**.

Edit the introduction, feature cards, care roles and contact banner on **About Us** in **CMS → Pages**. On **Contact Us**, the **Contact map and layout** group controls the map embed and illustration. The **Contact form** group controls the heading, introduction and button label.
