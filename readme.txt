=== Rolefront Job Board ===
Contributors: rolefront
Tags: jobs, careers, job board, recruitment, hiring
Requires at least: 6.3
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Add a free, responsive job board and careers page to WordPress with a Gutenberg block or shortcode — resume uploads, screening questions, and ATS.

== Description ==

**Rolefront Job Board** connects your WordPress site to your free [Rolefront](https://rolefront.com) hiring workspace so you can publish open roles, collect PDF/DOC/DOCX resumes, ask custom screening questions, and manage applicants — without storing candidate files or heavy custom tables in your WordPress database.

= Key Features =

* **Gutenberg Block & Shortcode** — Insert the **Rolefront Job Board** block in the WordPress Block Editor / Site Editor, or use `[rolefront_jobs]` in Elementor, Divi, Bricks, Beaver Builder, WPBakery, or the Classic Editor.
* **Zero Database Bloat** — Job listings, resumes (PDF, DOC, DOCX up to 10 MB), and candidate pipelines live in your free Rolefront workspace rather than filling up your WordPress media library or database.
* **Lightweight & Conditional Assets** — Scripts and stylesheets are bundled locally with the plugin and only load on pages that contain the Rolefront Job Board block or shortcode.
* **Built-In Application Modal** — Candidates read full role details (salary range, location/remote status, employment type, skills, responsibilities, qualifications) and apply directly inside an accessible modal without leaving your site.
* **Custom Screening Questions** — Supports Yes/No, short text, long text, and multiple-choice questions (including optional "Other" answers).
* **External Apply & Email Fallback** — Automatically supports external application URLs or direct mailto links when you prefer to accept applications outside the built-in form.
* **Search & Remote Filter** — Automatically offers instant search and a "Remote only" toggle when 4 or more roles are open.
* **Free Rolefront & Google for Jobs Sync** — Verified company domains automatically sync active openings to Rolefront and Google for Jobs for extra organic candidate reach.

= Shortcode Usage =

Use your default settings from **Settings → Rolefront Job Board**:

`[rolefront_jobs]`

Or override settings per page:

`[rolefront_jobs id="1234" heading="Open Roles" accent="#111827" search="true"]`

== External Services ==

This plugin connects to the **Rolefront** hiring platform (`https://rolefront.com`) to fetch your published job openings and submit candidate applications. **No data is sent on activation or on pages that do not include the Rolefront Job Board block or shortcode.**

1. **Fetching open job listings (`GET https://rolefront.com/api/job-posts-open/{workspace_id}`):**
   * **When it happens:** Only when a visitor views a WordPress page containing the Rolefront Job Board block or `[rolefront_jobs]` shortcode and a Workspace ID has been configured by the site administrator.
   * **What is sent:** Your configured Workspace ID and standard browser request headers (including the page URL / Referer used to verify your live company domain). No WordPress user accounts or private site data are transmitted.

2. **Submitting job applications (`POST https://rolefront.com/api/apply?id={job_id}`):**
   * **When it happens:** Only when a job applicant voluntarily fills out and submits the application form on your Careers page.
   * **What is sent:** The applicant's submitted form fields (first name, last name, email address, uploaded resume file, optional cover letter, and answers to any screening questions you configured for that role).

Review Rolefront's legal documentation:

* [Rolefront Terms of Service](https://rolefront.com/legal/terms)
* [Rolefront Privacy Policy](https://rolefront.com/legal/privacy)

== Installation ==

1. Install **Rolefront Job Board** from **Plugins → Add New** in your WordPress dashboard (or upload the `rolefront-job-board.zip` file) and click **Activate**.
2. Sign in free at [rolefront.com/web](https://rolefront.com/web) with your work email to publish your open roles and copy your **Workspace ID** from **Embed & API**.
3. In WordPress, go to **Settings → Rolefront Job Board**, paste your **Workspace ID**, and click **Save Changes**.
4. Open your Careers page, add the **Rolefront Job Board** Gutenberg block (or paste `[rolefront_jobs]` into any page builder), and click **Publish** or **Update**.

== Frequently Asked Questions ==

= Is Rolefront Job Board free? =

Yes. Creating a Rolefront workspace, publishing jobs on your WordPress Careers page, collecting resumes, using screening questions, and syncing to Google for Jobs are free.

= Does Rolefront Job Board store resumes on my WordPress server? =

No. Resumes are submitted directly to your Rolefront workspace, keeping your WordPress hosting fast and free of sensitive applicant files.

= Does it work with Elementor, Divi, Bricks, or the Classic Editor? =

Yes. Insert the `[rolefront_jobs]` shortcode inside any Shortcode widget or text area.

= Will it slow down the rest of my WordPress site? =

No. The plugin registers its local CSS and JavaScript and only enqueues them on pages where the Rolefront Job Board block or `[rolefront_jobs]` shortcode is actually present.

= Can I customize colors and headings? =

Yes. You can configure colors and button labels in your Rolefront workspace settings, set defaults under **Settings → Rolefront Job Board**, or override the heading and accent color per block or shortcode.

== Screenshots ==

1. Live Rolefront Job Board displaying open roles, locations, remote badges, and salary ranges.
2. Accessible in-page job detail and resume application modal with custom screening questions.
3. Gutenberg Rolefront Job Board block and sidebar controls.
4. Simple Settings → Rolefront Job Board configuration page.

== Changelog ==

= 1.0.0 =
* Initial release with Gutenberg Rolefront Job Board block, `[rolefront_jobs]` shortcode, Settings → Rolefront Job Board admin page, live Rolefront job board sync, search/remote filtering, and accessible in-page resume application modal with screening questions.

== Upgrade Notice ==

= 1.0.0 =
Initial release of Rolefront Job Board for WordPress.
