# Bear Olive website 1.0, review version

Branch v1. The current site stays on main.

Forms do not send yet.

## Two domains

- www.bearolive.com.au is English, from the pages at the root.
- www.bertrandoliveira.com is French, from the pages in `/fr`, shown without `/fr` in the address.
- `middleware.js` does the routing. List every new French page in it.
- The switch (`class="lng"`) and the `hreflang` links use the full domain, never a path. Each page holds the switch twice: in the HTML and in the encoded copy (`text/x-dc-src`) that runtime.js draws from.
- To try it before the DNS is live, add `?site=fr` or `?site=en` to a preview address (`?site=off` to stop).
