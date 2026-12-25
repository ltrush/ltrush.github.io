// The sections of the site. `answer` is what a visitor picks on the home page,
// and `name` is what shows in the navigation. Add an entry here to add a section.
// `hideInNav` keeps a section on the home page only.
export default [
  { name: "Career", url: "/career/", answer: "What do you do for work?" },
  { name: "Essays", url: "/essays/", answer: "I want something to read" },
  { name: "Projects", url: "/projects/", answer: "Show me something you made" },
  { name: "About", url: "/about/", answer: "Who are you, anyway?" },
  { name: "Contact", url: "/contact.html", answer: "I’m looking to get in touch" },
  { name: "Play", url: "/play/", answer: "I’m just bored", hideInNav: true },
];
