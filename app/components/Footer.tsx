export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-logo">Kamal Textile</p>
      <p className="footer-note">Classic style, crafted for comfort.</p>
      <p className="footer-copy">
        © {new Date().getFullYear()} Kamal Textile. All rights reserved.
      </p>
    </footer>
  );
}