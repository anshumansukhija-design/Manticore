# Manticore — Data Model (Conceptual Draft)

This is a planning model, not implemented database schema. Field types, indexes, validation and migrations must be refined before model files are generated.

## Core entities
- User: identity, verified contact fields, account status, timestamps.
- SellerProfile: user reference, business/contact details, verification status, approval status.
- Shop: seller reference, unique slug, display name, description, location/service area, status, approved/public visibility.
- Category: name, unique slug, parent reference for hierarchy, active status.
- Brand: name, slug, active status; optional category association.
- Product: canonical product information such as title, description, brand/category references, attributes, media references, moderation status.
- Listing: seller/shop-specific offer for a product; SKU, price, currency, stock/availability, status, variant data and seller ownership. A canonical product may have multiple seller listings.
- InventoryMovement: listing reference, quantity delta, reason, actor, related order/reservation and timestamp; append-only audit of stock changes.
- Cart: customer reference and cart items referencing listings and selected variants; prices must be revalidated at checkout.
- Order: customer reference, order number, status, totals/currency, address/shipping snapshots, payment state and timestamps.
- OrderItem: order reference, listing/product references plus immutable title/SKU/variant/price/quantity snapshots at purchase.
- Payment: order reference, provider reference, amount/currency, state, idempotency key and verified event metadata.
- Review: customer/order/listing references, rating, text, moderation status; only eligible verified purchases may review according to policy.
- Wishlist: customer reference and listing/product references.
- AuditLog: actor, action, target type/id, safe metadata, timestamp; never store secrets.

## Relationships and ownership
- User may have a customer account and separately an approved seller profile.
- SellerProfile owns one or more shops only if that business rule is approved; initially one shop per seller may be simpler.
- Shop belongs to a seller.
- Listing belongs to a shop and seller; access checks must validate both ownership and relationship.
- Product is canonical catalogue data; Listing contains seller-specific price and stock.
- Order belongs to a customer; order items are snapshots.
- Payment belongs to an order and must be reconciled idempotently.

## Data integrity rules
- Public product search returns only approved active listings with public shops.
- Seller reads/writes are scoped to authenticated seller ID.
- Do not trust client-provided price, stock, discount, seller ID or order total.
- Checkout recalculates price and availability from database.
- Inventory changes are recorded; stock reservation and release rules must be designed before checkout.
- Store currency explicitly; do not assume all future international listings use INR.
- Avoid collecting unnecessary personal data; define retention and deletion policies before launch.

## Open decisions before implementation
- Confirm MongoDB Atlas/Mongoose proposal.
- Product catalogue strategy: seller-created product vs shared canonical catalogue/admin moderation.
- Shop count per seller.
- Variant model and inventory granularity.
- Address, tax, shipping and currency model for India pilot.
- Retention, account deletion and privacy requirements.
