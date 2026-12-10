export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner shell">
        <span>{`© ${new Date().getFullYear()} Jan Manuel Bagares`}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
