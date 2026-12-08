# QOS TAP — іске қосу нұсқаулығы

## 1. Қажетті бағдарламалар
- **Node.js 18 немесе жаңасы** — https://nodejs.org (LTS нұсқасын алыңыз). Тексеру: терминалда `node -v`.
- **VS Code** — https://code.visualstudio.com

## 2. Файлдар
```
qos-tap/
├── .env            ← ОСЫНДА Gemini кілтіңізді жазасыз
├── server.js       ← сервер (кілтті жасырып, Gemini-ге сұрау жібереді)
├── public/
│   └── index.html  ← ОСЫНДА сайтыңыздың толық HTML коды
├── start.bat       ← Windows-та екі рет басып іске қосу
└── package.json
```

## 3. Gemini кілтін алу
1. https://aistudio.google.com/apikey сайтына кіріңіз.
2. **Create API key** басыңыз, кілтті көшіріңіз.

## 4. Кілтті қосу
`.env` файлын ашып, мынаны ауыстырыңыз:
```
GEMINI_API_KEY=AIzaSy...сіздің_кілтіңіз
```
Тырнақша мен бос орын қоймаңыз. Сақтаңыз (Ctrl+S).

## 5. Сайт кодын қою
`public/index.html` файлын ашып, ішіндегінің бәрін өшіріп, QOS TAP сайтыңыздың **толық** кодын қойыңыз.
Кодқа ештеңе өзгертудің қажеті жоқ — сервер оны өзі түзетеді.

## 6. VS Code-та іске қосу
1. VS Code → **File → Open Folder** → `qos-tap` папкасын таңдаңыз.
2. **Terminal → New Terminal** (немесе Ctrl+`).
3. Жазыңыз:
   ```
   npm start
   ```
4. `✅ QOS TAP іске қосылды: http://localhost:3000` шықса, браузерде http://localhost:3000 ашыңыз.
5. Тоқтату: терминалда **Ctrl+C**.

Windows-та `start.bat` файлын екі рет басып та іске қосуға болады.

## 7. Тексеру
Тіркеліп, **✨ ИИ-помощник** бетін ашыңыз. Тақырыпта «Режим: Gemini» жазылуы керек.
Сұрақ жазып көріңіз — Gemini жауап береді. Қолданушыларға кілт енгізудің қажеті жоқ.

## Қателер
| Белгі | Шешім |
|---|---|
| `node` танылмайды | Node.js орнатыңыз, VS Code-ты қайта ашыңыз |
| «.env файлына GEMINI_API_KEY жазылмаған» | `.env` ішіне кілтті жазып, серверді қайта қосыңыз (Ctrl+C → `npm start`) |
| «index.html ішінен табылмады» | `public/index.html` ішіне толық код салынбаған немесе код өзгерген |
| Терминалда `Gemini қатесі 400/403` | Кілт қате немесе шектелген — жаңа кілт алыңыз |
| `Gemini қатесі 429` | Тегін лимит бітті, біраз күтіңіз |
| Сайтты `index.html`-ді тікелей ашып қарау | Жұмыс істемейді — тек `http://localhost:3000` арқылы ашыңыз |

## Қауіпсіздік
- `.env` файлын ешкімге жібермеңіз, GitHub-қа жүктемеңіз (`.gitignore` оны өзі жасырады).
- Кілт браузерге берілмейді, сондықтан «View source» арқылы ұрлау мүмкін емес.

## 8. GitHub-қа жүктеу + интернетте іске қосу (Render)

GitHub Pages тек статикалық сайттарды қолдайды. Біздің сервер (Gemini кілтін жасыру үшін) қажет болғандықтан **Render.com** (тегін) қолданамыз.

### A. GitHub репозиторийін жасау
1. https://github.com/new → **Repository name**: `qos-tap`
2. Public таңдаңыз → **Create repository**
3. Кодты жүктеу (VS Code немесе терминал):
   ```
   cd qos-tap
   git init
   git add .
   git commit -m "QOS TAP initial"
   git branch -M main
   git remote add origin https://github.com/СІЗДІҢ_USERNAME/qos-tap.git
   git push -u origin main
   ```
   (`.env` автоматты түрде жүктелмейді — дұрыс)

### B. Render-де іске қосу
1. https://render.com → Sign up (GitHub арқылы)
2. **New → Web Service** → Connect your GitHub repo `qos-tap`
3. Settings:
   - **Name**: qos-tap
   - **Runtime**: Node
   - **Build Command**: (бос қалдырыңыз)
   - **Start Command**: `node server.js`
   - **Instance Type**: Free
4. **Environment** бөлімінде:
   - Key: `GEMINI_API_KEY` → Value: сіздің нақты Gemini кілтіңіз
   - (қаласаңыз) `GEMINI_MODEL` = `gemini-flash-latest`
5. **Create Web Service** басыңыз.
6. Бірнеше минуттан кейін сілтеме шығады: `https://qos-tap-xxxx.onrender.com`

Енді сайт интернетте ашық! ИИ-помощник жұмыс істейді.
