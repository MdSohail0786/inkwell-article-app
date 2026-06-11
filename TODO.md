# TODO - Flicker/401 loop fix

- [x] Disable/remove Next.js middleware token cookie check (it conflicts with localStorage token used by axios + Zustand)

- [ ] Keep only route-based protection on client (or sync middleware with localStorage token)
- [ ] Re-run frontend dev and verify backend 401 spam stops
- [ ] If still happening, confirm Authorization header presence and JWT secret mismatch
