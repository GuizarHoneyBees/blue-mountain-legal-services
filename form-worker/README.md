# Request form sender

A small Cloudflare Worker that emails the website's request form. It stores and logs nothing.

1. In Cloudflare, open Email Service > Email Routing > Destination Addresses and add the inbox that should
   receive requests. Its owner clicks the link in the email Cloudflare sends.
2. Create a Worker named `blue-mountain-requests` with the code in `src/index.js`, a Send Email binding named
   `EMAIL`, and a secret named `SEND_TO` holding that inbox's address.
3. Put the Worker's `https://….workers.dev` address in `FORM_ENDPOINT` in `index.html`.
4. Once this folder is on `main`, connect the Worker to this repository with `form-worker` as the root directory.
   That adds the limit of 5 requests a minute and deploys later changes.

To change who receives requests, verify the new address, then update `SEND_TO`.

While `FORM_ENDPOINT` is empty, the form says the request was not sent and shows it to copy.

Email goes out from the Cloudflare account's own `workers.dev` address, so bmlegalservices.com can stay at
Squarespace. Cloudflare's documentation is inconsistent about this, so confirm it with a real test. If Cloudflare
refuses that sender, set the `SEND_FROM` variable to an address on a domain already set up for Email Sending there.
