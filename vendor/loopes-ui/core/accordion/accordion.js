(function () {
    'use strict'

    var accordion = function (element, options) {
        options = options || {}
        var root = typeof element === 'string' ? document.querySelector(element) : element
        if (!root) return null

        var items = root.querySelectorAll('.loopes-accordion__item')
        var singleOpen = options.singleOpen !== false

        items.forEach(function (item) {
            var header = item.querySelector('.loopes-accordion__header')
            var body = item.querySelector('.loopes-accordion__body')

            header.addEventListener('click', function () {
                var isActive = item.classList.contains('active')

                if (singleOpen) {
                    items.forEach(function (other) {
                        if (other !== item) {
                            other.classList.remove('active')
                            var otherBody = other.querySelector('.loopes-accordion__body')
                            if (otherBody) {
                                otherBody.style.maxHeight = '0'
                            }
                        }
                    })
                }

                if (isActive) {
                    item.classList.remove('active')
                    body.style.maxHeight = '0'
                } else {
                    item.classList.add('active')
                    body.style.maxHeight = body.scrollHeight + 'px'
                }
            })
        })

        return {
            open: function (index) {
                if (items[index]) {
                    items[index].querySelector('.loopes-accordion__header').click()
                }
            },
            close: function (index) {
                if (items[index] && items[index].classList.contains('active')) {
                    items[index].querySelector('.loopes-accordion__header').click()
                }
            },
            closeAll: function () {
                items.forEach(function (item, i) {
                    if (item.classList.contains('active')) {
                        item.querySelector('.loopes-accordion__header').click()
                    }
                })
            }
        }
    }

    LoopesUI.register('accordion', accordion)
})()
