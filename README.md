# Jobtik Admin Frontend

Frontend admin panel được xây dựng bằng React 19 và Vite, sử dụng Ant Design cho UI components.

## 📋 Yêu cầu hệ thống

Trước khi bắt đầu, đảm bảo máy tính của bạn đã cài đặt:

- **Node.js**: >= 20.0.0 (LTS recommended)
- **npm**: >= 10.0.0

### Kiểm tra phiên bản

```bash
node -v
npm -v
```

### Cài đặt Node.js

Nếu chưa có Node.js, bạn có thể cài đặt bằng:

- **nvm (Node Version Manager)** - Khuyến nghị:

  ```bash
  # macOS/Linux
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

  # Sau đó
  nvm install 20
  nvm use 20
  ```

- Hoặc tải từ [nodejs.org](https://nodejs.org/)

## 🚀 Cài đặt

### Bước 1: Clone repository

```bash
git clone <repository-url>
cd jobtik-fe
```

### Bước 2: Cài đặt dependencies

```bash
npm install
```

### Bước 3: Cấu hình môi trường

Tạo file `.env.local` từ `.env.local.example` (nếu có):

```bash
cp .env.local.example .env.local
```

Hoặc tạo file `.env.local` mới với nội dung:

```env
# API URL - Để trống nếu dùng Vite proxy (development)
# Hoặc set URL backend nếu chạy riêng biệt
VITE_APP_API_URL=http://localhost:8000

# OAuth Client Credentials (từ Laravel Passport)
VITE_APP_CLIENT_ID=your_client_id_here
VITE_APP_CLIENT_SECRET=your_client_secret_here

# App Name
VITE_APP_NAME=Jobtik
```

**Lưu ý**:

- Trong môi trường development, nếu backend chạy trên `http://localhost:8000`, bạn có thể để `VITE_APP_API_URL` trống. Vite sẽ tự động proxy các request đến `/admin`, `/api`, `/oauth` đến backend.
- `VITE_APP_CLIENT_ID` và `VITE_APP_CLIENT_SECRET` được lấy từ Laravel Passport sau khi chạy `php artisan passport:install` hoặc `php artisan passport:client --password`.

### Bước 4: Chạy Development Server

```bash
npm run dev
```

Server sẽ chạy tại: `http://localhost:5173`

Vite sẽ tự động:

- Hot Module Replacement (HMR)
- Proxy API requests đến backend (`http://localhost:8000`)

## 🏗️ Build cho Production

### Build

```bash
npm run build
```

Output sẽ được tạo trong thư mục `dist/` (hoặc `../jobtik-be/public` nếu đã cấu hình).

### Preview Production Build

```bash
npm run preview
```

### Build và tích hợp với Laravel

Nếu bạn muốn Laravel serve frontend (production setup):

1. Cấu hình `vite.config.js` để build vào Laravel public folder:

```javascript
build: {
  outDir: '../jobtik-be/public',
  emptyOutDir: true,
  manifest: true
}
```

2. Build frontend:

```bash
npm run build
```

3. Cấu hình Laravel routes (`routes/web.php`) để serve `index.html`:

```php
Route::get('/{any}', function () {
    return file_get_contents(public_path('index.html'));
})->where('any', '^(?!api|admin|oauth).*$');
```

4. Chạy Laravel server:

```bash
cd ../jobtik-be
php artisan serve
```

Truy cập ứng dụng tại: `http://localhost:8000`

## 🛠️ Development Tools

### Linting

Kiểm tra lỗi code:

```bash
npm run lint
```

Tự động sửa lỗi:

```bash
npm run lint:fix
```

### Formatting

Format code:

```bash
npm run format
```

Kiểm tra format (không sửa):

```bash
npm run format:check
```

### Tailwind CSS

Build Tailwind CSS:

```bash
npm run tailwind:build
```

Watch mode cho Tailwind:

```bash
npm run tailwind:watch
```

## 📁 Cấu trúc thư mục

```
jobtik-fe/
├── public/                 # Static files
├── src/
│   ├── components/         # Reusable components
│   │   ├── layouts/        # Layout components
│   │   └── ...             # Other components
│   ├── config/             # Configuration files
│   ├── i18n/               # Internationalization
│   │   └── locales/        # Translation files (vn.json, en.json)
│   ├── pages/              # Page components
│   │   ├── dashboard/      # Dashboard page
│   │   ├── collaborator/   # Collaborator management
│   │   └── ...             # Other pages
│   ├── routes/             # Route definitions
│   ├── services/           # API services
│   │   ├── Api.jsx        # Axios client
│   │   ├── apiPath.jsx    # API endpoints
│   │   └── index.jsx      # API service wrapper
│   ├── store/              # Redux store
│   ├── utils/              # Utility functions
│   ├── App.jsx            # Root component
│   └── main.jsx           # Entry point
├── .env.local              # Environment variables
├── package.json            # Dependencies
├── vite.config.js          # Vite configuration
└── tailwind.config.js      # Tailwind CSS configuration
```

## 🔐 Authentication

Frontend sử dụng OAuth2 (Laravel Passport) cho authentication.

### Login Flow

1. User nhập username/password
2. Frontend gửi request đến `/oauth/token` với:
   - `grant_type`: `password`
   - `client_id`: từ `VITE_APP_CLIENT_ID`
   - `client_secret`: từ `VITE_APP_CLIENT_SECRET`
   - `username`: email của user
   - `password`: password của user

3. Backend trả về:
   - `access_token`: JWT token (lưu trong sessionStorage hoặc cookie nếu "Remember Me")
   - `refresh_token`: Token để refresh access token (lưu trong cookie nếu "Remember Me")

4. Frontend lưu tokens và sử dụng `access_token` trong header của mọi API request:
   ```
   Authorization: Bearer {access_token}
   ```

### Remember Me

- Nếu user chọn "Remember Me", tokens sẽ được lưu trong cookies (30 ngày)
- Nếu không, tokens chỉ lưu trong sessionStorage (mất khi đóng browser)

### Auto Refresh Token

Khi `access_token` hết hạn (401 response), frontend tự động:

1. Lấy `refresh_token` từ cookie hoặc sessionStorage
2. Gọi `/oauth/token` với `grant_type: refresh_token`
3. Cập nhật `access_token` mới
4. Retry request ban đầu

## 🌐 Internationalization (i18n)

Ứng dụng hỗ trợ đa ngôn ngữ (Tiếng Việt và Tiếng Anh).

### Sử dụng translation

```jsx
import { useTranslation } from 'react-i18next'

const MyComponent = () => {
  const { t } = useTranslation()

  return <div>{t('common.welcome')}</div>
}
```

### Thêm translation key

1. Thêm key vào `src/i18n/locales/vn.json`:

```json
{
  "myModule": {
    "title": "Tiêu đề"
  }
}
```

2. Thêm key vào `src/i18n/locales/en.json`:

```json
{
  "myModule": {
    "title": "Title"
  }
}
```

3. Sử dụng trong component:

```jsx
{
  t('myModule.title')
}
```

## 🎨 UI Components

### Ant Design

Ứng dụng sử dụng [Ant Design](https://ant.design/) cho UI components.

### Custom Components

- `Table`: Data table với search và pagination
- `ModalForm`: Modal form cho create/edit/view
- `ButtonActionTable`: Action buttons trong table
- `ButtonConfirmDelete`: Delete confirmation button
- `StatusTag`: Status display với colors
- `Select`: Select component với API integration

## 📡 API Integration

### Axios Client

File `src/services/Api.jsx` chứa axios client với:

- Request interceptor: Thêm `Authorization` header
- Response interceptor: Xử lý 401 (refresh token), error handling
- Tự động convert snake_case ↔ camelCase

### API Paths

File `src/services/apiPath.jsx` chứa tất cả API endpoints.

### API Service

File `src/services/index.jsx` chứa wrapper functions:

- `get()`, `post()`, `put()`, `delete()`, `patch()`
- Tự động xử lý success/error callbacks

### Sử dụng trong component

```jsx
import { useQuery, useMutation } from '@tanstack/react-query'
import axiosClient from '../services/Api'
import { CATEGORY_API } from '../services/apiPath'

// GET request
const { data, isLoading } = useQuery({
  queryKey: ['categories'],
  queryFn: async () => {
    const res = await axiosClient.get(CATEGORY_API.LIST)
    return res
  }
})

// POST request
const createMutation = useMutation({
  mutationFn: async form => {
    return new Promise((resolve, reject) => {
      apiService.post(
        CATEGORY_API.CREATE,
        form,
        data => resolve(data),
        error => reject(error)
      )
    })
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['categories'] })
  }
})
```

## 🔄 State Management

### Redux Toolkit

Sử dụng Redux Toolkit cho global state (auth, user, permissions).

### React Query

Sử dụng TanStack Query (React Query) cho server state (API data).

## 🐛 Troubleshooting

### Lỗi "Cannot find module"

```bash
rm -rf node_modules package-lock.json
npm install
```

### Lỗi Vite "Outdated Optimize Dep"

```bash
rm -rf node_modules/.vite
npm run dev -- --force
```

### Lỗi CORS

- Đảm bảo backend đã cấu hình CORS đúng
- Hoặc sử dụng Vite proxy (development)

### Lỗi "renderExtra is not a function"

Đảm bảo `renderExtra` được truyền trực tiếp, không gọi như function:

```jsx
// ✅ Đúng
extra={renderExtra}

// ❌ Sai
extra={renderExtra()}
```

### Lỗi build production

```bash
# Clear cache
rm -rf node_modules/.vite dist

# Rebuild
npm run build
```

## 📖 Tài liệu tham khảo

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Ant Design](https://ant.design/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Redux Toolkit](https://redux-toolkit.js.org/)

## 📄 License

MIT License
