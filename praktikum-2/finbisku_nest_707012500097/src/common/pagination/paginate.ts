import { Request } from 'express';

export interface PaginationLink {
  url: string | null;
  label: string;
  page?: number | null;
  active: boolean;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export function resolveCurrentPage(request: Request): number {
  const rawPage = Array.isArray(request.query.page)
    ? request.query.page[0]
    : request.query.page;
  if (typeof rawPage !== 'string' && typeof rawPage !== 'number') {
    return 1;
  }
  const page = Number.parseInt(String(rawPage), 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function resolveRequestPath(request: Request): string {
  return `${request.protocol}://${request.get('host')}${request.path}`;
}

function pageUrl(path: string, page: number): string {
  return `${path}?page=${page}`;
}

function pageWindow(
  currentPage: number,
  lastPage: number,
): Array<number | '...'> {
  if (lastPage <= 10) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const pages: Array<number | '...'> = [1];
  const start = Math.max(2, currentPage - 2);
  const end = Math.min(lastPage - 1, currentPage + 2);

  if (start > 2) {
    pages.push('...');
  }
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  if (end < lastPage - 1) {
    pages.push('...');
  }
  pages.push(lastPage);

  return pages;
}

export function buildPaginatedResponse<T>(options: {
  data: T[];
  total: number;
  currentPage: number;
  perPage: number;
  path: string;
}): PaginatedResponse<T> {
  const { data, total, currentPage, perPage, path } = options;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const from = data.length > 0 ? (currentPage - 1) * perPage + 1 : null;
  const to = data.length > 0 && from !== null ? from + data.length - 1 : null;
  const prevPageUrl = currentPage > 1 ? pageUrl(path, currentPage - 1) : null;
  const nextPageUrl =
    currentPage < lastPage ? pageUrl(path, currentPage + 1) : null;

  const links: PaginationLink[] = [
    {
      url: prevPageUrl,
      label: '&laquo; Previous',
      page: currentPage > 1 ? currentPage - 1 : null,
      active: false,
    },
  ];

  for (const entry of pageWindow(currentPage, lastPage)) {
    if (entry === '...') {
      links.push({ url: null, label: '...', active: false });
      continue;
    }
    links.push({
      url: pageUrl(path, entry),
      label: String(entry),
      page: entry,
      active: currentPage === entry,
    });
  }

  links.push({
    url: nextPageUrl,
    label: 'Next &raquo;',
    page: currentPage < lastPage ? currentPage + 1 : null,
    active: false,
  });

  return {
    current_page: currentPage,
    data,
    first_page_url: pageUrl(path, 1),
    from,
    last_page: lastPage,
    last_page_url: pageUrl(path, lastPage),
    links,
    next_page_url: nextPageUrl,
    path,
    per_page: perPage,
    prev_page_url: prevPageUrl,
    to,
    total,
  };
}
