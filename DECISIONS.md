# Rendering decisions

| Page | Strategy | Reason |
| --- | --- | --- |
| / | SSG | The campus introduction and local event imagery are fixed. A Client Component lets visitors preview each series and follow its catalogue search. Building the page ahead of time keeps the first visit independent of the API. |
| /resources | SSR, force-dynamic | Each search and page number selects a different set of events. The catalogue reads current availability with an uncached fetch. |
| /resources/[id] | On-demand ISR, 60 seconds | The first visit generates a detail page, then cached details can be reused for one minute. The API checks capacity again when accepting a reservation. Missing events use the custom 404. |
| /dashboard | Dynamic server page and Client Component | The server verifies the student session and retrieves event choices. TanStack Query handles the private list, optimistic insert, rollback and refetch in the browser. |
| /login | Dynamic page and Client Component | The server checks the requested return path. The form handles credentials and inline feedback interactively. |
| /staff | Dynamic server page and Client Component | The server checks staff membership. The desk loads private records through a separately protected Route Handler and refreshes after status changes. |
| /staff/events | Dynamic server page and Client Component | The server verifies staff access. The editor reads the current event list and invalidates cached event details after a successful mutation. |
| Custom 404 | Static fallback | A missing resource displays recovery navigation without another API read. |

