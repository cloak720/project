import { ROLES, homePathFor } from "./roles";
import { TUTORIAL, getTutorialStatus, setTutorialStatus, tutorialSteps } from "./tutorial";

beforeEach(() => localStorage.clear());

test("existing accounts have no tutorial status, so it never opens by itself", () => {
  expect(getTutorialStatus("7")).toBeNull();
});

test("status is kept separately for each account", () => {
  setTutorialStatus("7", TUTORIAL.PENDING);
  setTutorialStatus("8", TUTORIAL.DONE);
  expect(getTutorialStatus("7")).toBe("pending");
  expect(getTutorialStatus("8")).toBe("done");
});

test.each(Object.values(ROLES))("role %s starts with a welcome at home and ends at the account menu", (role) => {
  const steps = tutorialSteps({ role, firstName: "Sam" });
  expect(steps[0]).toMatchObject({ welcome: true, to: homePathFor(role), title: "Welcome, Sam!" });
  expect(steps[steps.length - 1].target).toBe("account");
  steps.forEach((s) => {
    expect(s.title).toBeTruthy();
    expect(s.text).toBeTruthy();
    expect(s.to).toBeTruthy();
  });
});
