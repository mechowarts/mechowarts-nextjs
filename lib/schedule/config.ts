export function getScheduleAdminEmail() {
  const configured = process.env.SCHEDULE_ADMIN_EMAIL?.trim().toLowerCase();
  return configured && configured.length > 0 ? configured : null;
}

export function isScheduleAdminEmail(email: string | null | undefined) {
  const adminEmail = getScheduleAdminEmail();
  return Boolean(adminEmail && email && email.toLowerCase() === adminEmail);
}

export function seriesLabel(code: string) {
  return `${code} Series`;
}
