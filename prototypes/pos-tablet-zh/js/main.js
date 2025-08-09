// 中文原型：侧边栏折叠与导航高亮
(function(){
  const app = document.querySelector('.app');
  const toggle = document.querySelector('[data-toggle="sidebar"]');
  if (toggle) toggle.addEventListener('click', ()=> app.classList.toggle('is-collapsed'));
  const path = location.pathname.split('/').pop();
  document.querySelectorAll('.nav a').forEach(a=>{
    const href = a.getAttribute('href');
    if (!href) return;
    if (href === path || (path === '' && href.includes('index.html'))) a.classList.add('active');
  });
})();

