# StarterShop

**Small business. Big possibilities.** A mobile-first, lightweight business dashboard for independent retailers and entrepreneurs. This first version is free to run, requires no account or dependencies, and works in a modern browser.

## Start
Open `index.html` in a modern browser, or serve this directory locally:
```sh
python -m http.server 8000
```
Then open http://localhost:8000. To run the business logic tests, use Node.js 18+:
```sh
node --test tests/model.test.cjs
```

## What works
- Manage products, SKUs, unit costs, prices, inventory quantities, low-stock levels, and archive products.
- Record multi-product sales, with stock checks and cost snapshots for profit reporting.
- Generate multi-line invoices, print/save them as PDFs, manage unpaid/paid/void status. Recording payment deducts stock and recognizes a sale once. Unpaid invoices do not reserve stock.
- Record expenses; compute total revenue, estimated net profit, units in stock, and unpaid invoices.
- Configure business details; export sales CSV; export and restore JSON backups.
- Responsive design, accessible form controls and keyboard-friendly navigation.

## Data and limitations
All workspace data stays in localStorage for the browser/origin. **No server, user accounts, cross-device sync, payment processing, taxes, subscriptions or multi-user access.** Back up your data regularly; browser clearing can erase it. Never put payment card data into invoices or local records. Invoices are informational documents, not tax/legal compliance guarantees. Profit is an operational estimate based on recorded cost of goods sold and expenses, not an accounting statement.

## Next milestones
1. Real account authentication, tenant-isolated database, migration/backup and secure server validation.
2. Customer/supplier directory, product variants, inventory movement audit, refunds and tax settings.
3. Online storefront and ordering, multilingual UX, offline PWA, accessible receipt sharing.
4. Optional paid features and safe payments through a regulated payment provider only after production readiness.

## Development
The app is buildless HTML/CSS/JavaScript. The business rules are isolated in the model script with Node tests. The starter is suitable for creating a new GitHub repository; it contains no user data or credentials. Use a private repo while iterating.

## Cloud edition (v0.2)
The same interface can run in owner-private mode on a ChatGPT Site with Cloudflare D1. The platform supplies authenticated account identity server-side. The Worker uses the stable Site-specific user ID as the database key; the API does not accept user IDs from clients. Same-origin JSON writes, revision checks, size/shape validation, and private non-cacheable responses protect records from accidental cross-device overwrite or cross-account access.

The standalone HTML file still runs locally without cloud sync. For hosted use, configure a Sites Worker project and D1 binding named `DB` in its own hosting manifest, then run `node cloud/build.mjs`. Apply the migration in `drizzle/0001_workspaces.sql` through the hosting workflow. Do not expose the Worker directly behind a service that allows clients to supply trusted authentication headers. Never commit credentials or user records.

Cloud mode saves each confirmed change to the server and reads the latest records on opening or via Settings > Reload cloud data. If two devices edit simultaneously, the stale write is rejected rather than overwriting newer records. Previous device-local records can be explicitly imported only into an empty cloud workspace or downloaded as a backup. No payment processing or public multi-tenant service is enabled for the private demo.
