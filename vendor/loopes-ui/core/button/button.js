(function () {
    'use strict'

    function init(el, opts) {
        if (typeof el === 'string') el = document.querySelector(el)
        if (!el) return
        if (el.getAttribute('data-btn-initialized')) return

        var btn = el.classList.contains('loopes-btn') ? el : el.querySelector('.loopes-btn') || el.closest('.loopes-btn')
        if (!btn) return

        btn.setAttribute('data-btn-initialized', 'true')

        var originText = btn.innerHTML
        var loadingText = (opts && opts.loadingText) || btn.getAttribute('data-loading-text') || ''
        var preventDouble = btn.hasAttribute('data-prevent-double') || (opts && opts.preventDouble)
        var throttleMs = parseInt(btn.getAttribute('data-throttle') || (opts && opts.throttle) || 0, 10)

        var isLoading = false
        var lastClick = 0

        if (preventDouble || throttleMs > 0) {
            btn.addEventListener('click', function(e) {
                var now = Date.now()
                if (now - lastClick < (throttleMs || 1000)) {
                    e.preventDefault()
                    e.stopImmediatePropagation()
                    return
                }
                lastClick = now
            }, true)
        }

        return {
            isLoading: function() { return isLoading },
            startLoading: function(text) {
                isLoading = true
                btn.classList.add('loopes-btn--loading')
                btn.disabled = true
                if (text || loadingText) btn.innerHTML = text || loadingText
            },
            stopLoading: function() {
                isLoading = false
                btn.classList.remove('loopes-btn--loading')
                btn.disabled = false
                btn.innerHTML = originText
            },
            setText: function(t) { btn.innerHTML = t },
            destroy: function() { btn.removeAttribute('data-btn-initialized') }
        }
    }

    function autoInit() {
        document.querySelectorAll('.loopes-btn').forEach(function(el) {
            if (!el.getAttribute('data-btn-initialized')) init(el)
        })
    }

    var button = { init: init, autoInit: autoInit }
    LoopesUI.register('button', button, { autoInit: true })
})()