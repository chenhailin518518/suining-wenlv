# 慢游遂宁

[打开网站](https://chenhailin518518.github.io/suining-wenlv/) · [展开涪江游图](https://chenhailin518518.github.io/suining-wenlv/#river) · [预览双寺与蓬溪行程](https://chenhailin518518.github.io/suining-wenlv/#walk=1-2-5)

从广德寺出发，过涪江到灵泉寺。想多留一天，可以把蓬溪高洞庙单独排进第二天。这个非官方旅行指南以遂宁观音文化和两座古寺为主线，兼顾观音湖、圣莲岛、四川宋瓷博物馆和本地小吃。

![涪江日出与慢游遂宁首页](assets/preview.jpg)

## 逛一趟遂宁

- 在首页切换五段无声动画，点「纯享画面」收起文字。也可在「影像遂宁」打开市文旅局的实景资料。
- 在游图选择地点，比较两座寺院，搜索「高洞庙」查看跨县安排。分区导览提供七个高德搜索入口，出行前请再核对入口、道路与开放公告。
- 在「我的行程」调整顺序、到达时间和停留时长，保存行程长图、文本或明信片。行程、打卡和偏好保存在当前浏览器。
- 在公开站点点「复制行程链接」，地址只包含地点编号和顺序。收件人可以先看再决定是否采用，也能撤销。链接不带打卡记录、停留时长或明信片文字。
- 小屏可滑动切换画面，支持放大文字、键盘操作和系统减少动态效果设置。[查看手机界面](assets/mobile.jpg)

## 在本机查看

下载仓库并完整解压，直接打开 `index.html`。也可以在根目录运行下列命令，访问 <http://127.0.0.1:4173/>。

    python -m http.server 4173 --bind 127.0.0.1

静态页面不需要安装依赖。视频、游图、图册、行程编辑和图片导出可以离线使用。实景资料和高德地图跳转需要联网。GitHub Pages 不提供站内驾车估算和周边查询，静态页面不含地图密钥。

## 修改与构建

- 编辑 `src/` 内的模板、样式、脚本和地点数据，使用 Python 3.10 或更新版本执行 `python -X utf8 build.py`，生成 `index.html` 和离线制图用的 `media/print.js`。请保留地点编号，以便已分享的路线仍可打开。
- `media/` 已含视频和插画。五段视频各 8 秒，1600 × 900，24 帧/秒。要重新绘制，请安装 Chrome，并在单独的工作副本中执行以下命令，生成结果会覆盖该副本中的对应媒体文件。

      python -m pip install playwright imageio-ffmpeg
      python -X utf8 art/render.py --video
      python -X utf8 build.py

## 资料与使用说明

地点资料可在页尾展开查阅。建筑、水面和路线均为示意。五段动画与图册由项目代码绘制，涪江游图和山水长卷使用 AI 辅助插画。实景照片、视频和参考网站录屏未收录，相关外链的权利归原发布者。使用前请自行核实参赛或传播授权。

界面采用 [LoopesUI](https://gitee.com/loopes-yxqz/loopes-ui/tree/1119328328c2f28fa6d40ea82859ff2c1ac29ec2) 的八个组件。上游根目录提供木兰宽松许可证第 2 版，说明文档与包元数据另标 MIT。项目保留了[上游许可原文](vendor/loopes-ui/LICENSE)。标题字体为 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng) 子集，参见 [SIL OFL 字体许可](src/brush-license.txt)。公开浏览未额外授予整站素材的复用许可。
