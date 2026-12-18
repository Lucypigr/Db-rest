# 2026-12-19 M01
完成基礎超商場景、Rapier 控制、桌面/手機操作、342 件獨立商品狀態及 12 類外觀、門體、三階畫質、音量及可重現素材下載。擴充倉庫、收銀設備和冷藏陳列。
正式 CC0 PBR 地板、紙箱、鋼架及微波爐已實際整合；商品為原創包裝與程序模型。
驗證 commit 654d54ec69a32203784d53e1215f7f0bee6b5389：[Actions #50362087661](https://github.com/Lucypigr/Db-rest/actions/runs/50362087661) 通過 TypeScript、Build、3 Vitest、7 Playwright；dist 9,991,278 bytes，軟體渲染手機尺寸樣本 16.1 FPS。12 類商品以 QA 定位及實際射線測試。四張渲染截圖在 [驗收 artifact](https://github.com/Lucypigr/Db-rest/actions/runs/50362087661/artifacts/17255527977)，已檢視，寫實度仍未達標；真機及完整正常玩家路徑待驗證。runtime audit 0，開發依賴告警 8 待處理。
未合併 main、未正式發布；無 Notion。

2026-12-19 Alpha 試玩部署：使用已驗證 artifact 原始 dist，Actions #50363923083 成功寫入 gh-pages，version.json 已核對 sourceCommit 654d54e；線上 https://lucypigr.github.io/Db-rest/ 仍為 GitHub Pages 404，待 repo 管理員啟用 Deploy from a branch → gh-pages / (root)。未合併 main，M01 尚未正式發布。

2026-12-19 Alpha 試玩已部署：Pages build and deployment #50366913573 success，gh-pages commit 479cb61eee410ea0a5b6f6020ef4fbfeb4c70b43。線上首頁 HTTP 200，version.json 確認 0.1.0-alpha / 654d54e / 50362087661。雲端瀏覽器 WebGL context 建立失敗，尚未確認 iPhone 實際遊玩；先前 CI Playwright 7/7 通過。M01 正式驗收仍未完成。
