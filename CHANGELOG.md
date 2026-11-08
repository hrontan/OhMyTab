# Changelog / 変更履歴 / 更新记录

[English](#english) / [日本語](#日本語) / [简体中文](#简体中文)

Version-specific changes are listed below. Current procedures: [English usage](docs/usage.md), [日本語の使い方](docs/usage-ja.md), [简体中文使用指南](docs/usage-zh_CN.md), [development](docs/development.ja.md).

## English

### 3.0.0

- Never treat tabs that are still opening (an empty URL in Chrome, `about:blank` in Firefox) as duplicates, so duplicate cleanup no longer closes freshly opened, still-loading tabs. URL sorting no longer fails when such a tab is present.
- Firefox builds no longer pass the Chrome-only `groupId` option to tab queries.
- In Chrome, a context-menu request from a popup or other non-normal window is no longer run against the focused normal window; it is reported as not executed, as in Firefox.
- On Microsoft Edge, closing system pages now also closes the new tab shown in the focused window. Edge refuses to remove that tab, so OhMyTab first switches to the nearest tab in the same window that stays open. If every tab in the window is being closed, that new tab stays open.
- Declare in the Firefox manifest that the extension collects no data (`data_collection_permissions`).
- Match URL rules in time proportional to the URL length and the pattern size, so patterns such as `*a*a*a*b` no longer slow down on long URLs. A pattern that the matcher cannot run is rejected as an invalid rule.
- A confirmed operation stops if a target tab moves to another URL before it runs. In Firefox, a tab whose page cancels closing is reported as not closed.
- Firefox no longer offers tab grouping in saved workflows.

- Run saved workflows through the page context menu and target preview; improve inline help, advanced URL controls and saved-workflow loading. Clarify browser sync storage and manual execution before quitting.

- Separate workflow selection, editing, primary save and saved-item actions; collapse URL conditions and move protection settings into advanced groups. Put saved workflows alongside other operation menus; add explicit editor target inspection and confirmed closing of a single rule’s targets.
- Improve options layout and Japanese labels; show explicit saved-version or overwrite choices only for conflicts and unconfirmed saves.
- Add named saved workflows with explicit save and confirmed execution from the page context menu.
- Add session-aware tab protection, optional global preview and bounded in-memory undo for eligible closed HTTP(S) tabs.
- Add settings JSON export/import (format version 1), local URL-rule storage and recovery handling for interrupted settings writes.
- Rework tab ordering and operation planning; split Chrome/Firefox builds into four independent entries. Move development tooling to TypeScript 7 and pnpm 12.
- Separate product documentation and development procedures from internal Agent records.

- Settings page: one tab per group (behavior, context menu, icon count, advanced, settings backup, saved workflows), keyboard navigation, a dark theme that follows the system, and the save status kept in view. Ask before deleting a saved workflow or all restore records.
- Confirmation page: each target shows its title, URL and window number instead of browser IDs, with the time left before the plan expires and a button that returns to the requesting tab. Confirming while another operation runs keeps the plan for a retry.
- Restore page: entries show page titles, and an empty list is reported as empty rather than unavailable.
- Saved workflows: reorder rules, count the open tabs each rule matches (on request only), and export or import workflows as their own JSON.
- Restore v2 behavior: host names with underscores work with domain operations, the context menu offers parent rows such as `github.io` again, and URL rules saved by v2 that the stricter syntax rejects are skipped line by line instead of stopping every operation.
- Fix: tab grouping put system and local pages into an untitled group; extracting a domain to a new window reversed the tab order; confirming grouping through the preview could fail after grouping; in Firefox, reloading discarded tabs did not wait for the pages to load.
- Faster confirmed runs and fewer storage reads on busy browsers; the confirmation no longer expires because an unrelated tab changed its title or started playing audio.

### Update 2.0

- Add the function to close tabs that match patterns.
- Add the function to create tab groups.
- Support Manifest V3
- Require Chrome 123 or later, or Firefox 112 or later (desktop).
- Reduce slowdowns and freezes with many tabs, and show a red "!" on the icon when a request is not executed.
- Fix minor issues

### Update 1.11

- Add two menu into the context menu.
- Refactor the source code

### Update 1.10

- Fix minor issue.

### Update 1.9

- Fix issue that the number shown in the icon badge is not updated when the extension is triggered from the context menu.

### Update 1.8

- Fix minor issue.

### Update 1.7

- Fix the issue of asynchronous processing.
- Add the option to apply some function only for the current windows.
- Add the option to count tabs for each windows on the icon badge.
- Add the option to add "Close tabs in the same domain" to the context menu.
- Add the option to add "Merge tabs into one window" to the context menu.

### Update 1.6

- Fix the issue that this extension unexpectedly handled chrome app tabs and popups.

### Update 1.5

- Close Chrome Extension Tabs(chrome-extension://) when close system tabs option is enabled.

### Update 1.4

- Add function to close search engine result tabs. You can enable it on option page.
- Speedup extension.

### Update 1.3

- Add function to close system tabs. You can enable it on option page.

## 日本語

### 3.0.0

- 読み込みが確定していない開いた直後のタブ（ChromeではURLが空、Firefoxでは `about:blank`）を重複とみなさないよう修正。重複タブの整理で読み込み中のタブが閉じられなくなり、そのようなタブがあってもURL順の並べ替えが失敗しなくなった
- Firefox版でChrome専用の `groupId` 指定をタブの検索に渡さないよう修正
- Chromeで、popupなど通常ではないウィンドウからの右クリックメニュー操作を、フォーカス中の通常ウィンドウで代用して実行しないよう修正。Firefoxと同様に未実行として通知する
- Microsoft Edgeで、フォーカス中のウィンドウに表示している新しいタブが、システムページを閉じる操作で閉じられない問題を修正。Edgeはこのタブの削除を拒否するため、同じウィンドウで閉じずに残る最も近いタブへ切り替えてから閉じる。ウィンドウ内のタブがすべて閉じる対象の場合、この新しいタブは残る
- Firefoxのmanifestに、データを収集しないことの宣言（`data_collection_permissions`）を追加
- URLルールの照合時間をURLの長さとパターンの大きさに比例する範囲に抑え、`*a*a*a*b` のようなパターンでも長いURLで遅くならないよう修正。照合器で実行できないパターンは不正なルールとして拒否する
- 確認後の実行前に対象タブが別のURLへ移った場合は、操作を中止するよう変更。Firefoxでページが閉じる操作を取り消したタブは、閉じていないものとして報告する
- Firefox版の保存手順で、タブのグループ化を選べないよう修正

- 保存した手順をページの右クリックメニューから対象確認へ渡す操作を追加。設定の注釈、高度なURL設定、手順の読み込みを改善し、同期用領域と終了前の手動実行を説明

- 手順の選択・編集・保存・補助操作を整理し、URL条件を折りたたみ、保護設定を高度な機能内に集約。保存手順を他の操作と同じメニュー階層へ移し、編集画面での明示的な対象確認と、確認後に単独ルールの対象だけを閉じる操作を追加
- 設定画面の配置と日本語の操作名を改善し、競合時や保存結果を確認できない場合に、保存済みの内容へ戻すか編集内容で上書きするかを明示的に選ぶ操作を追加
- 名前付きの保存手順を追加。明示的な保存と、ページの右クリックメニューからの確認後の実行に対応
- セッション境界を守るタブ保護、任意の全体操作プレビュー、対象のHTTP(S)タブを閉じた後に使う件数・時間制限付きのメモリ内復元を追加
- 設定JSONの入出力（形式バージョン1）、URLルールのローカル保存、設定書込みが中断した場合の復旧処理を追加
- タブ順序と操作計画を再構成し、Chrome／Firefoxのビルドを4つの独立したentryに分割。開発toolingをTypeScript 7とpnpm 12へ移行
- 製品文書と開発手順を内部のAgent記録から分離

- 設定画面：機能ごとのタブ（動作／右クリックメニュー／アイコンのタブ数／高度な機能／バックアップ／保存手順）に分割し、キーボード操作、システムに合わせたダークテーマ、保存状態の常時表示に対応。保存手順の削除と復元記録の一括削除の前に確認するように変更
- 確認画面：対象をブラウザー内部のIDではなくタイトル・URL・ウィンドウ番号で表示し、有効期限の残り時間と、要求元のタブに戻るボタンを追加。他の操作の実行中に確定した場合も計画を残して再試行できるように変更
- 復元画面：記録をページタイトルで表示し、記録がない場合は「利用できません」ではなく「記録はありません」と表示
- 保存手順：ルールの並べ替え、各ルールに一致する開いているタブの件数表示（ボタンを押したときのみ）、手順専用JSONでの書き出し・読み込みを追加
- v2 との互換性を回復：アンダースコアを含むホスト名でドメイン操作が使えるように、右クリックメニューに `github.io` などの上位ドメインの行を再表示、v2 で保存した現在の構文では無効な URL ルールは行単位で読み飛ばし、他の操作は止めないように変更
- 修正：グループ化でシステム・ローカルのページが名前のないグループにまとめられる、ドメインのタブを新しいウィンドウへ移すと順番が崩れる、確認画面経由のグループ化が途中で失敗する、Firefox で休止タブの再読み込みが読み込み完了を待たない
- 確定実行の高速化と、タブの多い環境でのストレージ読み込み削減。無関係なタブのタイトル変化や音声再生で確認が無効にならないように変更

### アップデート 2.0

- パターンにマッチしたタブを閉じる機能を追加
- タブグループを作成する機能
- Manifest V3対応
- 対応ブラウザーをChrome 123以降、Firefox 112以降（デスクトップ版）に変更
- タブが多いときの動作の重さやフリーズを改善し、実行しなかった要求をアイコンの赤い「!」で表示
- 軽微な問題点を修正

### アップデート 1.11

- コンテキストメニューに新しく2つメニューを追加
- ソースコードのリファクタリング

### アップデート1.10

- 軽微な問題点を修正

### アップデート1.9

- コンテキストメニューから拡張機能を実行した際にタブの数を示すアイコンが更新されていなかった問題を修正

### アップデート1.8

- 軽微な問題点を修正

### アップデート1.7

- 非同期実行のバグの修正
- 一部機能を現在のウィンドウにのみ適用するオプションを追加
- タブの数の表記をウィンドウ毎にするオプションを追加
- コンテキストメニューに「同一ドメインのタブを閉じる」を追加するオプションを追加
- コンテキストメニューに複数のウィンドウ上のタブを一つのウィンドウに集約するオプションを追加

### アップデート1.6

- 拡張機能の動作範囲にChromeアプリやポップアップを含めてしまう問題を修正

### アップデート1.5

- システムタブを閉じるオプションが有効な時、拡張機能のタブも閉じる様に変更

### アップデート1.4

- 検索エンジンの結果のページを閉じる機能を追加（Google, Bing, Baidu, Yahoo Japan対応）
- 全体的な高速化

### アップデート1.3

- Chromeのシステムに関するタブを閉じる機能の追加

## 简体中文

### 3.0.0

- 尚未完成加载（Chrome 中 URL 为空，Firefox 中为 `about:blank`）的新打开标签页不再被视为重复项，清理重复标签页时不会再关闭正在加载的标签页；存在此类标签页时按 URL 排序也不再失败。
- Firefox 版不再向标签页查询传递仅限 Chrome 的 `groupId` 选项。
- 在 Chrome 中，从弹出窗口等非普通窗口发起的右键菜单操作不再借用当前聚焦的普通窗口执行，而是与 Firefox 一样提示未执行。
- 修复在 Microsoft Edge 中关闭系统页面时，当前聚焦窗口中显示的新标签页无法关闭的问题。Edge 会拒绝删除该标签页，因此会先切换到同一窗口中最近的保留标签页，再将其关闭。若窗口内所有标签页都要关闭，该新标签页会保留。
- 在 Firefox 清单中声明扩展不收集任何数据（`data_collection_permissions`）。
- URL 规则的匹配时间与 URL 长度和模式大小成正比，`*a*a*a*b` 等模式在长 URL 上不再变慢。匹配器无法执行的模式会作为无效规则被拒绝。
- 确认后执行前，若目标标签页已转到其他 URL，操作将中止。在 Firefox 中，页面取消关闭的标签页会报告为未关闭。
- Firefox 版的已保存工作流不再提供标签页分组选项。

- 从网页右键菜单进入已保存工作流的目标预览；改进设置注释、高级 URL 控件及工作流加载，说明同步存储区域和退出前的手动运行。

- 区分工作流选择、编辑、主要保存操作和辅助操作；折叠 URL 条件，将保护设置移入高级功能分组。已保存工作流与其他操作置于同一菜单层级，新增编辑器中的明确目标检查，以及确认后仅关闭单个规则目标的操作。
- 改进选项页面布局和日语操作名称；仅在冲突或无法确认保存结果时显示恢复保存内容或覆盖的明确选项。
- 新增命名的已保存工作流程，支持显式保存，以及从网页右键菜单预览目标后确认执行。
- 新增遵守会话边界的选项卡保护、可选的全局操作预览，以及对符合条件的已关闭HTTP(S)选项卡进行有数量和时间限制的内存内恢复。
- 新增设置JSON导入和导出（格式版本1）、URL规则的本地存储，以及设置写入中断时的恢复处理。
- 重构选项卡排序和操作计划，将Chrome／Firefox构建拆分为4个独立入口。开发工具迁移到TypeScript 7和pnpm 12。
- 将产品文档和开发步骤与内部Agent记录分离。

- 设置页面：按功能分为标签页（行为／右键菜单／图标上的标签数／高级功能／备份／已保存的工作流），支持键盘操作、跟随系统的深色主题，并始终显示保存状态。删除已保存的工作流或全部恢复记录前会先确认。
- 确认页面：目标以标题、URL 和窗口编号显示，而不是浏览器内部 ID；显示剩余有效时间，并提供返回发起请求的标签页的按钮。其他操作运行时确认会保留计划以便重试。
- 恢复页面：记录以页面标题显示；没有记录时显示“没有记录”，而不是“不可用”。
- 已保存的工作流：可调整规则顺序、按需统计每条规则匹配的已打开标签页，并以独立 JSON 导出或导入工作流。
- 恢复 v2 行为：含下划线的主机名可用于域名操作；右键菜单重新提供 `github.io` 等上级域名行；v2 保存的、在更严格语法下无效的 URL 规则按行跳过，不再中止所有操作。
- 修复：分组会把系统页和本地页放入无名分组；将域名标签页提取到新窗口时顺序颠倒；通过预览确认的分组可能在分组后失败；在 Firefox 中重新加载已休眠标签页时不等待页面加载完成。
- 加快确认后的执行，减少多标签页环境下的存储读取；无关标签页的标题变化或开始播放音频不再使确认失效。

### 更新 2.0

- 新增关闭匹配 glob 模式的选项卡功能
- 根据域创建选项卡组
- 支持 Manifest V3
- 需要 Chrome 123 或更高版本，或 Firefox 112 或更高版本（桌面版）
- 改善选项卡较多时的卡顿和冻结，未执行的请求会在图标上显示红色“!”
- 修复一些小问题

### 更新 1.11

- 在右键菜单中新增两个功能
- 重构源代码

### 更新 1.10

- 修复一些小问题

### 更新 1.9

- 修复从右键菜单触发扩展时图标徽章未更新的问题

### 更新 1.8

- 修复一些小问题

### 更新 1.7

- 修复异步处理问题
- 新增仅对当前窗口应用部分功能的选项
- 新增在图标徽章中按窗口显示选项卡数量的选项
- 新增将"关闭同一域名的选项卡"添加到右键菜单的选项
- 新增将"将选项卡合并到一个窗口"添加到右键菜单的选项

### 更新 1.6

- 修复扩展错误处理 Chrome 应用选项卡和弹出窗口的问题

### 更新 1.5

- 当启用关闭系统选项卡选项时，也会关闭 Chrome 扩展页面 (chrome-extension://)

### 更新 1.4

- 新增关闭搜索引擎结果选项卡的功能（支持 Google、Bing、Baidu、Yahoo Japan 等）
- 提升整体性能

### 更新 1.3

- 新增关闭系统选项卡的功能
