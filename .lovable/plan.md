# Professional Projects Showcase

## Goal
Add a premium, mobile-first Projects page that helps KN TRADERS demonstrate real high-profile work without inventing clients, claims, figures, or testimonials. Give admins full control over every published project and its images.

## Public experience
- Add `/projects` with strong editorial typography, restrained industrial styling, and fast responsive layouts aligned with the existing KN TRADERS design.
- Use a featured-project lead section followed by a clean project grid. Each project can show its title, category, location, completion date, short summary, detailed scope, materials/services, cover image, and gallery.
- Open project details in a focused full-page view at `/projects/:slug`, with an image gallery and clear “Discuss a Project” call-to-action using the existing contact flow.
- Include professional loading, empty, and image-fallback states. No sample “high-profile” claims or fake projects will be published.
- Add Projects to the homepage quick actions and public routes, and include the listing page in the sitemap.
- Add existing metadata and structured-data support for the listing and published project details using only saved project information.

## Admin controls
- Add a Projects tab to the hidden `/admin` panel.
- Allow admins to create, edit, preview, publish/unpublish, feature, reorder, and delete projects.
- Provide fields for title, category, location, date, summary, full description, services/materials, and optional client name. Client name remains hidden unless explicitly enabled for that project.
- Support one cover image plus a multi-image gallery, with upload progress, previews, replacement, removal, captions/alt text, and clear size/type validation.
- Keep the interface usable on phones with compact project rows/cards and a full-screen editing dialog.

## Data and security
- Create a public project table and project-image table with explicit grants and row-level security.
- Anonymous visitors may read published projects only. Authenticated admins may manage all projects and images through the existing server-verified admin role.
- Use a dedicated public project-media storage bucket: public reads, admin-only uploads/updates/deletes, image MIME and size limits.
- Cascade image records when a project is deleted and remove uploaded files from storage during admin deletion.
- Generate collision-safe slugs and preserve stable public URLs when titles are edited.

## Technical details
- Reuse the existing app routing, document metadata hook, semantic design tokens, Button/dialog/form controls, toast feedback, and admin authorization pattern.
- Keep public queries limited to published rows and ordered by featured status and admin-defined position.
- Use accessible headings, labels, keyboard navigation, alt text, 44px touch targets, lazy-loaded images, fixed aspect ratios, and reduced-motion-safe transitions.
- Update generated database types through the backend workflow rather than hand-editing generated files.

## Verification
- Verify admin create/edit/publish/unpublish/reorder/delete and multi-image upload on phone and desktop.
- Verify signed-out visitors see only published projects and cannot mutate records or upload images.
- Verify project listing/detail navigation, metadata, image loading, empty states, contact action, and no horizontal overflow.
- Run focused tests and security checks for the new policies and storage access.
