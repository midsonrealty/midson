import { describe, expect, it } from 'vitest';
import { dashboardHref, parseDashboardParams } from './DashboardParams';

describe('Dashboard params', () => {
  it('reads valid params', () => {
    expect(parseDashboardParams({ lead: '12', status: 'new', search: ' rao ' })).toStrictEqual({
      lead: 12,
      status: 'new',
      search: 'rao',
    });
  });

  it('ignores invalid params', () => {
    const params = parseDashboardParams({ lead: 'x', status: 'lost', search: ['a', 'b'] });

    expect(Object.values(params).filter(Boolean)).toHaveLength(0);
  });

  it('builds an address without empty params', () => {
    expect(dashboardHref('/dashboard/leads', { search: '', status: undefined })).toBe(
      '/dashboard/leads',
    );
    expect(dashboardHref('/dashboard/leads', { search: 'a&b', lead: 3 })).toBe(
      '/dashboard/leads?search=a%26b&lead=3',
    );
  });
});
