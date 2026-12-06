# Domen: Avtoyuma növbəsi (Slot)

**1. Nə məhduddur? İki nəfər onu eyni anda götürmək istəsə, nə pis olar?**
Bir boksda eyni saatda yalnız bir maşın yuyula bilər. "Yuma 28" məntəqəsinin 1 nömrəli boksunda şənbə 11:00 bir dənədir. İki müştəri eyni saniyədə həmin saatı rezerv edir, ikisi də "təsdiqləndi" alır, şənbə səhər iki maşın eyni boksun qarşısında növbəyə düzülür və biri geri qayıtmalı olur.

**2. App-dan kimlər istifadə edir?**
- **Müştəri (CUSTOMER):** boş saatı seçib öz maşını üçün rezerv edir və öz rezervini ləğv edir.
- **Məntəqə sahibi (OWNER):** yalnız öz məntəqəsinin xidmətlərini və qiymətlərini dəyişir (məs. "Tam yuma" 25 AZN → 30 AZN), başqa məntəqənin qiymətinə toxuna bilməz; öz məntəqəsinin rezervlərini görür.
- **Admin (ADMIN):** yeni qoşulan məntəqələri yoxlayıb təsdiqləyir və ya bloklayır.

**6. Nə "bir müddət sonra" öz-özünə baş verməlidir?**
Müştəri rezerv edib 15 dəqiqə ərzində ödəniş etməsə, rezerv öz-özünə ləğv olunur və saat yenidən boş olur. Bir də: müştəri saatından 15 dəqiqə keçənədək gəlməsə (sahib "gəldi" qeyd etməyibsə), rezerv avtomatik "gəlmədi" (NO_SHOW) statusuna keçir və boks növbəti maşına açılır.
