# Test Platforma API

Onlayn test tizimi uchun backend API — o'qituvchi test yaratadi, savol qo'shadi, nashr qiladi; o'quvchi testni yechib natija oladi.

## Talablar
- .NET SDK
- PostgreSQL

## O'rnatish

1. TestPlatforma.WebApi/appsettings.json faylida connection stringni o'z PostgreSQL parolingizga moslang.
2. Migration qo'llash — Visual Studio'da Package Manager Console:
   Update-Database -Project TestPlatforma.Data -StartupProject TestPlatforma.WebApi
3. Ishga tushirish: TestPlatforma.WebApi'ni Startup Project qilib, Ctrl+F5 bosing.
4. Scalar orqali API hujjati: https://localhost:7107/scalar/v1

## Arxitektura

4 qatlamli monolit:
- Domain — entitylar (Subject, Test, Question, AnswerOption, TestAttempt, StudentAnswer)
- Data — AppDbContext, generic Repository
- Service — DTO, biznes qoidalari, servicelar
- WebApi — Controllerlar, ApiResponse<T> formati, global exception middleware

## Asosiy endpointlar
- POST /api/subjects — fan yaratish
- POST /api/tests — test yaratish
- POST /api/tests/{testId}/questions — savol qo'shish
- PATCH /api/tests/{id}/publish — testni nashr qilish
- GET /api/student-tests/{id} — o'quvchi uchun test
- POST /api/student-tests/{id}/submit — javob topshirish
- GET /api/tests/{id}/results — natijalar ro'yxati