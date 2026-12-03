# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## OAuth đăng nhập SIRS

Frontend tích hợp đăng nhập và đăng ký nhanh bằng Google, Facebook thông qua **Supabase Auth**:

- Biến môi trường tùy chọn: `VITE_SUPABASE_URL` (mặc định trỏ về Supabase project của SIRS) và `VITE_API_BASE_URL` trỏ về API Gateway.
- Trong **Supabase Dashboard → Authentication → URL Configuration**, cấu hình Redirect URLs cho từng môi trường:
  - `http://localhost:5173/auth/oauth/callback` (dev)
  - `https://sirs-frontend-web.vercel.app/auth/oauth/callback` (production)
- Sau khi nhận `access_token` từ URL fragment tại `/auth/oauth/callback`, frontend gọi `POST /api/v1/auth/oauth/callback` qua `VITE_API_BASE_URL` để đồng bộ tài khoản và vai trò SIRS (`CANDIDATE` / `RECRUITER`).

## Xác thực Số điện thoại + OTP (Firebase Phone Auth)

- **Frontend (`Vercel` / `.env`):** cấu hình `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` (và tùy chọn `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`).
- **Backend (`sirs-auth-service` trên Railway):** cấu hình `FIREBASE_PROJECT_ID` trùng với project Firebase ở trên để xác thực `firebaseIdToken` qua `POST /api/v1/auth/phone/firebase`.
- Trong **Firebase Console → Authentication → Settings → Authorized domains**, thêm `localhost` và `sirs-frontend-web.vercel.app`.
