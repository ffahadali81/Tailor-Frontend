# Tailor Shop Management System

A starter full-stack project using Flask, HTML/CSS/JavaScript and MySQL.

## Features included in this starter
- Dashboard summary
- Customer create, list, view API, update API and delete API
- Customer measurement history API
- Stitching order creation and order status updates
- Payment recording API with remaining-balance validation

Inventory, invoice printing, authentication screens and detailed sales reports are represented in the database foundation but are not yet implemented in the UI/API.

## 1. Requirements
- Python 3.10+
- MySQL 8+
- VS Code (or another editor)

## 2. Create the database
Open MySQL Workbench, run all statements from `database/schema.sql`, and confirm `SHOW TABLES;`.

## 3. Configure environment
Copy `.env.example` to `.env` in the project root. Put your actual MySQL password in `.env`.
Do not upload `.env` to GitHub.

## 4. Install Python packages
From the `TailorShop` root folder:

```bash
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
```

## 5. Run the application
From the `TailorShop` root folder:

```bash
python -m backend.app
```

Open http://127.0.0.1:5000

## API endpoints
- `GET /api/customers`
- `POST /api/customers` JSON: `{"name":"Ali","phone":"03001234567","email":"ali@example.com","address":"Lahore"}`
- `GET /api/customers/1`
- `PUT /api/customers/1`
- `DELETE /api/customers/1`
- `POST /api/customers/1/measurements`
- `GET /api/orders`
- `POST /api/orders` JSON: `{"customer_id":1,"order_date":"2026-12-02","delivery_date":"2026-12-10","items":[{"dress_type":"Shalwar Kameez","quantity":2,"price_per_dress":2500}]}`
- `PATCH /api/orders/1/status` JSON: `{"status":"In Progress"}`
- `GET /api/payments`
- `POST /api/payments` JSON: `{"order_id":1,"amount":1000,"payment_method":"Cash"}`

## Notes
This is a learning starter, not a production-ready deployment. Before public deployment, add authentication/authorization, CSRF protection for browser forms, stronger validation, migrations, tests, secure production configuration, and HTTPS.
