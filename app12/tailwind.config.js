const __PRIMARY_COLOR__ = '#24272B'
const __SECONDARY_COLOR__ = '#ffd34d'

const __ERROR_COLOR__ = '#E95675'
const __SUCCESS_COLOR__ = '#00B098'
const __WARNING_COLOR__ = '#F0B10D'

const __TEXT_COLOR_SECONDARY__ = '#FFFFFF'
const __TEXT_COLOR_PRIMARY__ = '#24272B'

const __SECONDARY_BLACK_COLOR__ = '#515151'
const __PRIMARY_YELLOW_COLOR__ = '#F0B10D'
const __PRIMARY_COLOR_TEXT__ = '#24272B'
const __HEADING_COLOR_TEXT__ = '#000'

module.exports = {
  purge: [],  // Empty array = disable purge completely
  // mode: 'jit',
  darkMode: false, // or 'media' or 'class'
  theme: {
    extend: {
      borderRadius: {
        extraLarge: '12rem',
      },
    },
    colors: {
      black: {
        primary: __PRIMARY_COLOR__,
        secondary: __SECONDARY_BLACK_COLOR__,
      },
      white: {
        secondary: __TEXT_COLOR_SECONDARY__,
      },
      yellow: {
        primary: __PRIMARY_YELLOW_COLOR__,
      },
    },
    textColor: {
      primary: __TEXT_COLOR_PRIMARY__,
      secondary: __TEXT_COLOR_SECONDARY__,
      danger: __ERROR_COLOR__,
    },
  },
  variants: {
    extend: {
      opacity: ['disabled'],
    },
  },
  plugins: [],
}