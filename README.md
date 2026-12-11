# CashCows Demo

Clickable product demo of CashCows with three parts:

- **Fattening cycles**: buy shares in cattle or buffalo lots through a 110 to 180 day finishing cycle, follow logged weights, get paid out when the lot is sold.
- **Dairy ownership**: hold shares in producing dairy animals with daily milk revenue payouts.
- **Marketplace**: verified farm listings plus peer to peer user offers.

Farmers register, list an animal or lot, and the listing only becomes buyable after the five point pre-verification (farm identity, ownership and lien, vet certificate, ear tag and RFID match, on-site inspection).

## What is simulated

Everything. This is a static front end with no backend.

- Sign up and sign in work without email verification. Accounts live in the browser's `localStorage`.
- Every account starts with a $10,000 demo balance.
- Card and crypto checkout are simulated. No card data is collected and no funds move.
- Farms, animals, prices, weights, payouts and projected results are illustrative sample data.
- The time machine (+1d, +7d, +30d) advances weights, payouts, settlements and offer fills.
- The verification desk lets you play the verifier. In production it is run by the platform, not by users.

Nothing in this repository is an offer or investment advice.

## Run locally

```
python3 -m http.server 8080
```

Then open http://localhost:8080. No build step, no dependencies.

## Structure

```
index.html   entry point
app.css      design system (white base, dark pine green glass)
data.js      seed data and the fattening / dairy economics
app.js       state, router, views and actions
```

## Quick tour

1. Landing page, then **Enter as investor** for a pre-filled portfolio, or create an account.
2. Marketplace, open a fattening lot, buy with balance, test card or simulated crypto transfer.
3. Portfolio, sell part of a position on the marketplace, then advance the time machine.
4. **Enter as farmer**, list an asset with sample data, then approve it on the verification desk and see it go live.
