export const ROLES = { ADMIN: 0, USER: 1, VOLUNTEER: 2 };

export const ROLE_LABELS = {
  [ROLES.ADMIN]: "Admin",
  [ROLES.USER]: "Resident",
  [ROLES.VOLUNTEER]: "Volunteer",
};

export const homePathFor = (role) => {
  if (role === ROLES.ADMIN) return "/admin-dashboard";
  if (role === ROLES.VOLUNTEER) return "/volunteer-home";
  return "/";
};
