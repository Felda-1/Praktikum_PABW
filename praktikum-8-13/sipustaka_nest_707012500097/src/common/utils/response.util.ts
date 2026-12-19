import type { Request } from 'express';
import type { PaginatedResponse, PaginationLink } from '../interfaces/paginated-response.interface.js';

export function getBaseUrl(request: Request): string {
  const forwardedProto = request.headers['x-forwarded-proto'];
  const protocol =
    typeof forwardedProto === 'string' && forwardedProto.length > 0
      ? forwardedProto.split(',')[0].trim()
      : request.protocol;

  return `${protocol}://${request.get('host')}`;
}

export function toIsoString(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function toDateOnly(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (typeof value === 'string') {
    const match = value.match(/^\d{4}-\d{2}-\d{2}/);
    if (match) return match[0];
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

export function buildPaginatedResponse<T>(
  items: T[],
  total: number,
  page: number,
  perPage: number,
  baseUrl: string,
  resourcePath: string,
  extraQuery: Record<string, string | undefined> = {},
): PaginatedResponse<T> {
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const path = `${baseUrl}${resourcePath}`;

  const pageUrl = (targetPage: number): string => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(extraQuery)) {
      if (value !== undefined && value !== '') params.set(key, value);
    }
    params.set('page', String(targetPage));
    return `${path}?${params.toString()}`;
  };

  const links: PaginationLink[] = [
    {
      url: page > 1 ? pageUrl(page - 1) : null,
      label: '&laquo; Previous',
      active: false,
    },
  ];

  for (let current = 1; current <= lastPage; current += 1) {
    links.push({
      url: pageUrl(current),
      label: String(current),
      active: current === page,
    });
  }

  links.push({
    url: page < lastPage ? pageUrl(page + 1) : null,
    label: 'Next &raquo;',
    active: false,
  });

  return {
    data: items,
    links: {
      first: pageUrl(1),
      last: pageUrl(lastPage),
      prev: page > 1 ? pageUrl(page - 1) : null,
      next: page < lastPage ? pageUrl(page + 1) : null,
    },
    meta: {
      current_page: page,
      from: items.length === 0 ? null : (page - 1) * perPage + 1,
      last_page: lastPage,
      links,
      path,
      per_page: perPage,
      to: items.length === 0 ? null : (page - 1) * perPage + items.length,
      total,
    },
  };
}
