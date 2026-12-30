# Request form sender

A small Cloudflare Worker that emails the website's request form. It stores and logs nothing.

1. In Cloudflare, open Email Service > Email Routing > Destination Addresses and add the address in
   `wrangler.toml`. Its owner clicks the link in the email Cloudflare sends.
2. Create a Worker from this repository with `form-worker` as the root directory (or run
   `npx wrangler deploy` in this folder).
3. Put the Worker's `https://….workers.dev` address in `FORM_ENDPOINT` in `index.html`.

While `FORM_ENDPOINT` is empty, the form says the request was not sent and shows it to copy.
