# DormEase – Responsive Hostel Services Prototype

## Included changes
- Student login asks for full name, college email, hostel/block, room number and the student's pre-allotted unique Laundry ID (for example, 136).
- Dashboard greeting is `Hi, [First name]!`.
- Student details appear on the dashboard.
- Uploaded custom icons are used for laundry, cleaning and report-an-issue dashboard actions.
- Dashboard customization panel supports Light, Dark and Default themes, five accent colours, reset and an × close button.
- Theme and accent preference persist in the same browser.
- Login details use sessionStorage: a fresh tab/session asks for login again; reloading the same tab retains the session.
- Responsive layout adjustments for phone screens.

## Files
- `index.html`
- `styles.css`
- `app.js`
- `assets/icons/laundry-basket.webp`
- `assets/icons/cleaning-service.webp`
- `assets/icons/issue-warning.webp`

## Publish to GitHub Pages
Replace the corresponding files and upload the `assets` folder to the repository root (same level as `index.html`). Commit all files together. Keep folder names and paths unchanged.

## Prototype limitations
This is a front-end demonstration, not secure authentication. Email ownership is not verified. The app does not connect to a hostel database or staff system; data remains local to the browser. The unique Laundry ID is collected as a student identifier but is not checked against an official roster. Theme preferences are saved locally.

## Design registration
Keep dated copies of the UI and source. A new visual design does not automatically resolve any earlier public disclosure of the previous website. Check disclosure, GUI eligibility, classification and ownership with an Indian IP professional before filing.
