\# Modex - Ticket Booking Backend



\## Overview

This repository contains the backend for a ticket booking system built using \*\*Node.js\*\*, \*\*Express\*\*, and \*\*PostgreSQL\*\*.  

The main objective is to support \*\*concurrent seat booking\*\* without allowing overbooking.  

The system uses PostgreSQL transactions and advisory locks to ensure safe and consistent seat allocation when multiple users attempt to book seats at the same time.



\## Quick Demo (Local Setup)



1\. Ensure PostgreSQL is installed and running.

2\. Create a database named `modex`.

3\. Copy `.env.example` to `.env` and update the `DATABASE\_URL` connection string.

4\. Install dependencies:

```bash

npm install

5\. Run database migrations:

```bash

npm run migrate

6\. Start the development server:

```bash

npm run dev

7\. Base URL for API requests:

```bash

http://localhost:4000/api



\## API Endpoints



1. Create a Show

POST `/api/shows`

Request body:

```bash

{

&nbsp; "name": "Bus 101",

&nbsp; "start\_time": "2025-12-12T10:00:00Z",

&nbsp; "total\_seats": 40

}



2\. List All Shows

GET `/api/shows` 



3\. Create a Booking



POST `/api/bookings`

Request body:

```bash

{

&nbsp; "show\_id": 1,

&nbsp; "user\_name": "joel",

&nbsp; "seats\_requested": 2

}



\## Concurrency Handling

To avoid overbooking, the booking logic uses:



pg\_advisory\_xact\_lock(show\_id)

Ensures that only one booking transaction for a given show executes at a time.



Row-level locking (FOR UPDATE)

Prevents inconsistent reads of seat availability.



Seat allocation logic

Assigns the lowest available seat numbers and ensures uniqueness using constraints.



All booking operations run inside a PostgreSQL transaction:



If seat allocation is successful → booking is confirmed.



If not enough seats are available → booking fails cleanly.



A script (scripts/test\_concurrent.js) is included to simulate multiple simultaneous booking attempts.



\## Folder Structure

```bash

src/

&nbsp;├── controllers/        # Route handlers

&nbsp;├── services/           # Booking logic with transactions and locks

&nbsp;├── routes/             # API route definitions

&nbsp;├── db/                 # Database pool wrapper

&nbsp;├── jobs/               # Optional booking expiry background job

&nbsp;└── server.js           # Application entrypoint

migrations/

scripts/

postman\_collection.json



\## Database Schema (Key Tables)



shows — Show details + available seats



bookings — Stores confirmed or failed bookings



booked\_seats — Individual seat reservations per booking



Schema is created using:

```bash

npm run migrate



\## Postman Collection



A ready-to-import Postman collection is included in:

```bash

postman\_collection.json

It contains:



Health check



Create show



List shows



Create booking



\## Deployment Notes



This backend can be deployed on platforms like Railway, Render, or any Node.js hosting provider.



For deployment:



1. Set environment variable:

```bash

DATABASE\_URL=<your-production-postgres-url>



2\. Install dependencies on the host.



3\. Run migrations.



4\. Start the server using:

```bash

npm start



If the production database requires SSL, enable:

```bash

ssl: { rejectUnauthorized: false }

inside the PostgreSQL pool configuration.



\## Additional Notes



A background job is available to auto-expire pending bookings.



The system is intentionally structured in small modules for readability and maintainability.



Concurrency behavior has been tested using the parallel request script provided in scripts/test\_concurrent.js.



\## Author



Developed as part of the Modex assignment.

Focus areas: clean API design, reliable concurrency handling, and transactional seat allocation.









