# The Family OS — Privacy & Safety Considerations

This document outlines the privacy, safety, and data protection principles for The Family OS. Family data is sensitive — we treat it with the highest standards of care.

---

## Core Privacy Principles

### 1. Family Data Stays in the Family
- No data is sold, shared, or used for advertising
- No third-party analytics that track individual behavior
- AI assistant processes data but does not retain it (stateless API calls)
- No social features that expose family data to other families

### 2. Minimize Data Collection
- Only collect what's necessary for the app's functionality
- No location tracking (unlike Life360)
- No access to contacts, photos, or device data without explicit permission
- Financial data is entered manually — no bank account linking required (Plaid optional)

### 3. Transparency
- Clear privacy policy written in plain English
- Parents can see all data the app has about their family
- Easy data export (GDPR/CCPA compliant)
- Clear data retention policies

### 4. Teen Agency
- Teens can see their own data
- Teens can propose goals, request money, and track their progress
- Teens have privacy in their personal goals and notes (optional setting)
- Not a surveillance tool — a collaboration tool

---

## Data Security

### Technical Measures

| Layer | Implementation |
|-------|---------------|
| Encryption at rest | PostgreSQL encryption via Supabase |
| Encryption in transit | TLS 1.3 (HTTPS) |
| Authentication | OAuth 2.0 + JWT tokens |
| Authorization | Row Level Security (RLS) policies |
| Session management | Short-lived tokens with refresh |
| Password policy | OAuth providers handle this; magic links preferred |
| API security | Rate limiting, input validation |

### Data Isolation

- Each family's data is completely isolated from other families
- RLS policies enforce this at the database level
- Multi-tenant architecture with family_id as the isolation key
- No cross-family queries possible

### Backup & Recovery

- Supabase provides daily backups (Pro plan)
- Point-in-time recovery available
- Recommended: set up automated weekly exports

---

## COPPA Compliance (Children Under 13)

The Family OS is designed for families with teenagers (ages 10-18). For children under 13:

- **Parental consent required**: Children under 13 cannot create accounts independently
- **Parent-managed accounts**: All data for under-13 children is entered and managed by parents
- **Limited data collection**: Only collect data necessary for chore tracking and allowance
- **No third-party sharing**: No data shared with third parties
- **Right to deletion**: Parents can delete all data for their children at any time

If expanding to younger children, consider:
- Separate, more restricted app experience
- Enhanced parental controls
- Simplified data model

---

## Teen Privacy

### What Teens Can Keep Private
- Personal goals and goal reflections
- Notes they write
- Specific transaction descriptions (amounts visible to parents)

### What Is Visible to Parents
- Allowance balances and transactions
- Chores assigned and completed
- Calendar events
- School grades (if entered)
- Sports activities
- Request/approval status

### Design Philosophy
The app is built on **trust, not surveillance**. Teens should want to use it because it helps them achieve their goals and manage their money — not because they're being monitored.

---

## AI Assistant Safety

### Guardrails
- AI cannot modify data directly (read-only advisory)
- AI cannot access data from other families
- AI responses are logged for quality monitoring (not content monitoring)
- Parents can disable AI features
- AI suggestions for financial changes require parent approval

### Content Filtering
- No generation of harmful content
- No encouragement of dangerous behavior
- Age-appropriate responses (adjusts tone for teen vs parent queries)
- Financial advice is educational, not professional (disclaimer)

---

## Data Retention

| Data Type | Retention | Rationale |
|-----------|-----------|-----------|
| Active account data | Indefinite | Required for app functionality |
| Transaction history | 7 years | Financial record keeping |
| Deleted account data | 30 days | Grace period for reactivation |
| AI chat logs | 90 days | Quality improvement |
| Server logs | 30 days | Debugging and security |
| Meeting notes | Indefinite | Family keeps these |
| Achievements | Indefinite | Historical record |

---

## Incident Response

### If a Data Breach Occurs

1. **Immediate containment** (within 1 hour)
   - Revoke compromised tokens
   - Disable affected features
   - Preserve logs

2. **Assessment** (within 24 hours)
   - Determine scope of breach
   - Identify affected users
   - Assess data exposure

3. **Notification** (within 72 hours)
   - Notify affected families via email
   - Provide clear explanation of what happened
   - Offer remediation steps

4. **Remediation**
   - Fix vulnerability
   - Reset passwords/tokens for affected users
   - Provide credit monitoring if financial data exposed
   - Publish post-mortem

---

## Privacy Policy Template

> **Privacy Policy — The Family OS**
>
> Last updated: [Date]
>
> **What data we collect:**
> - Family member names and roles
> - Allowance and transaction data you enter
> - Chore assignments and completions
> - Goals, school grades, and sports activities you track
> - Calendar events you create
> - Email address (for authentication)
>
> **What we DON'T collect:**
> - Location data
> - Contacts
> - Photos (unless you explicitly upload them)
> - Bank account information (optional Plaid integration)
> - Browsing history
> - Data from other apps
>
> **How we use your data:**
> - To provide the family management features
> - To generate insights and summaries (optional AI features)
> - To send important notifications (meeting reminders, approvals)
> - We DO NOT sell, rent, or share your data with third parties
>
> **Your rights:**
> - Export all your data at any time
> - Delete your account and all associated data
> - Request correction of inaccurate data
> - Opt out of non-essential communications
>
> **Contact:** privacy@thefamilyos.com

---

## Security Checklist for Development

- [ ] All database queries use parameterized statements (prevent SQL injection)
- [ ] Input validation on all user inputs
- [ ] Output encoding to prevent XSS
- [ ] CSRF protection on state-changing operations
- [ ] Rate limiting on API endpoints
- [ ] Secure session management
- [ ] HTTPS-only (redirect HTTP to HTTPS)
- [ ] Security headers (CSP, HSTS, X-Frame-Options)
- [ ] Dependency scanning (npm audit)
- [ ] Regular security updates
- [ ] Penetration testing before launch

---

## Recommendations for the Hartley Family

1. **Use strong passwords** for the parent accounts
2. **Enable 2FA** on the Supabase project
3. **Review privacy settings** together as a family
4. **Discuss data visibility** — make sure Ethan and Livvy understand what's visible to parents
5. **Regular data exports** — monthly backup of important data
6. **Review connected apps** — if using Google OAuth, review permissions
7. **Talk about financial privacy** — decide as a family what transaction details are private vs shared
