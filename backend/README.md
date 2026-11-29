
# D’Ruaa backend

Use the repository root as the Docker build context and `backend/Dockerfile` as the Dockerfile. On a Node host, install with `npm --prefix backend ci` and run `npm --prefix backend start`. Set `CHECKOUT_HOST=0.0.0.0` on the host and use its assigned `PORT`. Provide a public HTTPS endpoint.

| Server variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Existing D’Ruaa PostgreSQL connection string |
| `JWT_SECRET` | Private signing secret for admin sessions |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Provision or reset an admin using the seed command. Use a password of at least 14 characters. |
| `CLOUDINARY_URL` | Server-only Cloudinary connection URL with a fresh API secret |
| `STOREFRONT_ORIGINS` | Comma-separated allowed HTTPS origins, including `https://d-ruaa-two.vercel.app` |
| `CHECKOUT_SHIPPING_PAISE` | Delivery charge in paise. Use `0` if delivery is included. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Server-only Razorpay key pair for the chosen environment |
| `RAZORPAY_WEBHOOK_SECRET` | Signing secret for the Razorpay webhook |
| `CHECKOUT_ENABLE_LIVE` | Set to `true` only in a configured live environment |

Run `npm --prefix backend run prisma:deploy` with the production database connection before starting the new API. For Docker, use `npm run prisma:deploy` inside the built image as a release command. Run the seed only when importing missing catalogue rows or provisioning an admin. Previously used demo admin credentials must be replaced.

For live checkout, enable UPI and automatic capture in Razorpay and register `https://YOUR_API_HOST/api/payments/webhook` for `payment.captured`. Confirm `GET /api/health` responds before redeploying Vercel. Live captured orders deduct stock once. If stock sells out before capture, the paid order enters **Stock review**. Restock the product, then retry stock allocation from Orders. Test orders never change live stock. Previous SQLite test orders are kept in local ignored files and are outside the PostgreSQL order history.

Use the **Low stock** page to review product lines with five or fewer units. In **Products**, open the product form and select JPEG, PNG or WebP files up to 5 MB each. The API uploads photos to Cloudinary and stores their URLs on save.
