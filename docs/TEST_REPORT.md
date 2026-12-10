# Test report

Generated 2026-12-10T16:30:13.706Z with `npm run test:report`.

## Backend (Express + PostgreSQL, Vitest + Supertest)

Result: **PASSED**

```text
RUN  v5.1.2 ./backend
      Coverage enabled with v8




 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > requires authentication 117ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > creates a confirmed booking and returns it with 201 82ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > stores the booking against the user and event 59ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > decreases the seats available by the number of tickets 57ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > allows booking every remaining seat 55ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > keeps the price paid even if the ticket price changes later 58ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a zero ticket count with 400 and leaves seats unchanged 39ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a negative ticket count with 400 and leaves seats unchanged 32ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a fractional ticket count with 400 and leaves seats unchanged 28ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a string ticket count with 400 and leaves seats unchanged 64ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a missing ticket count with 400 and leaves seats unchanged 44ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a null ticket count with 400 and leaves seats unchanged 39ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects more tickets than seats available with 409 and leaves seats unchanged 37ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > uses a singular message when only one seat is left 39ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects booking a sold-out event with 409 38ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > rejects booking an event that has already started with 409 35ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > returns 404 for an unknown event 68ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > never oversells when many users book the last seats at the same time 165ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > rejects requests without a token with 401 100ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > rejects an invalid token with 401 19ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > rejects a token whose user no longer exists with 401 62ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > forbids regular users with 403 41ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > creates the event and returns it with 201 52ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects a duplicate event code (case-insensitive) with 409 97ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects an event dated in the past with 400 27ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when code is missing 35ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when code has invalid characters 43ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when name is blank 47ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when venue is missing 36ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when category is unknown 30ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when startsAt is not a date 38ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when ticketPrice is negative 38ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when ticketPrice has more than 2 decimals 36ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when ticketPrice is a string 32ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when seatsAvailable is negative 31ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when seatsAvailable is fractional 31ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > forbids regular users with 403 and leaves the event unchanged 166ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > updates only the fields that are sent 59ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > allows an event to keep its own code 49ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects changing the code to another event's code with 409 54ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > returns 404 for an unknown event 42ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the body is empty 35ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the date is in the past 37ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the price is negative 45ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the category is unknown 37ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the name is blank 40ms
 ✓ tests/events.manage.test.js > DELETE /api/events/:id > forbids regular users with 403 38ms
 ✓ tests/events.manage.test.js > DELETE /api/events/:id > deletes the event and returns 204 52ms
 ✓ tests/events.manage.test.js > DELETE /api/events/:id > returns 404 for an unknown event 36ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > requires authentication 106ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > lets the owner cancel: marks it cancelled and returns the tickets to the event 124ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > forbids cancelling another user's booking with 403 73ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > forbids even an admin from cancelling a booking they did not make 75ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > rejects cancelling after the event has started with 409 46ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > rejects cancelling the same booking twice with 409 99ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > returns the seats only once when two cancel requests race 90ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 36ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > returns 400 for a non-numeric booking id 37ms
 ✓ tests/auth.test.js > POST /api/auth/register > creates a user and returns a token plus the public profile 145ms
 ✓ tests/auth.test.js > POST /api/auth/register > stores the password hashed, never in plain text 60ms
 ✓ tests/auth.test.js > POST /api/auth/register > normalises the email to lowercase and trims whitespace 37ms
 ✓ tests/auth.test.js > POST /api/auth/register > always creates regular users, even if the client asks for ADMIN 38ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects an email that is already registered with 409 34ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when name is missing 17ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when name is blank 25ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when email is invalid 28ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when password is shorter than 8 characters 33ms
 ✓ tests/auth.test.js > POST /api/auth/login > returns a token and the profile for valid credentials 64ms
 ✓ tests/auth.test.js > POST /api/auth/login > accepts the email in any letter case 72ms
 ✓ tests/auth.test.js > POST /api/auth/login > rejects a wrong password with 401 70ms
 ✓ tests/auth.test.js > POST /api/auth/login > rejects an unknown email with the same 401 message (no user enumeration) 65ms
 ✓ tests/auth.test.js > POST /api/auth/login > rejects a request missing the password with 400 46ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > forbids regular users with 403 182ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > adds seats and returns the updated event 53ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > re-opens a sold-out event for booking 83ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a zero seat count with 400 46ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a negative seat count with 400 45ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a fractional seat count with 400 44ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a missing seat count with 400 38ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > returns 404 for an unknown event 71ms
 ✓ tests/events.read.test.js > GET /api/events > requires authentication 118ms
 ✓ tests/events.read.test.js > GET /api/events > lists only upcoming events, soonest first 49ms
 ✓ tests/events.read.test.js > GET /api/events > includes sold-out upcoming events so users can see them 29ms
 ✓ tests/events.read.test.js > GET /api/events > returns prices as numbers and dates as ISO strings 32ms
 ✓ tests/events.read.test.js > GET /api/events > returns an empty list when nothing is scheduled 29ms
 ✓ tests/events.read.test.js > GET /api/events/:id > returns a single event 36ms
 ✓ tests/events.read.test.js > GET /api/events/:id > returns 404 for an unknown event 22ms
 ✓ tests/events.read.test.js > GET /api/events/:id > returns 400 for a non-numeric id 28ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > requires authentication 125ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > returns only the logged-in user's bookings, newest first, with event details 67ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > includes cancelled bookings 39ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > flags which bookings can still be cancelled 52ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > returns an empty list when the user has no bookings 34ms
 ✓ tests/events.search.test.js > GET /api/events/search > requires authentication 35ms
 ✓ tests/events.search.test.js > GET /api/events/search > returns every upcoming event, soonest first, when no filter is given 19ms
 ✓ tests/events.search.test.js > GET /api/events/search > matches part of the name, ignoring case, and skips past events 9ms
 ✓ tests/events.search.test.js > GET /api/events/search > matches part of the venue, ignoring case 8ms
 ✓ tests/events.search.test.js > GET /api/events/search > filters by category 9ms
 ✓ tests/events.search.test.js > GET /api/events/search > filters by a date range (inclusive) 9ms
 ✓ tests/events.search.test.js > GET /api/events/search > treats a date-only dateTo as the end of that day (UTC) 7ms
 ✓ tests/events.search.test.js > GET /api/events/search > filters by a price range (inclusive) 8ms
 ✓ tests/events.search.test.js > GET /api/events/search > combines several filters 7ms
 ✓ tests/events.search.test.js > GET /api/events/search > returns an empty list when nothing matches 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when category is unknown 7ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when minPrice is not a number 5ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when minPrice is greater than maxPrice 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when dateFrom is not a date 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when dateFrom is after dateTo 6ms
 ✓ tests/health.test.js > API basics > reports healthy on GET /api/health 39ms
 ✓ tests/health.test.js > API basics > returns a JSON 404 for unknown routes 6ms
 ✓ tests/health.test.js > API basics > rejects malformed JSON bodies with 400 18ms
 ✓ tests/unit/config.test.js > assertProductionConfig > refuses to start in production with the default JWT secret 5ms
 ✓ tests/unit/config.test.js > assertProductionConfig > accepts production when a real secret is configured 1ms
 ✓ tests/unit/errorHandler.test.js > errorHandler > maps domain errors to their status code and message 4ms
 ✓ tests/unit/errorHandler.test.js > errorHandler > includes validation details when present 0ms
 ✓ tests/unit/errorHandler.test.js > errorHandler > hides unexpected errors behind a generic 500 1ms

 Test Files  12 passed (12)
      Tests  116 passed (116)
   Start at  22:00:15
   Duration  17.13s (tests 50%, import 46%, worker 3%, transform 1%)

    Isolate  12 workers spawned · ~180ms startup each (spawn + environment, per file)
             at least ~1.98s faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.37 |    93.26 |     100 |   98.58 |                   
 src               |     100 |    91.66 |     100 |     100 |                   
  config.js        |     100 |     87.5 |     100 |     100 | 8,14              
 src/middleware    |     100 |    95.45 |     100 |     100 |                   
  validate.js      |     100 |    83.33 |     100 |     100 | 23                
 src/modules/auth  |   89.28 |       75 |     100 |      92 |                   
  auth.service.js  |   81.25 |       75 |     100 |   84.61 | 24-25             
 ...modules/events |   98.83 |    92.59 |     100 |   98.59 |                   
  ...ts.schemas.js |     100 |    93.75 |     100 |     100 | 80                
  ...ts.service.js |   97.22 |     90.9 |     100 |   95.83 | 19                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.37% ( 242/246 )
Branches     : 93.26% ( 97/104 )
Functions    : 100% ( 87/87 )
Lines        : 98.58% ( 209/212 )
================================================================================
```

