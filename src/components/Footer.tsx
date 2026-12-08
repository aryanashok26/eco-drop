import { Link } from 'react-router-dom';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';
import { EcoDropLogo } from './EcoDropLogo';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#123D2A]/10 bg-[#123D2A] text-[#E5F4E8]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-2">
            <EcoDropLogo variant="light" size="lg" />
            <p className="max-w-md text-sm leading-relaxed text-[#E5F4E8]/80">
              Drop Your E-Waste. Grow a Greener Tomorrow. ECO DROP connects households,
              offices, and campuses with convenient doorstep e-waste pickup and
              authorised recycling partners.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B5E48C]/30 bg-white/5 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#B5E48C] uppercase">
              <Leaf className="h-3.5 w-3.5" />
              DROP E-WASTE. GROW TOMORROW.
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E5F4E8]/80">
              <li>
                <Link to="/" className="transition-colors hover:text-[#B5E48C]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/book" className="transition-colors hover:text-[#B5E48C]">
                  Schedule a Pickup
                </Link>
              </li>
              <li>
                <Link to="/track" className="transition-colors hover:text-[#B5E48C]">
                  Track My Request
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition-colors hover:text-[#B5E48C]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              Contact (Demo)
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#E5F4E8]/80">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B5E48C]" />
                <span>hello@ecodrop.example</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B5E48C]" />
                <span>+91 1800-000-ECODROP</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B5E48C]" />
                <span>Green Innovation Hub, Campus Sustainability Center</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-[#E5F4E8]/65 sm:flex-row sm:items-center">
          <p>
            Environmental Responsibility Statement: Collected electronics are routed
            exclusively to authorised recyclers for safe material recovery and zero-landfill
            disposal.
          </p>
          <p className="shrink-0 font-medium text-[#B5E48C]/90">
            © {CURRENT_YEAR} ECO DROP Prototype
          </p>
        </div>
      </div>
    </footer>
  );
}
