# APPATHON Redesign & Completion Roadmap

- [x] 1. Audit existing migrated codebase & report what works
- [ ] 2. Redesign homepage hero with integrated 3-stage scroll-driven storytelling (remove duplicate 3-stage section below)
- [ ] 3. Build physical 3D book-opening & page-turning Rulebook on `/rules` with exact chapters, evaluation spread, disqualification spread, and closing spread
- [ ] 4. Complete `/register` two-member registration form wired to `registerTeam`
- [ ] 5. Complete `/submit` two-step verification + file upload + project submission wired to `verifyRegistration` & `submitProject`
- [ ] 6. Complete `/admin` dashboard (Overview, Registrations, Projects, Judges & Scores, Content & Dates, Emails) + auth — NOT built: user chose "leave it as is" on 2026-11-29
- [ ] 7. Provision & verify demo admin account (`admin@appthon.in` / `Appathon@2026`) — account + admin role exist in the database, but password sign-in returns a backend error ("Database error querying schema"), so it cannot be used until that is fixed
- [ ] 8. Review remaining public pages and test functionality, security, and responsiveness