# Welcome to your project

## Project info

This repository contains a Vite + React project. To run it locally, ensure you have Node.js and npm installed.

Follow these steps:

```sh
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>
npm install
npm run dev
```

## Security enhancements

- Metadata is encrypted using AES-256‑GCM and embedded with steganography.
- SHA-256 hash of the original metadata is calculated and verified on decode to catch tampering.
- New `/verify` page allows uploading an image and password to decrypt and validate metadata.
- Added a Pic‑2‑Pic edit page (`/edit`) where users upload an existing image, apply a prompt‑based transformation, and embed the same encrypted metadata structure.

## Technologies

- Vite
- TypeScript
- React
- Tailwind CSS


## Image Generation (Randomized)

The original version of this project relied on the Hugging Face Inference API to
produce images from user prompts. That dependency has been removed; pressing the
**Generate Image** button now creates a random coloured canvas in the browser.
All user inputs (name, prompt and password) are now mandatory – the form will not
submit unless every field is filled in. The prompt value is stored with the
metadata but is otherwise ignored by the random generator.

This simplifies the setup—there is no longer any requirement for API tokens or
proxy configuration, and the site will work out-of-the-box with `npm run dev`.

## Deployment

- Deploy this site using your preferred hosting provider (Vercel, Netlify, or your own server.

  **Note:** the Hugging Face API token should never be exposed client-side. In production you must use a
  server-side proxy or function (e.g. Netlify functions, Vercel serverless, or your own backend) to forward
  requests and attach the `Authorization` header. See the Vite proxy configuration in `vite.config.ts` for a
  development example.

For custom domain and deployment instructions, refer to your hosting provider's documentation.
