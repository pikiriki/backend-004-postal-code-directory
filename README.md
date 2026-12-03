# Backend 004 — Postal Code Directory

A read-only backend API for **PostalAtlas**, a fictional logistics information company. It serves predefined information about Indian postal codes to delivery companies, e-commerce platforms and address management applications.

A client that already knows a postal code can request that one record directly, without downloading the whole directory. A single dynamic route, `GET /postal-codes/:postalCode`, serves every postal code in the directory.

> **Educational dataset.** The postal code data is simplified for learning purposes. Do not use this service to verify real addresses.

## Features

- Three independent `GET` endpoints on one port
- One dynamic route that looks up any postal code from the URL
- 33 postal codes across 9 states and union territories and 18 cities
- A JSON `404` response with the requested code when a postal code is not in the directory
- Undefined paths return Express's default `404 Not Found`

## Built with

- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- npm
- Git

## Project structure

```
.
├── server.js           # Express app, request handlers and routes
├── data.js             # Predefined postal code directory
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Getting started

### Prerequisites

- Node.js 18 or later
- npm

### Install dependencies

```bash
npm install
```

### Start the server

```bash
npm start
```

Expected output:

```
PostalAtlas is listening on http://localhost:3000
```

The server listens on port `3000` by default. To use a different port, set the `PORT` environment variable, for example `PORT=4000 npm start`.

### Stop the server

Press `Ctrl + C` in the terminal where the server is running. After the server stops, no endpoint responds. Run `npm start` again to bring every endpoint and record back.

## API endpoints

| Method | Path                        | Responsibility                                          |
|--------|-----------------------------|---------------------------------------------------------|
| GET    | `/`                         | Returns information about the service and its endpoints |
| GET    | `/postal-codes`             | Returns the complete postal code directory              |
| GET    | `/postal-codes/:postalCode` | Returns the record for one postal code                  |

Every response from these endpoints is JSON (`Content-Type: application/json`).

### GET /

| Field         | Type   | Description                                              |
|---------------|--------|----------------------------------------------------------|
| `name`        | String | Service name                                             |
| `version`     | String | Service version                                          |
| `description` | String | Short description of the service                         |
| `endpoints`   | Array  | One object per endpoint: `method`, `path`, `description` |

```json
{
  "name": "PostalAtlas",
  "version": "1.0.0",
  "description": "Postal code directory that returns geographical information about Indian postal codes.",
  "endpoints": [
    { "method": "GET", "path": "/", "description": "Returns information about this service and its endpoints." },
    { "method": "GET", "path": "/postal-codes", "description": "Returns the complete postal code directory." },
    { "method": "GET", "path": "/postal-codes/:postalCode", "description": "Returns the record for one postal code, for example /postal-codes/110001." }
  ]
}
```

### GET /postal-codes

Returns `200 OK` with the full directory.

| Field              | Type    | Description                     |
|--------------------|---------|---------------------------------|
| `totalPostalCodes` | Integer | Number of records in the array  |
| `postalCodes`      | Array   | Postal code records             |

Each postal code record:

| Field        | Type   | Description                                   |
|--------------|--------|-----------------------------------------------|
| `postalCode` | String | Six-digit Indian postal code, unique          |
| `locality`   | String | Representative locality or postal area        |
| `city`       | String | City or town                                  |
| `district`   | String | Administrative district                       |
| `state`      | String | State or union territory                      |
| `country`    | String | Always `India`                                |

```json
{
  "totalPostalCodes": 33,
  "postalCodes": [
    {
      "postalCode": "110001",
      "locality": "Connaught Place",
      "city": "New Delhi",
      "district": "New Delhi",
      "state": "Delhi",
      "country": "India"
    }
  ]
}
```

### GET /postal-codes/:postalCode

`:postalCode` is a **route parameter**: the part of the path after `/postal-codes/` is the postal code to look up. For example, in `/postal-codes/560001` the value is `560001`.

The value is matched exactly, as a string, against the `postalCode` field of each record.

**Found** returns `200 OK` with that one record:

```bash
curl http://localhost:3000/postal-codes/560001
```

```json
{
  "postalCode": "560001",
  "locality": "Bengaluru GPO",
  "city": "Bengaluru",
  "district": "Bengaluru Urban",
  "state": "Karnataka",
  "country": "India"
}
```

**Not found** returns `404 Not Found` with this JSON:

```bash
curl http://localhost:3000/postal-codes/999999
```

```json
{
  "error": "POSTAL_CODE_NOT_FOUND",
  "message": "Postal code not found",
  "postalCode": "999999"
}
```

| Field        | Type   | Value                           |
|--------------|--------|---------------------------------|
| `error`      | String | `POSTAL_CODE_NOT_FOUND`         |
| `message`    | String | `Postal code not found`         |
| `postalCode` | String | The postal code that was requested |

#### Example requests

| Request                     | Result                            |
|-----------------------------|-----------------------------------|
| `/postal-codes/110001`      | `200`: Connaught Place, New Delhi |
| `/postal-codes/400001`      | `200`: Fort, Mumbai               |
| `/postal-codes/700001`      | `200`: B.B.D. Bagh, Kolkata       |
| `/postal-codes/600001`      | `200`: Parrys, Chennai            |
| `/postal-codes/560001`      | `200`: Bengaluru GPO, Bengaluru   |
| `/postal-codes/999999`      | `404`: `POSTAL_CODE_NOT_FOUND`    |
| `/postal-codes/abc`         | `404`: `POSTAL_CODE_NOT_FOUND`    |
| `/postal-codes/122001`      | `404`: `POSTAL_CODE_NOT_FOUND` (a real code, but not in this dataset) |

### Undefined routes

Any path that does not match one of the three routes returns Express's default `404 Not Found` HTML page, for example:

- `/unknown`
- `/cities`
- `/postal-codes/110001/details`

The `POSTAL_CODE_NOT_FOUND` JSON response is only for requests that match `/postal-codes/:postalCode`.

## Manual verification

Start the server with `npm start`, then run these commands in a second terminal.

Request the two static endpoints:

```bash
curl -i http://localhost:3000/
curl -i http://localhost:3000/postal-codes
```

Each should print `HTTP/1.1 200 OK` and `Content-Type: application/json; charset=utf-8`.

Request individual postal codes:

```bash
curl -i http://localhost:3000/postal-codes/110001
curl -i http://localhost:3000/postal-codes/400001
curl -i http://localhost:3000/postal-codes/700001
curl -i http://localhost:3000/postal-codes/600001
curl -i http://localhost:3000/postal-codes/560001
```

Each should print `200 OK` and a single record whose `postalCode` matches the request.

Request every postal code in the directory:

```bash
for code in $(node -e 'console.log(require("./data").postalCodes.map(r => r.postalCode).join(" "))'); do echo "$code -> $(curl -s http://localhost:3000/postal-codes/$code)"; done
```

Request postal codes that are not in the directory:

```bash
curl -i http://localhost:3000/postal-codes/999999
curl -i http://localhost:3000/postal-codes/abc
```

Each should print `404 Not Found` and the `POSTAL_CODE_NOT_FOUND` JSON with the requested code.

Repeat a lookup and mix valid and invalid codes:

```bash
for i in {1..10}; do curl -s http://localhost:3000/postal-codes/560001; echo; done | sort | uniq -c
for code in 110001 999999 400001 abc 700001 000000; do curl -s -w "  [%{http_code}]\n" http://localhost:3000/postal-codes/$code; done
```

The first command should print one line with a count of `10`. The second should alternate between `[200]` and `[404]`.

Request undefined routes:

```bash
curl -i http://localhost:3000/unknown
curl -i http://localhost:3000/postal-codes/110001/details
```

Each should print `404 Not Found`. Request any valid endpoint afterwards to confirm that the server still responds.

### Adding a postal code

Add a new object to the `postalCodes` array in `data.js` with all six fields, then restart the server. The new postal code is available at `/postal-codes/<code>` without any change to `server.js`.

## Data limitations

- This is an educational sample of 33 postal codes, not a complete or authoritative Indian postal directory. Do not use it for address verification.
- Each postal code is linked to one representative locality, although a real postal code often covers several localities.
- Locality, city and district names are simplified and may differ from official India Post records.
- The data is fixed and kept in memory in `data.js`. Changing it requires editing the file and restarting the server.
- Postal codes are not validated. Any value that is not in the directory returns `404 POSTAL_CODE_NOT_FOUND`.
- Search by city or state, partial matching and filtering are not supported.
