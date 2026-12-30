/* Shared by 404.html and privacy.html. The homepage has its own copy inline. */
(function(){
  document.getElementById('year').textContent = new Date().getFullYear();

  var menuBtn = document.getElementById('menuToggle');
  var mainNav = document.getElementById('mainNav');
  menuBtn.addEventListener('click', function(){
    var open = mainNav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* On a computer sms: links can't open, so call instead. */
  if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('a[href="sms:+15098544922"]').forEach(function(a){
      a.href = 'tel:+15098544922';
      if (a.textContent.trim() === 'Text 509-854-4922') a.textContent = 'Call or text 509-854-4922';
    });
  }
})();
