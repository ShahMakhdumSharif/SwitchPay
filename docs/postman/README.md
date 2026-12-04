# Postman collection

Files:
- `SwitchPay.postman_collection.json` - all requests, one folder per module plus `Smoke` and `Demo Seed`
- `SwitchPay.local.postman_environment.json` - local environment (`baseUrl`, `email`, `password`)

How to use:
1. Import both files into Postman and select the **SwitchPay Local** environment.
2. Type the ADMIN password into the environment (the one from `ADMIN_PASSWORD` in your `.env`, never commit it).
3. Run **Auth (F8) > Login**. The test script saves the JWT into the `token` collection variable.
4. Every other request uses `Bearer {{token}}` automatically.

Folders:

| Folder | What it does |
| :--- | :--- |
| `Smoke` | Health, OpenAPI, admin login, ops summary, seeded channels (C7) and the actuator lock. Run it after every deploy. |
| `Demo Seed` | Run top to bottom on a fresh database. Creates a demo buyer and seller, accounts `ACC-B1` and `ACC-S1`, a merchant, a 500 BDT checkout, pays it and runs settlement (E3 + E4). It saves `adminToken`, `buyerToken`, `sellerToken`, `merchantId`, `checkoutToken` and `txnRef`. Running it again is safe (409 is accepted). |
| Module folders | One request per endpoint, grouped by feature (F1-F9). |

Demo users created by `Demo Seed`: `buyer@demo.local` / `buyer123` and `seller@demo.local` / `seller123` (local demo only).

Run from the command line:
```bash
npx newman run docs/postman/SwitchPay.postman_collection.json -e docs/postman/SwitchPay.local.postman_environment.json --env-var password=<admin password> --folder Smoke
npx newman run docs/postman/SwitchPay.postman_collection.json -e docs/postman/SwitchPay.local.postman_environment.json --env-var password=<admin password> --folder "Demo Seed"
```

Rule: every new endpoint gets a request in its module folder in the same PR.
