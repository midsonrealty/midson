export const leadStatuses = ['new', 'contacted', 'closed'] as const;

export type LeadStatus = (typeof leadStatuses)[number];
