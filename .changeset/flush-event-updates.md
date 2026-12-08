---
'storybook-framework-hono-vite': minor
---

Apply the Hono updates caused by a `storybook/test` event before the event call returns, so a play function can assert on the DOM right after `fireEvent` or `userEvent`.
