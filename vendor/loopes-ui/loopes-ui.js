/* ========================================
 * LoopesUI 组件库 JavaScript - 聚合入口
 *
 * 架构说明：
 *   1. 创建 LoopesUI 全局命名空间
 *   2. 提供 register() 方法供各组件自注册
 *   3. 各组件 .js 文件通过 register() 挂载到命名空间
 *
 * 使用方式：
 *   LoopesUI.toast.success('操作成功')
 *   LoopesUI.modal({ title, message, onConfirm })
 *   LoopesUI.loading.show('加载中…')
 *   LoopesUI.carousel.init('.loopes-carousel')
 *   LoopesUI.pagination.init('#myPagination', { total: 100, onChange: fn })
 *   LoopesUI.tabs.init('#myTabs', { onChange: fn })
 *   LoopesUI.tabs.switchTo('myTabs', 'panelId')
 *   LoopesUI.tooltip.init(el)        // data-tooltip 属性自动初始化
 *   LoopesUI.select.init('#mySelect')
 *   LoopesUI.input.init('#myInput')   // 支持清空、密码显隐
 *   LoopesUI.switch.init('#mySwitch')
 *   LoopesUI.button.init('#myBtn')    // loading、防重复点击
 *   LoopesUI.textarea.init('#myTextarea') // 自动高度、字数统计
 *   LoopesUI.checkbox.init('#myCheckbox')
 *   LoopesUI.checkbox.initGroup('#myGroup') // 全选 + 子项管理
 *   LoopesUI.radio.init('#myRadio')
 *   LoopesUI.radio.initGroup('#myRadioGroup') // 单选组互斥
 *   LoopesUI.badge.init('#myBadge') // setCount(n), animateTo(n, duration)
 *   LoopesUI.progress.init('#myProgress') // setValue(v), animateTo(v, duration)
 *   LoopesUI.table.init('#myTable', { onRowClick: fn }) // 排序 + 行选中
 *   LoopesUI.steps.init('#mySteps', { onChange: fn }) // goTo/next/prev
 *   LoopesUI.breadcrumb.init('#myBreadcrumb') // 自动折叠
 *   LoopesUI.tags.init('#myTag') // 可关闭标签
 *   LoopesUI.alert.init('#myAlert', { onClose: fn }) // 关闭动画
 *   LoopesUI.timeline.init('#myTimeline') // data-collapsible 折叠展开
 *   LoopesUI.listGroup.init('#myList') // data-selectable 选中切换
 *   LoopesUI.card.init('#myCard') // data-collapsible 折叠
 *   LoopesUI.avatar.init('.loopes-avatar') // img 加载失败回退
 *   LoopesUI.spinner.init('.loopes-spinner') // show/hide/toggle
 *   LoopesUI.divider.init('.loopes-divider') // data-collapsible 分割线
 *   LoopesUI.toolbarSearch.init('#mySearch', { onSearch: fn }) // 搜索提交 + 可清除
 *   LoopesUI.loopesImage.init('.loopes-image') // 懒加载 + 失败回退
 * ======================================== */

(function () {
    'use strict'

    var LoopesUI = {}

    // 内部存储所有已注册组件
    LoopesUI._registry = {}

    // 注册组件到命名空间
    // @param {string} name - 组件名，例如 'modal', 'toast'
    // @param {object|function} impl - 组件实现
    // @param {object} [options]
    // @param {boolean} [options.autoInit] - 是否自动初始化（如 carousel 需要 DOMContentLoaded 自初始化）
    LoopesUI.register = function (name, impl, options) {
        options = options || {}
        this._registry[name] = impl
        this[name] = impl
        if (options.autoInit && typeof impl.autoInit === 'function') {
            if (document.readyState !== 'loading') {
                impl.autoInit()
            } else {
                document.addEventListener('DOMContentLoaded', function () {
                    impl.autoInit()
                })
            }
        }
    }

    if (typeof window !== 'undefined') {
        window.LoopesUI = LoopesUI
    }
})()
