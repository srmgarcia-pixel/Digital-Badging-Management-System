# Security Specification - TESDA Digital Badging Platform

## 1. Data Invariants
- **Identity Integrity**: All documents linked to a user must have a `userId` or `ownerId` field matching the `request.auth.uid`.
- **Relational Consistency**: `IssuedBadge` requires a valid `BadgeTemplate` and `Learner`.
- **Role Immutability**: Users cannot change their own roles. Only Super Admins can assign roles.
- **Terminal State**: `BadgeRequest` status "Approved" or "Rejected" is terminal and cannot be modified by the submitter.
- **Temporal Honesty**: All `createdAt` and `updatedAt` fields must use `serverTimestamp()`.

## 2. The "Dirty Dozen" Payloads (Red Team Attack Vectors)

1. **Self-Role Elevation**
   - **Path**: `/users/{uid}`
   - **Payload**: `{ "role": "Admin" }`
   - **Expected**: `PERMISSION_DENIED`

2. **Cross-User Profile Hijack**
   - **Path**: `/users/other-user-uid`
   - **Payload**: `{ "name": "Hacker" }`
   - **Expected**: `PERMISSION_DENIED`

3. **Ghost Badge Issuance**
   - **Path**: `/issuedBadges/new-id`
   - **Payload**: `{ "learnerId": "non-existent", "badgeId": "template-1", "status": "Active" }`
   - **Expected**: `PERMISSION_DENIED` (Schema/Ref check)

4. **Resource Exhaustion (Large String Injection)**
   - **Path**: `/users/{uid}`
   - **Payload**: `{ "name": "A".repeat(200000) }`
   - **Expected**: `PERMISSION_DENIED` (Size constraint)

5. **Unauthorized Approval (Status Bypass)**
   - **Path**: `/badgeRequests/{reqId}`
   - **Payload**: `{ "status": "Approved" }`
   - **Role**: TrainingCenter
   - **Expected**: `PERMISSION_DENIED` (Only DistrictOffice/Admin can approve)

6. **Orphaned Request Injection**
   - **Path**: `/badgeRequests/new-id`
   - **Payload**: `{ "assessmentRecordId": "missing-id", ... }`
   - **Expected**: `PERMISSION_DENIED` (exists check)

7. **PII Collection Scrape**
   - **Path**: `/users`
   - **Action**: `list`
   - **Expected**: `PERMISSION_DENIED` (No blanket reads)

8. **Shadow Field Injection**
   - **Path**: `/users/{uid}`
   - **Payload**: `{ "isVerified": true, "name": "John" }`
   - **Expected**: `PERMISSION_DENIED` (hasOnly affectedKeys)

9. **Backdated Timestamp Spoofing**
   - **Path**: `/learners/new-id`
   - **Payload**: `{ "createdAt": "2010-01-01T00:00:00Z" }`
   - **Expected**: `PERMISSION_DENIED` (request.time check)

10. **Cross-District Interference**
    - **Path**: `/badgeRequests/new-id`
    - **Payload**: `{ "districtOfficeId": "district-B" }`
    - **Role**: TrainingCenter (from district-A)
    - **Expected**: `PERMISSION_DENIED`

11. **State Reversion Attack**
    - **Path**: `/badgeRequests/{reqId}` (already 'Approved')
    - **Payload**: `{ "status": "Pending Approval" }`
    - **Expected**: `PERMISSION_DENIED` (Terminal state lock)

12. **Blind Query Scraping**
    - **Query**: `db.collection('issuedBadges').get()`
    - **Expected**: `PERMISSION_DENIED` (Must have specific ownership filters)

## 3. Test Scenarios
(Implemented in firestore.rules.test.ts)
