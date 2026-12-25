export default {
  layout: "project.njk",
  // Projects with an `external` link go straight there and don't get a page here
  permalink: (data) => (data.external ? false : `/projects/${data.page.fileSlug}/`),
};
