# 工作目录

- `src/` 保存公开源码、解决方案和 .NET SDK 配置。
- 根目录放置 `开发运行.bat`、`编译并发布.bat`、`版本号.txt` 和 `更新记录.txt`。
- `tools/` 保存开发和发布脚本。`dist/` 保存构建输出，`log/` 保存调试日志。

桌面控件的共享样式集中在 `src/ScreenCaptureTool/Themes/Controls.axaml`。例如，一排「模板」按钮和模式切换器分别使用 `secondary` 和 `segmentedGroup`，两者默认高度均为 32 DIP。分段轨道的边框和内边距各占 1 DIP，给内部 28 DIP 高的按钮留出四周 2 DIP 的空间。窗口直接引用这两种样式即可对齐。
