# Inkwell — Article Writer & AI Summarizer

A full-stack article platform with AI-powered summaries, Elasticsearch full-text search, Redis caching, and role-based access control.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), Tailwind CSS, Zustand, React Hook Form |
| Backend | Node.js, Express.js, JWT, bcrypt |
| Database | MongoDB + Mongoose |
| Search | Elasticsearch 8 |
| Cache | Redis (ioredis) |
| AI | Google Gemini 1.5 Flash |

---

## Project Structure

```
article-app/
├── backend/
│   └── src/
│       ├── config/          # DB, Redis, Elasticsearch connections
│       ├── controllers/     # Route handler logic
│       ├── middleware/       # Auth, validation, error handling
│       ├── models/          # Mongoose schemas
│       ├── routes/          # Express routers
│       ├── scripts/         # syncToElasticsearch.js
│       ├── services/        # Elasticsearch, Redis, Gemini services
│       └── utils/           # Shared helpers
├── frontend/
│   └── src/
│       ├── app/             # Next.js App Router pages
│       ├── components/      # Reusable UI components
│       ├── context/         # AuthProvider
│       ├── hooks/           # useArticles, useAuth
│       ├── services/        # Axios API functions
│       ├── store/           # Zustand auth store
│       └── utils/           # Frontend helpers
└── docker-compose.yml       # Local services (Mongo, Redis, ES)
```

---

## Prerequisites

- Node.js 18+
- Docker & Docker Compose (for local services)
- Google Gemini API key → [Get one here](https://aistudio.google.com/app/apikey)

---

## Setup

### 1. Start local services

```bash
docker-compose up -d
```

This starts MongoDB on `27017`, Redis on `6379`, and Elasticsearch on `9200`.

### 2. Backend setup

```bash
cd backend
npm install

# Copy and fill in your environment variables
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/article_writer
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=7d
ELASTICSEARCH_URL=http://localhost:9200
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=http://localhost:3000
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

```bash
cd frontend
npm install

cp .env.example .env.local
```

Edit `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

App runs at **http://localhost:3000**

---

## Sync MongoDB → Elasticsearch

After adding articles via MongoDB or the app, sync them to Elasticsearch:

```bash
cd backend
npm run sync
```

The script is **idempotent** — running it multiple times will upsert, not duplicate.

---

## API Reference

### Auth

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/signup` | Register user | No |
| POST | `/api/auth/login` | Login, returns JWT | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Articles

| Method | Endpoint | Description | Auth | Role |
|--------|----------|-------------|------|------|
| GET | `/api/articles` | List articles (paginated) | Yes | any |
| POST | `/api/articles` | Create article | Yes | user |
| GET | `/api/articles/:id` | Get single article | Yes | any |
| PUT | `/api/articles/:id` | Update article | Yes | owner |
| DELETE | `/api/articles/:id` | Delete article | Yes | owner |
| GET | `/api/articles/search?q=keyword` | Elasticsearch search | Yes | any |
| GET | `/api/articles/:id/summary` | AI summary (cached) | Yes | any |

### Pagination query params

```
GET /api/articles?page=1&limit=10
```

### Search query params

```
GET /api/articles/search?q=javascript&page=1&limit=10
```

---

## Key Design Decisions

### Elasticsearch soft-delete
Articles are **never physically deleted** from Elasticsearch. Instead, a `isDeleted: true` flag is set. This preserves search history and audit trails while excluding deleted docs from search results.

### Redis summary caching
```
Key:  summary:{articleId}
TTL:  7 days
```
- First request → Gemini API call, result stored in Redis
- Subsequent requests → served from Redis instantly
- When article content is updated → cache is invalidated automatically

### Role-based access
- **User**: Create, read, update, delete own articles only
- **Admin**: Read and search all articles (cannot create/edit/delete)

### JWT flow
1. Login → server returns signed JWT (7 day expiry)
2. Client stores in `localStorage`
3. Axios interceptor attaches `Authorization: Bearer <token>` to every request
4. Backend `protect` middleware verifies token and fetches user on each request

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Login form |
| `/signup` | Registration form |
| `/dashboard` | Overview + recent articles |
| `/articles` | Article list + search |
| `/articles/create` | New article form |
| `/articles/[id]` | Article detail + AI summary |
| `/articles/[id]/edit` | Edit article |

---

## Environment Variables Reference

### Backend

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 5000) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWTs — use 32+ random chars in production |
| `JWT_EXPIRES_IN` | No | Token TTL (default: 7d) |
| `ELASTICSEARCH_URL` | Yes | Elasticsearch node URL |
| `REDIS_URL` | Yes | Redis connection URL |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `FRONTEND_URL` | No | Allowed CORS origin |

### Frontend

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL |

---

## Production Notes

1. **JWT_SECRET**: Use a cryptographically random 64-char string
2. **MongoDB**: Use MongoDB Atlas or a replica set for production
3. **Elasticsearch**: Enable `xpack.security.enabled=true` with proper credentials
4. **Redis**: Use Redis Cloud or ElastiCache with a password
5. **CORS**: Set `FRONTEND_URL` to your actual domain
6. **HTTPS**: Terminate TLS at the load balancer or reverse proxy (nginx)

---

## License

MIT
