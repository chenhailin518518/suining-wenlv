(function () {
    'use strict'

    function init(el, opts) {
        if (typeof el === 'string') el = document.querySelector(el)
        if (!el) return
        if (el.getAttribute('data-badge-initialized')) return

        var badge = el.classList.contains('loopes-badge') ? el : el.querySelector('.loopes-badge') || el.closest('.loopes-badge')
        if (!badge) return

        badge.setAttribute('data-badge-initialized', 'true')

        return {
            setCount: function(n) { badge.textContent = n },
            animateTo: function(n, duration) {
                var current = parseInt(badge.textContent) || 0
                var target = n
                var steps = (duration || 300) / 16
                var step = 0
                var diff = target - current
                function frame() {
                    step++
                    var progress = Math.min(step / steps, 1)
                    var eased = 1 - Math.pow(1 - progress, 3)
                    badge.textContent = Math.round(current + diff * eased)
                    if (step < steps) requestAnimationFrame(frame)
                }
                requestAnimationFrame(frame)
            },
            destroy: function() { badge.removeAttribute('data-badge-initialized') }
        }
    }

    function autoInit() {
        document.querySelectorAll('.loopes-badge').forEach(function(el) {
            if (!el.getAttribute('data-badge-initialized')) init(el)
        })
    }

    var badge = { init: init, autoInit: autoInit }
    LoopesUI.register('badge', badge, { autoInit: true })
})()