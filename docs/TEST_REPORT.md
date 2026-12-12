# Test report

Generated 2026-12-12T19:02:25.486Z with `npm run test:report`.

## Backend (Express + PostgreSQL, Vitest + Supertest)

Result: **PASSED**

```text
RUN  v5.1.2 ./backend
      Coverage enabled with v8




 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > requires authentication 140ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > lets the owner cancel: marks it cancelled and returns the tickets to the event 102ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > forbids cancelling another user's booking with 403 64ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > forbids even an admin from cancelling a booking they did not make 51ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > rejects cancelling after the event has started with 409 37ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > rejects cancelling the same booking twice with 409 69ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > returns the seats only once when two cancel requests race 83ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 38ms
 ✓ tests/bookings.cancel.test.js > POST /api/bookings/:id/cancel > returns 400 for a non-numeric booking id 24ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > requires authentication 145ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > updates the caller's name, email and phone and returns the public profile 86ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > saves and removes a profile photo 44ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > clears the phone number when it is sent empty 42ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > ignores attempts to change the role 36ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > allows keeping the same email 40ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects an email that belongs to another account with 409 42ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects the request with 400 when the body is empty 33ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects the request with 400 when the name is blank 24ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects the request with 400 when the email is invalid 22ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects the request with 400 when the phone has letters 23ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects the request with 400 when the photo is not an image data URL 23ms
 ✓ tests/users.profile.test.js > PATCH /api/users/me > rejects the request with 400 when the photo is too large 58ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > requires authentication 14ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > changes the password so only the new one logs in 51ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a wrong current password with 400 on that field, keeping the old password 47ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a new password that is too short 29ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a new password that is missing an uppercase letter 25ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a new password that is missing a lowercase letter 23ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a new password that is missing a number 27ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a new password that is missing a symbol 30ms
 ✓ tests/users.profile.test.js > PUT /api/users/me/password > rejects a new password that is the same as the current one 23ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > requires authentication 172ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > creates a confirmed booking and returns it with 201 123ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > stores the booking against the user and event 74ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > decreases the seats available by the number of tickets 147ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > allows booking every remaining seat 87ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > keeps the price paid even if the ticket price changes later 43ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a zero ticket count with 400 and leaves seats unchanged 37ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a negative ticket count with 400 and leaves seats unchanged 26ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a fractional ticket count with 400 and leaves seats unchanged 29ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a string ticket count with 400 and leaves seats unchanged 33ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a missing ticket count with 400 and leaves seats unchanged 34ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects a null ticket count with 400 and leaves seats unchanged 32ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects more tickets than seats available with 409 and leaves seats unchanged 40ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > uses a singular message when only one seat is left 35ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > ticket count rules > rejects booking a sold-out event with 409 32ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > rejects booking an event that has already started with 409 32ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > returns 404 for an unknown event 25ms
 ✓ tests/bookings.create.test.js > POST /api/events/:id/book > never oversells when many users book the last seats at the same time 173ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > rejects requests without a token with 401 101ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > rejects an invalid token with 401 15ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > rejects a token whose user no longer exists with 401 36ms
 ✓ tests/events.create.test.js > POST /api/events > authentication and authorisation > forbids regular users with 403 22ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > creates the event and returns it with 201 29ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects a duplicate event code (case-insensitive) with 409 43ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects an event dated in the past with 400 21ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when code is missing 24ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when code has invalid characters 25ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when name is blank 24ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when venue is missing 25ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when category is unknown 43ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when startsAt is not a date 87ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when ticketPrice is negative 47ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when ticketPrice has more than 2 decimals 39ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when ticketPrice is a string 28ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when seatsAvailable is negative 28ms
 ✓ tests/events.create.test.js > POST /api/events > as an admin > rejects the event with 400 when seatsAvailable is fractional 28ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > forbids regular users with 403 and leaves the event unchanged 361ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > updates only the fields that are sent 76ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > allows an event to keep its own code 100ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects changing the code to another event's code with 409 97ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > returns 404 for an unknown event 81ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the body is empty 88ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the date is in the past 82ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the price is negative 55ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the category is unknown 45ms
 ✓ tests/events.manage.test.js > PUT /api/events/:id > rejects the update with 400 when the name is blank 47ms
 ✓ tests/events.manage.test.js > DELETE /api/events/:id > forbids regular users with 403 50ms
 ✓ tests/events.manage.test.js > DELETE /api/events/:id > deletes the event and returns 204 67ms
 ✓ tests/events.manage.test.js > DELETE /api/events/:id > returns 404 for an unknown event 69ms
 ✓ tests/auth.test.js > POST /api/auth/register > creates a user and returns a token plus the public profile 273ms
 ✓ tests/auth.test.js > POST /api/auth/register > stores the password hashed, never in plain text 37ms
 ✓ tests/auth.test.js > POST /api/auth/register > normalises the email to lowercase and trims whitespace 33ms
 ✓ tests/auth.test.js > POST /api/auth/register > always creates regular users, even if the client asks for ADMIN 30ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects an email that is already registered with 409 37ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when name is missing 28ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when name is blank 21ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when email is invalid 23ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when password is shorter than 8 characters 21ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when password has no lowercase letter 30ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when password has no uppercase letter 37ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when password has no number 38ms
 ✓ tests/auth.test.js > POST /api/auth/register > rejects the request with 400 when password has no symbol 39ms
 ✓ tests/auth.test.js > POST /api/auth/login > returns a token and the profile for valid credentials 78ms
 ✓ tests/auth.test.js > POST /api/auth/login > accepts the email in any letter case 52ms
 ✓ tests/auth.test.js > POST /api/auth/login > rejects a wrong password with 401 42ms
 ✓ tests/auth.test.js > POST /api/auth/login > rejects an unknown email with the same 401 message (no user enumeration) 39ms
 ✓ tests/auth.test.js > POST /api/auth/login > rejects a request missing the password with 400 44ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > forbids regular users with 403 136ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > adds seats and returns the updated event 45ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > re-opens a sold-out event for booking 57ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a zero seat count with 400 38ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a negative seat count with 400 34ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a fractional seat count with 400 38ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > rejects a missing seat count with 400 35ms
 ✓ tests/events.addSeats.test.js > POST /api/events/:id/add-seats > returns 404 for an unknown event 41ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > requires authentication 143ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > returns only the logged-in user's bookings, newest first, with event details 82ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > includes cancelled bookings 40ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > flags which bookings can still be cancelled 41ms
 ✓ tests/bookings.mine.test.js > GET /api/bookings/me > returns an empty list when the user has no bookings 32ms
 ✓ tests/events.read.test.js > GET /api/events > requires authentication 88ms
 ✓ tests/events.read.test.js > GET /api/events > lists only upcoming events, soonest first 37ms
 ✓ tests/events.read.test.js > GET /api/events > includes sold-out upcoming events so users can see them 24ms
 ✓ tests/events.read.test.js > GET /api/events > returns prices as numbers and dates as ISO strings 23ms
 ✓ tests/events.read.test.js > GET /api/events > returns an empty list when nothing is scheduled 20ms
 ✓ tests/events.read.test.js > GET /api/events/:id > returns a single event 26ms
 ✓ tests/events.read.test.js > GET /api/events/:id > returns 404 for an unknown event 22ms
 ✓ tests/events.read.test.js > GET /api/events/:id > returns 400 for a non-numeric id 66ms
 ✓ tests/events.search.test.js > GET /api/events/search > requires authentication 35ms
 ✓ tests/events.search.test.js > GET /api/events/search > returns every upcoming event, soonest first, when no filter is given 18ms
 ✓ tests/events.search.test.js > GET /api/events/search > matches part of the name, ignoring case, and skips past events 8ms
 ✓ tests/events.search.test.js > GET /api/events/search > matches part of the venue, ignoring case 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > filters by category 8ms
 ✓ tests/events.search.test.js > GET /api/events/search > filters by a date range (inclusive) 8ms
 ✓ tests/events.search.test.js > GET /api/events/search > treats a date-only dateTo as the end of that day (UTC) 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > filters by a price range (inclusive) 10ms
 ✓ tests/events.search.test.js > GET /api/events/search > combines several filters 7ms
 ✓ tests/events.search.test.js > GET /api/events/search > returns an empty list when nothing matches 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when category is unknown 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when minPrice is not a number 6ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when minPrice is greater than maxPrice 5ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when dateFrom is not a date 5ms
 ✓ tests/events.search.test.js > GET /api/events/search > rejects the search with 400 when dateFrom is after dateTo 5ms
 ✓ tests/health.test.js > API basics > reports healthy on GET /api/health 78ms
 ✓ tests/health.test.js > API basics > returns a JSON 404 for unknown routes 9ms
 ✓ tests/health.test.js > API basics > rejects malformed JSON bodies with 400 34ms
 ✓ tests/unit/config.test.js > assertProductionConfig > refuses to start in production with the default JWT secret 6ms
 ✓ tests/unit/config.test.js > assertProductionConfig > accepts production when a real secret is configured 1ms
 ✓ tests/unit/errorHandler.test.js > errorHandler > maps domain errors to their status code and message 5ms
 ✓ tests/unit/errorHandler.test.js > errorHandler > includes validation details when present 1ms
 ✓ tests/unit/errorHandler.test.js > errorHandler > hides unexpected errors behind a generic 500 1ms

 Test Files  13 passed (13)
      Tests  142 passed (142)
   Start at  00:32:28
   Duration  24.10s (import 53%, tests 43%, worker 3%, transform 1%)

    Isolate  13 workers spawned · ~222ms startup each (spawn + environment, per file)
             at least ~2.67s faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   97.51 |    92.56 |     100 |   97.96 |                   
 src               |     100 |    91.66 |     100 |     100 |                   
  config.js        |     100 |     87.5 |     100 |     100 | 4,8               
 src/middleware    |     100 |    95.45 |     100 |     100 |                   
  validate.js      |     100 |    83.33 |     100 |     100 | 13                
 src/modules/auth  |   90.32 |    84.61 |     100 |   92.85 |                   
  auth.service.js  |   81.25 |       75 |     100 |   84.61 | 21-22             
 ...modules/events |   98.83 |    92.59 |     100 |   98.59 |                   
  ...ts.schemas.js |     100 |    93.75 |     100 |     100 | 74                
  ...ts.service.js |   97.22 |     90.9 |     100 |   95.83 | 14                
 src/modules/users |   90.32 |    83.33 |     100 |    93.1 |                   
  users.service.js |   81.25 |       80 |     100 |   85.71 | 18-19             
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 97.51% ( 275/282 )
Branches     : 92.56% ( 112/121 )
Functions    : 100% ( 97/97 )
Lines        : 97.96% ( 241/246 )
================================================================================
```

