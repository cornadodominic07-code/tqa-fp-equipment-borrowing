
# Test Plan
## School Equipment Borrowing System

**Project:** School Equipment Borrowing System  
**Organization:** School Computer Laboratory  
**Technology:** JavaScript, Node.js, Express, SQLite  
**Group:** CapyBara

---

## 1. Test Items and Scope

The testing will cover the main functions of the School Equipment Borrowing System.

**In Scope:**
- Equipment registration and management.
- Viewing available equipment.
- Submitting borrowing requests.
- Approving and rejecting borrowing requests.
- Recording equipment returns.
- Input validation and error handling.
- Database storage and retrieval.
- User interface functionality.

**Out of Scope:**
- Actual physical equipment inspection.
- Integration with external school systems.
- Online payment processing.
- Mobile application development.

## 2. Test Levels

**Unit Testing:** Individual functions, such as input validation and equipment management, will be tested separately.

**Integration/API Testing:** The connection between the Express server, SQLite database, and JSON endpoints will be tested using Postman.

**System Testing:** The complete application will be tested to verify that all major functions work together correctly.

**Acceptance Testing:** Group members will verify that the system meets the requirements of a school computer laboratory equipment borrowing process.

## 3. Test Types

**Functional Testing:** Checks equipment management, borrowing requests, approvals, and returns.

**Non-Functional Testing:** Evaluates usability, performance, accessibility, responsiveness, and basic security.

**Manual Testing:** Group members will manually execute test cases and record actual results.

**Automated Testing:** Robot Framework will be used for selected UI test cases, while Postman will be used for API testing.

**Testing Tools:**
- Robot Framework
- Postman
- Visual Studio Code
- Google Chrome
- SQLite

## 4. Test Environment

**Operating System:** Windows 10/11

**Browser:** Google Chrome

**Programming Language:** JavaScript

**Runtime Environment:** Node.js

**Backend Framework:** Express.js

**Database:** SQLite

**Testing Tools:** Robot Framework and Postman

**Test Data:** Sample equipment records, valid and invalid borrowing requests, and sample user information.

## 5. Entry and Exit Criteria

**Entry Criteria:**
- The application can be started successfully.
- Required features are available for testing.
- Test cases and test data are prepared.
- The database is accessible.

**Exit Criteria:**
- At least 90% of executed test cases pass.
- All Critical and High severity defects are resolved.
- All 25 required test cases have been executed.
- All major system functions work as expected.
- Test results are documented.

## 6. Roles and Responsibilities

| Member | Role | Responsibilities |
|---|---|---|
| Dominic Cornado | Test Lead | Prepare test plan, monitor testing activities, and review test results. |
| Levnie G. Apayor | Developer | Develop and fix system features and assist with technical issues. |
| John Fritz Cesa | Test Automation Engineer | Prepare and execute automated UI tests using Robot Framework. |
| Mark Allen Villamor | Manual and Non-Functional Tester | Perform manual testing and evaluate usability, performance, and responsiveness. |

All members will participate in reviewing test cases and verifying system requirements.

## 7. Schedule

| Milestone | Testing Activity |
|---|---|
| Milestone 4 | Execute functional and manual test cases. |
| Milestone 5 | Perform automated UI testing and API testing using Robot Framework and Postman. |
| Milestone 6 | Perform non-functional testing, fix defects, and conduct regression testing. |

## 8. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Application errors during testing | Perform regular debugging and verify fixes before retesting. |
| Incorrect or incomplete test data | Prepare and review valid and invalid test data before execution. |
| Database connection problems | Check database configuration and test database connectivity regularly. |
| Limited testing time | Follow the testing schedule and prioritize High-priority test cases. |
| Automated test failures | Review test scripts and update them whenever the user interface changes. |

---

**End of Test Plan**
