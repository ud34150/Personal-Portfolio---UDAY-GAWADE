const navRoot = document.getElementById('navbar-root');
navRoot.innerHTML = `
<nav class="bg-white shadow-sm fixed top-0 left-0 w-full z-50">
  <div class="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
    <a href="#home" class="text-xl font-bold text-primary">UDAY</a>
    <div class="hidden md:flex gap-6">
      <a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#contact">Contact</a>
    </div>
    <button id="hambtn" class="md:hidden p-2" aria-label="Toggle menu">
      <svg ...>...</svg>
    </button>
  </div>
  <div id="mobileMenu" class="hidden md:hidden px-4 pb-4">
    <a href="#skills" class="block py-2">Skills</a>
    <a href="#projects" class="block py-2">Projects</a>
    <a href="#contact" class="block py-2">Contact</a>
  </div>
</nav>`;
document.getElementById('hambtn').addEventListener('click', ()=> {
  document.getElementById('mobileMenu').classList.toggle('hidden');
});
