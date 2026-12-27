(function () {
    'use strict'

    var icons = {
        success: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" fill="currentColor" opacity="0.15"/><path d="M5.5 9l2.5 2.5 4.5-4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        error: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" fill="currentColor" opacity="0.15"/><path d="M6 6l6 6M12 6l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
        warning: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" fill="currentColor" opacity="0.15"/><path d="M9 5.5v4M9 12h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
        info: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" fill="currentColor" opacity="0.15"/><circle cx="9" cy="9" r="2.5" fill="currentColor"/></svg>'
    }

    function createToast(text, type, duration) {
        duration = duration || 3000
        var el = document.createElement('div')
        el.className = 'loopes-toast loopes-toast--' + (type || 'info')
        el.innerHTML =
            '<div class="loopes-toast__icon">' + (icons[type] || icons.info) + '</div>' +
            '<span class="loopes-toast__text">' + text + '</span>'

        var container = document.querySelector('.loopes-toast-container')
        if (!container) {
            container = document.createElement('div')
            container.className = 'loopes-toast-container'
            document.body.appendChild(container)
        }
        container.appendChild(el)

        requestAnimationFrame(function () {
            el.classList.add('loopes-toast--enter')
        })

        setTimeout(function () {
            el.classList.replace('loopes-toast--enter', 'loopes-toast--leave')
            setTimeout(function () {
                if (el.parentNode) el.parentNode.removeChild(el)
            }, 300)
        }, duration)
    }

    var toast = function (text, type, duration) {
        createToast(text, type, duration)
    }

    toast.success = function (text, duration) { createToast(text, 'success', duration) }
    toast.error = function (text, duration) { createToast(text, 'error', duration) }
    toast.warning = function (text, duration) { createToast(text, 'warning', duration) }
    toast.info = function (text, duration) { createToast(text, 'info', duration) }

    LoopesUI.register('toast', toast)
})()