## Frontend (React, Vitest + Testing Library)

Result: **PASSED**

```text
RUN  v5.1.2 ./frontend
      Coverage enabled with v8

 ✓ src/pages/auth.test.jsx > route guards > sends logged-out visitors to the login page 672ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > lists the user's bookings with event, tickets, total, booking date and status 914ms
 ✓ src/pages/auth.test.jsx > route guards > sends logged-in users away from the login page 326ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows a loading state, then a card for every upcoming event 1169ms
 ✓ src/components/ThemeToggle.test.jsx > ThemeToggle > switches between light and dark and remembers the choice 1172ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: photo > shows the user's initials when they have no photo 1006ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > shows the event, starts at one ticket and moves focus into the dialog 1338ms
 ✓ src/components/ThemeToggle.test.jsx > ThemeToggle > is also available on the login page 234ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > flags events with 10 or fewer seats as "Few left" 280ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > splits bookings into Upcoming, Past and Cancelled sections with counts 773ms
 ✓ src/pages/auth.test.jsx > route guards > keeps regular users out of the admin area 155ms
 ✓ src/pages/auth.test.jsx > route guards > shows a not-found page for unknown URLs 64ms
 ✓ src/components/ThemeToggle.test.jsx > ThemeToggle > is also available on the create account page 254ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage overview > summarises the catalogue and lists every upcoming event 1805ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > disables booking for sold-out events 401ms
 ✓ src/pages/AdminPage.test.jsx > AdminPage overview > invites the admin to create the first event when there are none 155ms
 ✓ src/components/ThemeToggle.test.jsx > ThemeToggle > starts in the saved theme 267ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: photo > opens the photo large when it is clicked, and closes it with Escape 699ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > opens the section named in the URL and keeps the chosen section there 398ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > disables booking once an event has started 280ms
 ✓ src/components/ThemeToggle.test.jsx > ThemeToggle > follows the system's dark preference when nothing is saved 247ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: photo > uploads a resized photo and shows it straight away 544ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > says so when no events are scheduled 193ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > lets the user choose between 1 and the seats available, updating the total 1015ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: photo > rejects a file that is not an image without calling the API 162ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > shows the API error if events cannot be loaded 214ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > moves between sections with the arrow keys 481ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: photo > rejects an image larger than 5 MB 278ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > lists cancelled bookings most recently cancelled first 228ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage > logs the user out when their session has expired 313ms
 ✓ src/pages/auth.test.jsx > LoginPage > logs in, saves the session and opens the events page 1328ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > clamps a typed quantity to the seats available 715ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > suggests browsing more events under the bookings 482ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: photo > removes the current photo 485ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: personal details > starts with the current details and Save disabled until something changes 435ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows a friendly message in a section with nothing in it 451ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > books the tickets, closes, confirms with a toast and refreshes the events 741ms
 ✓ src/pages/auth.test.jsx > LoginPage > returns to the page the user originally asked for 1139ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > asks for confirmation and does nothing when the user keeps the booking 281ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > searches by name as the user types 1377ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > shows why a booking was rejected and keeps the dialog open 563ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: personal details > saves the details and updates the name shown in the navbar 775ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > applies filters found in the URL, so filtered views can be shared 221ms
 ✓ src/pages/auth.test.jsx > LoginPage > shows the error from the API when the credentials are wrong 812ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > cancels after confirmation, confirms with a toast and refreshes the list 496ms
 ✓ src/pages/AdminPage.test.jsx > creating an event > posts the new event, closes the form, confirms and refreshes 2565ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: personal details > shows "email already registered" under the email field 508ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > explains inside the dialog when the cancellation is refused 391ms
 ✓ src/components/events/BookingModal.test.jsx > BookingModal > closes with Escape or the Cancel button without booking 612ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > sends the date range as whole local days 596ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows an empty state that leads back to the events 297ms
 ✓ src/pages/MyBookingsPage.test.jsx > MyBookingsPage > shows an error if bookings cannot be loaded 110ms
 ✓ src/pages/auth.test.jsx > LoginPage > links to the registration page 172ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > shows an empty state with a way to clear filters when nothing matches 432ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > keeps the filters in a sidebar next to the results 104ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: change password > changes the password and clears the form 1040ms
 ✓ src/pages/auth.test.jsx > RegisterPage > creates the account, then sends the user to log in with a success message 1404ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: change password > checks the new password locally before calling the API 600ms
 ✓ src/pages/auth.test.jsx > RegisterPage > ticks off each password requirement as it is met 387ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > opens the filters in a popup on smaller screens, updating results live 1212ms
 ✓ src/pages/AdminPage.test.jsx > creating an event > shows a duplicate event code under the code field 2041ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > clears every filter from the popup 544ms
 ✓ src/pages/ProfilePage.test.jsx > ProfilePage: change password > shows a wrong current password under that field and stays logged in 909ms
 ✓ src/pages/EventsPage.test.jsx > EventsPage search and filters > shows validation errors from the search API 153ms
 ✓ src/pages/auth.test.jsx > RegisterPage > blocks a weak password before calling the API 1045ms
 ✓ src/pages/AdminPage.test.jsx > creating an event > shows validation errors next to the matching fields 1991ms
 ✓ src/pages/auth.test.jsx > RegisterPage > shows each validation error next to its field 1354ms
 ✓ src/pages/AdminPage.test.jsx > editing an event > pre-fills the form and sends only the fields that changed 1065ms
 ✓ src/pages/auth.test.jsx > RegisterPage > shows a conflict (email taken) under the email field 1183ms
 ✓ src/pages/auth.test.jsx > AuthLayout > lists the StagePass trust points on /login 54ms
 ✓ src/pages/auth.test.jsx > AuthLayout > lists the StagePass trust points on /register 69ms
 ✓ src/pages/auth.test.jsx > Footer > shows the brand line, quick links and currency, with Admin only for admins 85ms
 ✓ src/pages/AdminPage.test.jsx > editing an event > just closes when nothing was changed 473ms
 ✓ src/pages/auth.test.jsx > Footer > includes the Admin link for admins 84ms
 ✓ src/pages/AdminPage.test.jsx > deleting an event > asks first, then deletes and confirms 457ms
 ✓ src/pages/auth.test.jsx > Navbar > links to the profile page from the user chip 241ms
 ✓ src/pages/auth.test.jsx > Navbar > shows the user's name and role, without an Admin link for regular users 116ms
 ✓ src/pages/auth.test.jsx > Navbar > shows the Admin link to admins 113ms
 ✓ src/App.test.jsx > App > renders the StagePass brand 189ms
 ✓ src/pages/auth.test.jsx > Navbar > logs out: clears the session and returns to the login page 217ms
 ✓ src/pages/AdminPage.test.jsx > deleting an event > keeps the event when the admin changes their mind 498ms
 ✓ src/pages/AdminPage.test.jsx > adding seats > adds the typed number of seats to that event 407ms
 ✓ src/pages/AdminPage.test.jsx > adding seats > reports a failure as an error notification 415ms
 ✓ src/api/client.test.js > apiRequest > calls the configured API URL and returns the parsed JSON 17ms
 ✓ src/api/client.test.js > apiRequest > sends a JSON body with the right content type 2ms
 ✓ src/api/client.test.js > apiRequest > attaches the bearer token when the user is logged in 2ms
 ✓ src/api/client.test.js > apiRequest > adds query parameters, skipping empty values 1ms
 ✓ src/api/client.test.js > apiRequest > returns null for 204 No Content 1ms
 ✓ src/api/client.test.js > apiRequest > throws an ApiError carrying the status, message and field details 4ms
 ✓ src/api/client.test.js > apiRequest > uses a generic message when the error body is not JSON 1ms
 ✓ src/api/client.test.js > apiRequest > reports a friendly error when the server cannot be reached 1ms
 ✓ src/api/client.test.js > apiRequest > calls the unauthorised handler when a logged-in request gets 401 4ms
 ✓ src/api/client.test.js > apiRequest > does not treat a failed login (401 without a session) as an expired session 2ms
 ✓ src/api/client.test.js > jsonResponse helper > builds an empty body for 204 1ms
 ✓ src/utils/format.test.js > formatPrice > formats 799 as ₹799 6ms
 ✓ src/utils/format.test.js > formatPrice > formats 1500 as ₹1,500 1ms
 ✓ src/utils/format.test.js > formatPrice > formats 150000 as ₹1,50,000 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 49.99 as ₹49.99 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 1500.5 as ₹1,500.50 0ms
 ✓ src/utils/format.test.js > formatPrice > formats 0 as ₹0 0ms
 ✓ src/utils/format.test.js > formatEventDate > shows weekday, day, month and time for dates this year 1ms
 ✓ src/utils/format.test.js > formatEventDate > adds the year when the event is in a different year 0ms
 ✓ src/utils/format.test.js > formatBookedDate > formats as DD Mon YYYY 0ms
 ✓ src/utils/format.test.js > datetime-local conversion > turns an ISO date into a local datetime-local input value 0ms
 ✓ src/utils/format.test.js > datetime-local conversion > turns a datetime-local value back into an ISO string 1ms
 ✓ src/utils/format.test.js > datetime-local conversion > returns an empty value for missing input 0ms
 ✓ src/utils/format.test.js > isEventStarted > is false for a future event 0ms
 ✓ src/utils/format.test.js > isEventStarted > is true once the start time is reached 0ms
 ✓ src/utils/format.test.js > pluralize > uses the singular for one and the plural otherwise 1ms
 ✓ src/api/events.test.js > toSearchQuery > trims text, keeps set filters and drops empty ones 8ms
 ✓ src/api/events.test.js > toSearchQuery > turns a date range into the start and end of those days in the user's timezone 1ms
 ✓ src/api/events.test.js > hasActiveFilters > is false when every filter is blank 1ms
 ✓ src/api/events.test.js > hasActiveFilters > is true when any filter has a value 0ms
 ✓ src/api/events.test.js > event endpoints > searches with the converted query string 10ms
 ✓ src/api/events.test.js > event endpoints > books tickets with the requested quantity 1ms
 ✓ src/api/events.test.js > event endpoints > adds seats to an event 1ms
 ✓ src/utils/categories.test.js > categories > lists every category the API accepts, in display order 6ms
 ✓ src/utils/categories.test.js > categories > gives each category a human label 1ms
 ✓ src/utils/categories.test.js > categories > gives each category its own gradient strip and badge colours 1ms
 ✓ src/utils/categories.test.js > categories > falls back to the "other" style for unknown categories 1ms

 Test Files  12 passed (12)
      Tests  120 passed (120)
   Start at  00:32:56
   Duration  28.30s (environment 53%, tests 29%, setup 7%, import 7%, transform 4%, worker 1%)

Environment  jsdom was created 12 times · 92.89s total, 53% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   93.89 |    89.73 |   94.48 |   94.79 |                   
 src/api           |     100 |     92.3 |     100 |     100 |                   
  client.js        |     100 |    92.85 |     100 |     100 | 3,29              
  events.js        |     100 |     90.9 |     100 |     100 | 10                
 src/components    |   91.42 |     87.5 |   81.25 |   96.77 |                   
  Navbar.jsx       |   76.92 |       75 |   66.66 |    90.9 | 98                
  RouteGuards.jsx  |     100 |       90 |     100 |     100 | 21                
 ...mponents/admin |     100 |    84.09 |     100 |     100 |                   
  ...FormModal.jsx |     100 |    82.92 |     100 |     100 | 25-36,104         
 ...nents/bookings |     100 |    92.85 |     100 |     100 |                   
  BookingCard.jsx  |     100 |    92.85 |     100 |     100 | 17                
 ...ponents/events |     100 |    95.65 |     100 |     100 |                   
  EventFilters.jsx |     100 |     87.5 |     100 |     100 | 100               
 src/components/ui |   91.07 |    91.34 |   93.02 |    93.2 |                   
  Modal.jsx        |   86.11 |    76.92 |     100 |   87.87 | 14-15,17-18       
  ...tyStepper.jsx |   89.47 |       75 |    87.5 |   93.75 | 33                
  Tabs.jsx         |   86.95 |       90 |   81.81 |      90 | 6-7               
 src/context       |   94.59 |    80.95 |   96.29 |   98.41 |                   
  AuthContext.jsx  |   96.66 |       75 |     100 |     100 | 59                
  ThemeContext.jsx |   95.23 |       90 |     100 |     100 | 34                
  ToastContext.jsx |    91.3 |    71.42 |      90 |   94.11 | 45                
 src/lib           |      50 |    28.57 |      50 |      50 |                   
  queryClient.js   |      50 |    28.57 |      50 |      50 | 4-5               
 src/pages         |   97.88 |     92.9 |   96.51 |   98.96 |                   
  AdminPage.jsx    |     100 |    94.44 |     100 |     100 | 76                
  ...kingsPage.jsx |   95.74 |     93.1 |   86.66 |     100 | 27                
  ProfilePage.jsx  |   96.51 |    88.46 |   95.65 |   97.22 | 73,123            
  RegisterPage.jsx |     100 |     90.9 |     100 |     100 | 42                
 src/utils         |   71.05 |    88.88 |   83.33 |   69.69 |                   
  categories.js    |     100 |       75 |     100 |     100 | 47                
  errors.js        |     100 |    83.33 |     100 |     100 | 4                 
  image.js         |    8.69 |        0 |       0 |    9.52 | 5-39              
  session.js       |   85.71 |      100 |     100 |   85.71 | 8                 
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 93.89% ( 708/754 )
Branches     : 89.73% ( 411/458 )
Functions    : 94.48% ( 274/290 )
Lines        : 94.79% ( 601/634 )
================================================================================
```
