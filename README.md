# SwiftParcel — Set A (ITUE301 AWDF)

A React/Vite, Express and MongoDB courier booking and tracking system.

## 1. Run on Windows (VS Code PowerShell)

Install Node.js (20.19+ or 22.12+ recommended), MongoDB Community Server and Compass, or use an Atlas database with an allowed IP and database user. Start the local MongoDB service if using local MongoDB. In VS Code open this project folder.

Terminal 1:
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Edit backend/.env: replace JWT_SECRET with a private random secret. Set MONGO_URI to your own MongoDB URI. For local MongoDB use mongodb://127.0.0.1:27017/swiftparcel.
```powershell
npm run seed
npm start
```
Expected: 3 hubs seeded, then SwiftParcel API running.

Terminal 2 (new terminal from project root):
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open the localhost URL printed by Vite. Register a customer using the UI, log in, book a 2 kg express parcel (₹135), open My Parcels, filter and cancel. Book another parcel for agent tests.

## 2. Agent account

Register a second user (agent@example.com) via the app. Open Compass, connect to your database, open swiftparcel > Customer, find this email, edit role from customer to agent. Save. Or run in mongosh:
```javascript
use swiftparcel
db.Customer.updateOne({email:"agent@example.com"},{$set:{role:"agent"}})
```
Log out and log back in to get a new agent JWT. The agent panel permits sequential parcel status updates. Registration never accepts a client-selected role.

## 3. API tests (Postman)

Base: http://localhost:5000/api/v1
For JSON requests set Content-Type: application/json.
For protected endpoints choose Authorization > Bearer Token and paste the token from the appropriate login. Do not include quotes.

| Method | Path | Test | Expected |
|---|---|---|---|
| POST | /auth/register | name, email, password, phone | 201 |
| POST | /auth/login | email, password | 200 token |
| GET | /hubs | public | 200 with IDs and X-Cache |
| PATCH | /hubs/:id | agent token, existing hub ID | 200, toggled |
| POST | /parcels | customer token, JSON below | 201 |
| GET | /parcels/my | customer token | 200 array |
| PATCH | /parcels/:id/cancel | customer owner token, booked parcel trackingId or _id | 200 |
| PATCH | /parcels/:id/status | agent token, JSON below | 200 |

Register body:
```json
{"name":"Demo Customer","email":"customer@example.com","password":"DemoPass123","phone":"9876543210"}
```
Login body:
```json
{"email":"customer@example.com","password":"DemoPass123"}
```
Booking body (replace HUB_ID with an operational hub _id from GET /hubs):
```json
{"originHubId":"HUB_ID","destinationCity":"Surat","weightKg":2,"serviceType":"express"}
```
Status body:
```json
{"status":"in-transit"}
```
Then send out-for-delivery and delivered in that order. Test a skipped move (booked directly to delivered) to get 400. Test weightKg 31 to get 400, or register same email twice for database duplicate-key 409. No token gives 401. Customer calling agent endpoints gives 403. Another customer cancelling your parcel gives 403. Booking with a closed hub gives 400.

## 4. Richardson Maturity Model
Level 2: separate resource URIs and meaningful HTTP methods/status codes.
It does not reach Level 3 because responses do not contain hypermedia controls (HATEOAS).

## 5. Lazy loading measurements (Task 2)

In frontend/src/main.jsx, temporarily replace:
```js
const AgentPanel=lazy(()=>import('./pages/AgentPanel'));
```
with:
```js
import AgentPanel from './pages/AgentPanel';
```
Run npm run build from frontend. Record main index-*.js size from terminal (raw kB, not gzip). Restore original lazy declaration, run npm run build again, record the size and screenshot the separate AgentPanel-*.js file. Keep the lazy version for final submission.

| Build | Main JS raw size (kB) |
|---|---:|
| Before lazy loading (static `AgentPanel` import) | 172.05 |
| After lazy loading (`React.lazy`) | 172.36 |

Measured with Vite 6.4.6 using `npm run build` in `frontend`. The lazy build also emits a separate `AgentPanel-*.js` chunk (1.01 kB raw, 0.54 kB gzip); retain the terminal output as the required build screenshot.

