# Firebase Project Data

The portfolio uses Firebase Authentication for owner sign-in and Cloud Firestore for custom project links. The browser Firebase SDK reads and writes the `projects` collection. `firestore.rules` allows public project reads and restricts project creation and deletion to a verified Firebase user whose email has an `admins/{email}` document with `isAdmin: true`. Admin documents are not readable or writable from the client. There is no Express API or MongoDB dependency.

## Project documents

Each document in `projects` has:

| Field | Type | Constraints |
| --- | --- | --- |
| `title` | string | Required, 1–100 characters |
| `category` | string | Required, 1–60 characters |
| `summary` | string | Required, 1–280 characters |
| `url` | string | Required HTTPS URL, up to 2048 characters |
| `githubUrl` | string | HTTPS `github.com/{owner}/{repository}` URL |
| `createdAt` | timestamp | Set with Firestore server timestamp |

Built-in portfolio projects remain in the client. Custom project documents appear on both the home page and Works page. Updates are disabled; the owner can add and delete custom project links.

## Security

Create and verify the owner account in Firebase Authentication, then create `admins/{lowercase-owner-email}` in Firestore with `isAdmin` set to boolean `true`. Keep the admin document protected by the supplied rules; do not make the entire database readable or writable. Do not use open/test-mode Firestore rules. The Firebase web API key is public configuration; Firestore rules and Firebase Authentication provide access control.

See [DEPLOYMENT.md](DEPLOYMENT.md) for local and production configuration.
