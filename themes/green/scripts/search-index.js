'use strict';

/**
 * 生成 /search.json 供搜索页使用。
 * 放在主题 scripts 下，hexo generate 时自动注册，不引入额外依赖。
 */
const { stripHTML } = require('hexo-util');

hexo.extend.generator.register('search-index', function (locals) {
  const posts = locals.posts
    .sort('-date')
    .toArray()
    .filter((post) => post.published !== false);

  const items = posts.map((post) => ({
    title: post.title || '',
    description: (post.description || '').trim(),
    path: post.path || '',
    date: post.date.format('YYYY-MM-DD'),
    tags: post.tags ? post.tags.toArray().map((tag) => tag.name) : [],
    content: stripHTML(post.content || '').replace(/\s+/g, ' ').trim().slice(0, 4000),
  }));

  return {
    path: 'search.json',
    data: JSON.stringify(items),
  };
});
