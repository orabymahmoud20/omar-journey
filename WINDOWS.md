# تشغيل رحلة عمر على ويندوز (برنامج مستقل)

مش محتاج تفهم برمجة. اتبع الخطوات بالترتيب.

## قبل ما تبدأ (مرة واحدة بس)
1. نزّل وثبّت **Node.js** (النسخة LTS) من https://nodejs.org وكمّل Next لحد Finish.
2. نزّل وثبّت **Git** من https://git-scm.com لو مش مثبت عندك.
3. اقفل أي PowerShell مفتوح وافتح واحد جديد.

## تنزيل اللعبة
افتح PowerShell واكتب:

```
git clone https://github.com/orabymahmoud20/omar-journey.git
cd omar-journey
npm install
```

(الـ `npm install` بياخد كام دقيقة في أول مرة. عادي لو ظهرت تحذيرات.)

## الطريقة 1: تشغيل اللعبة فورًا
```
npm run play
```
هتفتح اللعبة في نافذة مستقلة.

## الطريقة 2: عمل ملف تثبيت (Setup)
```
npm run installer
```
بعد ما يخلص، هتلاقي الملفات في فولدر `release` جوه فولدر اللعبة:
- ملف **Setup .exe** للتثبيت زي أي برنامج، وهيعمل أيقونة على سطح المكتب.
- ملف **portable .exe** بيشتغل مباشرة من غير تثبيت.

## تحديث اللعبة بعد أي تعديل جديد
```
cd omar-journey
git pull
npm install
npm run installer
```

## لو حصلت مشكلة
- **`npm` غير معروف:** اقفل PowerShell وافتحه من جديد بعد تثبيت Node.js.
- **رسالة عن Symbolic link أو Permission وقت `npm run installer`:** افتح PowerShell بـ Run as administrator وجرب تاني، أو فعّل Developer Mode من إعدادات ويندوز.
- **مفيش صوت:** تأكد إن صوت الجهاز شغال وإن زر الصوت جوه اللعبة مش مكتوم.
