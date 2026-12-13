'use strict';

/**
 * 纯文本清洗工具：供搜索索引与页面 SEO 描述复用。
 * 先移除 highlight.js 的行号列，再剥离 HTML 标签并解码实体，
 * 避免摘要里出现粘连行号（如 123hexo）或原始实体（如 &#x2F;）。
 */
const { stripHTML } = require('hexo-util');

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

function decodeEntities(text) {
  return String(text || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const isHex = entity[1] === 'x' || entity[1] === 'X';
      const code = parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (!Number.isNaN(code) && code >= 0 && code <= 0x10ffff) {
        try {
          return String.fromCodePoint(code);
        } catch (e) {
          return match;
        }
      }
      return match;
    }
    const mapped = NAMED_ENTITIES[entity.toLowerCase()];
    return mapped !== undefined ? mapped : match;
  });
}

function toPlainText(html) {
  const withoutGutter = String(html || '')
    .replace(/<td\s+class="gutter">[\s\S]*?<\/td>/gi, ' ')
    .replace(/<a\s+[^>]*class="headerlink"[^>]*><\/a>/gi, '');
  const stripped = stripHTML(withoutGutter);
  return decodeEntities(stripped).replace(/\s+/g, ' ').trim();
}

// Hexo 直接加载 scripts/ 时注入了 hexo；被其他脚本 require 时则仅作为纯函数模块导出
if (typeof hexo !== 'undefined') {
  hexo.extend.helper.register('plain_text', toPlainText);
}

module.exports = { toPlainText };
