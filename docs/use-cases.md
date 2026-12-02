# Use Case Documentation
## Laboratory Equipment Borrowing and Monitoring System

### UC-01: View Equipment Availability

**Actor:** Student

**Related Requirements:** REQ-F01, REQ-F04

**Preconditions:**
- The system is accessible.
- Equipment records are available.

**Main Flow:**
1. The student opens the system homepage.
2. The student selects Equipment Management.
3. The system displays registered equipment.
4. The student selects an equipment item.
5. The system displays its details and availability.

**Alternate/Error Flow:**
- If no equipment is registered, the system displays "No equipment available."
- If an item cannot be found, the system displays an error message.

**Postconditions:** The student views the equipment information and availability.

---

### UC-02: Request Equipment Borrowing

**Actor:** Student

**Related Requirements:** REQ-F05, REQ-F07

**Preconditions:**
- The student can access the system.
- The requested equipment is available.

**Main Flow:**
1. The student opens the equipment list.
2. The student selects equipment.
3. The student enters the requested quantity and intended return date.
4. The student submits the request.
5. The system validates the information.
6. The system saves the request with Pending status.
7. The system displays a confirmation message.

**Alternate/Error Flow:**
- If the requested quantity exceeds availability, the system displays an error.
- If required information is missing or invalid, the system asks the student to correct it.

**Postconditions:** A valid borrowing request is saved with Pending status.

---

### UC-03: Approve or Reject Borrowing Request

**Actor:** Laboratory Personnel

**Related Requirements:** REQ-F06, REQ-F07, REQ-F09

**Preconditions:**
- Laboratory personnel are authorized to access the system.
- A pending borrowing request exists.

**Main Flow:**
1. Laboratory personnel open Borrowing Requests.
2. The system displays pending requests.
3. Personnel select a request.
4. The system displays its details.
5. Personnel choose Approve or Reject.
6. The system updates the request status.
7. If approved, the system records the borrowing date and expected return date.
8. The system displays a confirmation message.

**Alternate/Error Flow:**
- If the request was already processed, the system prevents another decision.
- If the equipment is no longer available, the system prevents approval and displays an error.

**Postconditions:** The request is marked Approved or Rejected. Approved requests have recorded borrowing and expected return dates.
