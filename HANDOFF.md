# 2026-12-19 M01 / v0.1.0 候選版
分支 dev/m01-a；已驗證程式 commit 654d54ec69a32203784d53e1215f7f0bee6b5389。
CI [#50362087661](https://github.com/Lucypigr/Db-rest/actions/runs/50362087661)：TypeScript、Build、3 Vitest、7 Playwright 通過；dist 9,991,278 bytes；手機尺寸 Chromium 軟體渲染樣本 16.1 FPS，非真機。
[驗收產物](https://github.com/Lucypigr/Db-rest/actions/runs/50362087661/artifacts/17255527977) 含 dist、四區截圖、素材清單、runtime audit。
已實作 Rapier 移動碰撞、桌面/手機控制、342 件庫存（12 類）、商品拿取/查看/旋轉/放置、門、三階畫質與音量。12 類商品以 QA 定位後實際互動射線驗證拿取、櫃檯放置、再拿取、歸位，不等於全場景正常路徑驗收。
正式 CC0 PBR 地板、紙箱、鋼架、微波爐已匯入。四張截圖已檢視：店內及設備仍偏原型，陳列密度、牆面與室外細節、冷藏櫃及包裝寫實度仍不足。倉庫有擴充。下一步先改善正式美術、完整玩家路徑和門體碰撞，再做真機效能、發行驗收。
runtime audit 0；開發依賴告警 8 待處理。未合併 main，未部署，無 Notion。不提前 M02。

2026-12-19 Alpha 試玩部署：使用已驗證 artifact 原始 dist，Actions #50363923083 成功寫入 gh-pages，version.json 已核對 sourceCommit 654d54e；線上 https://lucypigr.github.io/Db-rest/ 仍為 GitHub Pages 404，待 repo 管理員啟用 Deploy from a branch → gh-pages / (root)。未合併 main，M01 尚未正式發布。

2026-12-19 Alpha 試玩已部署：Pages build and deployment #50366913573 success，gh-pages commit 479cb61eee410ea0a5b6f6020ef4fbfeb4c70b43。線上首頁 HTTP 200，version.json 確認 0.1.0-alpha / 654d54e / 50362087661。雲端瀏覽器 WebGL context 建立失敗，尚未確認 iPhone 實際遊玩；先前 CI Playwright 7/7 通過。M01 正式驗收仍未完成。