## Frontend (React, Vitest + Testing Library)

Result: **PASSED**

```text
RUN  v5.1.2 ./frontend
      Coverage enabled with v8

 ✓ src/api/client.test.js > apiRequest > calls the configured API URL and returns the parsed JSON 19ms
 ✓ src/api/client.test.js > apiRequest > sends a JSON body with the right content type 9ms
 ✓ src/api/client.test.js > apiRequest > attaches the bearer token when the user is logged in 2ms
 ✓ src/api/client.test.js > apiRequest > adds query parameters, skipping empty values 1ms
 ✓ src/api/client.test.js > apiRequest > returns null for 204 No Content 4ms
 ✓ src/api/client.test.js > apiRequest > throws an ApiError carrying the status, message and field details 8ms
 ✓ src/api/client.test.js > apiRequest > uses a generic message when the error body is not JSON 3ms
 ✓ src/api/client.test.js > apiRequest > reports a friendly error when the server cannot be reached 1ms
 ✓ src/api/client.test.js > apiRequest > calls the unauthorised handler when a logged-in request gets 401 4ms
 ✓ src/api/client.test.js > apiRequest > does not treat a failed login (401 without a session) as an expired session 2ms
 ✓ src/api/client.test.js > jsonResponse helper > builds an empty body for 204 1ms
 ✓ src/App.test.jsx > App > renders the StagePass brand 235ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > lists the user's bookings with event, tickets, total, booking date and status 607ms
 ✓ src/pages/auth.test.jsx > route guards > sends logged-out visitors to the login page 608ms
 ✓ src/pages/auth.test.jsx > route guards > sends logged-in users away from the login page 251ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > offers Cancel only on bookings that can still be cancelled 294ms
 ✓ src/pages/auth.test.jsx > route guards > keeps regular users out of the admin area 137ms
 ✓ src/pages/auth.test.jsx > route guards > shows a not-found page for unknown URLs 58ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows a loading state, then a card for every upcoming event 987ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > shows the event, starts at one ticket and moves focus into the dialog 1225ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage overview > summarises the catalogue and lists every upcoming event 1326ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > flags events with 10 or fewer seats as "Few left" 214ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > asks for confirmation and does nothing when the user keeps the booking 389ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage overview > invites the admin to create the first event when there are none 114ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > disables booking for sold-out events 195ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > disables booking once an event has started 194ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > cancels after confirmation, confirms with a toast and refreshes the list 471ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > says so when no events are scheduled 102ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows the API error if events cannot be loaded 114ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > logs the user out when their session has expired 159ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > explains inside the dialog when the cancellation is refused 358ms
 ✓ src/pages/auth.test.jsx > LoginPage > logs in, saves the session and opens the events page 1075ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > lets the user choose between 1 and the seats available, updating the total 997ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows an empty state that leads back to the events 271ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows an error if bookings cannot be loaded 71ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > clamps a typed quantity to the seats available 607ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > searches by name as the user types 930ms
 ✓ src/pages/auth.test.jsx > LoginPage > returns to the page the user originally asked for 938ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > applies filters found in the URL, so filtered views can be shared 210ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > books the tickets, closes, confirms with a toast and refreshes the events 558ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > sends the date range as whole local days 654ms
 ✓ src/pages/auth.test.jsx > LoginPage > shows the error from the API when the credentials are wrong 858ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > shows why a booking was rejected and keeps the dialog open 625ms
 ✓ src/pages/auth.test.jsx > LoginPage > links to the registration page 187ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > shows an empty state with a way to clear filters when nothing matches 441ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > shows validation errors from the search API 105ms
 ✓ src/pages/AdminPage.test.jsx > creating an event > posts the new event, closes the form, confirms and refreshes 3068ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > closes with Escape or the Cancel button without booking 622ms
 ✓ src/api/events.test.js > toSearchQuery > trims text, keeps set filters and drops empty ones 6ms
 ✓ src/api/events.test.js > toSearchQuery > turns a date range into the start and end of those days in the user's timezone 1ms
 ✓ src/api/events.test.js > hasActiveFilters > is false when every filter is blank 1ms
 ✓ src/api/events.test.js > hasActiveFilters > is true when any filter has a value 0ms
 ✓ src/api/events.test.js > event endpoints > searches with the converted query string 7ms
 ✓ src/api/events.test.js > event endpoints > books tickets with the requested quantity 1ms
 ✓ src/api/events.test.js > event endpoints > adds seats to an event 1ms
 ✓ src/pages/auth.test.jsx > RegisterPage > creates the account and logs the user straight in 1065ms
 ✓ src/utils/format.test.js > formatPrice > formats 799 as ₹799 4ms
 ✓ src/utils/format.test.js > formatPrice > formats 1500 as ₹1,500 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 150000 as ₹1,50,000 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 49.99 as ₹49.99 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 1500.5 as ₹1,500.50 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 0 as ₹0 0ms
 ✓ src/utils/format.test.js > formatEventDate > shows weekday, day, month and time for dates this year 0ms
 ✓ src/utils/format.test.js > formatEventDate > adds the year when the event is in a different year 0ms
 ✓ src/utils/format.test.js > formatBookedDate > formats as DD Mon YYYY 0ms
 ✓ src/utils/format.test.js > datetime-local conversion > turns an ISO date into a local datetime-local input value 1ms
 ✓ src/utils/format.test.js > datetime-local conversion > turns a datetime-local value back into an ISO string 1ms
 ✓ src/utils/format.test.js > datetime-local conversion > returns an empty value for missing input 0ms
 ✓ src/utils/format.test.js > isEventStarted > is false for a future event 0ms
 ✓ src/utils/format.test.js > isEventStarted > is true once the start time is reached 0ms
 ✓ src/utils/format.test.js > pluralize > uses the singular for one and the plural otherwise 0ms
 ✓ src/pages/auth.test.jsx > RegisterPage > shows each validation error next to its field 905ms
 ✓ src/pages/AdminPage.test.jsx > creating an event > shows a duplicate event code under the code field 1869ms
 ✓ src/utils/categories.test.js > categories > lists every category the API accepts, in display order 4ms
 ✓ src/utils/categories.test.js > categories > gives each category a human label 1ms
 ✓ src/utils/categories.test.js > categories > gives each category its own gradient strip and badge colours 0ms
 ✓ src/utils/categories.test.js > categories > falls back to the "other" style for unknown categories 0ms
 ✓ src/pages/auth.test.jsx > RegisterPage > shows a conflict (email taken) under the email field 879ms
 ✓ src/pages/auth.test.jsx > Navbar > shows the user's name and role, without an Admin link for regular users 37ms
 ✓ src/pages/auth.test.jsx > Navbar > shows the Admin link to admins 46ms
 ✓ src/pages/auth.test.jsx > Navbar > logs out: clears the session and returns to the login page 100ms
 ✓ src/pages/AdminPage.test.jsx > creating an event > shows validation errors next to the matching fields 1602ms
 ✓ src/pages/AdminPage.test.jsx > editing an event > pre-fills the form and sends only the fields that changed 538ms
 ✓ src/pages/AdminPage.test.jsx > editing an event > just closes when nothing was changed 236ms
 ✓ src/pages/AdminPage.test.jsx > deleting an event > asks first, then deletes and confirms 226ms
 ✓ src/pages/AdminPage.test.jsx > deleting an event > keeps the event when the admin changes their mind 259ms
 ✓ src/pages/AdminPage.test.jsx > adding seats > adds the typed number of seats to that event 236ms
 ✓ src/pages/AdminPage.test.jsx > adding seats > reports a failure as an error notification 204ms

 Test Files  10 passed (10)
      Tests  88 passed (88)
   Start at  22:00:34
   Duration  17.92s (environment 47%, tests 31%, setup 12%, import 8%, transform 1%, worker 1%)

Environment  jsdom was created 10 times · 44.13s total, 47% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.42 |    88.21 |   96.09 |   97.41 |                   
 src/api           |     100 |     92.3 |     100 |     100 |                   
  client.js        |     100 |    92.85 |     100 |     100 | 3,33              
  events.js        |     100 |     90.9 |     100 |     100 | 14                
 src/components    |   88.46 |    81.81 |      75 |   95.45 |                   
  Navbar.jsx       |   72.72 |       70 |   57.14 |   88.88 | 79                
  RouteGuards.jsx  |     100 |       90 |     100 |     100 | 28                
 ...mponents/admin |     100 |    84.09 |     100 |     100 |                   
  ...FormModal.jsx |     100 |    82.92 |     100 |     100 | 26-38,109         
 ...nents/bookings |     100 |     90.9 |     100 |     100 |                   
  BookingCard.jsx  |     100 |     90.9 |     100 |     100 | 21                
 ...ponents/events |   94.11 |    94.11 |   86.66 |   96.66 |                   
  EventFilters.jsx |      75 |       50 |   66.66 |   83.33 | 26                
 src/components/ui |    90.9 |    87.67 |   96.29 |   92.95 |                   
  Button.jsx       |     100 |     90.9 |     100 |     100 | 37                
  Modal.jsx        |   86.11 |    76.92 |     100 |   87.87 | 15-16,18-19       
  ...tyStepper.jsx |   89.47 |       75 |    87.5 |   93.75 | 38                
 src/context       |   93.75 |    72.72 |   94.44 |    97.5 |                   
  AuthContext.jsx  |      96 |       75 |     100 |     100 | 52                
  ToastContext.jsx |    91.3 |    71.42 |      90 |   94.11 | 46                
 src/lib           |      50 |    28.57 |      50 |      50 |                   
  queryClient.js   |      50 |    28.57 |      50 |      50 | 5-6               
 src/pages         |     100 |    96.55 |     100 |     100 |                   
  AdminPage.jsx    |     100 |    94.44 |     100 |     100 | 72                
  RegisterPage.jsx |     100 |       80 |     100 |     100 | 35                
 src/utils         |   97.67 |     92.3 |     100 |   97.29 |                   
  categories.js    |     100 |       75 |     100 |     100 | 52                
  errors.js        |     100 |    83.33 |     100 |     100 | 8                 
  session.js       |   85.71 |      100 |     100 |   85.71 | 9                 
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 96.42% ( 486/504 )
Branches     : 88.21% ( 277/314 )
Functions    : 96.09% ( 197/205 )
Lines        : 97.41% ( 415/426 )
================================================================================
```
