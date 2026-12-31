# 修仙：借灵焚天 · ParryLoop
[在造化平台试玩](https://zaohua.qq.com/app/share.html?game_id=01a24b23-06ac-75d6-9106-71016e2dfabd) ｜ 四关串联的体素动作游戏

## 从一次按键看战斗流程
按住 E 可全向格挡。对可化解的攻击，系统比较输入与攻击判定的时间差。命中窗口后进入时停，移动光标选择落点，再按 E 确认牵引。第二关扇形弹幕的完美格挡只免除该发伤害，不进入时停。

- [战斗判定](assets/program-group-2158ddc5c0851a19-BW3zwziN.js#L2624) · 搜索 parryWindow 可追踪初始化、窗口比较与调参。F2 打开调参面板，可对比不同预警时长和化解窗口。
- [界面逻辑](assets/program-group-77f8d1447d4ccda8-Bzhfs-Oi.js) · 对照战斗状态查看界面反馈。
- [章节入口](chapter.js) · 第三、四关将章节参数传给 Worker，重载后直接挂载目标关卡，避免在同一帧卸载和装载大量资源。
- [错误恢复](reload.js) · 识别特定执行失败提示，通过 sessionStorage 将自动重载限制为 90 秒内至多一次。

## 运行与验证
本仓库选取发行包中的 JavaScript 并格式化，保留编译后的变量名。未包含原始 TypeScript、平台运行时、美术和音频。体验游戏请使用上方链接。持有完整发行包时，可在包根目录运行 python server.py --chapter=3 直接测试第三关。对比正常串关和直接进入时的角色、敌人及 HUD 初始状态。
