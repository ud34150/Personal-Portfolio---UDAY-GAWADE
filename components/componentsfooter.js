// components/footer.js
// Simple footer injector. Renders into <div id="footer-root"></div>

(function () {
  const root = document.getElementById('footer-root');
  if (!root) return;

  const year = new Date().getFullYear();
  root.innerHTML = `
    <footer role="contentinfo" class="bg-white py-6 text-center text-gray-600 border-t mt-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <div clas
