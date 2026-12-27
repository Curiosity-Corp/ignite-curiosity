<h1 align="center">
  <br>
  <img src="images/logo.svg" alt="Ignite Curiosity" width="400">
</h1>
 
### Ownership
Ignite Curiosity (ignitecuriosity.org) is a program of **Curiosity Research Corporation** (<a href="https://curiositycorp.org">curiositycorp.org</a>). Every page footer says so; `node scripts/set-owner-attribution.mjs` rewrites the footers repeatably, and the CI job `check:no-old-attribution` (`scripts/check-old-attribution.mjs`) fails any MR that brings back the previous owner attribution, or a placement brand the internship material must not name (it says "our career placement team"), outside `scripts/old-attribution-allowlist.txt`, or re-adds a removed mark or file (by content hash, `scripts/old-attribution-marks.sha256`). It also blocks the old registration endpoint and another organisation's GuideStar profile (Curiosity-Corp/ignite-curiosity#19). `node scripts/apply-site-decisions.mjs` applies the #19 copy decisions to every page repeatably, and `node scripts/build-sitemap.mjs` writes `sitemap.xml` from the pages reachable from the home page; CI runs both with `--check`. `node scripts/check-forms.mjs` (CI job `check:forms-post-somewhere`) fails when `register.html` or `contact.html` has no form or posts anywhere but `forms.ignitecuriosity.org`, our own address for our form backend (tao-ninja/formfunnel), or when that host does not resolve (Curiosity-Corp/ignite-curiosity#20); `node --test scripts/check-forms.test.mjs` proves the check can fail. `node scripts/strengthen-pages.mjs` (CI job `check:page-standard`) gives every page in `sitemap.xml` its own title, a canonical link, Open Graph and Twitter tags, schema.org JSON-LD, one `<h1>`, a skip link and `<main>` landmark, alt text, and `rel="noopener"` on new-tab links; run it after adding or editing a page.

### The S.P.A.R.K. Learning System™
Learn with a SPARK (Seek, Play, Apply, Research, Know). Be self-motivated and have an impact while you learn online with us by picking a mentor or internship partner from our community. The SPARK Learning System™ We encourage learning from preschool all the way to career growth. In this method, students go through a multi-step process to encourage themselves, ignite their own curiosity, find inner passions, collaborate with like-minded individuals who share similar goals and who are discovering the same subjects, and finally to engage in community development to share wisdom back with those who need it most. We have trained the same individuals for over 25 years and continue to encourage, inspire, and mentor curious minds of all ages. We curate learning environments to be peaceful, flexible, and all-encompassing with tools in place for the self-motivated to explore. Nobody wants to sit in small desks and get lectured, but on the flipside - teachers do not want to work with students who lack motivation. As a SPARK Student™, you are responsible for your own exploration and your own curiosity. The Curiosity Coach does not hold your hand through the learning process, but instead reminds you how valuable it is to make mistakes and also reminds you to engage in impactful learning. This style of learning has tangible results in your community instead of mundane homework with no real world application. In this fashion, we are able to give internships and opportunities to students of all levels within companies and organizations who are partnered with us.
### S.W.A.R.M. Intelligence System™
**S.W.A.R.M (Socialize, Work, Automate, React, Modulate)**

We are a 2-way community. Pay it forward by engaging with others and be actively involved with the SWARM Intelligence System™ to properly play your part in the hive. Your future self will thank you. Our SWARM Intelligence System™ increases collaboration, allowing you to cultivate amazing culture. This system standardizes communications, implements innovative artificial intelligence, and utilizes business intelligence to take your team into the future.
### The Three-D Process
**Dream, Discovery, & Discipline**:
Our 3-step process built by Curiosity Research Corporation. Encourage others to do the same and do not steer other students astray from this pedagogy.
**The D.R.E.A.M. Playbook™:** 
Wander, explore, and discover the possibilities that resonate with the story you want to tell in your next chapter. Study the D.R.E.A.M. Playbook™ and use this organizational style to find your success.
### The G.R.A.N.T. Accelerator™
You agree to learn our enterprise approach for project initiation. This is a philosophy to utilize the skills of data scientists, copywriters, and fiscal analysts to formulate comprehensive narratives and jump start business.



## Getting Started
These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Tools/IDE:
1. <a href="https://code.visualstudio.com/download">VS Code <small>(Preferred)</small></a> or any another IDE to make changes into the code.
2. Git should be installed in the system.

Languages/Technologies used in the project:
1. HTML
2. CSS
3. JavaScript
4. JQuery

### Installation:
#### Direct Download
1. Download <a href="https://git.developerdojo.org/Curiosity-Corp/ignite-curiosity/-/archive/gh-pages/ignite-curiosity-gh-pages.zip" target="_blank">Ignite Curiosity.zip</a>
2. Extract the zip file.
3. Open the folder in <b>VS Code</b> or any other <b>Code Editor</b>

### For developers using git
1. First, <a href="https://docs.github.com/en/free-pro-team@latest/github/getting-started-with-github/fork-a-repo"><b>Fork</b></a> this repo.

2. Clone the forked repo locally:
    ```sh
    $ git clone {your_forked_repo_url}
    $ cd {folder_name}
    ```
    **Note: Current branch should be gh-pages. To check the current branch type following in git bash**
    ```sh
    $ git branch
    ```
    <b>To change the branch to gh-pages.</b>

    ```sh
    $ git checkout gh-pages
    ```
3. If using <b>VS Code</b> project can be opened directly using command line:
    ```sh
    $ code .
    ```
   Else open the project in your code editor.

**Note: Always make a new branch before making changes.**


### To see your changes locally when you make changes:
1. Open the html file in which changes were made directly in the browser and <kbd>Command/ctrl + R</kbd> - Reload  everytime if you make changes.
2. Also, if <b>VS Code</b> <b><a href="https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer">Live Server</a></b> can be used to see the changes directly without refreshing the page manually.


## Contributing
> We welcome <a href="https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/about-pull-requests" target="_blank">Pull Requests</a> from everyone, whether you are a student, a teacher, or an expert in the field. When first making a pull request, please keep it short &amp; brief as we establish a relationship.

To contribute to the project, fix the <a href="https://git.developerdojo.org/Curiosity-Corp/ignite-curiosity/-/issues"><b>Issues</b></a>, and then make a <a href="https://git.developerdojo.org/Curiosity-Corp/ignite-curiosity/-/merge_requests"><b>Pull request</b></a>.

## License


