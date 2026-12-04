# SIFC Membership Portal

A responsive website starter for the Snoopy International Fan Community (SIFC), with:
- Email/password registration and login
- Password reset
- Personal member profile
- Unique SIFC member ID
- Digital membership card (print/save)
- Profile editing and password change
- Firestore security rules and administrator-only data permissions

## Important identity and membership notes
SIFC is an independent, unofficial fan community. It is not affiliated with, endorsed by, or sponsored by Peanuts or its rights holders. Do not use Peanuts/Snoopy artwork, logos, or other protected assets without permission. The included card is an SIFC account card, not an official Peanuts membership card.

New accounts are created with **Pending** status. An administrator must approve a member by changing their `status` to `Active` in Firestore. The account page reflects that status.

## Firebase setup

1. Create a project at https://console.firebase.google.com/
2. Add a Web App to the project and copy its Firebase configuration.
3. In **Authentication → Sign-in method**, enable **Email/Password**.
4. In **Firestore Database**, create a database.
5. Open `app.js` and replace the four placeholder values in `firebaseConfig` with your Firebase web app values.
6. Publish the contents of this folder to a static host (Firebase Hosting, GitHub Pages, or another HTTPS host). For local testing, use a local web server; ES modules do not work reliably when opening `index.html` directly as a file.
7. In Firestore → Rules, publish the contents of `firestore.rules`.

## Approving a member

In Firebase Console → Firestore Database → `members` → select the member document → change `status` from `Pending` to `Active`. Only administrators should do this. The member ID is based on the Firebase Auth UID and is intended to be unique within this project.

## Setting up an administrator

1. Register your own account through the website.
2. In Firebase Authentication, copy your account's UID.
3. In Firestore, create a collection named `admins` and a document whose document ID is exactly that UID. The document can contain a field such as `createdAt`.
4. The `admins` collection is not writable from the website. Only create admin records directly through a trusted Firebase Console/admin process.

This starter includes secure Firestore rules for administrator-only access, but it does not yet include a visual admin dashboard. Member approvals and admin setup are performed in Firebase Console. A production admin dashboard should use server-verified admin privileges (for example, Firebase custom claims or a server-side role check), audit logs, and stricter validation.

## Before public launch

- Configure Firebase Authentication email templates and authorized domains.
- Add a privacy notice and terms of membership, including how member data is used and deleted.
- Decide who can approve accounts and respond to account requests.
- Consider email verification and rate limiting / abuse protection.
- Do not collect sensitive personal information that the community does not need.
- Keep Firebase Admin SDK credentials and service-account keys off the website.
- Test registration, login, reset, profile updates, permissions and account deletion.
