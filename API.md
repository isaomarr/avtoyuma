# Avtoyuma — API xəritəsi

Rollar: `CUSTOMER` (müştəri), `OWNER` (məntəqə sahibi), `ADMIN`.

Resurslar:
- **washes** — avtoyuma məntəqələri
- **services** — məntəqənin xidmətləri (xarici yuma, tam yuma, salon təmizliyi...) və qiyməti
- **bookings** — rezervlər: hansı məntəqə, hansı xidmət, hansı gün və saat

## Məntəqələr

| Method | URL | Nə edir | Kim | Uğur | Xətalar |
|---|---|---|---|---|---|
| GET | /washes | Məntəqələrin siyahısı | hər kəs | 200 | — |
| POST | /washes | Yeni məntəqə yaradır | OWNER | 201 | 400, 401, 403 |
| GET | /washes/:id | Bir məntəqə | hər kəs | 200 | 404 |
| PATCH | /washes/:id | Məntəqəni düzəldir (ad, ünvan, iş saatı) | məntəqənin sahibi | 200 | 400, 401, 403, 404 |
| DELETE | /washes/:id | Məntəqəni silir (rezervi yoxdursa) | məntəqənin sahibi, ADMIN | 204 | 401, 403, 404, 409 |
| PATCH | /washes/:id/approval | Məntəqəni təsdiqləyir / bloklayır | ADMIN | 200 | 400, 401, 403, 404 |

## Xidmətlər (məntəqənin içində)

| Method | URL | Nə edir | Kim | Uğur | Xətalar |
|---|---|---|---|---|---|
| GET | /washes/:id/services | Məntəqənin xidmətləri və qiymətləri | hər kəs | 200 | 404 |
| POST | /washes/:id/services | Məntəqəyə xidmət əlavə edir | məntəqənin sahibi | 201 | 400, 401, 403, 404 |
| PATCH | /services/:id | Xidmətin qiymətini / müddətini dəyişir | məntəqənin sahibi | 200 | 400, 401, 403, 404 |
| DELETE | /services/:id | Xidməti silir | məntəqənin sahibi | 204 | 401, 403, 404 |

## Saatlar və rezervlər

| Method | URL | Nə edir | Kim | Uğur | Xətalar |
|---|---|---|---|---|---|
| GET | /washes/:id/slots?date=2026-12-12 | O günün boş və dolu saatları | hər kəs | 200 | 400, 404 |
| POST | /washes/:id/bookings | Saatı rezerv edir | CUSTOMER | 201 | 400, 401, 403, 404, 409 |
| GET | /washes/:id/bookings | Məntəqənin bütün rezervləri | məntəqənin sahibi | 200 | 401, 403, 404 |
| GET | /bookings/:id | Bir rezerv | rezervin sahibi, məntəqənin sahibi | 200 | 401, 403, 404 |
| PATCH | /bookings/:id | Statusu dəyişir (ödənildi, gəldi, tamamlandı) | məntəqənin sahibi | 200 | 400, 401, 403, 404 |
| DELETE | /bookings/:id | Rezervi ləğv edir, saat boşalır | rezervin sahibi | 204 | 401, 403, 404 |
| GET | /me/bookings | Mənim rezervlərim | daxil olmuş istifadəçi | 200 | 401 |
| GET | /me/washes | Mənim məntəqələrim | OWNER | 200 | 401, 403 |

## Qeydlər

- Tutulmuş saatı ikinci dəfə rezerv etmək **409 Conflict** qaytarır.
- Keçmiş saatı və ya məntəqənin iş saatından kənar vaxtı rezerv etmək **400** qaytarır.
- Təsdiqlənməmiş (admin baxmamış) məntəqə `GET /washes` siyahısında görünmür.
