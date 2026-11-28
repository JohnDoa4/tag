import { readFileSync } from 'node:fs';
import { basename, relative } from 'node:path';

import SVGSpriter from 'svg-sprite';
import { normalizePath } from 'vite';

import { getFilesByExtensions } from './files.js';

const getSvgoPlugins = (removeAttrs, overrides = {}) => [
  {
    name: 'preset-default',
    params: {
      overrides: {
        cleanupIds: {
          minify: false,
        },
        mergePaths: false,
        removeUnknownsAndDefaults: {
          defaultAttrs: false,
        },
        removeViewBox: false,
        ...overrides,
      },
    },
  },
  {
    name: 'removeAttrs',
    params: {
      attrs: removeAttrs,
    },
  },
];

const compileSprite = async ({ files, root, spriteName, svgoPlugins }) => {
  const spriter = new SVGSpriter({
    dest: '.',
    shape: {
      id: {
        generator: (name) => basename(name, '.svg'),
      },
      transform: [
        {
          svgo: {
            plugins: svgoPlugins,
          },
        },
      ],
    },
    svg: {
      dimensionAttributes: false,
      doctypeDeclaration: false,
      namespaceClassnames: false,
      namespaceIDs: false,
      xmlDeclaration: false,
    },
    mode: {
      symbol: {
        dest: '.',
        sprite: spriteName,
      },
    },
  });

  files.forEach((file) => {
    spriter.add(file, normalizePath(relative(root, file)), readFileSync(file, 'utf8'));
  });

  const { result } = await spriter.compileAsync();
  const sprite = result.symbol?.sprite;

  if (!sprite) {
    throw new Error(`SVG sprite "${spriteName}" was not generated.`);
  }

  return sprite.contents;
};

export const themeSvgSpritesPlugin = ({ monoRoot, multiRoot }) => {
  const svgExtensions = new Set(['.svg']);

  return {
    name: 'theme:svg-sprites',
    apply: 'build',
    async buildStart() {
      const spriteGroups = [
        {
          root: monoRoot,
          spriteName: 'sprite-mono.svg',
          sourceName: 'src/svg-sprites/mono.svg',
          svgoPlugins: getSvgoPlugins(['class', 'data-name', 'fill', 'stroke']),
        },
        {
          root: multiRoot,
          spriteName: 'sprite-multi.svg',
          sourceName: 'src/svg-sprites/multi.svg',
          svgoPlugins: getSvgoPlugins(['class', 'data-name'], {
            removeUselessStrokeAndFill: false,
          }),
        },
      ];

      await Promise.all(spriteGroups.map(async (spriteGroup) => {
        const files = getFilesByExtensions(spriteGroup.root, svgExtensions);

        if (files.length === 0) {
          return;
        }

        files.forEach((file) => {
          this.addWatchFile(file);
        });

        this.emitFile({
          type: 'asset',
          name: `sprites/${spriteGroup.spriteName}`,
          originalFileName: spriteGroup.sourceName,
          source: await compileSprite({
            files,
            root: spriteGroup.root,
            spriteName: spriteGroup.spriteName,
            svgoPlugins: spriteGroup.svgoPlugins,
          }),
        });
      }));
    },
  };
};
