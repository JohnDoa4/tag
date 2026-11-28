import autoprefixer from 'autoprefixer';

/*
  Two plugins of the skeleton are switched off for this site, because they change how the ready layout looks:

  postcss-pxtorem          on screens from 1440px the site raises the root font size (1.1111vw),
                           so every px turned into rem would start to grow there too.
  postcss-sort-media-queries (mobile-first)
                           the layout is written mostly desktop-first (max-width) and relies on the order
                           of its rules; moving the media queries changes which rule wins.

  To switch them on later:
    import pxtorem from 'postcss-pxtorem';
    import sortMediaQueries from 'postcss-sort-media-queries';
    pxtorem({ propList: ['*'], mediaQuery: true, minPixelValue: 2, exclude: /node_modules/i }),
    sortMediaQueries({ sort: 'mobile-first' }),
*/
export default {
  plugins: [
    autoprefixer(),
  ],
};
