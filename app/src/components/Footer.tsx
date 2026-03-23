export default function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-100 py-12 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="font-bold text-lg text-white mb-4">PapierAI</h3>
            <p className="text-neutral-400 text-sm">
              AI-powered tools for better productivity
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-white mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/features" className="text-neutral-400 hover:text-white transition">
                  Features
                </a>
              </li>
              <li>
                <a href="/pricing" className="text-neutral-400 hover:text-white transition">
                  Pricing
                </a>
              </li>
              <li>
                <a href="/api" className="text-neutral-400 hover:text-white transition">
                  API
                </a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/about" className="text-neutral-400 hover:text-white transition">
                  About
                </a>
              </li>
              <li>
                <a href="/blog" className="text-neutral-400 hover:text-white transition">
                  Blog
                </a>
              </li>
              <li>
                <a href="/contact" className="text-neutral-400 hover:text-white transition">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/privacy" className="text-neutral-400 hover:text-white transition">
                  Privacy
                </a>
              </li>
              <li>
                <a href="/terms" className="text-neutral-400 hover:text-white transition">
                  Terms
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-neutral-800 pt-8 flex justify-between items-center">
          <p className="text-neutral-400 text-sm">
            © 2026 papier-ai. All rights reserved.
          </p>
          <p className="text-neutral-400 text-sm">
            Vibe-molded by <a  href="https://github.com/yeenab">yeen</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
