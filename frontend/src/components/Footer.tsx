import { Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* BRCSA Information */}
          <div className="col-span-1 md:col-span-2">

            <Link
              to="/"
              className="flex items-center space-x-3 group mb-4"
            >
              <img
                src="/logos/Logo.jpeg"
                alt="BRCSA Logo"
                className="w-10 h-10 object-contain rounded-full group-hover:scale-105 transition-transform"
              />

              <span className="text-2xl font-bold text-primary">
                BRCSA
              </span>
            </Link>

            <p className="text-secondary-foreground/70 mb-4 max-w-md">
              Building communities of faith, hope, and love. Join us in
              worship, fellowship, and service.
            </p>

            <div className="space-y-2">

              <div className="flex items-center text-secondary-foreground/70">
                <MapPin className="h-4 w-4 mr-2 text-primary" />
                <span>123 Church Street, Community City</span>
              </div>

              <div className="flex items-center text-secondary-foreground/70">
                <Phone className="h-4 w-4 mr-2 text-primary" />
                <span>(555) 123-4567</span>
              </div>

              <div className="flex items-center text-secondary-foreground/70">
                <Mail className="h-4 w-4 mr-2 text-primary" />
                <span>info@brcsa.org</span>
              </div>

            </div>
          </div>

          {/* Quick Links */}
          <div>

            <h3 className="text-lg font-semibold mb-4 text-primary">
              Quick Links
            </h3>

            <ul className="space-y-2">

              <li>
                <Link
                  to="/"
                  className="text-secondary-foreground/70 hover:text-primary transition-colors"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/about"
                  className="text-secondary-foreground/70 hover:text-primary transition-colors"
                >
                  About Us
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className="text-secondary-foreground/70 hover:text-primary transition-colors"
                >
                  Contact
                </Link>
              </li>

              <li>
                <Link
                  to="/calendar"
                  className="text-secondary-foreground/70 hover:text-primary transition-colors"
                >
                  Church Calendar
                </Link>
              </li>

            </ul>
          </div>

          {/* Service Times */}
          <div>

            <h3 className="text-lg font-semibold mb-4 text-primary">
              Service Times
            </h3>

            <ul className="space-y-2 text-secondary-foreground/70">
              <li>Sunday Morning: 9:00 AM</li>
              <li>Sunday Evening: 6:00 PM</li>
              <li>Wednesday: 7:00 PM</li>
              <li>Prayer Meeting: Fridays 6:00 PM</li>
            </ul>

          </div>

        </div>

        {/* Footer Bottom */}
        <div className="border-t border-secondary-foreground/10 mt-8 pt-8 text-center">

          <p className="text-secondary-foreground/50">
            © {new Date().getFullYear()} BRCSA. All rights reserved.
          </p>

          <p className="text-secondary-foreground/50 mt-2 text-sm">
            Designed & Developed by{" "}

            <a
              href="https://zaicodelabs.co.za/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline transition-colors font-medium"
            >
              ZaiCode Labs
            </a>
          </p>

        </div>

      </div>
    </footer>
  );
};

export default Footer;