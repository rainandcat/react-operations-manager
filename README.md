# React Operations Manager

**Operations Platform · Customer Operations & Reviews**

Filter customer records, inspect activity and return to the same result page. Sign in as a reviewer to decide a case and see the pending count refresh.

查詢客戶、核對活動、回到原篩選頁，並以審核員身分處理案件，查看待審數更新。

[Open demo](https://react-operations-manager.vercel.app/login) · [Client](https://github.com/rainandcat/react-operations-client) · [Backend](https://github.com/rainandcat/operations-backend)

| Role · 角色 | Public demo account     | Passcode  | Try it · 操作                                       |
| ----------- | ----------------------- | --------- | --------------------------------------------------- |
| Reviewer    | `reviewer@demo.invalid` | `demo123` | Preview and confirm a decision · 預覽並確認審核決策 |
| Operator    | `operator@demo.invalid` | `demo123` | Browse customers and activity · 查詢客戶與活動      |

`React` `TypeScript` `TanStack Query` `Zustand` `Playwright` · [CI workflow](.github/workflows/check.yml)

![Manager desktop dashboard with fictional customer, activity and pending-review counts](docs/screenshots/desktop.png)

Open **Pending reviews** from Overview, choose **Approve R-1001**, then confirm and return to Overview to see the mock pending count decrease. The public demo uses fictional records and resets its decisions on reload.

從總覽開啟待審清單、確認核准 R-1001，再回到總覽查看待審數。公開站使用虛構資料，重新載入會重設審核結果。

<details>
<summary>Mobile dashboard · 手機版總覽</summary>

<img src="docs/screenshots/mobile.png" width="390" alt="Manager dashboard with fictional summary cards on a mobile viewport" />

</details>

## Operations Platform

| Application                                                       | Role · 角色                                       | Explore · 入口                                                                          |
| ----------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [Client](https://github.com/rainandcat/react-operations-client)   | Market dashboard and member portal · 行情與會員站 | [Fixed data](https://react-operations-client.vercel.app/?mode=demo)                     |
| [Manager](https://github.com/rainandcat/react-operations-manager) | Customer operations and reviews · 客戶查詢與審核  | [Demo login](https://react-operations-manager.vercel.app/login)                         |
| [Backend](https://github.com/rainandcat/operations-backend)       | Review API and Worker · 審核 API 與背景服務       | [API reference](https://github.com/rainandcat/operations-backend/blob/main/docs/api.md) |

| Mode · 模式             | Data source · 資料來源                                                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Live market · 即時行情  | Client home reads public Binance REST and WebSocket feeds. Availability depends on connectivity. · 瀏覽器直連公開行情，受網路可用性影響。                         |
| Fixed market · 固定行情 | Client `/?mode=demo` uses bundled fixtures. · 明確選用內建資料。                                                                                                  |
| Standalone · 公開展示   | Each React demo uses its own fictional accounts and records. · 兩站各自模擬帳戶與業務資料。                                                                       |
| Integrated · 本機整合   | Run both React apps from `main` with `VITE_OPERATIONS_API=true`, local ASP.NET Core, SQL Server and the Worker. · 兩站透過本機 API 共用資料，行情模式可獨立切換。 |

[Client integration branch](https://github.com/rainandcat/react-operations-client/tree/integration/operations-http) · [Manager integration branch](https://github.com/rainandcat/react-operations-manager/tree/integration/operations-http) · [Backend HTTPS, proxy and walkthrough](https://github.com/rainandcat/operations-backend#%E9%80%A3%E6%8E%A5%E5%85%A9%E5%80%8B-react-%E7%B6%B2%E7%AB%99)

```mermaid
flowchart LR
    C["Client · Member"] -->|Public REST / WebSocket in live mode| B["Binance"]
    subgraph Local["Local integration"]
        API["ASP.NET Core API"] -->|Decision + notification + Outbox event| DB[("SQL Server")]
        W["Worker"] -->|Claim events and update pending count| DB
    end
    C -->|Member APIs| API
    M["Manager · Reviewer"] -->|Staff APIs| API
```

Local integration only. The API commits the member notification with the decision. The Worker updates the dashboard's pending review count later.

上圖為本機整合。API 在決策交易中寫入會員通知，Worker 稍後更新儀表板的待審數。

## Two-minute walkthrough · 兩分鐘操作

1. Sign in as Reviewer. In **Customers**, set a status filter and sort order, open a customer and follow the link back. Compare the URL and list before and after.
2. In **Reviews**, preview a decision for R-1001 and cancel. Turn on **Simulate decision failure**, submit, then turn the flag off and retry. Return to Overview to check the pending count.
3. Use a separate browser session and sign in as Operator. Browse **Customers** and **Activity**, then open `/reviews` directly to see the reviewer access requirement.

## Engineering decisions · 工程設計

```mermaid
flowchart LR
  URL[Router and URL filters] --> UI[Feature pages]
  UI --> Query[TanStack Query]
  Query --> API[Typed local mock services]
  Store[Zustand session] --> UI
```

| State · 狀態                      | Owner and trade-off · 歸屬與取捨                                                                                                                                                                                                                      | Evidence · 驗證入口                                                                                                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search, filters, sort and page    | The URL represents the active list query. Out-of-range pages are corrected with other filters preserved.                                                                                                                                              | [Customer query hook](src/features/customers/useCustomers.ts) · [Filter return and page correction](e2e/workflows.spec.ts#L10)                                              |
| Return from a detail              | Router history state carries the originating list query. A direct customer or activity detail link returns to the corresponding default list.                                                                                                         | [Customer detail](src/features/customers/CustomerDetailPage.tsx) · [Activity detail](src/features/activities/ActivityDetailPage.tsx)                                        |
| Requested data and review refresh | TanStack Query owns the cache. Mock reads respect `AbortSignal` and retry temporary service errors. A successful decision invalidates reviews and the dashboard. A conflict response also invalidates both queries so the UI can reload current data. | [Read retry policy](src/services/queryRetry.ts) · [Review hooks](src/features/reviews/useReviews.ts) · [Failure and refresh journey](e2e/workflows.spec.ts#L31)             |
| Session and confirmation          | Zustand restores session storage on reload. The review page holds its confirmation selection locally and Cancel clears it without submitting.                                                                                                         | [Session store](src/features/auth/sessionStore.ts) · [Operator route check](src/router/ProtectedRoute.test.tsx) · [Confirmation flow](src/features/reviews/ReviewsPage.tsx) |

The standalone mock rejects decisions against already-decided cases during the current app session. [Product spec](docs/PRODUCT_SPEC.md) covers list states and role behavior.

## Languages

English is the default; Traditional Chinese (`zh-TW`) and Simplified Chinese (`zh-CN`) are available on the login page and in the workspace header. The selection is saved locally without browser-language detection. Switching preserves the session, URL filters and review state. Navigation, forms, fictional record descriptions, errors and review feedback are translated. Arabic is exclusive to Client.

Source dictionaries and documented English fallback exceptions live under `src/i18n/messages/`. `scripts/build-locales.mjs` validates keys and interpolation and merges fallback text into complete dictionaries under `src/i18n/locales/`. Dynamic imports download only the chosen language; no additional English bundle is needed for fallback text. A failed switch preserves the current language and preference. Run `npm run test:i18n` to validate and regenerate dictionaries.

## Run locally

Use Node.js 22.14 or newer in the Node 22 line.

```bash
npm ci
npm run dev
```

Open the Vite URL and use one of the public demo accounts above. The **Simulate service error** control shows how list and detail views recover from mock read failures. Unexpected route or rendering errors show a recovery screen.

### Local API mode · 本機 HTTP 整合

Both React apps now support the HTTP adapter on `main`. After `npm ci`, start the Operations API, SQL Server and Worker. Set `VITE_OPERATIONS_API=true` for both apps, configure a trusted localhost PFX via `OPERATIONS_DEV_TLS_PFX` and `OPERATIONS_DEV_TLS_PASSWORD`, then run `npm run dev` in each app. Vite proxies `/api` to `http://127.0.0.1:5080` by default. See the [backend HTTPS and proxy setup](https://github.com/rainandcat/operations-backend#%E9%80%A3%E6%8E%A5%E5%85%A9%E5%80%8B-react-%E7%B6%B2%E7%AB%99) for the certificate and proxy details.

Use the backend seed accounts in HTTP mode. A committed review decision persists across reloads and creates a notification for the affected member. Leave the flag unset for the standalone mock demo.

兩站的 `main` 都支援本機 HTTP 模式。請使用後端種子帳號。審核決策重新整理後仍保留，受影響的會員會收到通知。

## Verify locally

```bash
npx playwright install chromium
npm run verify
```

Historical local verification documented on 2026-10-12: 39 Vitest tests and 10 Chromium E2E cases passed.
On 2026-12-15, `npm run verify` on `a12e050` passed 45 Vitest tests and 14 Chromium cases. The browser cases include query history, translated review actions and single-language chunk loading.
Type checking, lint, formatting and production build are also checked.

The script builds the production bundle; Playwright setup starts and closes an in-process preview server on port 4173.
Seven journeys run at desktop (1440 × 1000) and mobile (390 × 844) sizes.
Each test gets a fresh browser context. Vitest only collects tests under `src/`.
Failure traces and the HTML report stay in ignored `test-results/` and `playwright-report/` directories.
The GitHub workflow runs unit/component checks and Chromium journeys; remote CI status must be checked after pushing.

The review confirmation journey writes `overview.png` for each viewport. Review their contents before replacing the gallery images.

## Standalone limits

Standalone role checks run in the browser. The public sites use separate mock data, and review decisions reset on full reload.
The app is deployed on Vercel. Token refresh and performance benchmarks remain outside the demo scope.
Mobile verification uses a Chromium viewport, not a physical device or Safari.
Static hosting must rewrite application routes to `index.html` so direct links and refreshes work.
The local preview is available with `npm run build` followed by `npm run preview`.

Use fictional accounts and records in the demo.
