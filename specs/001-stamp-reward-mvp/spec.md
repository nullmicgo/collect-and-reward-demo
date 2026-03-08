# Feature Specification: Stamp & Reward MVP

**Feature Branch**: `001-stamp-reward-mvp`
**Created**: 2026-03-08
**Status**: Draft
**Input**: User description: "Build CollectAndReward: a platform for event organisers. Companies register and create events. Each event has multiple booths. At each booth, staff can mark that a customer completed the game and award a digital stamp. Customers join an event and get a customer code; they see their stamps on a simple page. When they have four stamps, they can redeem a reward (once per event). Multi-tenant: each company has its own events and data. For this POC: no login, no QR—use a simple alphanumeric customer code. Success: customer sees stamp count, can redeem exactly once at 4 stamps; staff can award at most one stamp per booth per customer per event."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Event Setup (Priority: P1)

A company (event organiser) registers on the platform by providing a company name. Once registered, the company creates an event with a title. The company then adds one or more booths to the event, each with a booth name. At any time the company can list its own events and the booths within each event. A company never sees another company's events or booths.

**Why this priority**: Everything else depends on having companies, events, and booths in the system. Without this foundation no stamps can be awarded and no rewards can be redeemed.

**Independent Test**: Register a company, create an event, add four booths. Retrieve the event and verify all four booths are returned. Create a second company and confirm it sees zero events.

**Acceptance Scenarios**:

1. **Given** no companies exist, **When** a company registers with the name "FunCo", **Then** the system creates a company record and returns a unique company identifier.
2. **Given** company "FunCo" exists, **When** the company creates an event titled "Summer Fest", **Then** the system creates the event under "FunCo" and returns a unique event identifier.
3. **Given** event "Summer Fest" exists under "FunCo", **When** the company adds a booth named "Ring Toss", **Then** the system creates the booth under "Summer Fest" and returns a unique booth identifier.
4. **Given** event "Summer Fest" has booths "Ring Toss" and "Dunk Tank", **When** the company lists booths for "Summer Fest", **Then** both booths are returned.
5. **Given** company "FunCo" has event "Summer Fest", **When** a different company "PlayCorp" lists its events, **Then** zero events are returned (multi-tenant isolation).

---

### User Story 2 — Stamp Collection (Priority: P2)

A customer arrives at an event and joins it. The system generates a unique alphanumeric customer code (e.g., "A7X3K2") that the customer keeps for the duration of the event. At each booth, event staff enter the customer code to award a stamp, confirming the customer completed that booth's game. The customer can view a simple status page (by providing their code) that shows how many stamps they have collected and which booths they have visited. A customer can receive at most one stamp per booth per event.

**Why this priority**: Stamp collection is the core interaction loop — the primary value of the platform. Customers and staff interact through stamps at booths.

**Independent Test**: Create an event with four booths. Join a customer. Award stamps at two booths. Retrieve the customer's status and verify stamp count is 2 and the two visited booths are listed. Attempt to re-stamp at an already-visited booth and verify rejection.

**Acceptance Scenarios**:

1. **Given** event "Summer Fest" exists with booths, **When** a customer joins the event, **Then** the system returns a unique alphanumeric customer code (6–8 characters, letters and digits).
2. **Given** customer code "A7X3K2" is enrolled in "Summer Fest", **When** staff at booth "Ring Toss" award a stamp to "A7X3K2", **Then** the system records the stamp and confirms success.
3. **Given** customer "A7X3K2" already has a stamp for "Ring Toss", **When** staff at "Ring Toss" attempt to award another stamp to "A7X3K2", **Then** the system rejects the request with a clear message ("stamp already awarded at this booth").
4. **Given** customer "A7X3K2" has stamps for "Ring Toss" and "Dunk Tank", **When** the customer views their status, **Then** the system shows stamp count = 2 and lists the two booths visited.
5. **Given** customer "A7X3K2" is enrolled in "Summer Fest", **When** staff at a booth belonging to a different event attempt to stamp "A7X3K2", **Then** the system rejects the request (customer code is scoped to its event).

---

### User Story 3 — Reward Redemption (Priority: P3)

Once a customer has collected exactly four stamps at an event, they become eligible for a reward. The customer (or staff on their behalf) submits a redemption request using the customer code. The system verifies the stamp count meets the threshold and that no prior redemption has occurred for this customer at this event. If both conditions are met the system records the redemption and confirms it. Any subsequent attempt to redeem is rejected. Customers with fewer than four stamps are told how many more stamps they need.

**Why this priority**: Redemption is the payoff moment for the customer and closes the loop. It depends on stamps already being in the system (P2) but is a distinct, independently testable action.

**Independent Test**: Create an event with four booths, join a customer, award four stamps. Redeem successfully. Attempt a second redemption and verify rejection. Separately, join another customer with only two stamps and verify the system rejects redemption with a "need 2 more stamps" message.

**Acceptance Scenarios**:

