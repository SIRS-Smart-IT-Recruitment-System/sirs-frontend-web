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

Khi chạy Vite hoặc build trên Vercel, cấu hình `VITE_AUTH_OIDC_ISSUER` bằng URL issuer
của realm xác thực SIRS và `VITE_AUTH_OIDC_CLIENT_ID` bằng client ID công khai của
ứng dụng web. Với Docker, truyền hai giá trị này dưới dạng build arguments.

Client OIDC cần hỗ trợ Authorization Code với PKCE S256. Trong Keycloak, cấu hình
hai nhà cung cấp với alias `google` và `facebook`, rồi đăng ký redirect URI chính xác
`<địa chỉ frontend>/auth/oauth/callback` và Web Origin tương ứng cho từng môi trường.
Sau khi lấy access token, frontend gọi `POST /api/v1/auth/oauth/callback` qua
`VITE_API_BASE_URL` để nhận tài khoản và vai trò SIRS.
