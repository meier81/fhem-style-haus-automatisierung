
function getClock() {
    var d = new Date();
    nhour = d.getHours();
    nmin = d.getMinutes();

    if (nhour <= 9) {
        nhour = '0' + nhour;
    }

    if (nmin <= 9) {
        nmin = '0' + nmin;
    }

    document.getElementById('clock').innerHTML = nhour + ':' + nmin + ' Uhr';

    setTimeout(getClock, 1000);
}

jQuery(document).ready(function ($) {

    var themeVersion = '2.20.0-dev16';

    var pageParams = new URLSearchParams(window.location.search);
    $('body').toggleClass('ha-room-view', pageParams.has('room') && !pageParams.has('detail'));

    // Use the device viewport without disabling browser zoom.
    if (!$('meta[name="viewport"]').length) {
        $('head').append('<meta name="viewport" content="width=device-width, initial-scale=1">');
    }
    $('body').toggleClass('ha-has-header', $('#hdr .maininput').length > 0);

    // attr WEB hiddenroom input -> Ansicht anpassen
    if ($('#hdr .maininput').length == 0) {
        $('#hdr').hide();
        $('#content').css({top: '10px'});
    } else {
        // Link mit Popup Button
        $('<div class="maininputPopupLink"></div>')
            .appendTo("#hdr")
            .click(function () {
                var hasCodeMirror = typeof AddCodeMirror == 'function';

                var textArea = $('<textarea rows="20" cols="60" style="width: 99%; ' + (hasCodeMirror ? 'opacity: 0;' : '') + '"/>');
                if (hasCodeMirror) {
                    AddCodeMirror(textArea, function(cm) { 
                        cm.on("change", function() { textArea.val(cm.getValue()) } );
                    });
                }

                $('<div title="Multiline Command"></div>')
                    .append(textArea)
                    .dialog({
                        modal: true,
                        width: $(window).width() * 0.9,
                        buttons: [
                            {
                                text: "Execute",
                                click: function() {
                                    FW_execRawDef(textArea.val());
                                }
                            }
                        ],
                        close: function() {
                            $(this).remove();
                        }
                    });
            });
    }

    // Add version to logo
    $('#logo').append($('<span class="theme-version">' + themeVersion + '</span>'));

    // Add clock
    $('#logo').append($('<span id="clock"></span>'));
    window.addEventListener('load', getClock, false);

	// Clear spaces
    $('#content .devType, #menu .room a').each(function() {
        $(this).html($(this).html().replace(/&nbsp;/g, ''));
    });

    $('#content > br').remove();
    $('.makeSelect').parent().find('br').remove();

    // Add missing classes for elements
    $('.SVGplot').prevAll('a').addClass('plot-nav');

    // Icon selection
    $('button.dist').wrapAll('<div class="icons"/>');
    $('button.dist').css({width: '50px', height: '50px', margin: '5px', padding: '0'});
    $('button.dist > *').css({maxWidth: '40px', maxHeight: '40px', display: 'block', margin: '0px auto'});


    // Mobile navigation; keep the existing room tree and desktop layout.
    var mobileMenu = window.matchMedia('(max-width: 798px)');
    var menu = $('#menu');
    var menuButton = $();
    if (menu.length && !$('body').hasClass('dashboard_fullsize')) {
        menuButton = $('<button type="button" id="haMenuToggle" aria-controls="menu" aria-expanded="false" aria-label="Menü öffnen">&#9776;</button>');
        if ($('#hdr .maininput').length) {
            menuButton.prependTo('#hdr');
        } else {
            menuButton.insertBefore(menu).addClass('ha-menu-standalone');
        }
        function setMenuOpen(open) {
            $('body').toggleClass('ha-menu-open', open);
            menuButton.attr('aria-expanded', String(open)).attr('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
        }
        function syncMobileMenu() {
            $('body').toggleClass('ha-mobile-menu', mobileMenu.matches);
            setMenuOpen(false);
        }
        menuButton.on('click', function () {
            setMenuOpen(!$('body').hasClass('ha-menu-open'));
            if ($('body').hasClass('ha-menu-open')) {
                window.scrollTo(0, 0);
            }
        });
        menu.on('click', 'a', function () {
            if (mobileMenu.matches && !$(this).closest('tr.menuTree.level0').length && this.getAttribute('href') && !/^(#|javascript:)/i.test(this.getAttribute('href'))) {
                setMenuOpen(false);
            }
        });
        if (mobileMenu.addEventListener) {
            mobileMenu.addEventListener('change', syncMobileMenu);
        } else {
            mobileMenu.addListener(syncMobileMenu);
        }
        syncMobileMenu();
    }

    // Automatische Breite für HDR Input
    function resizeHeader() {
        // Match the full content width, including the 20px right-hand viewport gap.
        var baseWidth = window.matchMedia('(max-width: 798px)').matches
            ? Math.max(0, document.documentElement.clientWidth - 20)
            : ($('#content').length ? $('#content').outerWidth() : Math.max(0, $(window).width() - 340));
        $('#hdr').css({width: Math.max(0, baseWidth) + 'px'});
        $('.maininput').css({width: Math.max(0, $('#hdr').width() - $('.maininputPopupLink').outerWidth() - 4 - (mobileMenu.matches && menuButton.is(':visible') && menuButton.parent().is('#hdr') ? menuButton.outerWidth(true) + 4 : 0)) + 'px'});
    }
    resizeHeader();
    $(window).resize(resizeHeader);

    // Klick auf Error-Message blendet diese aus
    $('body').on('click', '#errmsg', function() {
        $(this).hide();
    });

    $('.roomoverview .col1, .makeTable .col1').each(function(index) {
        $(this).parent().addClass('first-table-column');
    });

    // hide elements by name
    if (document.URL.indexOf('showall') != -1) {
        // don't hide anything
    } else {
        $('div.devType:contains("-hidden")').parent('td').hide();
    }

    // Align device-name columns across room groups in mobile portrait only.
    var portraitRoom = window.matchMedia('(max-width: 798px) and (orientation: portrait)');
    function alignRoomColumns() {
        var content = document.getElementById('content');
        if (!content || !$('body').hasClass('ha-room-view')) return;
        content.style.removeProperty('--ha-room-name-width');
        if (!portraitRoom.matches) return;
        var cells = $(content).find('.roomoverview td.first-table-column:visible');
        var width = 0;
        cells.each(function () {
            width = Math.max(width, this.getBoundingClientRect().width);
        });
        if (width > 0) content.style.setProperty('--ha-room-name-width', Math.ceil(width) + 'px');
    }
    alignRoomColumns();
    $(window).on('load resize', alignRoomColumns);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(alignRoomColumns);
    }

    // DevToolTips
    // Create Toolbar
    var elHaToolbar = $('<div>').attr('id', 'haToolbar').hide();
    $('body').append(elHaToolbar);

    $('#haToolbar').on('click', '.toHdr', function() {
        $('input.maininput').val($(this).text()).change();
    });

    function addToToolbar(val) {
        if (val.length > 0) {
            elHaToolbar.empty();
            jQuery.each(val, function(i, v) {
                $('<span>').addClass('toHdr').text(v).appendTo(elHaToolbar);
                $('<br>').appendTo(elHaToolbar);
            });
            elHaToolbar.show();
        }
    }

    $('table.internals .dname').click(function (e) {
        var deviceName = $(this).attr('data-name');
        var rowVal = $(this).text();

        if ($(this).html() == "TYPE") {
            addToToolbar(
                [
                    "GetType('" + deviceName + "');",
                    "InternalVal('" + deviceName + "', '" + rowVal + "', '');",
                    "[i:" + deviceName + ":TYPE]"
                ]
            );
        } else if ($(this).html() == "STATE") {
            addToToolbar(
                [
                    "Value('" + deviceName + "');",
                    "InternalVal('" + deviceName + "', '" + rowVal + "', '');",
                    "[i:" + deviceName + ":STATE]"
                ]
            );
        } else {
            addToToolbar(
                [
                    "InternalVal('" + deviceName + "', '" + rowVal + "', '');",
                    "[i:" + deviceName + ":" + rowVal + "]"
                ]
            );
        }
    });

    $('table.readings .dname').click(function (e) {
        var deviceName = $(this).attr('data-name');
        var rowVal = $(this).text();

        addToToolbar(
            [
                "ReadingsVal('" + deviceName + "', '" + rowVal + "', '');",
                "[" + deviceName + ":" + rowVal + "]",
                "[r:" + deviceName + ":" + rowVal + "]",
                deviceName + ":" + rowVal + ":.*"
            ]
        );
    });

    $('table.attributes .dname').click(function (e) {
        var deviceName = $(this).attr('data-name');
        var rowVal = $(this).text();

        addToToolbar(
            [
                "AttrVal('" + deviceName + "', '" + rowVal + "', '');",
                "[a:" + deviceName + ":" + rowVal + "]",
                "global:ATTR." + deviceName + "." + rowVal + ".*"
            ]
        );
    });

    (function($, window, document, undefined) {
        'use strict';

        var elSelector = '#hdr, #logo',
            elClassHidden = 'header--hidden',
            throttleTimeout = 50,
            $element = $(elSelector);

        if (!$element.length) return true;

        var $window = $(window),
            wHeight = 0,
            wScrollCurrent = 0,
            wScrollBefore = 0,
            wScrollDiff = 0,
            $document = $(document),
            dHeight = 0,
            throttle = function(delay, fn) {
                var last, deferTimer;
                return function() {
                    var context = this, args = arguments, now = +new Date;
                    if (last && now < last + delay) {
                        clearTimeout(deferTimer);
                        deferTimer = setTimeout(
                            function() {
                                last = now;
                                fn.apply(context, args);
                            },
                            delay
                        );
                    } else {
                        last = now;
                        fn.apply(context, args);
                    }
                };
            };

        $window.on('scroll', throttle(throttleTimeout, function() {
            dHeight = $document.height();
            wHeight	= $window.height();
            wScrollCurrent = $window.scrollTop();
            wScrollDiff = wScrollBefore - wScrollCurrent;

            if (wScrollCurrent <= 50) {
                $element.removeClass(elClassHidden);
            } else if (wScrollDiff > 0 && $element.hasClass(elClassHidden)) {
                $element.removeClass(elClassHidden);
            } else if (wScrollDiff < 0) {
                if (wScrollCurrent + wHeight >= dHeight && $element.hasClass(elClassHidden)) {
                    $element.removeClass(elClassHidden);
                } else {
                    $element.addClass(elClassHidden);
                }
            }

            wScrollBefore = wScrollCurrent;
        }));

    })(jQuery, window, document);
});
