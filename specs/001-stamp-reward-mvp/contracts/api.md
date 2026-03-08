# API Contracts: Stamp & Reward MVP

**Feature**: 001-stamp-reward-mvp
**Date**: 2026-03-08
**Base URL**: `http://localhost:3000`

All endpoints accept and return `application/json`.
Error responses use the envelope: `{ "error": "<message>" }`.

---

## 1. Register Company

**`POST /api/companies`**

Creates a new company (event organiser).

### Request

```json
{
  "name": "FunCo"
}
```

| Field | Type   | Required | Validation         |
|-------|--------|----------|--------------------|
| name  | string | yes      | Non-empty string   |

### Responses

**201 Created**

```json
{
  "id": 1,
  "name": "FunCo",
  "created_at": "2026-03-08T10:00:00"
}
```

**400 Bad Request**

```json
{
  "error": "name is required"
}
```

---

## 2. Create Event

**`POST /api/companies/:companyId/events`**

Creates a new event under a company.

### Path Parameters

| Param     | Type    | Description          |
|-----------|---------|----------------------|
| companyId | integer | Company identifier   |

### Request

```json
{
  "title": "Summer Fest"
}
```

| Field | Type   | Required | Validation         |
|-------|--------|----------|--------------------|
| title | string | yes      | Non-empty string   |

### Responses

**201 Created**

```json
{
  "id": 1,
  "company_id": 1,
  "title": "Summer Fest",
  "created_at": "2026-03-08T10:01:00"
}
```

**400 Bad Request**

```json
{
  "error": "title is required"
}
```

**404 Not Found**

```json
{
  "error": "company not found"
}
```

---

## 3. Add Booth

**`POST /api/events/:eventId/booths`**

Adds a booth to an event.

### Path Parameters

| Param   | Type    | Description        |
|---------|---------|--------------------|
| eventId | integer | Event identifier   |

### Request

```json
{
  "name": "Ring Toss"
}
```

| Field | Type   | Required | Validation         |
|-------|--------|----------|--------------------|
| name  | string | yes      | Non-empty string   |

### Responses

**201 Created**

```json
{
  "id": 1,
  "event_id": 1,
  "name": "Ring Toss",
  "created_at": "2026-03-08T10:02:00"
}
```

**400 Bad Request**

```json
{
  "error": "name is required"
}
```

**404 Not Found**

```json
{
  "error": "event not found"
}
```

---

## 4. Join Event (Customer)

**`POST /api/events/:eventId/join`**

Registers a customer for an event and returns a unique customer code.

### Path Parameters

| Param   | Type    | Description        |
|---------|---------|--------------------|
| eventId | integer | Event identifier   |

### Request

Empty body or `{}`.

### Responses

**201 Created**

```json
{
  "id": 1,
  "event_id": 1,
  "customer_code": "A7X3K2",
  "created_at": "2026-03-08T10:03:00"
}
```

**404 Not Found**

```json
{
  "error": "event not found"
}
```

---

## 5. Get Customer Status

**`GET /api/events/:eventId/customers/:code`**

Returns the customer's stamp count, visited booths, and redemption status.

### Path Parameters

| Param   | Type    | Description                    |
|---------|---------|--------------------------------|
| eventId | integer | Event identifier               |
| code    | string  | Customer's alphanumeric code   |

### Responses

**200 OK**

```json
{
  "customer_code": "A7X3K2",
  "event_id": 1,
  "stamp_count": 2,
  "stamps_needed": 2,
  "redeemed": false,
  "booths_visited": [
    { "booth_id": 1, "booth_name": "Ring Toss", "stamped_at": "2026-03-08T10:04:00" },
    { "booth_id": 2, "booth_name": "Dunk Tank", "stamped_at": "2026-03-08T10:05:00" }
  ]
}
```

When fully redeemed:

```json
{
  "customer_code": "A7X3K2",
  "event_id": 1,
  "stamp_count": 4,
  "stamps_needed": 0,
  "redeemed": true,
  "redeemed_at": "2026-03-08T10:10:00",
  "booths_visited": [
    { "booth_id": 1, "booth_name": "Ring Toss", "stamped_at": "2026-03-08T10:04:00" },
    { "booth_id": 2, "booth_name": "Dunk Tank", "stamped_at": "2026-03-08T10:05:00" },
    { "booth_id": 3, "booth_name": "Face Paint", "stamped_at": "2026-03-08T10:06:00" },
    { "booth_id": 4, "booth_name": "Bean Bag", "stamped_at": "2026-03-08T10:07:00" }
  ]
}
```

**404 Not Found**

```json
{
  "error": "customer not found"
}
```

### Notes

- `stamps_needed` = `max(0, 4 - stamp_count)`
- `redeemed_at` is only present when `redeemed` is `true`

---

## 6. Award Stamp

**`POST /api/events/:eventId/stamps`**

Awards a stamp to a customer at a specific booth.

### Path Parameters

| Param   | Type    | Description        |
|---------|---------|--------------------|
| eventId | integer | Event identifier   |

### Request

```json
{
  "customer_code": "A7X3K2",
  "booth_id": 1
}
```

| Field         | Type    | Required | Validation                 |
|---------------|---------|----------|----------------------------|
| customer_code | string  | yes      | Non-empty string           |
| booth_id      | integer | yes      | Positive integer           |

### Responses

**201 Created**

```json
{
  "id": 1,
  "customer_visit_id": 1,
  "booth_id": 1,
  "booth_name": "Ring Toss",
  "created_at": "2026-03-08T10:04:00"
}
```

**400 Bad Request** (missing fields)

```json
{
  "error": "customer_code and booth_id are required"
}
```

**404 Not Found** (customer or booth)

```json
{
  "error": "customer not found"
}
```

```json
{
  "error": "booth not found"
}
```

**409 Conflict** (duplicate stamp)

```json
{
  "error": "stamp already awarded at this booth"
}
```

**409 Conflict** (booth belongs to different event)

```json
{
  "error": "booth does not belong to this event"
}
```

---

## 7. Redeem Reward

**`POST /api/events/:eventId/redeem`**

Redeems the customer's reward for this event.

### Path Parameters

| Param   | Type    | Description        |
|---------|---------|--------------------|
| eventId | integer | Event identifier   |

### Request

```json
{
  "customer_code": "A7X3K2"
}
```

| Field         | Type   | Required | Validation       |
|---------------|--------|----------|------------------|
| customer_code | string | yes      | Non-empty string |

### Responses

**201 Created**

```json
{
  "id": 1,
  "customer_visit_id": 1,
  "customer_code": "A7X3K2",
  "redeemed_at": "2026-03-08T10:10:00"
}
```

**400 Bad Request** (missing field)

```json
{
  "error": "customer_code is required"
}
```

**404 Not Found**

```json
{
  "error": "customer not found"
}
```

**409 Conflict** (already redeemed)

```json
{
  "error": "reward already redeemed"
}
```

**409 Conflict** (insufficient stamps)

```json
{
  "error": "2 more stamps needed"
}
```

### Notes

- The number in the "more stamps needed" message is computed as `4 - current_stamp_count`.
- If customer has 0 stamps, the message is `"4 more stamps needed"`.

---

## Error Envelope

All error responses follow the same shape:

```json
{
  "error": "<human-readable message>"
}
```

HTTP status codes used:

| Code | Meaning                                      |
|------|----------------------------------------------|
| 201  | Resource created successfully                |
| 200  | Resource retrieved successfully              |
| 400  | Missing or invalid request body fields       |
| 404  | Referenced entity not found                  |
| 409  | Uniqueness constraint violated (duplicate)   |
| 500  | Unexpected server error                      |
