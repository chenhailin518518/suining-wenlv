# 慢游遂宁

[打开网站](https://chenhailin518518.github.io/suining-wenlv/) · [五地游图](https://chenhailin518518.github.io/suining-wenlv/#river) · [排行程](https://chenhailin518518.github.io/suining-wenlv/#guide) · [双寺与蓬溪示例](https://chenhailin518518.github.io/suining-wenlv/#walk=1-2-5)

从涪江两岸出发，查找船山区、安居区、蓬溪县、大英县和射洪市的 39 个游览点、12 道地方美食和 10 条预设路线。首页是全宽动画，景点、地图、美食、影像和行程从栏目分别打开。

![慢游遂宁桌面首页，涪江山水示意动画](assets/preview.jpg)

## 游图与行程

- 在五地游图按区县查看路线和站点。分区地图提供高德搜索和导航入口。出发前请核对当日开放、道路和预约信息。
- 在「AI 导游」选择 1 至 3 天、地区、兴趣和节奏，生成本地推荐并预览逐日行程。可保存、撤销或导出文字和长图。[查看行程推荐界面](assets/guide.jpg)
- 收藏、行程和手动打卡保存在当前浏览器。在线打开时也可分享行程链接，链接只包含站点编号和顺序，收件人可先确认。原来分享的地址继续可用。
- 首页有五段无声示意动画，支持键盘、手机触控和减少动态效果。[查看手机界面](assets/mobile.jpg)

GitHub Pages 托管静态前端。排行程在浏览器内运行，公开页面无登录、实时大模型调用、语音识别或站内驾车估算。完整前后端与实拍工程通过 [Gitee 仓库](https://gitee.com/loopes_yxqz/suining-wenlv) 提供，访问沿用该仓库权限。

## 在本机打开与构建

完整解压后直接打开 index.html。也可以在仓库根目录运行下面的命令，访问 <http://127.0.0.1:4173/>。

    python -m http.server 4173 --bind 127.0.0.1

在 src/ 修改模板、样式和交互。在 shared/ 维护公开地点、区划、行程规则与图片索引。请保留地点编号，使旧分享链接可用。用 Python 3.10 或更新版本离线重建。

    python -B -X utf8 build.py

保留 media/ 文件夹。高德和资料外链需要联网，动画、行程、游图和图片导出可直接离线使用。

## 影像与许可

五段无声动画为项目绘制。涪江游图、山水长卷及地点插画用作示意。实拍照片、视频和参考录屏不在公开版打包，详情与影像页提供发布方的原始资料链接。实际景点外观、道路和入口请以官方资料为准。

界面采用 [LoopesUI](https://gitee.com/loopes-yxqz/loopes-ui/tree/1119328328c2f28fa6d40ea82859ff2c1ac29ec2) 的八个组件。上游根目录为木兰宽松许可证第 2 版，说明文档与包元数据另标 MIT。本仓库保留[上游许可原文](vendor/loopes-ui/LICENSE)。标题字体为 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 子集，参见 [SIL OFL 字体许可](src/brush-license.txt)。公开浏览未额外授予整站素材的复用许可。