1. **Given** customer "A7X3K2" has exactly 4 stamps in "Summer Fest" and has NOT redeemed, **When** a redemption request is submitted for "A7X3K2", **Then** the system records the redemption and returns a confirmation.
2. **Given** customer "A7X3K2" has already redeemed for "Summer Fest", **When** another redemption request is submitted, **Then** the system rejects it with the message "reward already redeemed".
3. **Given** customer "B2Y4M1" has 2 stamps in "Summer Fest", **When** a redemption request is submitted for "B2Y4M1", **Then** the system rejects it with the message "2 more stamps needed".
4. **Given** customer "A7X3K2" has 4 stamps and has redeemed, **When** the customer views their status, **Then** the status shows stamp count = 4 and redemption = complete.

---

### Edge Cases

- What happens when a customer code that does not exist is used to award a stamp or redeem? The system MUST return a "customer not found" error.
- What happens when a booth identifier that does not exist is used during stamping? The system MUST return a "booth not found" error.
- What happens when a customer tries to join an event that does not exist? The system MUST return an "event not found" error.
- What happens if a company tries to create two events with the same title? The system MUST allow it (titles are not unique; identifiers are).
- What happens if a company tries to create two booths with the same name in one event? The system MUST allow it (names are for display; identifiers are unique).
- What happens when a customer has more than 4 stamps (e.g., event has 6 booths)? The system MUST still allow stamp collection at remaining booths; redemption eligibility is "4 or more stamps."
- What happens if a stamp is attempted for a customer at a booth in a different company's event? The system MUST reject it (multi-tenant data isolation).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a company to register by providing a name, and return a unique company identifier.
- **FR-002**: System MUST allow a registered company to create events, each returning a unique event identifier scoped to that company.
- **FR-003**: System MUST allow a company to add booths to its own events, each returning a unique booth identifier scoped to that event.
- **FR-004**: System MUST allow a company to list only its own events and the booths within each event (multi-tenant isolation).
- **FR-005**: System MUST allow a customer to join an event and receive a system-generated unique alphanumeric code (6–8 characters, uppercase letters and digits).
- **FR-006**: System MUST allow staff to award a stamp to a customer (by customer code) at a specific booth, recording which booth was visited.
- **FR-007**: System MUST enforce a uniqueness constraint: at most one stamp per customer per booth per event. Duplicate attempts MUST be rejected with a descriptive error.
- **FR-008**: System MUST provide a status view for a customer (by code) showing: total stamp count, list of booths visited, and redemption status.
- **FR-009**: System MUST allow a redemption request for a customer who has collected 4 or more stamps and has not yet redeemed for that event.
- **FR-010**: System MUST enforce a uniqueness constraint: at most one redemption per customer per event. Duplicate attempts MUST be rejected with a descriptive error.
- **FR-011**: System MUST reject redemption for a customer with fewer than 4 stamps and respond with the number of additional stamps needed.
- **FR-012**: System MUST isolate all data by company — a company's events, booths, customers, stamps, and redemptions MUST NOT be visible to or affected by another company's operations.
- **FR-013**: System MUST NOT implement any authentication or authorisation mechanism (per constitution Principle V).
- **FR-014**: System MUST return descriptive error messages for invalid identifiers (company, event, booth, customer code not found).

### Key Entities

- **Company**: Represents an event organiser. Attributes: unique identifier, name. Owns zero or more events.
- **Event**: A single occasion organised by a company (e.g., "Summer Fest"). Attributes: unique identifier, title, reference to owning company. Contains zero or more booths. Customers join a specific event.
- **Booth**: A station within an event where a game is played. Attributes: unique identifier, name, reference to parent event.
- **Customer**: A participant in a specific event. Attributes: unique alphanumeric code (system-generated, 6–8 chars), reference to the event they joined.
- **Stamp**: A record that a customer completed a specific booth's game. Attributes: reference to customer, reference to booth. Subject to uniqueness constraint (one per customer per booth).
- **Redemption**: A record that a customer has claimed their reward for an event. Attributes: reference to customer, timestamp. Subject to uniqueness constraint (one per customer per event).

## Assumptions

- Customer codes are generated server-side and need not be human-memorable — they are short alphanumeric strings shared verbally or shown on-screen.
- "Staff" are not a separate user type; any caller with a valid booth identifier and customer code can award a stamp (no auth per constitution Principle V).
- A reward is a boolean concept for this POC (redeemed / not redeemed). The POC does not define what the reward physically is.
- An event's booth count is not fixed at creation; booths can be added at any time before or during the event.
- Stamp threshold for redemption is fixed at 4 stamps. There is no per-event configuration of the threshold in this POC.
- Customer codes are unique within an event but the system MAY reuse codes across different events (uniqueness is scoped to the event).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A customer can join an event and receive a code in under 2 seconds.
- **SC-002**: Staff can award a stamp in a single request; the stamp count on the customer's status page updates immediately.
- **SC-003**: A duplicate stamp attempt (same customer, same booth) is rejected 100 % of the time with a clear error message.
- **SC-004**: A customer with 4 or more stamps can redeem exactly once; all subsequent redemption attempts are rejected 100 % of the time.
- **SC-005**: A customer with fewer than 4 stamps is told the exact number of remaining stamps needed when attempting redemption.
- **SC-006**: Data belonging to Company A is never returned in any response made in the context of Company B (multi-tenant isolation verified across all list and detail endpoints).
- **SC-007**: The complete happy-path journey (register company → create event → add 4 booths → join customer → award 4 stamps → redeem) can be completed in under 10 sequential requests.
