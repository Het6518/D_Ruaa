
# D’Ruaa storefront

| Folder | Contents |
| --- | --- |
| `frontend/` | React storefront, cart, checkout and protected admin UI |
| `backend/` | Express API, PostgreSQL / Prisma, Razorpay and Cloudinary |
| `shared/` | Initial catalogue seed, product types and bulk pricing rules |

## Local development

Use Node.js 22.14 or newer. Install with `npm --prefix frontend ci` and `npm --prefix backend ci`. Set server-only variables in `backend/.env` using `backend/.env.example`. An existing `backend/.env.payment` can supply the local Razorpay settings.

```sh
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:deploy
npm --prefix backend run prisma:seed
npm run dev
```

The seed imports the supplied D’Ruaa PDF catalogue, with the seven car perfume blends under one listing. It refreshes prices and sizes for matching product slugs, creates missing products with zero stock, and preserves existing photos and stock. Gift hampers are enquiry-only. It can provision a missing admin using `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Add actual stock in the admin panel before accepting orders. Open `http://localhost:5173` for the store and `/admin` for administration. Use `npm test` for simulated Razorpay verification and `npm run build` for the frontend build.

To fill empty product galleries with the photos from the catalogue without repricing products, run `npm --prefix backend run prisma:seed -- --photos-only`. This applies to listings already in the database and keeps existing galleries.

## Deployment

1. Deploy the API using [Backend deployment](backend/README.md).
2. On the existing Vercel project, set **Root Directory** to `frontend`, enable **Include source files outside of the Root Directory in the Build Step**, and use the **Vite** preset with `dist` as the output directory.
3. Set `VITE_PAYMENT_API_URL` to the API's public HTTPS origin without `/api`. The backend's `STOREFRONT_ORIGINS` must include `https://d-ruaa-two.vercel.app`. Redeploy the frontend after setting the URL.
