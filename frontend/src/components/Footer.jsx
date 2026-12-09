import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="logo"><span className="logo-icon">S</span><span>Skill<span className="logo-accent">Connect</span></span></Link>
          <p>Good work starts with the right connection.</p>
        </div>
        <div className="footer-links"><Link to="/services">Browse services</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link></div>
        <span className="copyright">© {CURRENT_YEAR} SkillConnect</span>
      </div>
    </footer>
  );
}
