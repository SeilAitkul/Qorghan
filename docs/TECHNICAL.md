# Қорған — banking and fraud-warning demo

Open **Qorghan.html** after extracting the ZIP. The standalone file embeds scripts, styles, synthetic directory and fitted model; no installation or Internet is required. Kazakh/Russian instructions are in BASTAU.md.

## Expanded banking home

The home now starts with original illustrated story cards. Each opens a multi-slide reader with navigation to the corresponding product. Main card and deposit tiles, analytics, AI chat, credit products and dated official FX data are directly accessible.

- Deposits: open, top up, withdraw, close; all internal movements preserve total owned funds. Example 12% annual interest is a forecast only, not accrued cash.
- Cash loans, mortgage and auto loans: calculators, example terms, consent, income-based demo eligibility, applications, explicit disbursement, schedules, installments and full repayment. These are not actual bank offers or credit decisions. The first down payment is an input to the calculation and is not debited.
- Analytics: real local transfer totals, seven-day bars, current savings/debt and loan flows. Empty histories remain empty.
- Receipts: completed-transfer-only documents with timestamp of the actual send event, sender/recipient, amount, zero fee, original card suffix, reference and explicit demo label. Standalone HTML download plus browser Print/Save as PDF.
- FX: official NBRK snapshot on 2026-11-26 (USD 458.57, EUR 501.54, RUB 5.57, CNY 68.70 KZT per unit), converter and refresh. Source: https://nationalbank.kz/en/exchangerates/ezhednevnye-oficialnye-rynochnye-kursy-valyut . The source date remains visible; this is not a bank buy/sell quote. File-mode refresh may be blocked by CORS; the localhost server proxies the official RSS and preserves failure visibility.

## Visible AI and chat

The local chat uses a supervised character-ngram centroid model trained on 107 labelled Kazakh/Russian examples across 12 intents. This is a **limited intent model, not a generative LLM**. It chooses factual responses populated from the current account, analytics, rates and transfer model explanation. Unknown/ambiguous topics ask for clarification. No invented account data, autonomous financial actions or fake live-model claims.

The antifraud logistic model still scores each transfer; confirmation screens offer an AI explanation without showing risk percentages. A recent actual demo deposit closure now contributes a feature in addition to recipient signals.

Optional free-form OpenAI Responses API integration is implemented server-side. It requires OPENAI_API_KEY and OPENAI_MODEL, and the user must enable online mode in chat. Credentials are never exposed to the client. Provider errors fall back to explicitly labelled local replies. Live provider calls were not tested without a supplied credential; the adapter has mocked tests. See ONLINE_AI.md.

## Client flow

### Warning, then contextual AI assistance

Every proposed transfer is evaluated by the fitted local logistic model before confirmation. The first Transfer click for amounts strictly above 100,000 KZT opens model analysis and three mandatory questions, even for repeat or explicitly saved recipients. Amounts at or below 100,000 KZT keep normal confirmation without mandatory questions when low risk. A small suspicious payment is still held. A large legitimate purchase is not automatically classified as fraud, but must complete the questionnaire. Presentation tools include four comparison scenarios: everyday transfer, car purchase, ordinary simulated call and suspicious coached call. A call-only flag does not increase the model score; this browser cannot detect or listen to actual phone calls.

All transfers are checked before money moves. Large transfers enter the contextual analysis-and-question screen immediately; smaller transfers use the dedicated pre-send review page. Historical pending large transfers must also complete the check before a final send button appears. Suspicious payments show a prominent warning with the actual contributing signals, an explicit "Money not sent" state, amount and recipient. There is no send button for a held transfer and no dismissible popup. Leaving or refreshing the page cannot send the payment; the review can be reopened from history. The safety conversation is pinned to that exact transfer, with its recipient and amount. Its analysis panel summarizes actual demo sender history, recipient incoming history, previous pair transfers and source availability. The model is rerun using available account and risk features when the check begins. Three structured questions ask about instructions, pressure and the recipient. Answers are persisted with the transfer and model reassessment events; denying pressure cannot remove existing recipient evidence. Confirmed safe-account, secrecy, coached urgency and guaranteed-profit situations apply explicit safety policy in addition to the model. These policies and question templates are not represented as generated LLM output.

The customer can also type a question in the same conversation. The trained local intent model provides scoped explanations; optional online LLM mode uses the existing server adapter with explicit opt-in. Neither local nor online chat can execute a payment, approve review or place a real bank call. Unrecognized local questions are explicitly limited; structured choices are used for risk updates. Actual online-provider calls still require credentials and have not been live-tested.

Support creates an idempotent **demo ticket** and puts the transfer into the presentation review queue, leaving balances untouched. The simulated analyst can inspect the customer's answers. Approval still requires a separate sender confirmation, with balance and card availability rechecked. A completed low-risk check can return to final confirmation without moving money. The ledger itself refuses any payment above 100,000 KZT until all three answers and a matching analysis snapshot are present. The snapshot binds the check to the transaction ID, sender, recipient, amount, route and source card; it cannot be reused for a different payment. Even analyst approval does not skip unanswered questions. New coercion evidence after approval returns the transfer to a hold. Chat context and questions remain tied to their original sender and transfer across page changes; switching accounts never displays another customer's conversation.

`dist/guidance.js` contains this state machine and safety policies; it is bundled in both the server and standalone builds. Automated tests cover warning-before-chat, both languages, pinned context, question ordering, ownership, suspicious denials, normal purchase convenience, demo support, model reassessment and no automatic debits. This demonstrates behaviour on synthetic scenarios, not a measured real-world false-positive rate.

