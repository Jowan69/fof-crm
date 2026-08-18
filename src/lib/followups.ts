import type { Member } from '../types';

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isOverdue(member: Member, now: Date = new Date()): boolean {
  if (!member.nextActionDueDate) return false;
  return startOfDay(new Date(member.nextActionDueDate)).getTime() < startOfDay(now).getTime();
}

export function isDueToday(member: Member, now: Date = new Date()): boolean {
  if (!member.nextActionDueDate) return false;
  return startOfDay(new Date(member.nextActionDueDate)).getTime() === startOfDay(now).getTime();
}

export function isDueThisWeek(member: Member, now: Date = new Date()): boolean {
  if (!member.nextActionDueDate) return false;
  const due = startOfDay(new Date(member.nextActionDueDate)).getTime();
  const today = startOfDay(now).getTime();
  const weekOut = startOfDay(now).getTime() + 7 * 86400000;
  return due >= today && due <= weekOut;
}

export function isDueOrOverdue(member: Member, now: Date = new Date()): boolean {
  return isOverdue(member, now) || isDueToday(member, now);
}
