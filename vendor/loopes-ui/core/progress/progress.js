(function () {
    'use strict'

    function init(el, opts) {
        if (typeof el === 'string') el = document.querySelector(el)
        if (!el) return
        if (el.getAttribute('data-progress-initialized')) return

        var wrap = el.classList.contains('loopes-progress-wrap') ? el : el.closest('.loopes-progress-wrap') || el
        var bar = wrap ? wrap.querySelector('.loopes-progress') : (el.classList.contains('loopes-progress') ? el : el.querySelector('.loopes-progress'))
        if (!bar) return

        bar.setAttribute('data-progress-initialized', 'true')

        var fill = bar.querySelector('.loopes-progress__bar')
        var labelEl = bar.closest('.loopes-progress-wrap') ? bar.closest('.loopes-progress-wrap').querySelector('.loopes-progress-wrap__label .value') : null

        function setProgress(val, animated) {
            var v = Math.max(0, Math.min(100, val))
            if (fill) {
                fill.style.width = v + '%'
                if (animated) {
                    fill.style.transition = 'none'
                    fill.offsetHeight
                    fill.style.transition = ''
                }
            }
            if (labelEl) labelEl.textContent = v + '%'
        }

        // 初始化已有值
        var initVal = (opts && opts.value !== undefined ? opts.value : bar.getAttribute('data-value'))
        if (initVal !== null) setProgress(parseInt(initVal, 10) || 0)

        return {
            setValue: setProgress,
            animateTo: function(val, duration) {
                if (!fill) return
                var current = parseFloat(fill.style.width) || 0
                var target = Math.max(0, Math.min(100, val))
                var steps = (duration || 400) / 16
                var step = 0
                var diff = target - current
                function frame() {
                    step++
                    var progress = Math.min(step / steps, 1)
                    var eased = 1 - Math.pow(1 - progress, 3)
                    var v = Math.round((current + diff * eased) * 10) / 10
                    fill.style.width = v + '%'
                    if (labelEl) labelEl.textContent = Math.round(v) + '%'
                    if (step < steps) requestAnimationFrame(frame)
                }
                requestAnimationFrame(frame)
            },
            destroy: function() { bar.removeAttribute('data-progress-initialized') }
        }
    }

    function autoInit() {
        document.querySelectorAll('.loopes-progress').forEach(function(el) {
            if (!el.getAttribute('data-progress-initialized')) init(el)
        })
    }

    var progress = { init: init, autoInit: autoInit }
    LoopesUI.register('progress', progress, { autoInit: true })
})()