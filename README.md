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
