import { ROLES, homePathFor } from "./roles";

/*
 * The guided tutorial. New members get it automatically after signing up, and anyone can
 * replay it from Settings. Progress is kept per account in this browser.
 */

export const TUTORIAL = { PENDING: "pending", DONE: "done", SKIPPED: "skipped" };

const key = (userId) => `tutorial-${userId}`;

export const getTutorialStatus = (userId) => {
  try {
    return localStorage.getItem(key(userId));
  } catch {
    return null;
  }
};

export const setTutorialStatus = (userId, status) => {
  try {
    localStorage.setItem(key(userId), status);
  } catch {
    // Storage is blocked: the tutorial just won't open by itself.
  }
};

/*
 * Each step: { title, text, target?, to? }
 *   target  the data-tour value of the element to point at; without one the card is centred
 *   to      the page the step belongs to
 */
const STEPS = {
  [ROLES.USER]: [
    {
      to: "/",
      title: "This is your home page",
      text: "Requests you've posted show up here, with how far along each one is and who's helping.",
      target: "home-main",
    },
    {
      to: "/",
      title: "Need a hand? Start here",
      text: "Press “Ask for help” whenever something comes up: a shop run, a lift, a dripping tap.",
      target: "ask",
    },
    {
      to: "/user-request",
      title: "Say what you need",
      text: "Give it a headline and a few details, then pick a category and a time. Your phone number is only shown to the volunteer who accepts.",
      target: "request-form",
    },
    {
      to: "/my-requests",
      title: "Follow your requests",
      text: "Every request moves from Posted, to Helper found, to Done. You can withdraw one until somebody accepts it.",
      target: "my-requests",
    },
    {
      to: "/contact?tab=feedback",
      title: "Say thank you",
      text: "When a job is done, rate your helper here. You can also write to the NeighborAid team.",
      target: "contact",
    },
    {
      to: "/",
      title: "Watch the bell",
      text: "You'll get a notice when someone offers to help, finishes a job or replies to you.",
      target: "notices",
    },
  ],
  [ROLES.VOLUNTEER]: [
    {
      to: "/volunteer-home",
      title: "This is the noticeboard",
      text: "Requests from your neighbors are pinned here, most urgent first. Press “I'll help” on one you can do.",
      target: "volunteer-tabs",
    },
    {
      to: "/volunteer-home?tab=tasks",
      title: "Your tasks",
      text: "Requests you accept move here, with the resident's phone number. Call ahead, then mark the task done when it's finished.",
      target: "volunteer-tabs",
    },
    {
      to: "/volunteer-home?tab=reviews",
      title: "Kind words",
      text: "Residents can rate your help. Their thank-yous are collected under this tab.",
      target: "volunteer-tabs",
    },
    {
      to: "/volunteer-opportunities",
      title: "Community projects",
      text: "Clean-ups, food drives and clubs. Press “Count me in” to take a spot, and withdraw if your plans change.",
      target: "projects",
    },
    {
      to: "/volunteer-home",
      title: "Watch the bell",
      text: "You'll get a notice here when a neighbor reviews your help or the team replies to you.",
      target: "notices",
    },
  ],
  [ROLES.ADMIN]: [
    {
      to: "/admin-dashboard",
      title: "The moderator's desk",
      text: "Overview lists what needs your attention. The other tabs cover requests, members, messages and reviews.",
      target: "admin-tabs",
    },
    {
      to: "/volunteer-opportunities",
      title: "Community projects",
      text: "Create, edit or remove listings here, and see who has signed up.",
      target: "projects",
    },
    {
      to: "/admin-dashboard",
      title: "Watch the bell",
      text: "New messages from members appear here until someone replies.",
      target: "notices",
    },
  ],
};

const WELCOME = {
  [ROLES.USER]: "Here's a quick look at how to get help from your neighbors. It takes about a minute.",
  [ROLES.VOLUNTEER]: "Here's a quick look at how to find neighbors who need a hand. It takes about a minute.",
  [ROLES.ADMIN]: "Here's a quick look at the moderator tools. It takes about a minute.",
};

export const tutorialSteps = ({ role, firstName }) => [
  { to: homePathFor(role), title: `Welcome, ${firstName || "neighbor"}!`, text: WELCOME[role], welcome: true },
  ...(STEPS[role] || []),
  {
    to: homePathFor(role),
    title: "Your account and settings",
    text: "Your profile and settings live here. To see this again, open Settings and choose “Take the tutorial”.",
    target: "account",
  },
];
