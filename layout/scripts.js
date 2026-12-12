/* Linfo
 *
 * Copyright (c) 2018 Joe Gillotti
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/**
 * Manages all Linfo javascript
 * @author Amelia Bradley (elephanthunter)
 *
 * Goals:
 *  - Keep the global scope squeaky clean (and, as a direct result, compression efficient)
 *  - Keep performance blazing fast
 */
window['Linfo'] = function () {
  /**
   * Set a cookie key/value pair
   * @param key
   * @param value
   */
  function setCookie(key, value) {
    document.cookie = [
      encodeURIComponent(key), '=',
      encodeURIComponent(value)
    ].join('')
  }

  /**
   * Get the cookie value from the key
   * @param key
   * @return the cookie value
   */
  function getCookie(key) {
    var strEncodedKey = encodeURIComponent(key),
      regex = new RegExp('(?:^|; )' + strEncodedKey + '=([^;]*)'),
      aResult = regex.exec(document.cookie);
    return aResult ? decodeURIComponent(aResult[1]) : null;
  }

  /**
   * Set the opacity of an element
   * @param el the element to set
   * @param opacity the opacity to set it to (0.0 - 1.0)
   */
  function setOpacity(el, opacity) {
    el.style.opacity = opacity;

    // IE / Windows
    el.style.filter = "alpha(opacity=" + (opacity * 100) + ")";
  }

  /**
   * Call a function repeatedly for a specified duration
   * @param fn the function to call
   * @param timeout when to quit
   * @param fnComplete the function to call when finished (optional)
   */
  function callCountdown(fn, timeout, fnComplete) {
    var interval = 10,
      time = 0,
      iFinishTime = timeout - (timeout % interval),
      fnCallback = function () {
        var iPercentage = (time++ * interval) / iFinishTime;
        fn(iPercentage);
        if (iPercentage >= 1) {
          if (fnComplete) fnComplete();
          return;
        }
        setTimeout(fnCallback, interval);
      };

    fnCallback();
  }

  /**
   * Slide an element to the specified height
   * @param el the element to slide
   * @param iEndHeight the end height
   * @param fnCallback the function to call when finished (optional)
   * @param time the duration of the animation (optional)
   */
  function slideTo(el, iEndHeight, fnCallback, time) {
    var iStartHeight = el.offsetHeight,
      iHeightDiff = iStartHeight - iEndHeight;

    callCountdown(
      function (i) {
        var iCurrentHeight = ((1 - i) * iHeightDiff) + iEndHeight;
        el.style.height = iCurrentHeight.toString() + 'px';
      },
      time || 100,
      fnCallback
    );
  }
  /**
   * Fade an element in
   * @param el the element to fade
   * @param fnCallback the function to call when finished (optional)
   * @param time the duration of the animation (optional)
   */
  function fadeIn(el, fnCallback, time) {
    callCountdown(
      function (i) {
        setOpacity(el, i);
      },
      time || 100,
      fnCallback
    );
  }
  /**
   * Fade an element out
   * @param el the element to fade
   * @param fnCallback the function to call when finished (optional)
   * @param time the duration of the animation (optional)
   */
  function fadeOut(el, fnCallback, time) {
    callCountdown(
      function (i) {
        setOpacity(el, 1 - i);
      },
      time || 200,
      fnCallback
    );
  }
  /**
   * Check to see if the element has the specified class
   * @param el
   * @param strClass
   * @return bool if the element has the class
   */
  function hasClass(el, strClass) {
    return el.className.match(new RegExp('(\\s|^)' + strClass + '(\\s|$)'));
  }

  /**
   * Add a class to an element
   * @param el
   * @param strClass
   */
  function addClass(el, strClass) {
    if (!hasClass(el, strClass)) el.className += " " + strClass;
  }

  /**
   * Remove a class from an element
   * @param el
   * @param strClass
   */
  function removeClass(el, strClass) {
    if (hasClass(el, strClass)) {
      var reg = new RegExp('(\\s|^)' + strClass + '(\\s|$)');
      el.className = el.className.replace(reg, ' ');
    }
  }

  /**
   * Loop through each element in an array, calling the specified function
   * @param a the array to loop through
   * @param fn the function to call
   */
  function each(a, fn) {
    for (var i = 0; i < a.length; i++) {
      fn(i, a[i]);
    }
  }

  /**
   * Represents a graphical "Section" of data
   * ex: Core, Memory, etc...
   */
  var Section = function (elSection) {
    var m_elToggler, m_elTable;

    /**
     * Save the collapse state
     * @param bCollapsed true if the section is collapsed
     */
    function setCollapseState(bCollapsed) {
      setCookie(elSection.id, bCollapsed ? '0' : '1');
    }

    /**
     * Load the collapse state
     * @return bool if the section is collapsed
     */
    function getCollapseState() {
      return (getCookie(elSection.id) == '0');
    }

    /**
     * Collapse the section with animation
     */
    function collapseAnimated() {
      setCollapseState(true);
      m_elToggler.innerHTML = "+";

      // Fade out, then slide up
      fadeOut(m_elTable, function () {
        elSection.fullSize = elSection.offsetHeight;
        slideTo(elSection, elSection.offsetHeight - m_elTable.offsetHeight, function () {
          elSection.sliding = false;
        });
        addClass(elSection, 'collapsed');
      });
    }

    /**
     * Expand the section with animation
     */
    function expandAnimated() {
      setCollapseState(false);
      removeClass(elSection, 'collapsed');
      m_elToggler.innerHTML = "-";

      // Slide down, then fade in
      slideTo(elSection, elSection.fullSize, function () {
        elSection.style.height = "";
        fadeIn(m_elTable, function () {
          elSection.sliding = false;
        });
      });
    }

    /**
     * Toggle the display of a collapsable Linfo bar
     */
    function toggleShow() {
      // Make sure we're not on already sliding
      if (elSection.sliding) return;
      elSection.sliding = true;

      if (hasClass(elSection, 'collapsed')) {
        expandAnimated();
      } else {
        collapseAnimated();
      }
    }

    /**
     * Collapse a section instantly
     */
    function collapse() {
      var iNewHeight = elSection.offsetHeight - m_elTable.offsetHeight;

      m_elToggler.innerHTML = "+";
      setOpacity(m_elTable, 0);

      elSection.fullSize = elSection.offsetHeight;
      elSection.style.height = iNewHeight.toString() + 'px';
      addClass(elSection, 'collapsed');
    }

    /**
     * Create a toggler for the specified section
     */
    function createToggler() {
      // Create a new toggler
      m_elToggler = document.createElement('span');
      m_elToggler.className = 'toggler';
      m_elToggler.onclick = toggleShow;
      m_elToggler.innerHTML = '-';

      // Put the toggler at the top of the element
      elSection.insertBefore(m_elToggler, elSection.firstChild);
    }

    /**
     * Set the section id from the section's title
     */
    function generateIdFromTitle() {
      // Get the title
      var strTitle = elSection.getElementsByTagName('h2')[0].innerHTML;

      // Clean up the title and set it to the div's id
      elSection.id = strTitle.split(' ').join('_').toLowerCase();
    }

    /**
     * Initialize the section
     */
    function init() {
      createToggler();
      generateIdFromTitle();

      // Get the information table
      m_elTable = elSection.getElementsByTagName('table')[0];

      //collapse if set in cookie or not first element on mobile view
      if ((elSection.mobile && elSection.w != 0) || getCollapseState()) {
        collapse();
      }
    }

    init();
  };

  /**
   * Initialize the sections
   */
  function initializeSections() {
    // Get a list of divs
    var aDivs = document.getElementsByTagName('div'), w = 0, mobile = (document.body.clientWidth <= 640);

    // Loop through them all
    each(aDivs, function (i, elSection) {
      // If this is an infoTable
      if (hasClass(elSection, 'infoTable')) {
        elSection.w = w++;
        elSection.mobile = mobile;
        new Section(elSection);
      }
    });
  }

  /**
   * Initialize theming
   */

  function initThemes() {
    var theme_css_tag = document.getElementById('themeCssLink'),
        theme_css_changer = document.getElementById('themeChangerSelect'),
        theme_path = theme_css_tag.getAttribute('href').split('/').slice(0, -1).join('/');

    // Will not be present if linfo has this turned off
    if (!theme_css_changer) {
      return;
    }

    theme_css_changer.onchange = function() {
      var theme = theme_css_changer.value;
      theme_css_tag.setAttribute('href', theme_path + '/theme_' + theme + '.css');
      setCookie('linfo-theme', theme);
    }
  }

  /**
   * Initialize Linfo. Called on dom ready
   */
  function init() {
    initThemes();
    initializeSections();
  }

  return {
    'init': init
  };
}();
