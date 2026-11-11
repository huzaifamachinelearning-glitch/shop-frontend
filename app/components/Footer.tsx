import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-logo">Kamal Textile</p>
      <p className="footer-note">Classic style, crafted for comfort.</p>
      <div className="footer-links">
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms &amp; Conditions</Link>
        <Link href="/returns">Return Policy</Link>
      </div>
      <p className="footer-copy">
        © {new Date().getFullYear()} Kamal Textile. All rights reserved.
      </p>
    </footer>
  );
}