Create an account with a name and unique username, or use username `demo`, public demo code `2026`. New accounts have 8,500,000 KZT test credit and **no card**. Open a card explicitly from Cards. Each issued card receives a unique 16-digit synthetic number displayed on its face; each account has an assigned synthetic phone number in Profile.

Transfers offer two methods: phone or card number. Exact normalized lookup displays the recipient's full name before confirmation. Formatting spaces, parentheses and hyphens are accepted; phone prefixes +7, 7, 8 and ten-digit local form are normalized. Unknown numbers, self transfers and unavailable recipient cards are rejected. Card transfers recheck the same destination card at final confirmation. Removed card numbers are never reissued.

Successful transfers debit and credit the two accounts in one saved wallet update. The sender and receiver see their own history. Transfers never automatically save contacts, including incoming transfers and repeat payments. The address book contains only explicitly saved people: use "Add to contacts" in the demo directory or on a completed receipt. Contacts can be removed from the Contacts page without deleting history or changing balances. Saving is per-account, idempotent, and never whitelists a recipient for risk checks. Existing history-derived contacts disappear from the address book; balances and records remain intact. Low-risk transfers have normal confirmation; suspicious ones show plain-language warnings, not risk scores. High-risk ones remain unsent pending the simulated review workflow. Approval alone never moves money.

## 100 synthetic recipients

The directory contains exactly 100 seeded recipient profiles, in addition to the main demo account and any user-created accounts. All identities are fictional. Test phones use a deliberately non-live `+7 (000)` pattern, and test cards begin with `0000`; these are not real bank/payment credentials. Directory search, ten-row pagination, phone/card transfer shortcuts and CSV export are available. `data/demo-clients.json` and `.csv` contain the initial dataset. CSV numeric columns should be imported as text to retain leading zeroes.

Existing local balances and history are retained by directory migration. Cardless accounts remain cardless. Old cards receive synthetic numbers when needed. The prior personal demo identities were replaced with fictional profiles.

## Development

Node.js 20+; no dependency installation:

```powershell
npm start
```

Open http://127.0.0.1:4173. Alternatively double-click Qorghan.html.

```powershell
npm run train
node scripts/train-chat.mjs
node scripts/dataset.mjs
node scripts/standalone.mjs
npm test
```

Sources: `dist/app.js` (screens and events), `style.css`, `people.js` (synthetic data/formatting), `bank.js` (card issuance), `wallet.js` (ledger, lookup and contacts), `engine.js` (model/policy), `products.js` (deposits/loans), `rates.js`, `chat-core.js` / `chat-model.js`, and `receipt.js`. Standalone HTML must be rebuilt after changes. The JSON/CSV dataset is an export of the same deterministic directory used by the application; live account changes are stored in browser storage.

## AI and boundaries

### Financial context and purchase intent

`dist/financial-context.js` reads the sender's actual demo products and product-event ledger. It separates loan application timestamps from recorded disbursement timestamps, includes approved/declined/active/closed loans without inventing issuance dates, reports current deposit balances, and retains the full account-scoped product timeline (opening, top-up, withdrawal, closure, loan receipt and repayments). The recent-funding window is 24 hours; future events and other customers' events are excluded. A recently approved but undisbursed loan contributes no funding.

The fitted transaction model is augmented by an explicit context policy, not a newly trained loan model. Recent borrowing or deposit withdrawal alone never causes a hard hold. Funding of at least `min(100000, max(100, transferAmount * 0.25))` in the past 24 hours combined with coaching or reported pressure requires review. The analysis explains that these events occurred close together; it does not claim to trace the exact origin of fungible money. Existing recipient evidence and previous holds cannot be cleared by claiming a purchase.

The transfer form asks for purpose: personal, car, home, goods/services or investment. Car/home purposes adapt the third question to ask about the property and seller's documents. Independent initiation, no pressure and a self-reported checked purchase yield a clearly labelled customer-reported purchase context. This is not bank verification of documents or certainty about intent. The same recent funding with phone instructions produces a hold in the tested scenario. Large legitimate car/home purchases can reach final confirmation after the mandatory questions without analyst review when other strong signals are absent.

The Analytics page shows the full loan/deposit timeline. The transfer's AI analysis shows a compact financial summary with expandable dates and events. Local chat can explain these actual account facts; opted-in online chat receives a minimal financial summary including dates and amounts, without account/card numbers or deposit names. No external banking or credit-bureau data is available. Financial state changes invalidate a completed large-transfer check; resuming an old chat refreshes its snapshot and requires answers again.

The local logistic-regression weights are fitted on 12,000 synthetic training rows, 3,000 validation rows and 4,000 separate synthetic test rows (seed 11262026). This models a synthetic generator, not independently validated real fraud behaviour. By default no LLM or remote AI service is called. Optional online chat is documented above. Bank, recipient and call signals are simulated. A large amount or new recipient alone is insufficient for a high-risk hold.

All authentication, accounts, cards, transactions and reviewer roles are local demonstrations. The public code 2026 is not secure authentication. There is no server/database service, actual bank integration or shared multi-device account access. Local storage is editable; tab synchronization is best-effort, not a transactional production ledger. Do not enter real payment credentials. Production requires authenticated backend accounts, transactional persistence, bank integrations and independent model validation.

Automated Node tests cover registration/manual card issuance, unique directory data, exact number lookup, both transfer methods, contact creation, recipient-card rechecks, balance safety, review transitions, simulated form handlers and both interface languages. Browser visual inspection was unavailable in this environment. No official BCC partnership or endorsement is claimed.
