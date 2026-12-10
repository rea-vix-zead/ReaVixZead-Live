# 雷貝斯杰德官網 | Rea_Vix_Zead

雷貝斯杰德的直播與社群官方網站。純 HTML、CSS、JavaScript，適用 GitHub Pages，無需安裝套件。

- `index.html`：直播首頁。
- `about.html`：個人介紹與互動小約定。
- `community.html`：主要 Discord、直播朋友共用社群、投稿入口與社群連結。
- `support.html`：第三方支持方式與合作聯絡。
- `social.html`：Facebook 公開動態與標示日期的 X、Instagram、Threads 固定貼文。
- `schedule.html`：Google 日曆；手機顯示行程列表，電腦顯示月曆。
- `play.html`：六項互動工具；小語、遊戲清單、最高分與調音設定只保存在訪客瀏覽器。
- `watch.html`：Twitch 直播、YouTube 精華播放清單及 Shorts 入口。

公開網站：https://rea-vix-zead.github.io/ReaVixZead-Live/

## 更新內容

編輯 `templates/` 內對應的 HTML，執行 `python build.py`，將模板與產生的八個根目錄 HTML 一起提交。請勿只改根目錄的產生檔，以免下次建置覆蓋。
首頁與播放器共用 `assets/highlights.js` 的精華播放清單 ID；新片加入該 YouTube 清單後，兩頁會跟著清單更新，排序也以清單為準，不需再設定單支影片 ID。這不會自動上傳影片或把新片加入清單。觀看入口位於首頁與播放器模板。背景音樂僅由訪客點擊播放，每次換頁保持靜音。
樣式位於 `assets/site.css`，選單與複製信箱功能位於 `assets/site.js`。

預覽：`python -m http.server 8767 --bind 127.0.0.1`。
GitHub Pages 使用 `main` 分支的根目錄。`.nojekyll` 保留靜態原始檔。

## 素材與狀態

角色主視覺採用使用者確認的黑髮紅眼形象，來源為使用者的 LINKGOODS 公開頭像。
圖像權利歸原權利人所有，不授予圖像重新散布、再製或商用授權。本站未加入 Live2D、3D 模型原始檔或本機素材目錄。

網站不宣稱即時開台狀態或固定直播時段；直播安排以 Twitch 為準。
投稿目前導向 LINKGOODS 原有表單入口，本站不收集投稿資料。
主要 Discord：https://discord.gg/UBVjfp7vX5 。首頁的 Discord 入口統一指向此處。
直播朋友共用社群：https://discord.gg/FZmGSzxWY2 ，可以和其他直播朋友聊天、交流與一起玩。

## 社群預覽更新方式

Facebook 使用官方 Page Plugin timeline，內容更新、顯示順序與延遲由 Facebook 控制。X、Instagram、Threads 為固定貼文，需在 `templates/social.html` 同步修改連結與貼文日期後重新建置；不會自動換成最新貼文。Meta 預覽延後到接近可視範圍時載入。

## 互動小宇宙
- 程式和樣式：`assets/play.js`、`assets/play.css`；模板：`templates/play.html`。
- 渡鴉小夥伴使用本站既有四張表情圖。星河小語以 Asia/Taipei 日曆日更新，同一瀏覽器同一天保持一致。
- 轉盤清單由訪客編輯，僅作遊戲靈感；不代表實況主直播安排。接櫻花每局 20 秒，離開分頁便結束該局。
- 調音台透過 `window.rvzAmbience` 控制現有環境音引擎，不建立第二套聲音；訪客的關閉設定、總音量和影片播放暫停規則繼續生效。
- 分享卡以瀏覽器 Canvas 搭配本站頭像產生 PNG；不會自動發文。上述六項工具的文字、分數與偏好只保存在訪客瀏覽器；留言板與每日統計另使用下述雲端服務。


## 星河留言板與每日統計

- 留言板及統計前端：`assets/community.js`、`assets/community.css`。星河小語共 60 句。
- 服務：https://reavixzead-starboard.workspace-533554.chatgpt.site
- 管理：https://reavixzead-starboard.workspace-533554.chatgpt.site/manage 。使用擁有者的 ChatGPT 帳號登入可查看檢舉、回覆或隱藏留言，舊待審核留言仍可在管理頁查看。
- 所有人可查看公開留言。「你家狗的狗窩」成員以 Discord 登入後可留言及檢舉。後端在送出時重新確認成員資格，通過內容與頻率檢查的留言直接公開。公開清單顯示暱稱、表情、留言、時間與管理員回覆。
- 每日訪客依台灣日期與瀏覽器匿名識別估算，同一瀏覽器每日計一次；不是精確的人數，無痕、清除資料或跨裝置可能另計。伺服器只保存每日加密雜湊，識別資料保留 31 天；不保存原始 IP。
- QR 圖為 `assets/website-qr.svg` 與 `.png`，僅編碼公開官網首頁網址。
- 管理身分與服務端密鑰由後端環境設定，不能放進此公開儲存庫。




## 2026-12-03 轉盤與分潤版位

轉盤預設 20 項遊戲、休息與學習靈感，可自訂 2～24 項，並可恢復推薦清單。僅舊版原始四項清單自動更新；訪客自訂清單保留。

各頁以 `assets/partners.css` 與 `assets/partners.js` 顯示推薦與支持輪播。寬度至少 1280px 且高度至少 640px 時，兩張 112px 寬的小卡固定在畫面左右，主內容預留空間；其他尺寸改為內容中的雙卡版位。六個入口包含酷澎、魔儲、蝦皮、Twitch、HiveBee 與歐付寶，區分分潤推薦及直播支持。每 14 秒隨機換一組，兩側不重複，也不立即重複上一組；可手動換組及暫停，滑鼠停留、鍵盤焦點或分頁隱藏時停止自動輪播。偏好減少動態的訪客預設暫停。

`assets/partners.js` 集中保存輪播文案及連結；`templates/support.html` 提供六張靜態廣告看板，日後新增平台需同步更新兩處。酷澎與魔儲使用 2026-12-03 從本人公開 LINKGOODS 核對的推薦網址。所有推薦與支持入口皆清楚標示，不宣稱固定優惠或保證收益。



