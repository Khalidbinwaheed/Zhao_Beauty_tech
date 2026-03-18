# Environment Setup

This project is a Vite + React + TypeScript frontend that talks to **Supabase** and optionally uses **Cloudinary** for image uploads.

## Required variables (create a local `.env` file)

Vite only exposes environment variables that start with `VITE_`.

### Supabase (required)

- `VITE_SUPABASE_URL`: Supabase Project URL (Supabase → Project Settings → API)
- `VITE_SUPABASE_ANON_KEY`: Supabase anon/public key (Supabase → Project Settings → API)

### Cloudinary (required only if you use image upload)

- `VITE_CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `VITE_CLOUDINARY_UPLOAD_PRESET`: Unsigned upload preset name (defaults to `ml_default` in code)

## Example `.env` (copy/paste)

```bash
VITE_SUPABASE_URL=YOUR_SUPABASE_URL_HERE
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY_HERE
VITE_CLOUDINARY_CLOUD_NAME=YOUR_CLOUDINARY_CLOUD_NAME_HERE
VITE_CLOUDINARY_UPLOAD_PRESET=ml_default
```