Run npm run preview with the lazy build. Open preview URL; log in as agent, then navigate to / using SwiftParcel brand link. Open DevTools > Network > Disable cache > Slow 3G; reload / (agent remains logged in via sessionStorage). Clear Network entries if needed, confirm no AgentPanel chunk on initial load. Click Agent Panel in NavBar, observe AgentPanel-*.js downloaded, screenshot. Compare measured sizes, not invented numbers.

## 6. Cache measurement (Task 5)

Restart backend to empty the cache. In Postman send GET /hubs once (MISS) then again immediately (HIT). Record each response time shown in Postman, not server logs. Repeat two more times, waiting 61 seconds or using agent PATCH /hubs/:id to invalidate before each MISS. If toggling a hub, use a test hub and restore original state.

| Trial | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 8.24 | 4.68 |
| 2 | 4.30 | 1.69 |
| 3 | 5.83 | 3.31 |
| Average | 6.12 | 3.23 |

Interpretation: Cache HIT responses average 3.23 ms versus 6.12 ms for MISS (~47% faster) because `node-cache` serves the serialized hub list directly from memory without querying MongoDB.

## 7. Async notification evidence

Book a parcel in Postman or UI. Screenshot backend terminal showing [POST] [/api/v1/parcels] [201] [N ms] before [NOTIFY] done. The listener waits asynchronously for two seconds; no SMS is actually sent. Do not invent log timestamps or times.

## 8. Scaling analysis

Each of three backend instances has a different node-cache; invalidating a key on one does not invalidate the others.
Use shared Redis with TTL and centralized invalidation.
The EventEmitter is in-process, so events are not shared or durable if a process crashes.
Use a durable message broker/queue such as RabbitMQ or Redis-backed BullMQ and separate workers.
Shared infrastructure and stateless API instances allow a load balancer to route requests to any instance.

## 9. Report screenshots

Create [RollNo]_SetA_Report.pdf in Word/WPS and insert actual screenshots:
1. My Parcels cards, coloured status and status filter.
2. Postman booking with 201 and response.
3. Postman duplicate email 409 or validation 400.
4. Vite build output and separate AgentPanel chunk in DevTools Network under Slow 3G.
5. Postman X-Cache MISS and HIT.
6. Backend console containing POST response before NOTIFY done.
7. Compass/Atlas Parcel collection with saved parcel document.
Include measured bundle and cache tables if useful. Replace all MEASURE placeholders in README before submitting.

## 10. GitHub

Create a public empty repository named itue301-exam-ROLLNO-A (replace ROLLNO and A with your actual roll number and batch). From project root:
```bash
git init
git add .
git status
git commit -m "Implement SwiftParcel Set A"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/itue301-exam-ROLLNO-A.git
git push -u origin main
git rev-parse HEAD
```
Verify real .env files and node_modules are excluded by .gitignore. Submit public repo URL, final commit SHA and report PDF in faculty Google Form.

## Viva notes

- AuthContext stores login info in sessionStorage and React state; useContext reads it.
- ProtectedRoute redirects unauthorized users; backend independently checks role using middleware.
- ParcelCard is presentational: six props and onCancel callback.
- useEffect fetches parcels after mount; loading/error are independent states; filter uses Array.filter without refetch.
- Charge is derived during render and independently calculated server-side.
- React.lazy dynamic import creates a separate build chunk; Suspense displays a fallback.
- Express middleware order: logger, CORS, JSON parser, router, 404, error handler.
- bcrypt hashes passwords (not encryption). JWT is signed and expires in one hour.
- Mongoose validates fields, unique indexes prevent duplicates, populate joins the hub reference.
- Compound index supports customer filtering and descending date sorting.
- Conditional database updates prevent concurrent cancel/status operations overwriting one another.
- node-cache is in memory; TTL expires after 60 seconds; mutation deletes cached key.
- EventEmitter dispatches synchronously but its async listener yields at await, so HTTP does not wait for the timer.
